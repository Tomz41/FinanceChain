export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  databaseUrl: process.env.DATABASE_URL || "",
  blockchainRpcUrl:
    process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:8545",
  deployerPrivateKey:
    process.env.DEPLOYER_PRIVATE_KEY ||
    "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
  contractAddress: process.env.CONTRACT_ADDRESS || "",
  sharedDir: process.env.SHARED_DIR || "/shared",
  corsOrigin: process.env.CORS_ORIGIN || "*",
};
