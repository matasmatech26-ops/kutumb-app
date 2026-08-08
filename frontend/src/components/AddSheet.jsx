import React, { useState } from "react";
import { X } from "lucide-react";
import { CAT_META, INCOME_META, INVEST_META } from "../theme.js";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function AddSheet({ c, onClose, member, memberOptions, accounts, addExpense, addIncome, addInvestment }) {
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Groceries");
  const [source, setSource] = useState("Salary");
  const [invType, setInvType] = useState("SIP");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayISO());
  const [recurring, setRecurring] = useState(false);
  const [account, setAccount] = useState(accounts[0]?.name || "");
  const [selectedMember, setSelectedMember] = useState(member);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    setSaving(true);
    try {
      if (type === "expense") await addExpense({ category, amount: amt, date, note: note || category, recurring, member: selectedMember });
      if (type === "income") await addIncome({ source, amount: amt, date, account, member: selectedMember });
      if (type === "investment") await addInvestment({ type: invType, name: note || invType, invested: amt, current: amt, date, member: selectedMember });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: "rgba(0,0,0,0.45)" }} onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl p-5 pb-8 max-h-[90vh] overflow-y-auto" style={{ background: c.surface }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold" style={{ color: c.ink, fontFamily: "Poppins, sans-serif" }}>Quick add</h3>
          <button onClick={onClose}><X size={18} color={c.inkMuted} /></button>
        </div>

        <div className="flex gap-2 mb-4">
          {["expense", "income", "investment"].map((t) => (
            <button key={t} onClick={() => setType(t)}
              className="flex-1 py-2 rounded-xl text-xs font-bold capitalize"
              style={{ background: type === t ? c.primary : c.surfaceAlt, color: type === t ? "#fff" : c.inkMuted }}>
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Amount (₹)</label>
            <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0"
              className="w-full mt-1 px-3 py-2.5 rounded-xl text-sm font-bold outline-none"
              style={{ background: c.surfaceAlt, color: c.ink }} />
          </div>

          {type === "expense" && (
            <div>
              <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }}>
                {Object.keys(CAT_META).map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
          )}
          {type === "income" && (
            <div>
              <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Source</label>
              <select value={source} onChange={(e) => setSource(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }}>
                {Object.keys(INCOME_META).map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
          )}
          {type === "investment" && (
            <div>
              <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Type</label>
              <select value={invType} onChange={(e) => setInvType(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }}>
                {Object.keys(INVEST_META).map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
          )}

          {memberOptions.length > 0 && (
            <div>
              <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Family member</label>
              <select value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }}>
                {memberOptions.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          )}

          {type !== "investment" && (
            <div>
              <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>{type === "income" ? "Account" : "Note"}</label>
              {type === "income" ? (
                accounts.length > 0 ? (
                  <select value={account} onChange={(e) => setAccount(e.target.value)}
                    className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }}>
                    {accounts.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                ) : (
                  <input value={account} onChange={(e) => setAccount(e.target.value)} placeholder="e.g. HDFC Bank"
                    className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }} />
                )
              ) : (
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. BigBasket order"
                  className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }} />
              )}
            </div>
          )}
          {type === "investment" && (
            <div>
              <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Fund / asset name</label>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Axis Bluechip Fund"
                className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }} />
            </div>
          )}

          <div>
            <label className="text-[10px] font-semibold" style={{ color: c.inkMuted }}>Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="w-full mt-1 px-3 py-2.5 rounded-xl text-xs font-semibold outline-none" style={{ background: c.surfaceAlt, color: c.ink }} />
          </div>

          {type === "expense" && (
            <button onClick={() => setRecurring((r) => !r)} className="flex items-center gap-2 text-xs font-semibold" style={{ color: c.inkMuted }}>
              <span className="w-4 h-4 rounded-md flex items-center justify-center" style={{ background: recurring ? c.primary : c.surfaceAlt }}>
                {recurring && <span className="w-2 h-2 rounded-sm bg-white" />}
              </span>
              Mark as recurring
            </button>
          )}

          <button onClick={handleSave} disabled={saving}
            className="w-full py-3 rounded-2xl text-sm font-bold text-white mt-1 disabled:opacity-60"
            style={{ background: `linear-gradient(135deg, ${c.accent}, ${c.primary})` }}>
            {saving ? "Saving…" : `Save ${type}`}
          </button>
        </div>
      </div>
    </div>
  );
}
