import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { StatCard } from "../components/StatCard";
import { StatusBadge } from "../components/StatusBadge";
import { Transaction } from "../types";
import { formatDate, formatMoney } from "../utils/format";

export function DashboardPage() {
  const { user, stats } = useAuth();
  const [recent, setRecent] = useState<Transaction[]>([]);

  useEffect(() => {
    api.get("/analytics/recent").then((r) => setRecent(r.data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">Главная панель</h1>
      <p className="text-slate-500">
        Добро пожаловать, {user?.fullName}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Баланс" value={formatMoney(stats?.balance ?? 0)} />
        <StatCard
          title="Доходы"
          value={formatMoney(stats?.totalIncome ?? 0)}
          variant="income"
        />
        <StatCard
          title="Расходы"
          value={formatMoney(stats?.totalExpense ?? 0)}
          variant="expense"
        />
        <StatCard
          title="Операций"
          value={stats?.operationsCount ?? 0}
        />
      </div>

      <div className="mt-8 flex gap-3">
        <Link
          to="/transactions/new"
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
        >
          + Новая операция
        </Link>
        <Link
          to="/analytics"
          className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50"
        >
          Аналитика
        </Link>
      </div>

      <div className="mt-8 rounded-xl border bg-white p-4 shadow-sm">
        <h2 className="font-semibold">Последние операции</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2 pr-4">Дата</th>
                <th className="pb-2 pr-4">Тип</th>
                <th className="pb-2 pr-4">Категория</th>
                <th className="pb-2 pr-4">Сумма</th>
                <th className="pb-2">Блокчейн</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((tx) => (
                <tr key={tx.id} className="border-b border-slate-50">
                  <td className="py-2 pr-4">{formatDate(tx.operationDate)}</td>
                  <td className="py-2 pr-4">
                    {tx.type === "INCOME" ? "Доход" : "Расход"}
                  </td>
                  <td className="py-2 pr-4">{tx.category}</td>
                  <td
                    className={`py-2 pr-4 font-medium ${
                      tx.type === "INCOME" ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {tx.type === "INCOME" ? "+" : "-"}
                    {formatMoney(tx.amount)}
                  </td>
                  <td className="py-2">
                    <StatusBadge status={tx.blockchainStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
