#!/bin/sh
set -e

echo "Waiting for PostgreSQL..."
for i in $(seq 1 30); do
  if npx prisma migrate deploy 2>/dev/null; then
    break
  fi
  echo "Database not ready, retrying..."
  sleep 3
done

echo "Running migrations..."
npx prisma migrate deploy

echo "Running seed..."
npx prisma db seed || true

echo "Starting server..."
exec node dist/index.js
