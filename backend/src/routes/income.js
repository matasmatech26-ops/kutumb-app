const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");
const { resolveMemberId } = require("../utils/resolveMember");

const router = express.Router();
router.use(requireAuth);

function serialize(income, memberName) {
  return {
    id: income.id,
    source: income.source,
    amount: income.amount,
    date: income.date.toISOString().slice(0, 10),
    account: income.account,
    member: memberName,
  };
}

router.get("/", async (req, res) => {
  const rows = await prisma.income.findMany({
    where: { userId: req.userId },
    include: { member: true },
    orderBy: { date: "desc" },
  });
  res.json({ incomes: rows.map((r) => serialize(r, r.member?.name || null)) });
});

router.post("/", async (req, res) => {
  const { source, amount, date, account, member } = req.body;
  if (!source || !amount || !date) return res.status(400).json({ error: "source, amount and date are required" });
  const memberId = await resolveMemberId(req.userId, member);
  const row = await prisma.income.create({
    data: {
      userId: req.userId,
      memberId,
      source,
      amount: Number(amount),
      date: new Date(date),
      account: account || null,
    },
    include: { member: true },
  });
  res.status(201).json({ income: serialize(row, row.member?.name || null) });
});

router.delete("/:id", async (req, res) => {
  const row = await prisma.income.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!row) return res.status(404).json({ error: "Income not found" });
  await prisma.income.delete({ where: { id: row.id } });
  res.status(204).end();
});

module.exports = router;
