import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import * as reportService from "../services/reportService";

export async function getReport(req: AuthRequest, res: Response) {
  const from = req.query.from as string;
  const to = req.query.to as string;
  if (!from || !to) {
    res.status(400).json({ message: "from and to query params required" });
    return;
  }
  const data = await reportService.getReport(req.user!.userId, from, to);
  res.json(data);
}

export async function exportReport(req: AuthRequest, res: Response) {
  const from = req.query.from as string;
  const to = req.query.to as string;
  const format = (req.query.format as string) || "json";
  if (!from || !to) {
    res.status(400).json({ message: "from and to query params required" });
    return;
  }

  const report = await reportService.getReport(req.user!.userId, from, to);

  if (format === "csv") {
    const csv = reportService.exportReportCsv(report);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="report-${from}-${to}.csv"`
    );
    res.send(csv);
    return;
  }

  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="report-${from}-${to}.json"`
  );
  res.json(report);
}
