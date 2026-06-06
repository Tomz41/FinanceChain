import { useEffect, useState } from "react";
import api from "../api/client";
import { StatusBadge } from "../components/StatusBadge";
import { Transaction } from "../types";
import { formatDate, formatMoney } from "../utils/format";

interface VerifyResult {
  valid: boolean;
  onChain?: Record<string, unknown>;
}

export function BlockchainPage() {
  const [records, setRecords] = useState<Transaction[]>([]);
  const [verifyMsg, setVerifyMsg] = useState<Record<string, string>>({});

  const load = () => {
    api.get("/blockchain/records").then((r) => setRecords(r.data));
  };

  useEffect(() => {
    load();
  }, []);

  const handleVerify = async (id: string) => {
    try {
      const { data } = await api.get(`/blockchain/records/${id}`);
      const verification = data.chainVerification as VerifyResult | null;
      if (!verification) {
        setVerifyMsg((m) => ({
          ...m,
          [id]: "Запись ещё не зафиксирована в блокчейне",
        }));
      } else if (verification.valid) {
        setVerifyMsg((m) => ({
          ...m,
          [id]: "Запись подтверждена в блокчейне",
        }));
      } else {
        setVerifyMsg((m) => ({
          ...m,
          [id]: "Данные не совпадают с блокчейном",
        }));
      }
    } catch {
      setVerifyMsg((m) => ({ ...m, [id]: "Ошибка проверки" }));
    }
  };

  const handleRetry = async (id: string) => {
    await api.post(`/blockchain/retry/${id}`);
    load();
    setVerifyMsg((m) => ({ ...m, [id]: "Повторная фиксация выполнена" }));
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">Блокчейн-записи</h1>
      <p className="text-slate-500">
        Проверка фиксации финансовых операций в локальной сети Hardhat
      </p>

      <div className="mt-6 space-y-4">
        {records.map((tx) => (
          <div
            key={tx.id}
            className="rounded-xl border bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">
                  {tx.type === "INCOME" ? "Доход" : "Расход"} · {tx.category} ·{" "}
                  {formatMoney(tx.amount)}
                </p>
                <p className="text-sm text-slate-500">
                  {formatDate(tx.operationDate)}
                </p>
              </div>
              <StatusBadge status={tx.blockchainStatus} />
            </div>

            <dl className="mt-3 space-y-1 text-xs">
              <div>
                <dt className="inline text-slate-500">operationHash: </dt>
                <dd className="inline break-all font-mono">
                  {tx.operationHash || "—"}
                </dd>
              </div>
              <div>
                <dt className="inline text-slate-500">transactionHash: </dt>
                <dd className="inline break-all font-mono">
                  {tx.blockchainTxHash || "—"}
                </dd>
              </div>
              {tx.chainIndex != null && (
                <div>
                  <dt className="inline text-slate-500">chainIndex: </dt>
                  <dd className="inline font-mono">{tx.chainIndex}</dd>
                </div>
              )}
            </dl>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => handleVerify(tx.id)}
                className="rounded-lg border px-3 py-1 text-sm hover:bg-slate-50"
              >
                Проверить
              </button>
              {(tx.blockchainStatus === "FAILED" ||
                tx.blockchainStatus === "PENDING") && (
                <button
                  onClick={() => handleRetry(tx.id)}
                  className="rounded-lg bg-primary-600 px-3 py-1 text-sm text-white hover:bg-primary-700"
                >
                  Повторить фиксацию
                </button>
              )}
            </div>
            {verifyMsg[tx.id] && (
              <p className="mt-2 text-sm text-slate-600">{verifyMsg[tx.id]}</p>
            )}
          </div>
        ))}
        {records.length === 0 && (
          <p className="text-slate-500">Нет операций для отображения</p>
        )}
      </div>
    </div>
  );
}
