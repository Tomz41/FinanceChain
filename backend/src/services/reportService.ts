import { TransactionType } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { transactionToDto } from "../utils/hash";

function parseDateRange(from: string, to: string) {
  const fromDate = new Date(from);
  const toDate = new Date(to);
  toDate.setHours(23, 59, 59, 999);

  if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
    throw Object.assign(new Error("Invalid date range"), { status: 400 });
  }

  return { fromDate, toDate };
}

export async function getReport(
  userId: string,
  from: string,
  to: string
) {
  const { fromDate, toDate } = parseDateRange(from, to);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      operationDate: { gte: fromDate, lte: toDate },
    },
    orderBy: { operationDate: "desc" },
  });

  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of transactions) {
    const amount = Number(tx.amount);
    if (tx.type === TransactionType.INCOME) totalIncome += amount;
    else totalExpense += amount;
  }

  return {
    period: { from, to },
    operationsCount: transactions.length,
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    transactions: transactions.map(transactionToDto),
  };
}

export function exportReportCsv(report: Awaited<ReturnType<typeof getReport>>) {
  const header =
    "id,type,amount,category,description,operationDate,blockchainStatus\n";
  const rows = report.transactions
    .map(
      (t) =>
        `${t.id},${t.type},${t.amount},${t.category},"${(t.description || "").replace(/"/g, '""')}",${t.operationDate},${t.blockchainStatus}`
    )
    .join("\n");

  return header + rows;
}
