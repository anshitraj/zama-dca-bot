/**
 * Keeper: calls tryProcessBatch() when either k >= THRESHOLD_K or elapsed >= MAX_DELAY_SEC.
 * Keeps calldata uniform; does not leak per-user info.
 */
import { ethers } from "ethers";
import * as dotenv from "dotenv";
import { z } from "zod";
import vaultAbi from "../../backend/src/abi/DcaBatchVault.json";
dotenv.config();

const Env = z.object({
  RPC_URL: z.string().url(),
  PRIVATE_KEY: z.string(),
  VAULT_ADDRESS: z.string(),
  CHECK_INTERVAL_MS: z.string().default("10000"),
  THRESHOLD_K: z.string().default("10"),
  MAX_DELAY_SEC: z.string().default("300"),
});
const env = Env.parse(process.env);

const provider = new ethers.JsonRpcProvider(env.RPC_URL);
const wallet = new ethers.Wallet(env.PRIVATE_KEY, provider);
const vault = new ethers.Contract(env.VAULT_ADDRESS, vaultAbi.abi, wallet);

async function checkAndPoke() {
  try {
    const count: bigint = await vault.pendingCount();
    const firstTs: bigint = await vault.firstIntentTimestamp();
    const now = Math.floor(Date.now() / 1000);

    const k = Number(count);
    const elapsed = firstTs === 0n ? 0 : now - Number(firstTs);

    if (k >= Number(env.THRESHOLD_K) || elapsed >= Number(env.MAX_DELAY_SEC)) {
      const tx = await vault.tryProcessBatch();
      console.log(`[Keeper] tryProcessBatch sent: ${tx.hash}`);
      await tx.wait();
    } else {
      console.log(`[Keeper] waiting... k=${k}, elapsed=${elapsed}s`);
    }
  } catch (e) {
    console.error("[Keeper] error:", e instanceof Error ? e.message : e);
  }
}

console.log("[Keeper] started");
setInterval(checkAndPoke, Number(env.CHECK_INTERVAL_MS));
await checkAndPoke();
