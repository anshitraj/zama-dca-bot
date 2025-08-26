import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  await prisma.batch.createMany({
    data: [
      { txHash: "0xseed1", sumUSDC: "250000000", wethOut: "1000000000000000000", blockNumber: 1, timestamp: 1 },
      { txHash: "0xseed2", sumUSDC: "310000000", wethOut: "1200000000000000000", blockNumber: 2, timestamp: 2 }
    ],
    skipDuplicates: true
  });
}
main().then(()=>process.exit(0));
