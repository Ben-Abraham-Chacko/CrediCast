// Contract ABI - generated from CrediCast.sol 
export const CREDICAST_ABI = [
  // Events
  "event PredictionCreated(uint256 indexed id, address indexed creator, string question, uint256 deadline)",
  "event BetPlaced(uint256 indexed predictionId, address indexed user, bool choice, uint256 amount)",
  "event PredictionResolved(uint256 indexed predictionId, bool outcome)",
  "event RewardClaimed(uint256 indexed predictionId, address indexed user, uint256 amount)",
  "event PredictionCancelled(uint256 indexed predictionId)",
  "event CredibilityUpdated(address indexed user, int256 newScore, bool wasCorrect)",

  // View functions
  "function admin() view returns (address)",
  "function predictionCount() view returns (uint256)",
  "function platformFeePercent() view returns (uint256)",
  "function accumulatedFees() view returns (uint256)",
  "function getPrediction(uint256 _id) view returns (tuple(uint256 id, address creator, string question, string category, uint256 deadline, uint256 totalYes, uint256 totalNo, bool resolved, bool outcome, bool cancelled, uint256 createdAt))",
  "function getUserBet(uint256 _predictionId, address _user) view returns (tuple(uint256 amount, bool choice, bool claimed))",
  "function getUserStats(address _user) view returns (tuple(int256 credibilityScore, uint256 totalBets, uint256 correctBets, uint256 totalWon, uint256 totalLost, uint256 joinedAt))",
  "function getAllPredictions() view returns (tuple(uint256 id, address creator, string question, string category, uint256 deadline, uint256 totalYes, uint256 totalNo, bool resolved, bool outcome, bool cancelled, uint256 createdAt)[])",
  "function getActivePredictions() view returns (tuple(uint256 id, address creator, string question, string category, uint256 deadline, uint256 totalYes, uint256 totalNo, bool resolved, bool outcome, bool cancelled, uint256 createdAt)[])",
  "function getTopUsers(uint256 _limit) view returns (address[], int256[])",
  "function calculatePotentialReward(uint256 _predictionId, bool _choice, uint256 _betAmount) view returns (uint256)",
  "function getPlatformStats() view returns (uint256 totalPredictions, uint256 totalUsers, uint256 totalVolume, uint256 fees)",

  // Write functions
  "function createPrediction(string _question, string _category, uint256 _deadline) returns (uint256)",
  "function placeBet(uint256 _predictionId, bool _choice) payable",
  "function claimReward(uint256 _predictionId)",
  "function refundCancelledBet(uint256 _predictionId)",
  "function resolvePrediction(uint256 _predictionId, bool _outcome)",
  "function cancelPrediction(uint256 _predictionId)",
  "function transferAdmin(address _newAdmin)",
  "function setPlatformFee(uint256 _feePercent)",
  "function withdrawFees()",
];

// ✅ YOUR DEPLOYED CONTRACT ADDRESS
export const CONTRACT_ADDRESS = "0x678030e2F30aa5E84e0a1248fbB2b613bE605D09";

// ✅ Shardeum MezAme Testnet config (CORRECT)
export const SHARDEUM_CHAIN = {
  chainId: "0x1FB7",  // 8119 decimal
  chainName: "Shardeum EVM Testnet",
  nativeCurrency: { name: "SHM", symbol: "SHM", decimals: 18 },
  rpcUrls: ["https://api-mezame.shardeum.org"],
  blockExplorerUrls: ["https://explorer-mezame.shardeum.org"],
};

export const CATEGORIES = [
  "Crypto", "DeFi", "Sports", "Politics", "Technology",
  "Finance", "Entertainment", "Science", "Other"
];

export const MIN_BET_SHM = 0.001;
export const MAX_BET_SHM = 100;
export const STARTING_CREDIBILITY = 100;
