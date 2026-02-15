import { keccak256, toHex, zeroAddress, type Hex, type Address } from "viem";

export interface Strategy {
  id: number;
  strategyId: Hex;
  name: string;
  strategyAddress: Address;
  rewardsToken: Address;
  isTeller: boolean;
  active: boolean;
}

export const STRATEGIES: Strategy[] = [
  {
    id: 1,
    strategyId: keccak256(toHex("teller")),
    name: "Teller",
    strategyAddress: zeroAddress,
    rewardsToken: "0xAE4a37d554C6D6F3E398546d8566B25052e0169C",
    isTeller: true,
    active: true,
  },
  {
    id: 2,
    strategyId: keccak256(toHex("lsg-donut")),
    name: "LSG Donut",
    strategyAddress: "0xfb02712c5daa614f7d331D7bcbB8Be254A3ecc3F",
    rewardsToken: "0xAE4a37d554C6D6F3E398546d8566B25052e0169C",
    isTeller: false,
    active: true,
  },
  {
    id: 3,
    strategyId: keccak256(toHex("lsg-donut-weth-lp")),
    name: "LSG Donut wETH LP",
    strategyAddress: "0x26799141c31B051f13A239324c26ef72d82413E5",
    rewardsToken: "0xD1DbB2E56533C55C3A637D13C53aeEf65c5D5703",
    isTeller: false,
    active: true,
  },
  {
    id: 4,
    strategyId: keccak256(toHex("lsg-aerodrome")),
    name: "LSG Aerodrome",
    strategyAddress: "0x186371BCFca53b6cD17Fc763A2122B61d9619cbB",
    rewardsToken: "0x940181a94A35A4569E4529A3CDfB74e38FD98631",
    isTeller: false,
    active: true,
  },
  {
    id: 5,
    strategyId: keccak256(toHex("lsg-clanker")),
    name: "LSG Clanker",
    strategyAddress: "0x5E81131A176a556d9c94aCced4f599659003B2D6",
    rewardsToken: "0x1bc0c42215582d5A085795f4baDbaC3ff36d1Bcb",
    isTeller: false,
    active: true,
  },
  {
    id: 6,
    strategyId: keccak256(toHex("lsg-qr")),
    name: "LSG QR",
    strategyAddress: "0x3AE3368fEDED541F3dA6AeCb9C4558E68889B64D",
    rewardsToken: "0x2b5050F01d64FBb3e4Ac44dc07f0732BFb5ecadF",
    isTeller: false,
    active: true,
  },
  {
    id: 7,
    strategyId: keccak256(toHex("lsg-usdc")),
    name: "LSG USDC",
    strategyAddress: "0xdc4c547EDef2156875E9C1632D00a0B456cfc834",
    rewardsToken: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    isTeller: false,
    active: true,
  },
];

export function getActiveStrategyIds(): Hex[] {
  return STRATEGIES.filter((s) => s.active).map((s) => s.strategyId);
}
