import bcrypt from "bcrypt";
import { Role } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { signToken } from "../utils/jwt";
import { logAudit } from "./auditService";

const SALT_ROUNDS = 10;

export async function registerUser(data: {
  email: string;
  password: string;
  fullName: string;
}) {
  const existing = await prisma.user.findUnique({
    where: { email: data.email.toLowerCase() },
  });
  if (existing) {
    throw Object.assign(new Error("Email already registered"), { status: 409 });
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      email: data.email.toLowerCase(),
      passwordHash,
      fullName: data.fullName,
      role: Role.USER,
    },
  });

  await logAudit(user.id, "REGISTER", "User", user.id);

  const token = signToken({
    userId: user.id,
    role: user.role,
    email: user.email,
  });

  return { user: sanitizeUser(user), token };
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
  if (!user) {
    throw Object.assign(new Error("Invalid credentials"), { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw Object.assign(new Error("Invalid credentials"), { status: 401 });
  }

  await logAudit(user.id, "LOGIN", "User", user.id);

  const token = signToken({
    userId: user.id,
    role: user.role,
    email: user.email,
  });

  return { user: sanitizeUser(user), token };
}

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw Object.assign(new Error("User not found"), { status: 404 });
  }
  return sanitizeUser(user);
}

function sanitizeUser(user: {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    createdAt: user.createdAt,
  };
}
