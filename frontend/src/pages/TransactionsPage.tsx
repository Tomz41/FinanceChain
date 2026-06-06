import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { StatusBadge } from "../components/StatusBadge";
import { CATEGORIES, Transaction, TransactionType } from "../types";
import { formatDate, formatMoney } from "../utils/format";

export function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [typeFilter, setTypeFilter] = useState<TransactionType | "">("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const load = () => {
    const params: Record<string, string> = {};
    if (typeFilter) params.type = typeFilter;
    if (categoryFilter) params.category = categoryFilter;
    api.get("/transactions", { params }).then((r) => setTransactions(r.data));
  };

  useEffect(() => {
    load();
  }, [typeFilter, categoryFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm("Удалить операцию?")) return;
    await api.delete(`/transactions/${id}`);
    load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Операции</h1>
        <Link
          to="/transactions/new"
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-700"
        >
          + Добавить
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as TransactionType | "")}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="">Все типы</option>
          <option value="INCOME">Доход</option>
          <option value="EXPENSE">Расход</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="">Все категории</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-left text-slate-500">
              <th className="p-3">Дата</th>
              <th className="p-3">Тип</th>
              <th className="p-3">Категория</th>
              <th className="p-3">Описание</th>
              <th className="p-3">Сумма</th>
              <th className="p-3">Блокчейн</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} className="border-b">
                <td className="p-3">{formatDate(tx.operationDate)}</td>
                <td className="p-3">
                  {tx.type === "INCOME" ? "Доход" : "Расход"}
                </td>
                <td className="p-3">{tx.category}</td>
                <td className="p-3 max-w-xs truncate">{tx.description || "—"}</td>
                <td
                  className={`p-3 font-medium ${
                    tx.type === "INCOME" ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {formatMoney(tx.amount)}
                </td>
                <td className="p-3">
                  <StatusBadge status={tx.blockchainStatus} />
                </td>
                <td className="p-3">
                  <button
                    onClick={() => handleDelete(tx.id)}
                    className="text-red-600 hover:underline"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {transactions.length === 0 && (
          <p className="p-6 text-center text-slate-500">Операций не найдено</p>
        )}
      </div>
    </div>
  );
}
