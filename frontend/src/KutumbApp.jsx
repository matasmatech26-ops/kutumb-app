import React, { useMemo, useState } from "react";
import {
  Home, Wallet, Receipt, TrendingUp, User, Plus, Moon, Sun, ChevronDown,
  ChevronLeft, ChevronRight, Bell, IndianRupee, Sparkles, LogOut,
} from "lucide-react";
import { palette } from "./theme.js";
import { NavBtn } from "./components/ui.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import { useFinanceData } from "./hooks/useFinanceData.js";
import AddSheet from "./components/AddSheet.jsx";
import HomeScreen from "./screens/HomeScreen.jsx";
import IncomeScreen from "./screens/IncomeScreen.jsx";
import ExpenseScreen from "./screens/ExpenseScreen.jsx";
import InvestScreen from "./screens/InvestScreen.jsx";
import ReportsScreen from "./screens/ReportsScreen.jsx";

export default function KutumbApp() {
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(false);
  const c = dark ? palette.dark : palette.light;
  const [tab, setTab] = useState("home");
  const [member, setMember] = useState("All");
  const [memberOpen, setMemberOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [expenseCatFilter, setExpenseCatFilter] = useState("All");
  const [toast, setToast] = useState(null);

  // Month being viewed: 0 = current month, -1 = last month, etc. `allTime`
  // overrides this to show totals across every month ever logged.
  const [monthOffset, setMonthOffset] = useState(0);
  const [allTime, setAllTime] = useState(false);

  const viewedDate = useMemo(() => {
    const d = new Date();
    d.setDate(1); // pin to the 1st before shifting months, so we don't skip/roll over
    d.setMonth(d.getMonth() + monthOffset);
    return d;
  }, [monthOffset]);
  const monthKey = `${viewedDate.getFullYear()}-${String(viewedDate.getMonth() + 1).padStart(2, "0")}`;
  const monthLabel = viewedDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const month = allTime ? "all" : monthKey;

  const data = useFinanceData(member, month);
  const memberNames = ["All", ...data.members.map((m) => m.name)];

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  async function handleAddIncome(entry) {
    await data.addIncome(entry);
    showToast("Income added");
  }
  async function handleAddExpense(entry) {
    await data.addExpense(entry);
    showToast("Expense added");
  }
  async function handleAddInvestment(entry) {
    await data.addInvestment(entry);
    showToast("Investment added");
  }
  async function handleDeleteIncome(id) {
    await data.deleteIncome(id);
  }
  async function handleDeleteExpense(id) {
    await data.deleteExpense(id);
  }
  async function handleDeleteInvestment(id) {
    await data.deleteInvestment(id);
  }

  async function exportCSV() {
    try {
      const { api } = await import("./api.js");
      const blob = await api.exportCsv({ member, month });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kutumb-expenses.csv";
      a.click();
      URL.revokeObjectURL(url);
      showToast("CSV exported");
    } catch {
      showToast("Export failed");
    }
  }

  if (data.loading && !data.summary) {
    return (
      <div style={{ background: c.bg, minHeight: "100vh" }} className="flex items-center justify-center">
        <p className="text-sm font-medium" style={{ color: c.inkMuted }}>Loading your family's finances…</p>
      </div>
    );
  }

  return (
    <div style={{ background: c.bg, minHeight: "100vh", fontFamily: "Inter, sans-serif" }} className="flex justify-center">
      <div className="w-full max-w-md relative" style={{ minHeight: "100vh" }}>

        {/* ---------------- HEADER ---------------- */}
        <div className="sticky top-0 z-30 px-4 pt-5 pb-3" style={{ background: c.bg }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-2xl flex items-center justify-center" style={{ background: c.primary }}>
                <IndianRupee size={18} color="#fff" strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-[15px] font-extrabold leading-none" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>Kutumb</p>
                <p className="text-[10px] font-medium leading-none mt-0.5" style={{ color: c.inkMuted }}>{user?.familyName || "Family Finance"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setDark((d) => !d)}
                className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: c.surface, border: `1px solid ${c.border}` }}>
                {dark ? <Sun size={16} color={c.accent} /> : <Moon size={16} color={c.inkMuted} />}
              </button>
              <button className="w-9 h-9 rounded-full flex items-center justify-center relative" style={{ background: c.surface, border: `1px solid ${c.border}` }}>
                <Bell size={16} color={c.inkMuted} />
                {data.bills.length > 0 && <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full" style={{ background: c.danger }} />}
              </button>
              <button onClick={logout} title="Log out"
                className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: c.surface, border: `1px solid ${c.border}` }}>
                <LogOut size={15} color={c.inkMuted} />
              </button>
            </div>
          </div>

          {/* Family member + month selectors */}
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <div className="relative">
              <button onClick={() => setMemberOpen((o) => !o)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{ background: c.surfaceAlt, color: c.ink }}>
                <User size={13} /> {member === "All" ? "Whole family" : member}
                <ChevronDown size={13} style={{ transform: memberOpen ? "rotate(180deg)" : "none", transition: "0.2s" }} />
              </button>
              {memberOpen && (
                <div className="absolute left-0 mt-1.5 rounded-2xl overflow-hidden z-40" style={{ background: c.surface, boxShadow: c.shadow, border: `1px solid ${c.border}` }}>
                  {memberNames.map((m) => (
                    <button key={m} onClick={() => { setMember(m); setMemberOpen(false); }}
                      className="block w-full text-left px-4 py-2 text-xs font-medium"
                      style={{ color: m === member ? c.primary : c.ink, background: m === member ? c.primarySoft : "transparent" }}>
                      {m === "All" ? "Whole family" : m}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-0.5 px-1 py-1 rounded-full" style={{ background: c.surfaceAlt, opacity: allTime ? 0.5 : 1 }}>
              <button onClick={() => { setAllTime(false); setMonthOffset((o) => o - 1); }}
                className="w-6 h-6 flex items-center justify-center rounded-full">
                <ChevronLeft size={13} color={c.ink} />
              </button>
              <span className="px-1 text-xs font-semibold whitespace-nowrap" style={{ color: c.ink }}>{monthLabel}</span>
              <button onClick={() => { setAllTime(false); setMonthOffset((o) => Math.min(0, o + 1)); }}
                disabled={monthOffset >= 0} className="w-6 h-6 flex items-center justify-center rounded-full disabled:opacity-30">
                <ChevronRight size={13} color={c.ink} />
              </button>
            </div>

            <button onClick={() => setAllTime((a) => !a)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: allTime ? c.primary : c.surfaceAlt, color: allTime ? "#fff" : c.inkMuted }}>
              All time
            </button>
          </div>
        </div>

        {/* ---------------- SCREENS ---------------- */}
        <div className="px-4 pb-28">
          {tab === "home" && <HomeScreen c={c} data={data} setTab={setTab} periodLabel={allTime ? "All time" : monthLabel} />}
          {tab === "income" && <IncomeScreen c={c} incomes={data.incomes} totalIncome={data.summary?.totalIncome || 0} onDelete={handleDeleteIncome} />}
          {tab === "expenses" && (
            <ExpenseScreen c={c} expenses={data.expenses} filter={expenseCatFilter} setFilter={setExpenseCatFilter}
              totalExpense={data.summary?.totalExpense || 0} onDelete={handleDeleteExpense} />
          )}
          {tab === "invest" && (
            <InvestScreen c={c} investments={data.investments}
              totalInvested={data.investments.reduce((s, x) => s + x.invested, 0)}
              totalCurrent={data.summary?.totalCurrent || 0} onDelete={handleDeleteInvestment} />
          )}
          {tab === "reports" && (
            <ReportsScreen c={c} dark={dark} setDark={setDark} data={data} user={user} exportCSV={exportCSV} />
          )}
        </div>

        {/* ---------------- FAB ---------------- */}
        <button onClick={() => setAddOpen(true)}
          className="fixed z-40 w-14 h-14 rounded-full flex items-center justify-center"
          style={{
            background: `linear-gradient(135deg, ${c.accent}, ${c.primary})`,
            bottom: "88px", right: "50%", transform: "translateX(150px)",
            boxShadow: "0 10px 24px -8px rgba(0,0,0,0.35)",
          }}>
          <Plus size={26} color="#fff" strokeWidth={2.5} />
        </button>

        {/* ---------------- BOTTOM NAV ---------------- */}
        <div className="fixed bottom-0 left-0 right-0 flex justify-center z-30">
          <div className="w-full max-w-md px-4 pb-3 pt-2" style={{ background: `linear-gradient(to top, ${c.bg} 70%, transparent)` }}>
            <div className="flex items-center justify-between rounded-3xl px-2 py-2"
              style={{ background: c.surface, boxShadow: c.shadow, border: `1px solid ${c.border}` }}>
              <NavBtn c={c} icon={Home} label="Home" active={tab === "home"} onClick={() => setTab("home")} />
              <NavBtn c={c} icon={Wallet} label="Income" active={tab === "income"} onClick={() => setTab("income")} />
              <NavBtn c={c} icon={Receipt} label="Expenses" active={tab === "expenses"} onClick={() => setTab("expenses")} />
              <NavBtn c={c} icon={TrendingUp} label="Invest" active={tab === "invest"} onClick={() => setTab("invest")} />
              <NavBtn c={c} icon={User} label="Reports" active={tab === "reports"} onClick={() => setTab("reports")} />
            </div>
          </div>
        </div>

        {addOpen && (
          <AddSheet c={c} onClose={() => setAddOpen(false)}
            member={member === "All" ? (data.members[0]?.name || "") : member}
            memberOptions={data.members.map((m) => m.name)}
            accounts={data.accounts}
            addExpense={handleAddExpense} addIncome={handleAddIncome} addInvestment={handleAddInvestment} />
        )}

        {toast && (
          <div className="fixed left-1/2 z-50 px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2"
            style={{ bottom: "170px", transform: "translateX(-50%)", background: c.ink, color: c.bg, boxShadow: c.shadow }}>
            <Sparkles size={14} /> {toast}
          </div>
        )}
      </div>
    </div>
  );
}
