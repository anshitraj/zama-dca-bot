/**
 * Fastify API for Privacy DCA
 * - /health
 * - /vault/batches (recent batches)
 * - /vault/stream (ws) pushes BatchSwapped as JSON
 * - /vault/summary (aggregate stats)
 */
import Fastify from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import { PrismaClient } from "@prisma/client";
import { createIndexer } from "./indexer.js";
import * as dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();
const app = Fastify({ logger: false });

await app.register(cors, { origin: true });
await app.register(websocket);

const PORT = Number(process.env.PORT || 8787);

// start indexer
const { provider } = createIndexer();

// health
app.get("/health", async () => ({ ok: true }));

// list batches (paginated)
app.get("/vault/batches", async (req, res) => {
  const limit = Number((req.query as any).limit || 20);
  const rows = await prisma.batch.findMany({
    orderBy: { id: "desc" },
    take: Math.min(Math.max(limit, 1), 100)
  });
  return rows;
});

// summary stats
app.get("/vault/summary", async () => {
  const total = await prisma.batch.aggregate({
    _sum: { blockNumber: true },
    _count: { _all: true }
  });
  const latest = await prisma.batch.findFirst({ orderBy: { id: "desc" }});
  return {
    batches: total._count._all,
    lastBlock: latest?.blockNumber ?? null,
    lastTx: latest?.txHash ?? null
  };
});

// get pending intents count
app.get("/vault/pending-intents", async () => {
  const intentCount = await prisma.eventLog.count({
    where: { name: "IntentAdded" }
  });
  return { count: intentCount };
});

// web socket stream
app.get("/vault/stream", { websocket: true }, (conn/*, req*/) => {
  conn.socket.send(JSON.stringify({ type: "hello", t: Date.now() }));
  // naive poller to push last batch every 5s (or you can hook to indexer callbacks)
  const iv = setInterval(async () => {
    const latest = await prisma.batch.findFirst({ orderBy: { id: "desc" }});
    if (latest) conn.socket.send(JSON.stringify({ type: "batch", data: latest }));
  }, 5000);
  conn.socket.on("close", () => clearInterval(iv));
});

app.listen({ port: PORT, host: "0.0.0.0" })
  .then(() => console.log(`[API] listening on :${PORT}`))
  .catch((e) => { console.error(e); process.exit(1); });
