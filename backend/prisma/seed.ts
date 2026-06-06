import { PrismaClient, Role, TransactionType, BlockchainStatus } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.user.deleteMany();

  const passwordHashAdmin = await bcrypt.hash("admin123", 10);
  const passwordHashUser = await bcrypt.hash("user123", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@example.com",
      passwordHash: passwordHashAdmin,
      fullName: "Администратор Системы",
      role: Role.ADMIN,
    },
  });

  const user = await prisma.user.create({
    data: {
      email: "user@example.com",
      passwordHash: passwordHashUser,
      fullName: "Иван Петров",
      role: Role.USER,
    },
  });

  const seedTransactions = [
    { userId: user.id, type: TransactionType.INCOME, amount: 120000, category: "Зарплата", description: "Зарплата за месяц", daysAgo: 30 },
    { userId: user.id, type: TransactionType.INCOME, amount: 15000, category: "Бизнес", description: "Фриланс проект", daysAgo: 20 },
    { userId: user.id, type: TransactionType.EXPENSE, amount: 4500, category: "Еда", description: "Продукты", daysAgo: 15 },
    { userId: user.id, type: TransactionType.EXPENSE, amount: 1200, category: "Транспорт", description: "Метро и такси", daysAgo: 14 },
    { userId: user.id, type: TransactionType.EXPENSE, amount: 25000, category: "Жилье", description: "Аренда квартиры", daysAgo: 10 },
    { userId: user.id, type: TransactionType.EXPENSE, amount: 3500, category: "Развлечения", description: "Кино и ресторан", daysAgo: 7 },
    { userId: user.id, type: TransactionType.INCOME, amount: 8000, category: "Инвестиции", description: "Дивиденды", daysAgo: 5 },
    { userId: user.id, type: TransactionType.EXPENSE, amount: 2000, category: "Здоровье", description: "Аптека", daysAgo: 3 },
    { userId: user.id, type: TransactionType.EXPENSE, amount: 5000, category: "Образование", description: "Онлайн-курс", daysAgo: 2 },
    { userId: user.id, type: TransactionType.EXPENSE, amount: 800, category: "Прочее", description: "Мелкие покупки", daysAgo: 1 },
    { userId: admin.id, type: TransactionType.INCOME, amount: 200000, category: "Зарплата", description: "Админ зарплата", daysAgo: 25 },
    { userId: admin.id, type: TransactionType.EXPENSE, amount: 3000, category: "Транспорт", description: "Командировка", daysAgo: 12 },
  ];

  for (const item of seedTransactions) {
    const operationDate = new Date();
    operationDate.setDate(operationDate.getDate() - item.daysAgo);

    await prisma.transaction.create({
      data: {
        userId: item.userId,
        type: item.type,
        amount: item.amount,
        category: item.category,
        description: item.description,
        operationDate,
        operationHash: `seed-${item.userId}-${item.amount}-${item.daysAgo}`,
        blockchainStatus: BlockchainStatus.CONFIRMED,
        blockchainTxHash: `0xseed${item.daysAgo.toString().padStart(4, "0")}`,
      },
    });
  }

  await prisma.auditLog.createMany({
    data: [
      { userId: admin.id, action: "SEED", entity: "System", entityId: "init" },
      { userId: user.id, action: "SEED", entity: "System", entityId: "init" },
    ],
  });

  console.log("Seed completed:");
  console.log("  admin@example.com / admin123 (ADMIN)");
  console.log("  user@example.com / user123 (USER)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
