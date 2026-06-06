# FinanceChain — Блокчейн-приложение для управления финансами

Учебное веб-приложение для учёта личных и корпоративных финансов с фиксацией операций в локальной блокчейн-сети Hardhat.

## Описание

Пользователь может регистрироваться, вести учёт доходов и расходов, просматривать аналитику и отчёты. При создании операции backend сохраняет данные в PostgreSQL и пытается зафиксировать техническую запись в смарт-контракте `FinanceRegistry` (без персональных данных — только id, хэш и сумма).

## Стек технологий

| Слой | Технологии |
|------|------------|
| Frontend | React, TypeScript, Vite, React Router, Axios, ethers.js, Tailwind CSS, Recharts |
| Backend | Node.js, TypeScript, Express, Prisma, JWT, bcrypt, ethers.js |
| Database | PostgreSQL 16 |
| Blockchain | Hardhat, Solidity 0.8.24 |
| DevOps | Docker, Docker Compose, Nginx |

## Архитектура

```
┌─────────────┐     /api      ┌─────────────┐     Prisma    ┌──────────────┐
│  Frontend   │ ────────────► │   Backend   │ ───────────►│  PostgreSQL  │
│  (Nginx)    │               │  (Express)  │             │  (database)  │
└─────────────┘               └──────┬──────┘             └──────────────┘
                                     │ ethers.js
                                     ▼
                              ┌─────────────┐
                              │  Hardhat    │
                              │  Node       │
                              │ (blockchain)│
                              └─────────────┘
```

### Сервисы Docker Compose

| Сервис | Порт | Описание |
|--------|------|----------|
| `frontend` | 5173 → 80 | SPA + прокси `/api` на backend |
| `backend` | 3000 | REST API |
| `database` | 5432 (internal) | PostgreSQL |
| `blockchain` | 8545 | Hardhat node + deploy контракта |

Общий volume `blockchain-shared` хранит `deployment.json` (адрес и ABI контракта).

## Быстрый старт

### Требования

- Docker Desktop (рекомендуется WSL2 backend на Windows)
- 4+ ГБ свободной RAM

### Запуск одной командой

```bash
cd Diplom
docker compose up --build
```

После успешного старта:

- **Приложение:** http://localhost:5173
- **API:** http://localhost:3000/api
- **Hardhat RPC:** http://localhost:8545

Первый запуск может занять 3–5 минут (сборка образов, миграции, деплой контракта).

## Тестовые аккаунты

| Email | Пароль | Роль |
|-------|--------|------|
| admin@example.com | admin123 | ADMIN |
| user@example.com | user123 | USER |

После seed в системе уже есть демонстрационные операции.

## Страницы приложения

| URL | Описание |
|-----|----------|
| `/login` | Вход |
| `/register` | Регистрация |
| `/dashboard` | Главная панель, статистика |
| `/transactions` | Список операций с фильтрами |
| `/transactions/new` | Создание операции |
| `/analytics` | Аналитика и графики |
| `/reports` | Отчёты за период, экспорт CSV/JSON |
| `/profile` | Профиль пользователя |
| `/blockchain` | Блокчейн-записи и проверка |
| `/admin` | Админ-панель (только ADMIN) |

## REST API

### Auth
- `POST /api/auth/register` — регистрация
- `POST /api/auth/login` — вход
- `GET /api/auth/me` — текущий пользователь + статистика

### Transactions
- `GET /api/transactions?type=&category=` — список
- `POST /api/transactions` — создать
- `GET /api/transactions/:id` — одна операция
- `DELETE /api/transactions/:id` — удалить

### Analytics
- `GET /api/analytics/summary`
- `GET /api/analytics/by-category`
- `GET /api/analytics/recent`

### Reports
- `GET /api/reports?from=YYYY-MM-DD&to=YYYY-MM-DD`
- `GET /api/reports/export?from=&to=&format=csv|json`

### Blockchain
- `GET /api/blockchain/records`
- `GET /api/blockchain/records/:operationId`
- `POST /api/blockchain/retry/:operationId`

### Admin (JWT + роль ADMIN)
- `GET /api/admin/users`
- `GET /api/admin/statistics`
- `GET /api/admin/transactions`

## Смарт-контракт FinanceRegistry.sol

Расположение: `blockchain/contracts/FinanceRegistry.sol`

**Структура `FinancialRecord`:**
- `operationId` — UUID операции из БД
- `userId` — UUID пользователя (не email/ФИО)
- `amount` — сумма в копейках (uint256)
- `operationType` — `INCOME` или `EXPENSE`
- `operationHash` — SHA-256 хэш данных операции
- `timestamp` — Unix timestamp даты операции

**Функции:**
- `addRecord(...)` — добавить запись
- `getRecord(index)` — прочитать запись
- `getRecordsCount()` — количество записей
- Событие `RecordAdded`

## Схема базы данных (Prisma)

### User
- id, email, passwordHash, fullName, role (USER|ADMIN), createdAt, updatedAt

### Transaction
- id, userId, type, amount, category, description, operationDate
- operationHash, blockchainTxHash, blockchainStatus (PENDING|CONFIRMED|FAILED)
- chainIndex, createdAt, updatedAt

### AuditLog
- id, userId, action, entity, entityId, createdAt

## Структура проекта

```
Diplom/
├── docker-compose.yml
├── README.md
├── frontend/          # React SPA
├── backend/           # Express API + Prisma
└── blockchain/        # Hardhat + Solidity
```

## Локальная разработка (без Docker)

```bash
# Blockchain
cd blockchain && npm install && npx hardhat node
# В другом терминале:
npx hardhat run scripts/deploy.ts --network localhost

# Backend
cd backend && npm install
cp ../.env.example .env  # настроить DATABASE_URL на localhost
npx prisma migrate deploy && npx prisma db seed
npm run dev

# Frontend
cd frontend && npm install && npm run dev
```

## Возможные проблемы

| Проблема | Решение |
|----------|---------|
| Порт 5173 или 3000 занят | Остановите другие сервисы или измените порты в `docker-compose.yml` |
| Backend не стартует | Проверьте логи: `docker compose logs backend` |
| blockchainStatus = FAILED | Убедитесь, что сервис `blockchain` healthy; нажмите «Повторить фиксацию» на `/blockchain` |
| Пустая БД после пересборки | `docker compose down -v` удалит volumes; при следующем `up` seed выполнится снова |
| Кириллица в пути Windows | Используйте Docker Desktop с WSL2; при ошибках клонируйте проект в путь без кириллицы |
| Долгий первый build | Нормально — скачиваются образы Node и PostgreSQL |

## Лицензия

Учебный проект для дипломной работы.
