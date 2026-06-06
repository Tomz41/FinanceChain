#!/bin/sh
set -e

SHARED_DIR="${SHARED_DIR:-/shared}"
mkdir -p "$SHARED_DIR"

echo "Starting Hardhat node..."
npx hardhat node --hostname 0.0.0.0 &
NODE_PID=$!

echo "Waiting for RPC on port 8545..."
for i in $(seq 1 60); do
  if wget -qO- --post-data='{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}' \
    --header='Content-Type: application/json' \
    http://127.0.0.1:8545 2>/dev/null | grep -q result; then
    echo "RPC is ready"
    break
  fi
  if [ "$i" -eq 60 ]; then
    echo "RPC failed to start"
    exit 1
  fi
  sleep 1
done

sleep 2

if [ ! -f "$SHARED_DIR/deployment.json" ]; then
  echo "Deploying FinanceRegistry..."
  SHARED_DIR="$SHARED_DIR" npx hardhat run scripts/deploy.ts --network localhost
else
  echo "Deployment already exists, skipping deploy"
fi

wait $NODE_PID
