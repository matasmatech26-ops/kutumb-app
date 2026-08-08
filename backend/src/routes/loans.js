const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const loans = await prisma.loan.findMany({ where: { userId: req.userId }, orderBy: { createdAt: "asc" } });
  res.json({ loans });
});

router.post("/", async (req, res) => {
  const { name, bank, emi, dueDay, outstanding, principal, tenureLeft } = req.body;
  if (!name || !bank || !emi || !dueDay || outstanding === undefined || !principal) {
    return res.status(400).json({ error: "name, bank, emi, dueDay, outstanding and principal are required" });
  }
  const loan = await prisma.loan.create({
    data: {
      userId: req.userId,
      name,
      bank,
      emi: Number(emi),
      dueDay: Number(dueDay),
      outstanding: Number(outstanding),
      principal: Number(principal),
      tenureLeft: tenureLeft || "",
    },
  });
  res.status(201).json({ loan });
});

router.put("/:id", async (req, res) => {
  const loan = await prisma.loan.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!loan) return res.status(404).json({ error: "Loan not found" });
  const { name, bank, emi, dueDay, outstanding, principal, tenureLeft } = req.body;
  const updated = await prisma.loan.update({
    where: { id: loan.id },
    data: {
      name: name ?? loan.name,
      bank: bank ?? loan.bank,
      emi: emi !== undefined ? Number(emi) : loan.emi,
      dueDay: dueDay !== undefined ? Number(dueDay) : loan.dueDay,
      outstanding: outstanding !== undefined ? Number(outstanding) : loan.outstanding,
      principal: principal !== undefined ? Number(principal) : loan.principal,
      tenureLeft: tenureLeft ?? loan.tenureLeft,
    },
  });
  res.json({ loan: updated });
});

router.delete("/:id", async (req, res) => {
  const loan = await prisma.loan.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!loan) return res.status(404).json({ error: "Loan not found" });
  await prisma.loan.delete({ where: { id: loan.id } });
  res.status(204).end();
});

module.exports = router;
