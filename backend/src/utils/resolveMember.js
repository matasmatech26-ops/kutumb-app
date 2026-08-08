const prisma = require("../db");

// Finds a FamilyMember by name for this user, creating it on the fly if it
// doesn't exist yet (keeps the frontend simple: it just sends a name string).
async function resolveMemberId(userId, name) {
  if (!name) return null;
  const existing = await prisma.familyMember.findFirst({ where: { userId, name } });
  if (existing) return existing.id;
  const created = await prisma.familyMember.create({ data: { userId, name } });
  return created.id;
}

module.exports = { resolveMemberId };
