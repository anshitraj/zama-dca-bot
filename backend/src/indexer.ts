/**
 * Indexer: connects to the vault, subscribes to events, and persists them.
 * Stores BatchSwapped (sumUSDC, wethOut) in Prisma SQLite.
 */
import { ethers } from "ethers";
import { PrismaClient } from "@prisma/client";
import vaultAbi from "./abi/DcaBatchVault.json";
import * as dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();

export function createIndexer() {
  const rpc = process.env.RPC_URL!;
  const vaultAddress = process.env.VAULT_ADDRESS!;
  const provider = new ethers.JsonRpcProvider(rpc);
  const vault = new ethers.Contract(vaultAddress, vaultAbi.abi, provider);

  // Scan for past IntentAdded events
  const scanPastEvents = async () => {
    try {
      console.log("[Indexer] Scanning for past IntentAdded events...");
      const currentBlock = await provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 500); // Scan last 500 blocks (Alchemy limit)
      
      const events = await vault.queryFilter("IntentAdded", fromBlock, currentBlock);
      console.log(`[Indexer] Found ${events.length} past IntentAdded events`);
      
      for (const event of events) {
        await onIntentAdded(event.args?.[0] || event.args?.user, event);
      }
    } catch (error) {
      console.error("[Indexer] Error scanning past events:", error);
    }
  };

  const onBatchSwapped = async (sumUSDC: bigint, wethOut: bigint, ev: any) => {
    const block = await provider.getBlock(ev.blockNumber);
    await prisma.batch.create({
      data: {
        txHash: ev.transactionHash,
        sumUSDC: sumUSDC.toString(),
        wethOut: wethOut.toString(),
        blockNumber: Number(ev.blockNumber),
        timestamp: Number(block?.timestamp || 0),
      },
    });
    await prisma.eventLog.create({
      data: {
        name: "BatchSwapped",
        txHash: ev.transactionHash,
        blockNumber: Number(ev.blockNumber),
        data: JSON.stringify({
          sumUSDC: sumUSDC.toString(),
          wethOut: wethOut.toString(),
        }),
      },
    });
    console.log("[Indexer] BatchSwapped stored:", ev.transactionHash);
  };

  const onBatchRequested = async (requestId: bigint, ev: any) => {
    await prisma.eventLog.create({
      data: {
        name: "BatchRequested",
        txHash: ev.transactionHash,
        blockNumber: Number(ev.blockNumber),
        data: JSON.stringify({ requestId: requestId.toString() }),
      },
    });
    console.log("[Indexer] BatchRequested stored:", requestId.toString());
  };

  const onIntentAdded = async (user: string, ev: any) => {
    await prisma.eventLog.create({
      data: {
        name: "IntentAdded",
        txHash: ev.transactionHash,
        blockNumber: Number(ev.blockNumber),
        data: JSON.stringify({ user }),
      },
    });
    console.log("[Indexer] IntentAdded stored:", user);
  };

  // Attach listeners
  vault.on("BatchSwapped", onBatchSwapped);
  vault.on("BatchRequested", onBatchRequested);
  vault.on("IntentAdded", onIntentAdded);

  // Scan for past events on startup
  scanPastEvents();

  console.log("[Indexer] listening on", vaultAddress);
  return { provider, vault };
}
