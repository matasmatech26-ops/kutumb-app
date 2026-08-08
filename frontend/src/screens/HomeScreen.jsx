import React from "react";
import {
  ArrowUpRight, ArrowDownRight, IndianRupee, CreditCard, Bell, TrendingUp,
  Wallet, MoreHorizontal,
} from "lucide-react";
import {
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { Card, SectionTitle, SavingsDial, Row, QuickStat } from "../components/ui.jsx";
import { CAT_META, INCOME_META, fmt } from "../theme.js";

export default function HomeScreen({ c, data, setTab, periodLabel }) {
  const s = data.summary || {
    totalIncome: 0, totalExpense: 0, netSavings: 0, savingsRate: 0,
    totalEMI: 0, totalCurrent: 0, pieData: [], trend: [], recent: [],
  };

  const pieData = s.pieData.map((d) => ({ ...d, color: CAT_META[d.name]?.color || "#999" }));
  // The greeting always reflects right now; the period label above it
  // reflects whatever month (or "all time") the header selector is showing.
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div>
      <p className="text-xs font-medium mt-1" style={{ color: c.inkMuted }}>{periodLabel}</p>
      <h2 className="text-xl font-extrabold mb-4" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>
        {greeting} 👋
      </h2>

      {/* Summary + dial */}
      <Card c={c} className="mb-4">
        <div className="flex items-center gap-4">
          <SavingsDial c={c} rate={s.savingsRate} />
          <div className="flex-1 flex flex-col gap-2.5">
            <Row c={c} label="Income" value={fmt(s.totalIncome)} icon={ArrowUpRight} tone={c.primary} />
            <Row c={c} label="Expenses" value={fmt(s.totalExpense)} icon={ArrowDownRight} tone={c.danger} />
            <div style={{ borderTop: `1px dashed ${c.border}` }} className="pt-2">
              <Row c={c} label="Net savings" value={fmt(s.netSavings)} icon={IndianRupee} tone={c.accent} bold />
            </div>
          </div>
        </div>
      </Card>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <QuickStat c={c} label="EMI / month" value={fmt(s.totalEMI)} icon={CreditCard} onClick={() => setTab("reports")} />
        <QuickStat c={c} label="Upcoming bills" value={`${data.bills.length} due`} icon={Bell} onClick={() => setTab("reports")} />
        <QuickStat c={c} label="Investments" value={fmt(s.totalCurrent)} icon={TrendingUp} onClick={() => setTab("invest")} />
      </div>

      {/* Expense pie */}
      <Card c={c} className="mb-4">
        <SectionTitle c={c}>Where the money went</SectionTitle>
        {pieData.length === 0 ? (
          <p className="text-xs py-6 text-center" style={{ color: c.inkMuted }}>No expenses logged yet.</p>
        ) : (
          <div className="flex items-center">
            <div style={{ width: 130, height: 130 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={38} outerRadius={62} paddingAngle={2} stroke="none">
                    {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(v)} contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 flex flex-col gap-1.5 pl-2">
              {pieData.slice(0, 5).map((d, i) => (
                <div key={i} className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5" style={{ color: c.inkMuted }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: d.color }} /> {d.name}
                  </span>
                  <span className="font-semibold" style={{ color: c.ink }}>{fmt(d.value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Trend chart */}
      <Card c={c} className="mb-4">
        <SectionTitle c={c}>Income vs expenses</SectionTitle>
        <div style={{ width: "100%", height: 160 }}>
          <ResponsiveContainer>
            <BarChart data={s.trend} barGap={4}>
              <CartesianGrid vertical={false} stroke={c.border} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: c.inkMuted }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: c.inkMuted }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} width={30} />
              <Tooltip formatter={(v) => fmt(v)} contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
              <Bar dataKey="income" fill={c.primary} radius={[5, 5, 0, 0]} maxBarSize={12} />
              <Bar dataKey="expense" fill={c.accent} radius={[5, 5, 0, 0]} maxBarSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Recent transactions */}
      <SectionTitle c={c}>Recent activity</SectionTitle>
      <Card c={c}>
        {s.recent.length === 0 && (
          <p className="text-xs py-6 text-center" style={{ color: c.inkMuted }}>No activity yet. Tap + to add your first entry.</p>
        )}
        {s.recent.map((t, i) => {
          const meta = t.isIncome ? { icon: INCOME_META[t.category] || Wallet, color: c.primary } : (CAT_META[t.category] || {});
          const Icon = meta.icon || MoreHorizontal;
          return (
            <div key={t.id} className="flex items-center gap-3 py-2.5" style={{ borderTop: i > 0 ? `1px solid ${c.border}` : "none" }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: (meta.color || c.primary) + "22" }}>
                <Icon size={16} color={meta.color || c.primary} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: c.ink }}>{t.note || t.category}</p>
                <p className="text-[10px]" style={{ color: c.inkMuted }}>{t.date} · {t.member}</p>
              </div>
              <p className="text-xs font-bold" style={{ color: t.isIncome ? c.primary : c.ink }}>
                {t.isIncome ? "+" : "−"}{fmt(t.amount)}
              </p>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
