import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { asyncHandler } from "../middleware/errorHandler";
import {
  registerSchema,
  loginSchema,
  createTransactionSchema,
} from "../validators/schemas";
import * as authController from "../controllers/authController";
import * as transactionController from "../controllers/transactionController";
import * as analyticsController from "../controllers/analyticsController";
import * as reportController from "../controllers/reportController";
import * as blockchainController from "../controllers/blockchainController";
import * as adminController from "../controllers/adminController";

const router = Router();

// Auth
router.post(
  "/auth/register",
  validateBody(registerSchema),
  asyncHandler(authController.register)
);
router.post(
  "/auth/login",
  validateBody(loginSchema),
  asyncHandler(authController.login)
);
router.get("/auth/me", authenticate, asyncHandler(authController.me));

// Transactions
router.get(
  "/transactions",
  authenticate,
  asyncHandler(transactionController.list)
);
router.post(
  "/transactions",
  authenticate,
  validateBody(createTransactionSchema),
  asyncHandler(transactionController.create)
);
router.get(
  "/transactions/:id",
  authenticate,
  asyncHandler(transactionController.getOne)
);
router.delete(
  "/transactions/:id",
  authenticate,
  asyncHandler(transactionController.remove)
);

// Analytics
router.get(
  "/analytics/summary",
  authenticate,
  asyncHandler(analyticsController.summary)
);
router.get(
  "/analytics/by-category",
  authenticate,
  asyncHandler(analyticsController.byCategory)
);
router.get(
  "/analytics/recent",
  authenticate,
  asyncHandler(analyticsController.recent)
);

// Reports
router.get("/reports", authenticate, asyncHandler(reportController.getReport));
router.get(
  "/reports/export",
  authenticate,
  asyncHandler(reportController.exportReport)
);

// Blockchain
router.get(
  "/blockchain/records",
  authenticate,
  asyncHandler(blockchainController.listRecords)
);
router.get(
  "/blockchain/records/:operationId",
  authenticate,
  asyncHandler(blockchainController.getRecord)
);
router.post(
  "/blockchain/retry/:operationId",
  authenticate,
  asyncHandler(blockchainController.retry)
);

// Admin
router.get(
  "/admin/users",
  authenticate,
  requireAdmin,
  asyncHandler(adminController.users)
);
router.get(
  "/admin/statistics",
  authenticate,
  requireAdmin,
  asyncHandler(adminController.statistics)
);
router.get(
  "/admin/transactions",
  authenticate,
  requireAdmin,
  asyncHandler(adminController.transactions)
);

export default router;
