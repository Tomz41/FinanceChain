import { TransactionType } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { transactionToDto } from "../utils/hash";

export async function getSummary(userId: string) {
  const transactions = await prisma.transaction.findMany({
    where: { userId },
  });

  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of transactions) {
    const amount = Number(tx.amount);
    if (tx.type === TransactionType.INCOME) totalIncome += amount;
    else totalExpense += amount;
  }

  return {
    balance: totalIncome - totalExpense,
    totalIncome,
    totalExpense,
    operationsCount: transactions.length,
  };
}

export async function getByCategory(userId: string) {
  const transactions = await prisma.transaction.findMany({
    where: { userId },
  });

  const expenses: Record<string, number> = {};
  const incomes: Record<string, number> = {};

  for (const tx of transactions) {
    const amount = Number(tx.amount);
    if (tx.type === TransactionType.INCOME) {
      incomes[tx.category] = (incomes[tx.category] || 0) + amount;
    } else {
      expenses[tx.category] = (expenses[tx.category] || 0) + amount;
    }
  }

  return {
    expenses: Object.entries(expenses).map(([category, total]) => ({
      category,
      total,
    })),
    incomes: Object.entries(incomes).map(([category, total]) => ({
      category,
      total,
    })),
  };
}

export async function getRecent(userId: string, limit = 5) {
  const transactions = await prisma.transaction.findMany({
    where: { userId },
    orderBy: { operationDate: "desc" },
    take: limit,
  });
  return transactions.map(transactionToDto);
}
