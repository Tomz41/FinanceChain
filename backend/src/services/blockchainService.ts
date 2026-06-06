import * as fs from "fs";
import * as path from "path";
import { ethers, Contract } from "ethers";
import { Transaction, TransactionType } from "@prisma/client";
import { config } from "../config";
import registryAbi from "../contracts/FinanceRegistry.json";

let contract: Contract | null = null;
let provider: ethers.JsonRpcProvider | null = null;
let wallet: ethers.Wallet | null = null;

export function loadDeploymentFromShared(): {
  address: string;
  abi: unknown[];
} | null {
  const filePath = path.join(config.sharedDir, "deployment.json");
  if (!fs.existsSync(filePath)) return null;
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  return { address: data.address, abi: data.abi };
}

export async function initBlockchain(): Promise<void> {
  const deployment = loadDeploymentFromShared();
  const address = deployment?.address || config.contractAddress;
  const abi = deployment?.abi || registryAbi;

  if (!address) {
    console.warn("Contract address not set — blockchain features disabled");
    return;
  }

  provider = new ethers.JsonRpcProvider(config.blockchainRpcUrl);
  wallet = new ethers.Wallet(config.deployerPrivateKey, provider);
  contract = new ethers.Contract(address, abi as ethers.InterfaceAbi, wallet);
  console.log("Blockchain connected, contract:", address);
}

export function isBlockchainReady(): boolean {
  return contract !== null && provider !== null;
}

function amountToChain(amount: number | string): bigint {
  return BigInt(Math.round(Number(amount) * 100));
}

export async function registerOnChain(tx: Transaction): Promise<{
  txHash: string;
  chainIndex: number;
}> {
  if (!contract) {
    throw new Error("Blockchain not initialized");
  }

  const timestamp = Math.floor(tx.operationDate.getTime() / 1000);
  const response = await contract.addRecord(
    tx.id,
    tx.userId,
    amountToChain(Number(tx.amount)),
    tx.type,
    tx.operationHash || "",
    timestamp
  );

  const receipt = await response.wait();
  const count = await contract.getRecordsCount();
  const chainIndex = Number(count) - 1;

  return {
    txHash: receipt.hash,
    chainIndex,
  };
}

export async function verifyOnChain(
  chainIndex: number,
  expected: {
    operationId: string;
    userId: string;
    amount: number;
    type: TransactionType;
    operationHash: string;
    operationDate: Date;
  }
): Promise<{ valid: boolean; onChain?: Record<string, unknown> }> {
  if (!contract) {
    return { valid: false };
  }

  try {
    const record = await contract.getRecord(chainIndex);
    const onChainHash = record[4] as string;
    const valid =
      record[0] === expected.operationId &&
      record[1] === expected.userId &&
      onChainHash === expected.operationHash;

    return {
      valid,
      onChain: {
        operationId: record[0],
        userId: record[1],
        amount: Number(record[2]) / 100,
        operationType: record[3],
        operationHash: record[4],
        timestamp: Number(record[5]),
      },
    };
  } catch {
    return { valid: false };
  }
}

export async function getChainRecordsCount(): Promise<number> {
  if (!contract) return 0;
  const count = await contract.getRecordsCount();
  return Number(count);
}
