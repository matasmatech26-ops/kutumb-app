const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");
const { getMonthRange } = require("../utils/monthRange");

const router = express.Router();
router.use(requireAuth);

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// GET /dashboard/summary?member=Priya&month=2026-08
// month is "YYYY-MM" to scope income/expense totals to that calendar month,
// or omitted/"all" for all-time totals. Investments and loans are always
// current-state (not month-scoped) since we only store one snapshot of each.
// Returns everything the Home/Reports screens need in one round trip.
router.get("/summary", async (req, res) => {
  const { member, month } = req.query;

  const memberFilter = member && member !== "All"
    ? { member: { name: member } }
    : {};

  // Pull every income/expense row once (bounded by member), then do the
  // month-scoping in memory so the same data also powers the trend chart.
  const [allIncomes, allExpenses, investments, loans] = await Promise.all([
    prisma.income.findMany({ where: { userId: req.userId, ...memberFilter }, include: { member: true } }),
    prisma.expense.findMany({ where: { userId: req.userId, ...memberFilter }, include: { member: true } }),
    prisma.investment.findMany({ where: { userId: req.userId, ...memberFilter }, include: { member: true } }),
    prisma.loan.findMany({ where: { userId: req.userId } }),
  ]);

  const range = getMonthRange(month);
  const inRange = (row) => !range || (row.date >= range.start && row.date < range.end);
  const incomes = allIncomes.filter(inRange);
  const expenses = allExpenses.filter(inRange);

  const totalIncome = incomes.reduce((s, x) => s + x.amount, 0);
  const totalExpense = expenses.reduce((s, x) => s + x.amount, 0);
  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;
  const totalInvested = investments.reduce((s, x) => s + x.invested, 0);
  const totalCurrent = investments.reduce((s, x) => s + x.current, 0);
  const totalEMI = loans.reduce((s, x) => s + x.emi, 0);

  const byCat = {};
  expenses.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + e.amount; });
  const pieData = Object.entries(byCat).map(([name, value]) => ({ name, value }));

  // 6-month income vs expense trend, ending at the selected month (or the
  // current real month when no month/an "all-time" view is selected) so the
  // chart stays consistent with whatever period the headline numbers show.
  const anchor = range ? range.start : new Date();
  const trend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() - i, 1));
    const y = d.getUTCFullYear(), m = d.getUTCMonth();
    const inMonth = (row) => row.date.getUTCFullYear() === y && row.date.getUTCMonth() === m;
    trend.push({
      month: MONTH_LABELS[m],
      income: allIncomes.filter(inMonth).reduce((s, x) => s + x.amount, 0),
      expense: allExpenses.filter(inMonth).reduce((s, x) => s + x.amount, 0),
    });
  }

  const recent = [
    ...expenses.map((e) => ({
      id: e.id, category: e.category, amount: e.amount, date: e.date.toISOString().slice(0, 10),
      note: e.note, member: e.member?.name || null, isIncome: false,
    })),
    ...incomes.map((i) => ({
      id: i.id, category: i.source, amount: i.amount, date: i.date.toISOString().slice(0, 10),
      note: null, member: i.member?.name || null, isIncome: true,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  res.json({
    totalIncome, totalExpense, netSavings, savingsRate,
    totalInvested, totalCurrent, totalEMI,
    pieData, trend, recent,
  });
});

module.exports = router;
