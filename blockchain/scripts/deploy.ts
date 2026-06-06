import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const FinanceRegistry = await ethers.getContractFactory("FinanceRegistry");
  const contract = await FinanceRegistry.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  const artifactPath = path.join(
    __dirname,
    "../artifacts/contracts/FinanceRegistry.sol/FinanceRegistry.json"
  );
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));

  const deployment = {
    address,
    abi: artifact.abi,
    chainId: 31337,
    deployedAt: new Date().toISOString(),
  };

  const sharedDir = process.env.SHARED_DIR || "/shared";
  if (!fs.existsSync(sharedDir)) {
    fs.mkdirSync(sharedDir, { recursive: true });
  }

  const outPath = path.join(sharedDir, "deployment.json");
  fs.writeFileSync(outPath, JSON.stringify(deployment, null, 2));
  console.log("FinanceRegistry deployed to:", address);
  console.log("Deployment saved to:", outPath);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
