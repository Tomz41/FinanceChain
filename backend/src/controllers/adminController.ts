import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import * as adminService from "../services/adminService";

export async function users(req: AuthRequest, res: Response) {
  const data = await adminService.listUsers();
  res.json(data);
}

export async function statistics(req: AuthRequest, res: Response) {
  const data = await adminService.getSystemStatistics();
  res.json(data);
}

export async function transactions(req: AuthRequest, res: Response) {
  const data = await adminService.listAllTransactions();
  res.json(data);
}
