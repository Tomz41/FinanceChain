import { BlockchainStatus, TransactionType } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { CATEGORIES } from "../constants/categories";
import { computeOperationHash, transactionToDto } from "../utils/hash";
import { logAudit } from "./auditService";
import {
  isBlockchainReady,
  registerOnChain,
} from "./blockchainService";

export async function listTransactions(
  userId: string,
  filters: { type?: TransactionType; category?: string }
) {
  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      ...(filters.type && { type: filters.type }),
      ...(filters.category && { category: filters.category }),
    },
    orderBy: { operationDate: "desc" },
  });
  return transactions.map(transactionToDto);
}

export async function getTransaction(userId: string, id: string) {
  const tx = await prisma.transaction.findFirst({
    where: { id, userId },
  });
  if (!tx) {
    throw Object.assign(new Error("Transaction not found"), { status: 404 });
  }
  return transactionToDto(tx);
}

export async function createTransaction(
  userId: string,
  data: {
    type: TransactionType;
    amount: number;
    category: string;
    description?: string;
    operationDate: string;
  }
) {
  if (!CATEGORIES.includes(data.category as (typeof CATEGORIES)[number])) {
    throw Object.assign(new Error("Invalid category"), { status: 400 });
  }

  let transaction = await prisma.transaction.create({
    data: {
      userId,
      type: data.type,
      amount: data.amount,
      category: data.category,
      description: data.description,
      operationDate: new Date(data.operationDate),
      blockchainStatus: BlockchainStatus.PENDING,
    },
  });

  const operationHash = computeOperationHash({
    id: transaction.id,
    userId: transaction.userId,
    amount: transaction.amount,
    type: transaction.type,
    category: transaction.category,
    operationDate: transaction.operationDate,
    description: transaction.description,
  });

  transaction = await prisma.transaction.update({
    where: { id: transaction.id },
    data: { operationHash },
  });

  if (isBlockchainReady()) {
    try {
      const { txHash, chainIndex } = await registerOnChain(transaction);
      transaction = await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          blockchainTxHash: txHash,
          blockchainStatus: BlockchainStatus.CONFIRMED,
          chainIndex,
        },
      });
    } catch (err) {
      console.error("Blockchain registration failed:", err);
      transaction = await prisma.transaction.update({
        where: { id: transaction.id },
        data: { blockchainStatus: BlockchainStatus.FAILED },
      });
    }
  } else {
    transaction = await prisma.transaction.update({
      where: { id: transaction.id },
      data: { blockchainStatus: BlockchainStatus.FAILED },
    });
  }

  await logAudit(userId, "CREATE", "Transaction", transaction.id);

  return transactionToDto(transaction);
}

export async function deleteTransaction(userId: string, id: string) {
  const tx = await prisma.transaction.findFirst({
    where: { id, userId },
  });
  if (!tx) {
    throw Object.assign(new Error("Transaction not found"), { status: 404 });
  }
  await prisma.transaction.delete({ where: { id } });
  await logAudit(userId, "DELETE", "Transaction", id);
  return { success: true };
}

export async function retryBlockchain(userId: string, operationId: string) {
  const tx = await prisma.transaction.findFirst({
    where: { id: operationId, userId },
  });
  if (!tx) {
    throw Object.assign(new Error("Transaction not found"), { status: 404 });
  }

  if (
    tx.blockchainStatus === BlockchainStatus.CONFIRMED &&
    tx.blockchainTxHash
  ) {
    return transactionToDto(tx);
  }

  if (!isBlockchainReady()) {
    const updated = await prisma.transaction.update({
      where: { id: tx.id },
      data: { blockchainStatus: BlockchainStatus.FAILED },
    });
    return transactionToDto(updated);
  }

  try {
    const { txHash, chainIndex } = await registerOnChain(tx);
    const updated = await prisma.transaction.update({
      where: { id: tx.id },
      data: {
        blockchainTxHash: txHash,
        blockchainStatus: BlockchainStatus.CONFIRMED,
        chainIndex,
      },
    });
    await logAudit(userId, "BLOCKCHAIN_RETRY", "Transaction", tx.id);
    return transactionToDto(updated);
  } catch (err) {
    console.error("Blockchain retry failed:", err);
    const updated = await prisma.transaction.update({
      where: { id: tx.id },
      data: { blockchainStatus: BlockchainStatus.FAILED },
    });
    return transactionToDto(updated);
  }
}

export async function getBalanceStats(userId: string) {
  const transactions = await prisma.transaction.findMany({
    where: { userId },
  });

  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    const amount = Number(tx.amount);
    if (tx.type === TransactionType.INCOME) income += amount;
    else expense += amount;
  }

  return {
    balance: income - expense,
    totalIncome: income,
    totalExpense: expense,
    operationsCount: transactions.length,
  };
}
