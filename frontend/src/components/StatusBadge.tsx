import { BlockchainStatus } from "../types";

const styles: Record<BlockchainStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-red-100 text-red-800",
};

const labels: Record<BlockchainStatus, string> = {
  PENDING: "Ожидание",
  CONFIRMED: "Подтверждено",
  FAILED: "Ошибка",
};

export function StatusBadge({ status }: { status: BlockchainStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
