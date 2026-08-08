// Seeds one demo account with data mirroring the original Kutumb mockup,
// so `npm run seed` gives you something to look at immediately.
// Usage: DATABASE_URL=... node prisma/seed.js
require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@kutumb.app";
const DEMO_PASSWORD = "demo1234";

async function main() {
  await prisma.user.deleteMany({ where: { email: DEMO_EMAIL } });

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const user = await prisma.user.create({
    data: {
      email: DEMO_EMAIL,
      passwordHash,
      familyName: "Sharma Family",
      city: "Bengaluru",
      members: { create: ["Rohan", "Priya", "Anita", "Aarav"].map((name) => ({ name })) },
      accounts: {
        create: [
          { name: "HDFC Bank", type: "Bank", balance: 184500 },
          { name: "SBI Savings", type: "Bank", balance: 62300 },
          { name: "Cash in hand", type: "Cash", balance: 5200 },
          { name: "GPay", type: "UPI", balance: 3400 },
          { name: "PhonePe", type: "UPI", balance: 1200 },
        ],
      },
    },
    include: { members: true },
  });

  const memberId = (name) => user.members.find((m) => m.name === name).id;

  await prisma.income.createMany({
    data: [
      { userId: user.id, memberId: memberId("Rohan"), source: "Salary", amount: 118000, date: new Date("2026-08-01"), account: "HDFC Bank" },
      { userId: user.id, memberId: memberId("Priya"), source: "Salary", amount: 76000, date: new Date("2026-08-01"), account: "SBI Savings" },
      { userId: user.id, memberId: memberId("Anita"), source: "Rent", amount: 18000, date: new Date("2026-08-03"), account: "HDFC Bank" },
      { userId: user.id, memberId: memberId("Priya"), source: "Freelance", amount: 14500, date: new Date("2026-08-12"), account: "GPay" },
      { userId: user.id, memberId: memberId("Rohan"), source: "Other", amount: 4200, date: new Date("2026-08-15"), account: "Cash" },
    ],
  });

  await prisma.expense.createMany({
    data: [
      { userId: user.id, memberId: memberId("Rohan"), category: "Rent", amount: 28000, date: new Date("2026-08-01"), note: "Flat rent", recurring: true },
      { userId: user.id, memberId: memberId("Rohan"), category: "EMI", amount: 32000, date: new Date("2026-08-05"), note: "Home loan EMI", recurring: true },
      { userId: user.id, memberId: memberId("Priya"), category: "Groceries", amount: 6400, date: new Date("2026-08-04"), note: "BigBasket", recurring: false },
      { userId: user.id, memberId: memberId("Anita"), category: "Groceries", amount: 3100, date: new Date("2026-08-18"), note: "Local market", recurring: false },
      { userId: user.id, memberId: memberId("Rohan"), category: "Utilities", amount: 2400, date: new Date("2026-08-07"), note: "Electricity (BESCOM)", recurring: true },
      { userId: user.id, memberId: memberId("Rohan"), category: "Utilities", amount: 999, date: new Date("2026-08-07"), note: "Airtel Fiber", recurring: true },
      { userId: user.id, memberId: memberId("Rohan"), category: "Fuel", amount: 3600, date: new Date("2026-08-10"), note: "Petrol", recurring: false },
      { userId: user.id, memberId: memberId("Anita"), category: "Medical", amount: 1850, date: new Date("2026-08-09"), note: "Pharmacy", recurring: false },
      { userId: user.id, memberId: memberId("Priya"), category: "Education", amount: 7500, date: new Date("2026-08-02"), note: "Aarav's tuition", recurring: true },
      { userId: user.id, memberId: memberId("Priya"), category: "Shopping", amount: 4200, date: new Date("2026-08-14"), note: "Myntra", recurring: false },
      { userId: user.id, memberId: memberId("Rohan"), category: "Travel", amount: 2600, date: new Date("2026-08-16"), note: "Ola/Uber", recurring: false },
      { userId: user.id, memberId: memberId("Rohan"), category: "Miscellaneous", amount: 1400, date: new Date("2026-08-19"), note: "Misc", recurring: false },
      { userId: user.id, memberId: memberId("Rohan"), category: "EMI", amount: 9800, date: new Date("2026-08-05"), note: "Car loan EMI", recurring: true },
    ],
  });

  await prisma.investment.createMany({
    data: [
      { userId: user.id, memberId: memberId("Rohan"), type: "SIP", name: "Parag Parikh Flexi Cap", invested: 180000, current: 214600, date: new Date("2023-04-10") },
      { userId: user.id, memberId: memberId("Priya"), type: "SIP", name: "Quant Small Cap", invested: 96000, current: 121300, date: new Date("2023-09-05") },
      { userId: user.id, memberId: memberId("Rohan"), type: "Stocks", name: "Direct Equity Portfolio", invested: 240000, current: 268400, date: new Date("2022-01-15") },
      { userId: user.id, memberId: memberId("Anita"), type: "Fixed Deposit", name: "SBI FD (5 yr)", invested: 300000, current: 328500, date: new Date("2023-06-01") },
      { userId: user.id, memberId: memberId("Rohan"), type: "PPF", name: "PPF Account", invested: 450000, current: 512300, date: new Date("2018-04-01") },
      { userId: user.id, memberId: memberId("Priya"), type: "Gold", name: "Sovereign Gold Bonds", invested: 120000, current: 148900, date: new Date("2021-11-20") },
      { userId: user.id, memberId: memberId("Rohan"), type: "Real Estate", name: "2BHK - Whitefield (rented)", invested: 6800000, current: 7900000, date: new Date("2019-03-10") },
    ],
  });

  await prisma.loan.createMany({
    data: [
      { userId: user.id, name: "Home Loan", bank: "HDFC Bank", emi: 32000, dueDay: 5, outstanding: 2450000, principal: 3200000, tenureLeft: "11 yrs 2 mo" },
      { userId: user.id, name: "Car Loan", bank: "ICICI Bank", emi: 9800, dueDay: 5, outstanding: 186000, principal: 500000, tenureLeft: "1 yr 8 mo" },
      { userId: user.id, name: "Personal Loan", bank: "Bajaj Finserv", emi: 5200, dueDay: 10, outstanding: 42000, principal: 150000, tenureLeft: "8 mo" },
    ],
  });

  await prisma.bill.createMany({
    data: [
      { userId: user.id, name: "Home Loan EMI", amount: 32000, dueDate: new Date(Date.now() + 5 * 86400000) },
      { userId: user.id, name: "Electricity Bill", amount: 2400, dueDate: new Date(Date.now() + 6 * 86400000) },
      { userId: user.id, name: "Airtel Fiber", amount: 999, dueDate: new Date(Date.now() + 6 * 86400000) },
      { userId: user.id, name: "Car Loan EMI", amount: 9800, dueDate: new Date(Date.now() + 5 * 86400000) },
    ],
  });

  console.log(`Seeded demo account -> email: ${DEMO_EMAIL}  password: ${DEMO_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
