const express = require("express");
const prisma = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const members = await prisma.familyMember.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "asc" },
  });
  res.json({ members });
});

router.post("/", async (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: "Name is required" });
  try {
    const member = await prisma.familyMember.create({
      data: { userId: req.userId, name: name.trim() },
    });
    res.status(201).json({ member });
  } catch (err) {
    if (err.code === "P2002") return res.status(409).json({ error: "A member with this name already exists" });
    console.error(err);
    res.status(500).json({ error: "Failed to add member" });
  }
});

router.delete("/:id", async (req, res) => {
  const member = await prisma.familyMember.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!member) return res.status(404).json({ error: "Member not found" });
  await prisma.familyMember.delete({ where: { id: member.id } });
  res.status(204).end();
});

module.exports = router;
