const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const accounts = await prisma.account.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "asc" },
  });
  res.json({ accounts });
});

router.post("/", async (req, res) => {
  const { name, type, balance } = req.body;
  if (!name || !type) return res.status(400).json({ error: "name and type are required" });
  const account = await prisma.account.create({
    data: { userId: req.userId, name, type, balance: Number(balance) || 0 },
  });
  res.status(201).json({ account });
});

router.put("/:id", async (req, res) => {
  const account = await prisma.account.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!account) return res.status(404).json({ error: "Account not found" });
  const { name, type, balance } = req.body;
  const updated = await prisma.account.update({
    where: { id: account.id },
    data: {
      name: name ?? account.name,
      type: type ?? account.type,
      balance: balance !== undefined ? Number(balance) : account.balance,
    },
  });
  res.json({ account: updated });
});

router.delete("/:id", async (req, res) => {
  const account = await prisma.account.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!account) return res.status(404).json({ error: "Account not found" });
  await prisma.account.delete({ where: { id: account.id } });
  res.status(204).end();
});

module.exports = router;
