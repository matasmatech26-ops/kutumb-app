import React, { useState } from "react";
import { Sun, Moon, Bell, Download, Wallet, UserPlus, X } from "lucide-react";
import { Card, SectionTitle, InsightCard, SavingsDial } from "../components/ui.jsx";
import { CAT_META, ACCOUNT_META, fmt } from "../theme.js";
import { Sparkles } from "lucide-react";

export default function ReportsScreen({ c, dark, setDark, data, user, exportCSV }) {
  const s = data.summary || { pieData: [], totalIncome: 0, totalExpense: 0, savingsRate: 0 };
  const pieData = s.pieData.map((d) => ({ ...d, color: CAT_META[d.name]?.color || "#999" }));
  const total = pieData.reduce((sum, d) => sum + d.value, 0);
  const top = [...pieData].sort((a, b) => b.value - a.value)[0];
  const dueSoonTotal = data.bills.reduce((sum, b) => sum + b.amount, 0);
  const initial = (user?.familyName || "F").trim().charAt(0).toUpperCase();

  const [newMember, setNewMember] = useState("");
  const [addingMember, setAddingMember] = useState(false);

  async function handleAddMember(e) {
    e.preventDefault();
    const name = newMember.trim();
    if (!name) return;
    setAddingMember(true);
    try {
      await data.addMember(name);
      setNewMember("");
    } finally {
      setAddingMember(false);
    }
  }

  return (
    <div>
      <h2 className="text-xl font-extrabold my-3" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>Reports & Profile</h2>

      {/* Profile card */}
      <Card c={c} className="mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-extrabold" style={{ background: c.primary }}>{initial}</div>
          <div className="flex-1">
            <p className="text-sm font-extrabold" style={{ color: c.ink }}>{user?.familyName || "My Family"}</p>
            <p className="text-[11px]" style={{ color: c.inkMuted }}>
              {user?.city ? `${user.city} · ` : ""}{data.members.length} family member{data.members.length === 1 ? "" : "s"} · {user?.currency === "INR" ? "₹ INR" : user?.currency || "₹ INR"}
            </p>
          </div>
          <button onClick={() => setDark((d) => !d)} className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: c.surfaceAlt }}>
            {dark ? <Sun size={15} color={c.accent} /> : <Moon size={15} color={c.inkMuted} />}
          </button>
        </div>
      </Card>

      {/* Family members */}
      <SectionTitle c={c}>Family members</SectionTitle>
      <Card c={c} className="mb-4">
        {data.members.length === 0 && (
          <p className="text-xs pb-3" style={{ color: c.inkMuted }}>
            No family members added yet — add everyone below so income, expenses and investments can be tagged to the right person.
          </p>
        )}
        <div className="flex flex-col gap-2 mb-3">
          {data.members.map((m, i) => (
            <div key={m.id} className="flex items-center justify-between py-1.5" style={{ borderTop: i > 0 ? `1px solid ${c.border}` : "none" }}>
              <span className="text-xs font-semibold" style={{ color: c.ink }}>{m.name}</span>
              <button onClick={() => data.deleteMember(m.id)} title="Remove member">
                <X size={14} color={c.inkMuted} />
              </button>
            </div>
          ))}
        </div>
        <form onSubmit={handleAddMember} className="flex gap-2">
          <input value={newMember} onChange={(e) => setNewMember(e.target.value)} placeholder="e.g. Priya"
            className="flex-1 px-3 py-2 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }} />
          <button type="submit" disabled={addingMember || !newMember.trim()}
            className="px-3 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 disabled:opacity-60"
            style={{ background: c.primary }}>
            <UserPlus size={13} /> Add
          </button>
        </form>
      </Card>

      {/* Insights */}
      <SectionTitle c={c}>Insights</SectionTitle>
      <div className="flex flex-col gap-2 mb-4">
        {top && (
          <InsightCard c={c} tone={c.dangerSoft} textTone={c.danger} icon={Sparkles}
            text={`${top.name} is your biggest expense category this month at ${fmt(top.value)}.`} />
        )}
        <InsightCard c={c} tone={c.primarySoft} textTone={c.primary} icon={Sparkles}
          text={s.savingsRate >= 20
            ? `Great job — your savings rate is ${s.savingsRate.toFixed(0)}%, above the 20% goal.`
            : `Your savings rate is ${s.savingsRate.toFixed(0)}%. Aim for 20% or more for healthy family finances.`} />
        {data.bills.length > 0 && (
          <InsightCard c={c} tone={c.accentSoft} textTone={c.accent} icon={Sparkles}
            text={`${data.bills.length} bill${data.bills.length > 1 ? "s are" : " is"} due soon, totalling ${fmt(dueSoonTotal)}.`} />
        )}
      </div>

      {/* Category-wise spending */}
      <SectionTitle c={c}>Category-wise spending</SectionTitle>
      <Card c={c} className="mb-4">
        {pieData.length === 0 ? (
          <p className="text-xs py-4 text-center" style={{ color: c.inkMuted }}>No expenses yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {pieData.map((d) => (
              <div key={d.name}>
                <div className="flex justify-between text-[11px] mb-1">
                  <span style={{ color: c.ink }} className="font-semibold">{d.name}</span>
                  <span style={{ color: c.inkMuted }}>{fmt(d.value)} · {total ? ((d.value / total) * 100).toFixed(0) : 0}%</span>
                </div>
                <div className="h-1.5 rounded-full" style={{ background: c.surfaceAlt }}>
                  <div className="h-1.5 rounded-full" style={{ width: `${total ? (d.value / total) * 100 : 0}%`, background: d.color }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Savings rate */}
      <Card c={c} className="mb-4">
        <SectionTitle c={c}>Savings rate</SectionTitle>
        <div className="flex items-center gap-4">
          <SavingsDial c={c} rate={s.savingsRate} />
          <div className="text-[11px] flex-1" style={{ color: c.inkMuted }}>
            You saved <span className="font-bold" style={{ color: c.ink }}>{fmt(s.netSavings)}</span> out of {fmt(s.totalIncome)} earned this month. Aim for 20–30% for healthy family finances.
          </div>
        </div>
      </Card>

      {/* EMI & Bills */}
      <SectionTitle c={c}>EMI & loans</SectionTitle>
      <div className="flex flex-col gap-2.5 mb-4">
        {data.loans.length === 0 && <p className="text-xs" style={{ color: c.inkMuted }}>No loans on file.</p>}
        {data.loans.map((l) => {
          const pctPaid = ((l.principal - l.outstanding) / l.principal) * 100;
          return (
            <Card c={c} key={l.id}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold" style={{ color: c.ink }}>{l.name}</p>
                  <p className="text-[10px]" style={{ color: c.inkMuted }}>{l.bank} · due on {l.dueDay}th · {l.tenureLeft} left</p>
                </div>
                <p className="text-xs font-extrabold" style={{ color: c.danger }}>{fmt(l.emi)}/mo</p>
              </div>
              <div className="h-1.5 rounded-full mt-2.5" style={{ background: c.surfaceAlt }}>
                <div className="h-1.5 rounded-full" style={{ width: `${pctPaid}%`, background: c.primary }} />
              </div>
              <p className="text-[10px] mt-1" style={{ color: c.inkMuted }}>Outstanding {fmt(l.outstanding)} of {fmt(l.principal)}</p>
            </Card>
          );
        })}
      </div>

      {/* Upcoming bills */}
      <SectionTitle c={c}>Upcoming bills</SectionTitle>
      <Card c={c} className="mb-4">
        {data.bills.length === 0 && <p className="text-xs py-2" style={{ color: c.inkMuted }}>No upcoming bills.</p>}
        {data.bills.map((b, i) => (
          <div key={b.id} className="flex items-center justify-between py-2" style={{ borderTop: i > 0 ? `1px solid ${c.border}` : "none" }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: c.accentSoft }}>
                <Bell size={13} color={c.accent} />
              </div>
              <div>
                <p className="text-xs font-semibold" style={{ color: c.ink }}>{b.name}</p>
                <p className="text-[10px]" style={{ color: c.inkMuted }}>Due in {b.dueIn}</p>
              </div>
            </div>
            <p className="text-xs font-bold" style={{ color: c.ink }}>{fmt(b.amount)}</p>
          </div>
        ))}
      </Card>

      {/* Accounts / wallets */}
      <SectionTitle c={c}>Accounts & wallets</SectionTitle>
      <Card c={c} className="mb-4">
        {data.accounts.length === 0 && <p className="text-xs py-2" style={{ color: c.inkMuted }}>No accounts on file.</p>}
        {data.accounts.map((a, i) => {
          const Icon = ACCOUNT_META[a.type] || Wallet;
          return (
            <div key={a.id} className="flex items-center justify-between py-2" style={{ borderTop: i > 0 ? `1px solid ${c.border}` : "none" }}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: c.infoSoft }}>
                  <Icon size={14} color={c.info} />
                </div>
                <div>
                  <p className="text-xs font-semibold" style={{ color: c.ink }}>{a.name}</p>
                  <p className="text-[10px]" style={{ color: c.inkMuted }}>{a.type}</p>
                </div>
              </div>
              <p className="text-xs font-bold" style={{ color: c.ink }}>{fmt(a.balance)}</p>
            </div>
          );
        })}
      </Card>

      {/* Export */}
      <button onClick={exportCSV}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-bold mb-4"
        style={{ background: c.surfaceAlt, color: c.ink, border: `1px solid ${c.border}` }}>
        <Download size={14} /> Export expenses as CSV
      </button>

      <p className="text-center text-[10px] pb-2" style={{ color: c.inkMuted }}>Kutumb · Family Finance Manager · All amounts in ₹ INR</p>
    </div>
  );
}
