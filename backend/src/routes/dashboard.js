const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// GET /dashboard/summary?member=Priya&month=2026-08
// Returns everything the Home/Reports screens need in one round trip.
router.get("/summary", async (req, res) => {
  const { member } = req.query;

  const memberFilter = member && member !== "All"
    ? { member: { name: member } }
    : {};

  const [incomes, expenses, investments, loans] = await Promise.all([
    prisma.income.findMany({ where: { userId: req.userId, ...memberFilter }, include: { member: true } }),
    prisma.expense.findMany({ where: { userId: req.userId, ...memberFilter }, include: { member: true } }),
    prisma.investment.findMany({ where: { userId: req.userId, ...memberFilter }, include: { member: true } }),
    prisma.loan.findMany({ where: { userId: req.userId } }),
  ]);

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

  // Last 6 months income vs expense trend (including current month)
  const now = new Date();
  const trend = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear(), m = d.getMonth();
    const inMonth = (row) => {
      const rd = new Date(row.date);
      return rd.getFullYear() === y && rd.getMonth() === m;
    };
    trend.push({
      month: MONTH_LABELS[m],
      income: incomes.filter(inMonth).reduce((s, x) => s + x.amount, 0),
      expense: expenses.filter(inMonth).reduce((s, x) => s + x.amount, 0),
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
