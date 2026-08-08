import React from "react";
import { Wallet, Trash2 } from "lucide-react";
import { Card, SectionTitle, EmptyState } from "../components/ui.jsx";
import { INCOME_META, fmt } from "../theme.js";

export default function IncomeScreen({ c, incomes, totalIncome, onDelete }) {
  const bySource = {};
  incomes.forEach((i) => (bySource[i.source] = (bySource[i.source] || 0) + i.amount));
  return (
    <div>
      <h2 className="text-xl font-extrabold my-3" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>Income</h2>
      <Card c={c} className="mb-4" style={{ background: `linear-gradient(135deg, ${c.primary}, #0d3f30)` }}>
        <p className="text-[11px] font-medium" style={{ color: "#DCEEE4" }}>Total income this month</p>
        <p className="text-2xl font-extrabold text-white mt-0.5">{fmt(totalIncome)}</p>
        <div className="flex gap-3 mt-3 flex-wrap">
          {Object.entries(bySource).map(([k, v]) => (
            <span key={k} className="text-[10px] font-semibold px-2 py-1 rounded-full" style={{ background: "rgba(255,255,255,0.15)", color: "#fff" }}>
              {k}: {fmt(v)}
            </span>
          ))}
        </div>
      </Card>

      <SectionTitle c={c}>All entries ({incomes.length})</SectionTitle>
      <Card c={c}>
        {incomes.length === 0 && <EmptyState c={c} icon={Wallet} text="No income logged yet. Tap + to add one." />}
        {incomes.map((inc, i) => {
          const Icon = INCOME_META[inc.source] || Wallet;
          return (
            <div key={inc.id} className="flex items-center gap-3 py-3" style={{ borderTop: i > 0 ? `1px solid ${c.border}` : "none" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: c.primarySoft }}>
                <Icon size={17} color={c.primary} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold" style={{ color: c.ink }}>{inc.source}</p>
                <p className="text-[10px]" style={{ color: c.inkMuted }}>{inc.date} · {inc.account} · {inc.member}</p>
              </div>
              <p className="text-xs font-extrabold" style={{ color: c.primary }}>+{fmt(inc.amount)}</p>
              <button onClick={() => onDelete(inc.id)} className="ml-1"><Trash2 size={14} color={c.inkMuted} /></button>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
