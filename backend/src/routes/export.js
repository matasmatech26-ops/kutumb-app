const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");
const { getMonthRange } = require("../utils/monthRange");

const router = express.Router();
router.use(requireAuth);

function csvEscape(value) {
  const s = String(value ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// GET /export/csv?member=Priya&month=2026-08
router.get("/csv", async (req, res) => {
  const { member, month } = req.query;
  const memberFilter = member && member !== "All" ? { member: { name: member } } : {};
  const range = getMonthRange(month);
  const dateFilter = range ? { date: { gte: range.start, lt: range.end } } : {};

  const expenses = await prisma.expense.findMany({
    where: { userId: req.userId, ...memberFilter, ...dateFilter },
    include: { member: true },
    orderBy: { date: "desc" },
  });

  const header = "Date,Category,Amount,Note,Member\n";
  const rows = expenses
    .map((e) => [
      e.date.toISOString().slice(0, 10),
      e.category,
      e.amount,
      csvEscape(e.note),
      csvEscape(e.member?.name || ""),
    ].join(","))
    .join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="kutumb-expenses.csv"`);
  res.send(header + rows);
});

module.exports = router;
