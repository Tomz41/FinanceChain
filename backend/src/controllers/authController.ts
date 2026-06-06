import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import * as authService from "../services/authService";
import { getBalanceStats } from "../services/transactionService";

export async function register(req: AuthRequest, res: Response) {
  const result = await authService.registerUser(req.body);
  res.status(201).json(result);
}

export async function login(req: AuthRequest, res: Response) {
  const result = await authService.loginUser(req.body.email, req.body.password);
  res.json(result);
}

export async function me(req: AuthRequest, res: Response) {
  const user = await authService.getUserById(req.user!.userId);
  const stats = await getBalanceStats(req.user!.userId);
  res.json({ user, stats });
}
