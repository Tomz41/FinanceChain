import { z } from "zod";
import { CATEGORIES } from "../constants/categories";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(2),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createTransactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.number().positive(),
  category: z.enum(CATEGORIES as unknown as [string, ...string[]]),
  description: z.string().optional(),
  operationDate: z.string(),
});
