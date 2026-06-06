import { TransactionType } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { transactionToDto } from "../utils/hash";

export async function listUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { transactions: true } },
      transactions: true,
    },
  });

  return users.map((u) => {
    let income = 0;
    let expense = 0;
    for (const tx of u.transactions) {
      const amount = Number(tx.amount);
      if (tx.type === TransactionType.INCOME) income += amount;
      else expense += amount;
    }
    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      createdAt: u.createdAt,
      transactionsCount: u._count.transactions,
      totalIncome: income,
      totalExpense: expense,
    };
  });
}

export async function getSystemStatistics() {
  const [usersCount, transactionsCount, transactions] = await Promise.all([
    prisma.user.count(),
    prisma.transaction.count(),
    prisma.transaction.findMany(),
  ]);

  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of transactions) {
    const amount = Number(tx.amount);
    if (tx.type === TransactionType.INCOME) totalIncome += amount;
    else totalExpense += amount;
  }

  return {
    usersCount,
    transactionsCount,
    totalIncome,
    totalExpense,
    systemBalance: totalIncome - totalExpense,
  };
}

export async function listAllTransactions(limit = 20) {
  const transactions = await prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: {
      user: { select: { email: true, fullName: true } },
    },
  });

  return transactions.map((t) => ({
    ...transactionToDto(t),
    userEmail: t.user.email,
    userFullName: t.user.fullName,
  }));
}
