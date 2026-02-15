import http from "node:http";
import type { Hex } from "viem";
import { config } from "./lib/config.js";
import { account } from "./lib/clients.js";
import { getActiveStrategyIds, STRATEGIES } from "./lib/strategies.js";
import {
  assessState,
  tryStartEpoch,
  tryFinalizeEpoch,
  type EpochState,
} from "./lib/epochManager.js";

// ============ State ============

let strategies: Hex[] = [];
let currentState: EpochState = "IDLE";
let lastPollTime = 0;
let consecutiveErrors = 0;
const MAX_BACKOFF_MS = 300_000; // 5 minutes

function getBackoffMs(): number {
  if (consecutiveErrors === 0) return 0;
  // 30s → 60s → 120s → 240s → 300s cap
  return Math.min(30_000 * Math.pow(2, consecutiveErrors - 1), MAX_BACKOFF_MS);
}

// ============ Health Server ============

const server = http.createServer((req, res) => {
  if (req.url === "/health" && req.method === "GET") {
    const healthy = consecutiveErrors < 10;
    const status = healthy ? 200 : 503;

    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: healthy ? "healthy" : "degraded",
        state: currentState,
        lastPollTime: new Date(lastPollTime).toISOString(),
        consecutiveErrors,
        account: account.address,
        strategies: strategies.length,
      })
    );
    return;
  }

  res.writeHead(404);
  res.end();
});

// ============ Main Loop ============

async function poll(): Promise<void> {
  const assessment = await assessState();
  currentState = assessment.state;
  lastPollTime = Date.now();

  console.log(`[poll] State: ${assessment.state} — ${assessment.detail}`);

  switch (assessment.state) {
    case "IDLE": {
      // Try to start a new epoch
      const started = await tryStartEpoch(strategies);
      if (started) {
        console.log("[poll] Epoch started successfully!");
      }
      break;
    }

    case "READY_TO_FINALIZE": {
      const finalized = await tryFinalizeEpoch(strategies);
      if (finalized) {
        console.log("[poll] Epoch finalized successfully!");
        // After finalization, try starting the next epoch immediately
        try {
          const started = await tryStartEpoch(strategies);
          if (started) {
            console.log("[poll] Next epoch started immediately after finalize!");
          }
        } catch (err) {
          console.log(
            "[poll] Could not start next epoch immediately:",
            err instanceof Error ? err.message : err
          );
        }
      }
      break;
    }

    case "EPOCH_ACTIVE": {
      // Nothing to do, just wait
      break;
    }
  }
}

async function main(): Promise<void> {
  console.log("=== Peeples Epoch Manager ===");
  console.log(`Account: ${account.address}`);
  console.log(`Diamond: ${config.diamondAddress}`);
  console.log(`Buffer BPS: ${config.bufferBps}`);
  console.log(`Poll interval: ${config.pollIntervalMs}ms`);
  console.log(`Fast poll: ${config.fastPollMs}ms`);

  // Start health server
  server.listen(8080, () => {
    console.log("[health] Listening on port 8080");
  });

  // Load strategies
  strategies = getActiveStrategyIds();
  console.log(`[init] Using ${strategies.length} strategies:`);
  for (const s of STRATEGIES.filter((s) => s.active)) {
    console.log(`[init]   ${s.name} (${s.strategyId.slice(0, 10)}...)`);
  }

  if (strategies.length === 0) {
    throw new Error("No active strategies found — cannot manage epochs");
  }

  // Main polling loop
  while (true) {
    try {
      await poll();
      consecutiveErrors = 0;

      // Use the poll interval from the latest assessment
      const assessment = await assessState();
      await sleep(assessment.pollInterval);
    } catch (err) {
      consecutiveErrors++;
      const backoff = getBackoffMs();

      console.error(
        `[error] Poll failed (consecutive: ${consecutiveErrors}, backoff: ${backoff}ms):`,
        err instanceof Error ? err.message : err
      );

      await sleep(backoff);
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

main().catch((err) => {
  console.error("[fatal]", err);
  process.exit(1);
});
