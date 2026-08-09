import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";

// Central data hook: fetches everything the app screens need from the API
// and exposes mutation helpers that write through the backend and refresh
// local state, mirroring the shape the original mockup used for its local
// (in-memory) state so the screens barely had to change.
// `month` is a "YYYY-MM" string (or "all" / undefined for all-time).
export function useFinanceData(member, month) {
  const [members, setMembers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [loans, setLoans] = useState([]);
  const [bills, setBills] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const filters = { member, month };

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const [m, a, i, e, inv, l, b, s] = await Promise.all([
        api.members(), api.accounts(), api.incomes(filters), api.expenses(filters),
        api.investments(filters), api.loans(), api.bills(), api.summary(filters),
      ]);
      setMembers(m.members);
      setAccounts(a.accounts);
      setIncomes(i.incomes);
      setExpenses(e.expenses);
      setInvestments(inv.investments);
      setLoans(l.loans);
      setBills(b.bills);
      setSummary(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [member, month]);

  useEffect(() => {
    setLoading(true);
    refresh();
  }, [refresh]);

  async function addIncome(entry) {
    await api.addIncome(entry);
    await refresh();
  }
  async function addExpense(entry) {
    await api.addExpense(entry);
    await refresh();
  }
  async function addInvestment(entry) {
    await api.addInvestment(entry);
    await refresh();
  }
  async function deleteIncome(id) {
    await api.deleteIncome(id);
    await refresh();
  }
  async function deleteExpense(id) {
    await api.deleteExpense(id);
    await refresh();
  }
  async function deleteInvestment(id) {
    await api.deleteInvestment(id);
    await refresh();
  }
  async function addMember(name) {
    await api.addMember(name);
    await refresh();
  }
  async function deleteMember(id) {
    await api.deleteMember(id);
    await refresh();
  }

  return {
    members, accounts, incomes, expenses, investments, loans, bills, summary,
    loading, error, refresh,
    addIncome, addExpense, addInvestment, deleteIncome, deleteExpense, deleteInvestment,
    addMember, deleteMember,
  };
}
