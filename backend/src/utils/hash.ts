import { createHash } from "crypto";
import { Transaction, TransactionType } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";

export function computeOperationHash(params: {
  id: string;
  userId: string;
  amount: Decimal | number | string;
  type: TransactionType;
  category: string;
  operationDate: Date;
  description?: string | null;
}): string {
  const amount =
    typeof params.amount === "object" && "toString" in params.amount
      ? params.amount.toString()
      : String(params.amount);

  const payload = [
    params.id,
    params.userId,
    amount,
    params.type,
    params.category,
    params.operationDate.toISOString(),
    params.description ?? "",
  ].join("|");

  return createHash("sha256").update(payload).digest("hex");
}

export function transactionToDto(tx: Transaction) {
  return {
    ...tx,
    amount: Number(tx.amount),
  };
}
