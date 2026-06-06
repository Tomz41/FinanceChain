import * as fs from "fs";
import * as path from "path";
import app from "./app";
import { config } from "./config";
import { initBlockchain } from "./services/blockchainService";

async function waitForDeployment(maxAttempts = 60): Promise<void> {
  const filePath = path.join(config.sharedDir, "deployment.json");
  for (let i = 0; i < maxAttempts; i++) {
    if (fs.existsSync(filePath)) {
      console.log("Deployment file found");
      return;
    }
    console.log(`Waiting for deployment... (${i + 1}/${maxAttempts})`);
    await new Promise((r) => setTimeout(r, 2000));
  }
  console.warn("Deployment file not found, using env CONTRACT_ADDRESS");
}

async function main() {
  await waitForDeployment();
  await initBlockchain();

  app.listen(config.port, () => {
    console.log(`Backend listening on port ${config.port}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
