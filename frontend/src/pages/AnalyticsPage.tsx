import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/client";
import { StatCard } from "../components/StatCard";
import { Transaction } from "../types";
import { formatDate, formatMoney } from "../utils/format";

interface Summary {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  operationsCount: number;
}

interface CategoryData {
  expenses: { category: string; total: number }[];
  incomes: { category: string; total: number }[];
}

export function AnalyticsPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [byCategory, setByCategory] = useState<CategoryData | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);

  useEffect(() => {
    Promise.all([
      api.get("/analytics/summary"),
      api.get("/analytics/by-category"),
      api.get("/analytics/recent"),
    ]).then(([s, c, r]) => {
      setSummary(s.data);
      setByCategory(c.data);
      setRecent(r.data);
    });
  }, []);

  const expenseChart = byCategory?.expenses ?? [];
  const incomeChart = byCategory?.incomes ?? [];

  return (
    <div>
      <h1 className="text-2xl font-bold">Аналитика</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Баланс" value={formatMoney(summary?.balance ?? 0)} />
        <StatCard title="Доходы" value={formatMoney(summary?.totalIncome ?? 0)} variant="income" />
        <StatCard title="Расходы" value={formatMoney(summary?.totalExpense ?? 0)} variant="expense" />
        <StatCard title="Операций" value={summary?.operationsCount ?? 0} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <h2 className="font-semibold">Расходы по категориям</h2>
          <div className="mt-4 h-64">
            {expenseChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expenseChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: number) => formatMoney(v)} />
                  <Bar dataKey="total" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-500">Нет данных</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <h2 className="font-semibold">Доходы по категориям</h2>
          <div className="mt-4 h-64">
            {incomeChart.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incomeChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: number) => formatMoney(v)} />
                  <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-500">Нет данных</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-xl border bg-white p-4 shadow-sm">
        <h2 className="font-semibold">Последние 5 операций</h2>
        <table className="mt-4 w-full text-sm">
          <thead>
            <tr className="border-b text-left text-slate-500">
              <th className="pb-2">Дата</th>
              <th className="pb-2">Тип</th>
              <th className="pb-2">Категория</th>
              <th className="pb-2">Сумма</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((tx) => (
              <tr key={tx.id} className="border-b">
                <td className="py-2">{formatDate(tx.operationDate)}</td>
                <td className="py-2">{tx.type === "INCOME" ? "Доход" : "Расход"}</td>
                <td className="py-2">{tx.category}</td>
                <td className="py-2">{formatMoney(tx.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
