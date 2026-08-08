import React from "react";
import { Receipt, Repeat, MoreHorizontal, Trash2 } from "lucide-react";
import { Card, Pill, EmptyState } from "../components/ui.jsx";
import { CAT_META, fmt } from "../theme.js";

export default function ExpenseScreen({ c, expenses, filter, setFilter, totalExpense, onDelete }) {
  const cats = ["All", ...Object.keys(CAT_META)];
  const shown = filter === "All" ? expenses : expenses.filter((e) => e.category === filter);
  return (
    <div>
      <h2 className="text-xl font-extrabold my-3" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>Expenses</h2>
      <Card c={c} className="mb-4" style={{ background: `linear-gradient(135deg, ${c.danger}, #7a2b25)` }}>
        <p className="text-[11px] font-medium text-white/80">Total spent this month</p>
        <p className="text-2xl font-extrabold text-white mt-0.5">{fmt(totalExpense)}</p>
      </Card>

      <div className="flex gap-2 overflow-x-auto pb-1 mb-3" style={{ scrollbarWidth: "none" }}>
        {cats.map((cat) => <Pill key={cat} c={c} active={filter === cat} onClick={() => setFilter(cat)}>{cat}</Pill>)}
      </div>

      <Card c={c}>
        {shown.length === 0 && <EmptyState c={c} icon={Receipt} text="No expenses in this category." />}
        {shown.map((e, i) => {
          const meta = CAT_META[e.category] || {};
          const Icon = meta.icon || MoreHorizontal;
          return (
            <div key={e.id} className="flex items-center gap-3 py-3" style={{ borderTop: i > 0 ? `1px solid ${c.border}` : "none" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: (meta.color || "#999") + "22" }}>
                <Icon size={17} color={meta.color || "#999"} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: c.ink }}>
                  {e.note}
                  {e.recurring && <Repeat size={11} color={c.inkMuted} />}
                </p>
                <p className="text-[10px]" style={{ color: c.inkMuted }}>{e.category} · {e.date} · {e.member}</p>
              </div>
              <p className="text-xs font-extrabold" style={{ color: c.ink }}>−{fmt(e.amount)}</p>
              <button onClick={() => onDelete(e.id)} className="ml-1"><Trash2 size={14} color={c.inkMuted} /></button>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
