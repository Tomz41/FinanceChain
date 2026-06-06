import { expect } from "chai";
import { ethers } from "hardhat";

describe("FinanceRegistry", function () {
  it("should add and retrieve a record", async function () {
    const FinanceRegistry = await ethers.getContractFactory("FinanceRegistry");
    const registry = await FinanceRegistry.deploy();
    await registry.waitForDeployment();

    const tx = await registry.addRecord(
      "op-1",
      "user-1",
      150000,
      "INCOME",
      "abc123hash",
      1700000000
    );
    await tx.wait();

    expect(await registry.getRecordsCount()).to.equal(1n);

    const record = await registry.getRecord(0);
    expect(record[0]).to.equal("op-1");
    expect(record[1]).to.equal("user-1");
    expect(record[2]).to.equal(150000n);
    expect(record[3]).to.equal("INCOME");
    expect(record[4]).to.equal("abc123hash");
    expect(record[5]).to.equal(1700000000n);
  });

  it("should increment records count", async function () {
    const FinanceRegistry = await ethers.getContractFactory("FinanceRegistry");
    const registry = await FinanceRegistry.deploy();
    await registry.waitForDeployment();

    await registry.addRecord("op-1", "u1", 100, "EXPENSE", "h1", 1);
    await registry.addRecord("op-2", "u1", 200, "INCOME", "h2", 2);

    expect(await registry.getRecordsCount()).to.equal(2n);
  });

  it("should revert for invalid index", async function () {
    const FinanceRegistry = await ethers.getContractFactory("FinanceRegistry");
    const registry = await FinanceRegistry.deploy();
    await registry.waitForDeployment();

    await expect(registry.getRecord(0)).to.be.revertedWith("Record not found");
  });
});
