import { createPublicClient, createWalletClient, http } from "viem";
import { base } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";
import { config } from "./config.js";

export const account = privateKeyToAccount(config.privateKey);

export const publicClient = createPublicClient({
  chain: base,
  transport: http(config.rpcUrl),
});

export const walletClient = createWalletClient({
  account,
  chain: base,
  transport: http(config.rpcUrl),
});
