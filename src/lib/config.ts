import dotenv from "dotenv";

dotenv.config();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  privateKey: requireEnv("PRIVATE_KEY") as `0x${string}`,
  rpcUrl: requireEnv("BASE_RPC_URL"),
  bufferBps: BigInt(process.env["BUFFER_BPS"] ?? "1500"),
  pollIntervalMs: Number(process.env["POLL_INTERVAL_MS"] ?? "60000"),
  fastPollMs: Number(process.env["FAST_POLL_MS"] ?? "15000"),
  diamondAddress:
    "0xa1B7E146fE49FAC1622670467465d3ea6d801004" as `0x${string}`,
} as const;
