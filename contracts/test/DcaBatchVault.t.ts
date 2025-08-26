import { expect } from "chai";
import { ethers } from "hardhat";

describe("DcaBatchVault", () => {
  it("deploys", async () => {
    const [a] = await ethers.getSigners();
    const USDC = "0x0000000000000000000000000000000000000001";
    const WETH = "0x0000000000000000000000000000000000000002";
    const ROUTER = "0x0000000000000000000000000000000000000003";
    const F = await ethers.getContractFactory("DcaBatchVault");
    const c = await F.deploy(USDC, WETH, ROUTER);
    await c.deployed();
    expect(c.address).to.properAddress;
  });
});
