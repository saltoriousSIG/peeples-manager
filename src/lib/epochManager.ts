import type { Hex } from "viem";
import { publicClient, walletClient, account } from "./clients.js";
import { epochAbi } from "./abi.js";
import { config } from "./config.js";

export type EpochState = "IDLE" | "EPOCH_ACTIVE" | "READY_TO_FINALIZE";

interface StateAssessment {
  state: EpochState;
  epochId: bigint;
  pollInterval: number;
  detail: string;
}

/**
 * Assess the current epoch state and determine what action (if any) to take.
 */
export async function assessState(): Promise<StateAssessment> {
  const epochId = await publicClient.readContract({
    address: config.diamondAddress,
    abi: epochAbi,
    functionName: "getCurrentEpochId",
  });

  // No epoch has ever been started
  if (epochId === 0n) {
    return {
      state: "IDLE",
      epochId,
      pollInterval: config.pollIntervalMs,
      detail: "No epoch started yet",
    };
  }

  const epoch = await publicClient.readContract({
    address: config.diamondAddress,
    abi: epochAbi,
    functionName: "getEpoch",
    args: [epochId],
  });

  // Epoch already finalized → idle, ready for next
  if (epoch.finalized) {
    return {
      state: "IDLE",
      epochId,
      pollInterval: config.pollIntervalMs,
      detail: `Epoch ${epochId} finalized, ready for next`,
    };
  }

  // Epoch is active — check if it's time to finalize
  const block = await publicClient.getBlock();
  const now = block.timestamp;

  if (now >= epoch.end_time) {
    return {
      state: "READY_TO_FINALIZE",
      epochId,
      pollInterval: config.fastPollMs,
      detail: `Epoch ${epochId} ended at ${epoch.end_time}, ready to finalize`,
    };
  }

  // Epoch still active — use fast polling if within 5 minutes of end
  const fiveMinutes = 300n;
  const timeToEnd = epoch.end_time - now;
  const useFastPoll = timeToEnd <= fiveMinutes;

  return {
    state: "EPOCH_ACTIVE",
    epochId,
    pollInterval: useFastPoll ? config.fastPollMs : config.pollIntervalMs,
    detail: `Epoch ${epochId} active, ends in ${timeToEnd}s`,
  };
}

/**
 * Attempt to start a new epoch.
 * Checks preconditions, simulates, then submits the transaction.
 */
export async function tryStartEpoch(strategies: Hex[]): Promise<boolean> {
  console.log("[epoch] Checking preconditions for startEpoch...");

  // Check if voting period has passed (0 means can vote/start now)
  const nextVoteTs = await publicClient.readContract({
    address: config.diamondAddress,
    abi: epochAbi,
    functionName: "getNextVoteTimestamp",
  });

  if (nextVoteTs !== 0n) {
    const block = await publicClient.getBlock();
    if (block.timestamp < nextVoteTs) {
      console.log(
        `[epoch] Cannot start yet — next vote timestamp: ${nextVoteTs} (now: ${block.timestamp})`
      );
      return false;
    }
  }

  // Check pin weight > 0
  const totalPinWeight = await publicClient.readContract({
    address: config.diamondAddress,
    abi: epochAbi,
    functionName: "getTotalPinWeight",
  });

  if (totalPinWeight === 0n) {
    console.log("[epoch] Cannot start — totalPinWeight is 0 (no pins staked)");
    return false;
  }

  console.log(
    `[epoch] Preconditions met: nextVoteTs=${nextVoteTs}, pinWeight=${totalPinWeight}`
  );
  console.log(
    `[epoch] Starting epoch with ${strategies.length} strategies, bufferBps=${config.bufferBps}`
  );

  // Simulate first to catch reverts
  const { request } = await publicClient.simulateContract({
    account,
    address: config.diamondAddress,
    abi: epochAbi,
    functionName: "startEpoch",
    args: [strategies, config.bufferBps],
  });

  const txHash = await walletClient.writeContract(request);
  console.log(`[epoch] startEpoch tx submitted: ${txHash}`);

  const receipt = await publicClient.waitForTransactionReceipt({
    hash: txHash,
  });

  console.log(
    `[epoch] startEpoch confirmed in block ${receipt.blockNumber} (status: ${receipt.status})`
  );

  return receipt.status === "success";
}

/**
 * Attempt to finalize the current epoch.
 * Checks the epoch has ended, simulates, then submits.
 */
export async function tryFinalizeEpoch(strategies: Hex[]): Promise<boolean> {
  console.log("[epoch] Attempting to finalize epoch...");

  // Simulate first
  const { request } = await publicClient.simulateContract({
    account,
    address: config.diamondAddress,
    abi: epochAbi,
    functionName: "finalizeEpoch",
    args: [strategies],
  });

  const txHash = await walletClient.writeContract(request);
  console.log(`[epoch] finalizeEpoch tx submitted: ${txHash}`);

  const receipt = await publicClient.waitForTransactionReceipt({
    hash: txHash,
  });

  console.log(
    `[epoch] finalizeEpoch confirmed in block ${receipt.blockNumber} (status: ${receipt.status})`
  );

  return receipt.status === "success";
}
