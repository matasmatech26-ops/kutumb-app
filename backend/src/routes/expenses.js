const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");
const { resolveMemberId } = require("../utils/resolveMember");
const { getMonthRange } = require("../utils/monthRange");

const router = express.Router();
router.use(requireAuth);

const CATEGORIES = [
  "Groceries", "Rent", "EMI", "Utilities", "Fuel", "Medical",
  "Education", "Shopping", "Travel", "Miscellaneous",
];

function serialize(expense, memberName) {
  return {
    id: expense.id,
    category: expense.category,
    amount: expense.amount,
    date: expense.date.toISOString().slice(0, 10),
    note: expense.note,
    recurring: expense.recurring,
    member: memberName,
  };
}

router.get("/", async (req, res) => {
  const { member, month } = req.query;
  const memberFilter = member && member !== "All" ? { member: { name: member } } : {};
  const range = getMonthRange(month);
  const dateFilter = range ? { date: { gte: range.start, lt: range.end } } : {};

  const rows = await prisma.expense.findMany({
    where: { userId: req.userId, ...memberFilter, ...dateFilter },
    include: { member: true },
    orderBy: { date: "desc" },
  });
  res.json({ expenses: rows.map((r) => serialize(r, r.member?.name || null)), categories: CATEGORIES });
});

router.post("/", async (req, res) => {
  const { category, amount, date, note, recurring, member } = req.body;
  if (!category || !amount || !date) return res.status(400).json({ error: "category, amount and date are required" });
  const memberId = await resolveMemberId(req.userId, member);
  const row = await prisma.expense.create({
    data: {
      userId: req.userId,
      memberId,
      category,
      amount: Number(amount),
      date: new Date(date),
      note: note || category,
      recurring: !!recurring,
    },
    include: { member: true },
  });
  res.status(201).json({ expense: serialize(row, row.member?.name || null) });
});

router.delete("/:id", async (req, res) => {
  const row = await prisma.expense.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!row) return res.status(404).json({ error: "Expense not found" });
  await prisma.expense.delete({ where: { id: row.id } });
  res.status(204).end();
});

module.exports = router;
