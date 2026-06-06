import { useState } from "react";
import api from "../api/client";
import { Transaction } from "../types";
import { formatDate, formatMoney } from "../utils/format";

interface Report {
  period: { from: string; to: string };
  operationsCount: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactions: Transaction[];
}

export function ReportsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date();
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  const [from, setFrom] = useState(monthAgo.toISOString().slice(0, 10));
  const [to, setTo] = useState(today);
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);

  const loadReport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/reports", { params: { from, to } });
      setReport(data);
    } finally {
      setLoading(false);
    }
  };

  const download = (format: "csv" | "json") => {
    const url = `/api/reports/export?from=${from}&to=${to}&format=${format}`;
    const token = localStorage.getItem("token");
    fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.blob())
      .then((blob) => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `report-${from}-${to}.${format}`;
        a.click();
      });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Отчёты</h1>

      <div className="mt-6 flex flex-wrap items-end gap-4 rounded-xl border bg-white p-4 shadow-sm">
        <div>
          <label className="block text-sm font-medium">С</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1 rounded-lg border px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">По</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 rounded-lg border px-3 py-2"
          />
        </div>
        <button
          onClick={loadReport}
          disabled={loading}
          className="rounded-lg bg-primary-600 px-4 py-2 text-white hover:bg-primary-700 disabled:opacity-50"
        >
          {loading ? "Загрузка..." : "Сформировать"}
        </button>
        {report && (
          <>
            <button
              onClick={() => download("json")}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50"
            >
              Скачать JSON
            </button>
            <button
              onClick={() => download("csv")}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50"
            >
              Скачать CSV
            </button>
          </>
        )}
      </div>

      {report && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border bg-white p-4">
              <p className="text-sm text-slate-500">Операций</p>
              <p className="text-xl font-bold">{report.operationsCount}</p>
            </div>
            <div className="rounded-xl border bg-emerald-50 p-4">
              <p className="text-sm text-slate-500">Доходы</p>
              <p className="text-xl font-bold text-emerald-700">
                {formatMoney(report.totalIncome)}
              </p>
            </div>
            <div className="rounded-xl border bg-red-50 p-4">
              <p className="text-sm text-slate-500">Расходы</p>
              <p className="text-xl font-bold text-red-700">
                {formatMoney(report.totalExpense)}
              </p>
            </div>
            <div className="rounded-xl border bg-white p-4">
              <p className="text-sm text-slate-500">Баланс за период</p>
              <p className="text-xl font-bold">{formatMoney(report.balance)}</p>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="p-3">Дата</th>
                  <th className="p-3">Тип</th>
                  <th className="p-3">Категория</th>
                  <th className="p-3">Сумма</th>
                  <th className="p-3">Описание</th>
                </tr>
              </thead>
              <tbody>
                {report.transactions.map((tx) => (
                  <tr key={tx.id} className="border-b">
                    <td className="p-3">{formatDate(tx.operationDate)}</td>
                    <td className="p-3">{tx.type === "INCOME" ? "Доход" : "Расход"}</td>
                    <td className="p-3">{tx.category}</td>
                    <td className="p-3">{formatMoney(tx.amount)}</td>
                    <td className="p-3">{tx.description || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
