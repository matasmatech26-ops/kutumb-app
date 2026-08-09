import React from "react";
import { ArrowUpRight, ArrowDownRight, TrendingUp, Trash2 } from "lucide-react";
import { Card, SectionTitle, EmptyState } from "../components/ui.jsx";
import { INVEST_META, fmt } from "../theme.js";

export default function InvestScreen({ c, investments, totalInvested, totalCurrent, onDelete }) {
  const gain = totalCurrent - totalInvested;
  const gainPct = totalInvested > 0 ? (gain / totalInvested) * 100 : 0;
  const byType = {};
  investments.forEach((inv) => {
    byType[inv.type] = byType[inv.type] || { invested: 0, current: 0, items: [] };
    byType[inv.type].invested += inv.invested;
    byType[inv.type].current += inv.current;
    byType[inv.type].items.push(inv);
  });

  return (
    <div>
      <h2 className="text-xl font-extrabold my-3" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>Investments</h2>
      <Card c={c} className="mb-4">
        <p className="text-[11px] font-medium" style={{ color: c.inkMuted }}>Portfolio value</p>
        <p className="text-2xl font-extrabold mt-0.5" style={{ color: c.ink }}>{fmt(totalCurrent)}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"
            style={{ background: gain >= 0 ? c.primarySoft : c.dangerSoft, color: gain >= 0 ? c.primary : c.danger }}>
            {gain >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {fmt(Math.abs(gain))} ({gainPct.toFixed(1)}%)
          </span>
          <span className="text-[11px]" style={{ color: c.inkMuted }}>invested {fmt(totalInvested)}</span>
        </div>
      </Card>

      <SectionTitle c={c}>By type</SectionTitle>
      {investments.length === 0 && <EmptyState c={c} icon={TrendingUp} text="No investments logged yet. Tap + to add one." />}
      <div className="flex flex-col gap-3">
        {Object.entries(byType).map(([type, d]) => {
          const meta = INVEST_META[type] || {};
          const Icon = meta.icon || TrendingUp;
          const g = d.current - d.invested;
          const gp = d.invested > 0 ? (g / d.invested) * 100 : 0;
          return (
            <Card c={c} key={type}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: (meta.color || "#999") + "22" }}>
                  <Icon size={18} color={meta.color || "#999"} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold" style={{ color: c.ink }}>{type}</p>
                  <p className="text-[10px]" style={{ color: c.inkMuted }}>{d.items.length} holding{d.items.length > 1 ? "s" : ""}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-extrabold" style={{ color: c.ink }}>{fmt(d.current)}</p>
                  <p className="text-[10px] font-bold" style={{ color: g >= 0 ? c.primary : c.danger }}>
                    {g >= 0 ? "+" : ""}{gp.toFixed(1)}%
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-2">
                {d.items.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between text-[11px] pt-2" style={{ borderTop: `1px dashed ${c.border}` }}>
                    <span style={{ color: c.inkMuted }}>{inv.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold" style={{ color: c.ink }}>{fmt(inv.current)}</span>
                      <button onClick={() => onDelete(inv.id)} title="Remove holding">
                        <Trash2 size={12} color={c.inkMuted} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
