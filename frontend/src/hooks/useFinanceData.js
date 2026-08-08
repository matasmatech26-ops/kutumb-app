import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";

// Central data hook: fetches everything the app screens need from the API
// and exposes mutation helpers that write through the backend and refresh
// local state, mirroring the shape the original mockup used for its local
// (in-memory) state so the screens barely had to change.
export function useFinanceData(member) {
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

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const [m, a, i, e, inv, l, b, s] = await Promise.all([
        api.members(), api.accounts(), api.incomes(), api.expenses(),
        api.investments(), api.loans(), api.bills(), api.summary(member),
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
  }, [member]);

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

  return {
    members, accounts, incomes, expenses, investments, loans, bills, summary,
    loading, error, refresh,
    addIncome, addExpense, addInvestment, deleteIncome, deleteExpense,
  };
}
