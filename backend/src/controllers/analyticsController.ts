import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import * as analyticsService from "../services/analyticsService";

export async function summary(req: AuthRequest, res: Response) {
  const data = await analyticsService.getSummary(req.user!.userId);
  res.json(data);
}

export async function byCategory(req: AuthRequest, res: Response) {
  const data = await analyticsService.getByCategory(req.user!.userId);
  res.json(data);
}

export async function recent(req: AuthRequest, res: Response) {
  const data = await analyticsService.getRecent(req.user!.userId);
  res.json(data);
}
