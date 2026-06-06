import { useEffect, useState } from "react";
import api from "../api/client";
import { formatMoney } from "../utils/format";

interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  transactionsCount: number;
  totalIncome: number;
  totalExpense: number;
}

interface SystemStats {
  usersCount: number;
  transactionsCount: number;
  totalIncome: number;
  totalExpense: number;
  systemBalance: number;
}

interface AdminTransaction {
  id: string;
  type: string;
  amount: number;
  category: string;
  userEmail: string;
  userFullName: string;
  operationDate: string;
}

export function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);

  useEffect(() => {
    Promise.all([
      api.get("/admin/users"),
      api.get("/admin/statistics"),
      api.get("/admin/transactions"),
    ]).then(([u, s, t]) => {
      setUsers(u.data);
      setStats(s.data);
      setTransactions(t.data);
    });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Админ-панель</h1>

      {stats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-slate-500">Пользователей</p>
            <p className="text-xl font-bold">{stats.usersCount}</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-slate-500">Операций</p>
            <p className="text-xl font-bold">{stats.transactionsCount}</p>
          </div>
          <div className="rounded-xl border bg-emerald-50 p-4">
            <p className="text-sm text-slate-500">Доходы (система)</p>
            <p className="text-xl font-bold">{formatMoney(stats.totalIncome)}</p>
          </div>
          <div className="rounded-xl border bg-red-50 p-4">
            <p className="text-sm text-slate-500">Расходы (система)</p>
            <p className="text-xl font-bold">{formatMoney(stats.totalExpense)}</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-slate-500">Баланс системы</p>
            <p className="text-xl font-bold">{formatMoney(stats.systemBalance)}</p>
          </div>
        </div>
      )}

      <div className="mt-8 rounded-xl border bg-white p-4 shadow-sm">
        <h2 className="font-semibold">Пользователи</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="p-2">Email</th>
                <th className="p-2">Имя</th>
                <th className="p-2">Роль</th>
                <th className="p-2">Операций</th>
                <th className="p-2">Доходы</th>
                <th className="p-2">Расходы</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b">
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">{u.fullName}</td>
                  <td className="p-2">{u.role}</td>
                  <td className="p-2">{u.transactionsCount}</td>
                  <td className="p-2">{formatMoney(u.totalIncome)}</td>
                  <td className="p-2">{formatMoney(u.totalExpense)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8 rounded-xl border bg-white p-4 shadow-sm">
        <h2 className="font-semibold">Последние операции (все пользователи)</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="p-2">Пользователь</th>
                <th className="p-2">Тип</th>
                <th className="p-2">Категория</th>
                <th className="p-2">Сумма</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b">
                  <td className="p-2">{tx.userFullName}</td>
                  <td className="p-2">{tx.type === "INCOME" ? "Доход" : "Расход"}</td>
                  <td className="p-2">{tx.category}</td>
                  <td className="p-2">{formatMoney(tx.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
