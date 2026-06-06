export type Role = "USER" | "ADMIN";
export type TransactionType = "INCOME" | "EXPENSE";
export type BlockchainStatus = "PENDING" | "CONFIRMED" | "FAILED";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  createdAt?: string;
}

export interface Stats {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  operationsCount: number;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  category: string;
  description?: string | null;
  operationDate: string;
  operationHash?: string | null;
  blockchainTxHash?: string | null;
  blockchainStatus: BlockchainStatus;
  chainIndex?: number | null;
  createdAt?: string;
}

export const CATEGORIES = [
  "Зарплата",
  "Бизнес",
  "Инвестиции",
  "Еда",
  "Транспорт",
  "Жилье",
  "Развлечения",
  "Образование",
  "Здоровье",
  "Прочее",
] as const;
