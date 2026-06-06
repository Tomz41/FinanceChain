import { Response } from "express";
import { TransactionType } from "@prisma/client";
import { AuthRequest } from "../middleware/auth";
import * as transactionService from "../services/transactionService";

export async function list(req: AuthRequest, res: Response) {
  const type = req.query.type as TransactionType | undefined;
  const category = req.query.category as string | undefined;
  const data = await transactionService.listTransactions(req.user!.userId, {
    type,
    category,
  });
  res.json(data);
}

export async function getOne(req: AuthRequest, res: Response) {
  const data = await transactionService.getTransaction(
    req.user!.userId,
    req.params.id
  );
  res.json(data);
}

export async function create(req: AuthRequest, res: Response) {
  const data = await transactionService.createTransaction(
    req.user!.userId,
    req.body
  );
  res.status(201).json(data);
}

export async function remove(req: AuthRequest, res: Response) {
  const data = await transactionService.deleteTransaction(
    req.user!.userId,
    req.params.id
  );
  res.json(data);
}
