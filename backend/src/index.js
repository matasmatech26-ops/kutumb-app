require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const memberRoutes = require("./routes/members");
const accountRoutes = require("./routes/accounts");
const incomeRoutes = require("./routes/income");
const expenseRoutes = require("./routes/expenses");
const investmentRoutes = require("./routes/investments");
const loanRoutes = require("./routes/loans");
const billRoutes = require("./routes/bills");
const dashboardRoutes = require("./routes/dashboard");
const exportRoutes = require("./routes/export");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/members", memberRoutes);
app.use("/accounts", accountRoutes);
app.use("/income", incomeRoutes);
app.use("/expenses", expenseRoutes);
app.use("/investments", investmentRoutes);
app.use("/loans", loanRoutes);
app.use("/bills", billRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/export", exportRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found" }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Kutumb API listening on port ${PORT}`));
