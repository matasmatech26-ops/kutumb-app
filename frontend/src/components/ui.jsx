import React from "react";

export function Card({ c, children, style, className = "" }) {
  return (
    <div
      className={`rounded-3xl p-4 ${className}`}
      style={{ background: c.surface, boxShadow: c.shadow, border: `1px solid ${c.border}`, ...style }}
    >
      {children}
    </div>
  );
}

export function Pill({ c, active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors"
      style={{
        background: active ? c.primary : c.surfaceAlt,
        color: active ? "#fff" : c.inkMuted,
      }}
    >
      {children}
    </button>
  );
}

export function SectionTitle({ c, children, action }) {
  return (
    <div className="flex items-center justify-between mb-3 mt-1">
      <h3 className="text-[15px] font-bold" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>
        {children}
      </h3>
      {action}
    </div>
  );
}

/* Signature element: a hand-drawn-feeling "savings dial" — rangoli-inspired
   radial dial with tick marks and a gradient arc, center readout. */
export function SavingsDial({ c, rate }) {
  const r = 54, cx = 64, cy = 64;
  const circumference = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, rate || 0));
  const offset = circumference * (1 - pct / 100);
  const ticks = Array.from({ length: 24 });
  return (
    <div className="relative w-32 h-32 shrink-0">
      <svg width="128" height="128" viewBox="0 0 128 128">
        {ticks.map((_, i) => {
          const angle = (i / 24) * 2 * Math.PI - Math.PI / 2;
          const inner = 60, outer = i % 6 === 0 ? 52 : 56;
          const x1 = cx + inner * Math.cos(angle), y1 = cy + inner * Math.sin(angle);
          const x2 = cx + outer * Math.cos(angle), y2 = cy + outer * Math.sin(angle);
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={c.border} strokeWidth={i % 6 === 0 ? 2 : 1} strokeLinecap="round" />
          );
        })}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={c.surfaceAlt} strokeWidth="9" />
        <defs>
          <linearGradient id="dialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c.accent} />
            <stop offset="100%" stopColor={c.primary} />
          </linearGradient>
        </defs>
        <circle
          cx={cx} cy={cy} r={r} fill="none" stroke="url(#dialGrad)" strokeWidth="9"
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-extrabold" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>
          {pct.toFixed(0)}%
        </span>
        <span className="text-[10px] font-medium" style={{ color: c.inkMuted }}>saved</span>
      </div>
    </div>
  );
}

export function EmptyState({ c, icon: Icon, text }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-2" style={{ color: c.inkMuted }}>
      <Icon size={28} strokeWidth={1.5} />
      <p className="text-xs">{text}</p>
    </div>
  );
}

export function NavBtn({ c, icon: Icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl flex-1"
      style={{ background: active ? c.primarySoft : "transparent" }}>
      <Icon size={19} color={active ? c.primary : c.inkMuted} strokeWidth={active ? 2.4 : 2} />
      <span className="text-[10px] font-semibold" style={{ color: active ? c.primary : c.inkMuted }}>{label}</span>
    </button>
  );
}

export function Row({ c, label, value, icon: Icon, tone, bold }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: c.inkMuted }}>
        <Icon size={13} color={tone} /> {label}
      </span>
      <span className={`text-sm ${bold ? "font-extrabold" : "font-bold"}`} style={{ color: bold ? tone : c.ink }}>{value}</span>
    </div>
  );
}

export function QuickStat({ c, label, value, icon: Icon, onClick }) {
  return (
    <button onClick={onClick} className="rounded-2xl p-3 text-left" style={{ background: c.surface, border: `1px solid ${c.border}` }}>
      <Icon size={15} color={c.accent} />
      <p className="text-[10px] mt-1.5" style={{ color: c.inkMuted }}>{label}</p>
      <p className="text-xs font-extrabold mt-0.5" style={{ color: c.ink }}>{value}</p>
    </button>
  );
}

export function InsightCard({ c, tone, textTone, text, icon: Icon }) {
  const Ico = Icon;
  return (
    <div className="rounded-2xl px-3.5 py-3 flex items-start gap-2" style={{ background: tone }}>
      <Ico size={14} color={textTone} className="mt-0.5 shrink-0" />
      <p className="text-[11px] font-medium leading-snug" style={{ color: textTone }}>{text}</p>
    </div>
  );
}
