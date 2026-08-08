const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

function daysUntil(date) {
  const ms = new Date(date).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0);
  return Math.round(ms / 86400000);
}

function serialize(bill) {
  const days = daysUntil(bill.dueDate);
  return {
    id: bill.id,
    name: bill.name,
    amount: bill.amount,
    dueDate: bill.dueDate.toISOString().slice(0, 10),
    dueIn: days < 0 ? "overdue" : days === 0 ? "today" : `${days} day${days === 1 ? "" : "s"}`,
  };
}

router.get("/", async (req, res) => {
  const bills = await prisma.bill.findMany({ where: { userId: req.userId }, orderBy: { dueDate: "asc" } });
  res.json({ bills: bills.map(serialize) });
});

router.post("/", async (req, res) => {
  const { name, amount, dueDate } = req.body;
  if (!name || !amount || !dueDate) return res.status(400).json({ error: "name, amount and dueDate are required" });
  const bill = await prisma.bill.create({
    data: { userId: req.userId, name, amount: Number(amount), dueDate: new Date(dueDate) },
  });
  res.status(201).json({ bill: serialize(bill) });
});

router.delete("/:id", async (req, res) => {
  const bill = await prisma.bill.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!bill) return res.status(404).json({ error: "Bill not found" });
  await prisma.bill.delete({ where: { id: bill.id } });
  res.status(204).end();
});

module.exports = router;
