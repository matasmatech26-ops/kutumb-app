const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");
const { resolveMemberId } = require("../utils/resolveMember");

const router = express.Router();
router.use(requireAuth);

function serialize(inv, memberName) {
  return {
    id: inv.id,
    type: inv.type,
    name: inv.name,
    invested: inv.invested,
    current: inv.current,
    date: inv.date.toISOString().slice(0, 10),
    member: memberName,
  };
}

router.get("/", async (req, res) => {
  const { member } = req.query;
  const memberFilter = member && member !== "All" ? { member: { name: member } } : {};

  const rows = await prisma.investment.findMany({
    where: { userId: req.userId, ...memberFilter },
    include: { member: true },
    orderBy: { date: "desc" },
  });
  res.json({ investments: rows.map((r) => serialize(r, r.member?.name || null)) });
});

router.post("/", async (req, res) => {
  const { type, name, invested, current, date, member } = req.body;
  if (!type || !name || invested === undefined || !date) {
    return res.status(400).json({ error: "type, name, invested and date are required" });
  }
  const memberId = await resolveMemberId(req.userId, member);
  const row = await prisma.investment.create({
    data: {
      userId: req.userId,
      memberId,
      type,
      name,
      invested: Number(invested),
      current: current !== undefined ? Number(current) : Number(invested),
      date: new Date(date),
    },
    include: { member: true },
  });
  res.status(201).json({ investment: serialize(row, row.member?.name || null) });
});

router.put("/:id", async (req, res) => {
  const row = await prisma.investment.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!row) return res.status(404).json({ error: "Investment not found" });
  const { current } = req.body;
  const updated = await prisma.investment.update({
    where: { id: row.id },
    data: { current: current !== undefined ? Number(current) : row.current },
    include: { member: true },
  });
  res.json({ investment: serialize(updated, updated.member?.name || null) });
});

router.delete("/:id", async (req, res) => {
  const row = await prisma.investment.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!row) return res.status(404).json({ error: "Investment not found" });
  await prisma.investment.delete({ where: { id: row.id } });
  res.status(204).end();
});

module.exports = router;
