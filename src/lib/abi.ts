export const epochAbi = [
  // ============ AllocateVotes Functions ============
  {
    inputs: [
      { internalType: "bytes32[]", name: "strategies", type: "bytes32[]" },
      { internalType: "uint256", name: "bufferBps", type: "uint256" },
    ],
    name: "startEpoch",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "bytes32[]", name: "strategies", type: "bytes32[]" },
    ],
    name: "finalizeEpoch",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "getNextVoteTimestamp",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getNextEpochStart",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },

  // ============ DataFacet Functions ============
  {
    inputs: [],
    name: "getCurrentEpochId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "epochId", type: "uint256" }],
    name: "getEpoch",
    outputs: [
      {
        components: [
          { internalType: "uint256", name: "epochId", type: "uint256" },
          { internalType: "uint256", name: "start_time", type: "uint256" },
          { internalType: "uint256", name: "end_time", type: "uint256" },
          {
            internalType: "uint256",
            name: "totalPoolAssets",
            type: "uint256",
          },
          { internalType: "uint256", name: "miningBuffer", type: "uint256" },
          { internalType: "uint256", name: "bufferBps", type: "uint256" },
          {
            internalType: "uint256",
            name: "deployableCapital",
            type: "uint256",
          },
          { internalType: "bool", name: "finalized", type: "bool" },
        ],
        internalType: "struct IDataFacet.ReturnedEpoch",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getActiveStrategyCount",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "bytes32", name: "strategyId", type: "bytes32" },
    ],
    name: "getStrategyConfig",
    outputs: [
      {
        components: [
          { internalType: "bytes32", name: "strategyId", type: "bytes32" },
          { internalType: "string", name: "name", type: "string" },
          {
            internalType: "address",
            name: "strategyAddress",
            type: "address",
          },
          { internalType: "address", name: "rewardsToken", type: "address" },
          { internalType: "bool", name: "isTeller", type: "bool" },
          { internalType: "bool", name: "active", type: "bool" },
          { internalType: "uint8", name: "id", type: "uint8" },
        ],
        internalType: "struct LibPeeples.StrategyConfig",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getTotalPinWeight",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getPoolState",
    outputs: [
      {
        components: [
          { internalType: "bool", name: "isActive", type: "bool" },
          { internalType: "uint256", name: "wethBalance", type: "uint256" },
          { internalType: "uint256", name: "donutBalance", type: "uint256" },
          { internalType: "uint256", name: "availableWeth", type: "uint256" },
          {
            internalType: "uint256",
            name: "availableDonut",
            type: "uint256",
          },
          {
            internalType: "uint256",
            name: "pendingClaimWeth",
            type: "uint256",
          },
          {
            internalType: "uint256",
            name: "pendingClaimDonut",
            type: "uint256",
          },
          { internalType: "uint256", name: "totalShares", type: "uint256" },
          { internalType: "uint256", name: "activatedTime", type: "uint256" },
          { internalType: "uint256", name: "purchasePrice", type: "uint256" },
          {
            internalType: "uint256",
            name: "numPoolParticipants",
            type: "uint256",
          },
          { internalType: "uint16", name: "minerEpochId", type: "uint16" },
        ],
        internalType: "struct IDataFacet.PoolState",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },

  // ============ AllocateVotes Events ============
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "epochId", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "startTime", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "endTime", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "deployableCapital", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "miningBuffer", type: "uint256" },
    ],
    name: "EpochStarted",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "epochId", type: "uint256" },
    ],
    name: "EpochFinalized",
    type: "event",
  },

  // ============ Errors ============
  { inputs: [], name: "Ownable__NotOwner", type: "error" },
  { inputs: [], name: "Ownable__NotTransitiveOwner", type: "error" },
  { inputs: [], name: "ReentrancyGuard__ReentrantCall", type: "error" },
] as const;
