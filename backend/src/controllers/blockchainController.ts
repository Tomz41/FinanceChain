import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { transactionToDto } from "../utils/hash";
import * as transactionService from "../services/transactionService";
import { verifyOnChain } from "../services/blockchainService";

export async function listRecords(req: AuthRequest, res: Response) {
  const transactions = await prisma.transaction.findMany({
    where: { userId: req.user!.userId },
    orderBy: { operationDate: "desc" },
  });
  res.json(
    transactions.map((t) => ({
      ...transactionToDto(t),
      operationHash: t.operationHash,
      blockchainTxHash: t.blockchainTxHash,
      blockchainStatus: t.blockchainStatus,
      chainIndex: t.chainIndex,
    }))
  );
}

export async function getRecord(req: AuthRequest, res: Response) {
  const tx = await prisma.transaction.findFirst({
    where: { id: req.params.operationId, userId: req.user!.userId },
  });
  if (!tx) {
    res.status(404).json({ message: "Transaction not found" });
    return;
  }

  let chainVerification = null;
  if (tx.chainIndex !== null && tx.chainIndex !== undefined) {
    chainVerification = await verifyOnChain(tx.chainIndex, {
      operationId: tx.id,
      userId: tx.userId,
      amount: Number(tx.amount),
      type: tx.type,
      operationHash: tx.operationHash || "",
      operationDate: tx.operationDate,
    });
  }

  res.json({
    ...transactionToDto(tx),
    chainVerification,
  });
}

export async function retry(req: AuthRequest, res: Response) {
  const data = await transactionService.retryBlockchain(
    req.user!.userId,
    req.params.operationId
  );
  res.json(data);
}
