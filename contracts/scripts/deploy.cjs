// contracts/scripts/deploy.cjs
require("dotenv").config();
const hre = require("hardhat");

const DEFAULTS = {
  // these are Sepolia addresses; we’ll normalize them anyway
  USDC: process.env.USDC || "0x1c7d4b196cb0c7b01d743fbc6116a902379c7238",
  WETH: process.env.WETH || "0xfff9976782d46cc05630d1f6ebab18b2324d6b14",
  ROUTER: process.env.ROUTER || "0xee567fe1712faf6149d80da1e6934e354124cfe3",
};

function norm(addr) {
  return (addr || "").trim().toLowerCase(); // all-lowercase avoids checksum enforcement
}

async function main() {
  const USDC = norm(DEFAULTS.USDC);
  const WETH = norm(DEFAULTS.WETH);
  const ROUTER = norm(DEFAULTS.ROUTER);

  console.log("Deploying DcaBatchVault with:");
  console.log("  USDC  :", USDC);
  console.log("  WETH  :", WETH);
  console.log("  ROUTER:", ROUTER);

  const Factory = await hre.ethers.getContractFactory("DcaBatchVault");
  const vault = await Factory.deploy(USDC, WETH, ROUTER);
  await vault.waitForDeployment();

  const address = await vault.getAddress();
  console.log("\n✅ DcaBatchVault deployed at:", address);
  console.log(`🔗 https://sepolia.etherscan.io/address/${address}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
