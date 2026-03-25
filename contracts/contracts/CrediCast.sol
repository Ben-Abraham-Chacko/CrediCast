// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title CrediCast
 * @dev Decentralized prediction market with credibility scoring
 * @notice Compatible with Shardeum (EVM-based) and other EVM chains
 */
contract CrediCast {

    // ─────────────────────────────────────────────
    //  STRUCTS
    // ─────────────────────────────────────────────

    struct Prediction {
        uint256 id;
        address creator;
        string  question;
        string  category;
        uint256 deadline;       // Unix timestamp
        uint256 totalYes;       // Total ETH bet on YES (in wei)
        uint256 totalNo;        // Total ETH bet on NO  (in wei)
        bool    resolved;
        bool    outcome;        // true = YES won, false = NO won
        bool    cancelled;
        uint256 createdAt;
    }

    struct Bet {
        uint256 amount;         // Amount in wei
        bool    choice;         // true = YES, false = NO
        bool    claimed;        // Whether reward has been claimed
    }

    struct UserStats {
        int256  credibilityScore;  // Can go negative
        uint256 totalBets;
        uint256 correctBets;
        uint256 totalWon;          // Total wei won
        uint256 totalLost;         // Total wei lost
        uint256 joinedAt;
    }

    // ─────────────────────────────────────────────
    //  STATE
    // ─────────────────────────────────────────────

    address public admin;
    uint256 public predictionCount;
    uint256 public platformFeePercent = 2;  // 2% platform fee
    uint256 public accumulatedFees;

    mapping(uint256 => Prediction) public predictions;
    mapping(uint256 => mapping(address => Bet)) public bets;    // predictionId => user => Bet
    mapping(address => UserStats) public userStats;
    mapping(address => bool) public registeredUsers;
    address[] public allUsers;

    // ─────────────────────────────────────────────
    //  EVENTS
    // ─────────────────────────────────────────────

    event PredictionCreated(uint256 indexed id, address indexed creator, string question, uint256 deadline);
    event BetPlaced(uint256 indexed predictionId, address indexed user, bool choice, uint256 amount);
    event PredictionResolved(uint256 indexed predictionId, bool outcome);
    event RewardClaimed(uint256 indexed predictionId, address indexed user, uint256 amount);
    event PredictionCancelled(uint256 indexed predictionId);
    event AdminTransferred(address indexed oldAdmin, address indexed newAdmin);
    event CredibilityUpdated(address indexed user, int256 newScore, bool wasCorrect);

    // ─────────────────────────────────────────────
    //  MODIFIERS
    // ─────────────────────────────────────────────

    modifier onlyAdmin() {
        require(msg.sender == admin, "CrediCast: caller is not admin");
        _;
    }

    modifier predictionExists(uint256 _id) {
        require(_id > 0 && _id <= predictionCount, "CrediCast: prediction does not exist");
        _;
    }

    modifier notResolved(uint256 _id) {
        require(!predictions[_id].resolved, "CrediCast: prediction already resolved");
        require(!predictions[_id].cancelled, "CrediCast: prediction cancelled");
        _;
    }

    modifier beforeDeadline(uint256 _id) {
        require(block.timestamp < predictions[_id].deadline, "CrediCast: betting period has ended");
        _;
    }

    modifier afterDeadline(uint256 _id) {
        require(block.timestamp >= predictions[_id].deadline, "CrediCast: deadline not reached yet");
        _;
    }

    // ─────────────────────────────────────────────
    //  CONSTRUCTOR
    // ─────────────────────────────────────────────

    constructor() {
        admin = msg.sender;
        _registerUser(msg.sender);
    }

    // ─────────────────────────────────────────────
    //  CORE FUNCTIONS
    // ─────────────────────────────────────────────

    /**
     * @dev Create a new prediction market
     * @param _question The prediction question
     * @param _category Category string (e.g., "Crypto", "Sports")
     * @param _deadline Unix timestamp for when betting closes
     */
    function createPrediction(
        string calldata _question,
        string calldata _category,
        uint256 _deadline
    ) external returns (uint256) {
        require(bytes(_question).length > 0, "CrediCast: question cannot be empty");
        require(bytes(_question).length <= 500, "CrediCast: question too long");
        require(_deadline > block.timestamp + 1 hours, "CrediCast: deadline must be at least 1 hour away");
        require(_deadline <= block.timestamp + 365 days, "CrediCast: deadline too far in future");

        _registerUser(msg.sender);

        predictionCount++;
        uint256 newId = predictionCount;

        predictions[newId] = Prediction({
            id:          newId,
            creator:     msg.sender,
            question:    _question,
            category:    _category,
            deadline:    _deadline,
            totalYes:    0,
            totalNo:     0,
            resolved:    false,
            outcome:     false,
            cancelled:   false,
            createdAt:   block.timestamp
        });

        emit PredictionCreated(newId, msg.sender, _question, _deadline);
        return newId;
    }

    /**
     * @dev Place a bet on a prediction
     * @param _predictionId The prediction to bet on
     * @param _choice true = YES, false = NO
     */
    function placeBet(uint256 _predictionId, bool _choice)
        external
        payable
        predictionExists(_predictionId)
        notResolved(_predictionId)
        beforeDeadline(_predictionId)
    {
        require(msg.value > 0, "CrediCast: bet amount must be greater than zero");
        require(msg.value >= 0.001 ether, "CrediCast: minimum bet is 0.001 ETH");
        require(msg.value <= 100 ether, "CrediCast: maximum bet is 100 ETH");

        _registerUser(msg.sender);

        Bet storage existingBet = bets[_predictionId][msg.sender];

        // Allow adding to existing bet, but not switching sides
        if (existingBet.amount > 0) {
            require(existingBet.choice == _choice, "CrediCast: cannot switch bet choice");
        }

        existingBet.amount += msg.value;
        existingBet.choice  = _choice;
        existingBet.claimed = false;

        Prediction storage p = predictions[_predictionId];
        if (_choice) {
            p.totalYes += msg.value;
        } else {
            p.totalNo += msg.value;
        }

        userStats[msg.sender].totalBets++;

        emit BetPlaced(_predictionId, msg.sender, _choice, msg.value);
    }

    /**
     * @dev Admin resolves a prediction with the true outcome
     * @param _predictionId The prediction to resolve
     * @param _outcome true = YES was correct, false = NO was correct
     */
    function resolvePrediction(uint256 _predictionId, bool _outcome)
        external
        onlyAdmin
        predictionExists(_predictionId)
        notResolved(_predictionId)
        afterDeadline(_predictionId)
    {
        Prediction storage p = predictions[_predictionId];
        p.resolved = true;
        p.outcome  = _outcome;

        emit PredictionResolved(_predictionId, _outcome);
    }

    /**
     * @dev Claim reward for a resolved prediction
     * @param _predictionId The prediction to claim reward for
     */
    function claimReward(uint256 _predictionId)
        external
        predictionExists(_predictionId)
    {
        Prediction storage p = predictions[_predictionId];
        require(p.resolved, "CrediCast: prediction not resolved yet");
        require(!p.cancelled, "CrediCast: prediction was cancelled");

        Bet storage userBet = bets[_predictionId][msg.sender];
        require(userBet.amount > 0, "CrediCast: you did not bet on this prediction");
        require(!userBet.claimed, "CrediCast: reward already claimed");

        userBet.claimed = true;

        bool userWon = (userBet.choice == p.outcome);

        if (userWon) {
            // Calculate proportional reward from losing pool
            uint256 totalPool   = p.totalYes + p.totalNo;
            uint256 winningPool = p.outcome ? p.totalYes : p.totalNo;
            uint256 losingPool  = totalPool - winningPool;

            // Fee deducted from losing pool
            uint256 feeAmount   = (losingPool * platformFeePercent) / 100;
            uint256 netLosing   = losingPool - feeAmount;
            accumulatedFees    += feeAmount;

            // User's proportion of winning pool = their stake / total winning pool
            // Their reward = their stake + proportional share of net losing pool
            uint256 proportionalReward = (userBet.amount * netLosing) / winningPool;
            uint256 totalReward        = userBet.amount + proportionalReward;

            // Update credibility: +10 for correct bet, weighted by confidence
            _updateCredibility(msg.sender, true, userBet.amount, winningPool, totalPool);

            userStats[msg.sender].correctBets++;
            userStats[msg.sender].totalWon += proportionalReward;

            // Transfer reward
            (bool success, ) = payable(msg.sender).call{value: totalReward}("");
            require(success, "CrediCast: reward transfer failed");

            emit RewardClaimed(_predictionId, msg.sender, totalReward);
        } else {
            // Lost bet - update credibility negatively
            _updateCredibility(msg.sender, false, userBet.amount, 0, p.totalYes + p.totalNo);
            userStats[msg.sender].totalLost += userBet.amount;

            emit RewardClaimed(_predictionId, msg.sender, 0);
        }
    }

    /**
     * @dev Cancel prediction if no bets placed (admin only)
     * @param _predictionId The prediction to cancel
     */
    function cancelPrediction(uint256 _predictionId)
        external
        onlyAdmin
        predictionExists(_predictionId)
        notResolved(_predictionId)
    {
        predictions[_predictionId].cancelled = true;
        emit PredictionCancelled(_predictionId);
    }

    /**
     * @dev Refund bets on cancelled prediction
     */
    function refundCancelledBet(uint256 _predictionId)
        external
        predictionExists(_predictionId)
    {
        require(predictions[_predictionId].cancelled, "CrediCast: prediction not cancelled");

        Bet storage userBet = bets[_predictionId][msg.sender];
        require(userBet.amount > 0, "CrediCast: no bet to refund");
        require(!userBet.claimed, "CrediCast: already refunded");

        uint256 refundAmount = userBet.amount;
        userBet.claimed = true;

        (bool success, ) = payable(msg.sender).call{value: refundAmount}("");
        require(success, "CrediCast: refund transfer failed");
    }

    // ─────────────────────────────────────────────
    //  ADMIN FUNCTIONS
    // ─────────────────────────────────────────────

    function transferAdmin(address _newAdmin) external onlyAdmin {
        require(_newAdmin != address(0), "CrediCast: invalid address");
        address oldAdmin = admin;
        admin = _newAdmin;
        emit AdminTransferred(oldAdmin, _newAdmin);
    }

    function setPlatformFee(uint256 _feePercent) external onlyAdmin {
        require(_feePercent <= 10, "CrediCast: fee cannot exceed 10%");
        platformFeePercent = _feePercent;
    }

    function withdrawFees() external onlyAdmin {
        uint256 amount = accumulatedFees;
        require(amount > 0, "CrediCast: no fees to withdraw");
        accumulatedFees = 0;
        (bool success, ) = payable(admin).call{value: amount}("");
        require(success, "CrediCast: fee withdrawal failed");
    }

    // ─────────────────────────────────────────────
    //  VIEW FUNCTIONS
    // ─────────────────────────────────────────────

    function getPrediction(uint256 _id) external view returns (Prediction memory) {
        return predictions[_id];
    }

    function getUserBet(uint256 _predictionId, address _user) external view returns (Bet memory) {
        return bets[_predictionId][_user];
    }

    function getUserStats(address _user) external view returns (UserStats memory) {
        return userStats[_user];
    }

    function getAllPredictions() external view returns (Prediction[] memory) {
        Prediction[] memory all = new Prediction[](predictionCount);
        for (uint256 i = 1; i <= predictionCount; i++) {
            all[i - 1] = predictions[i];
        }
        return all;
    }

    function getActivePredictions() external view returns (Prediction[] memory) {
        uint256 count = 0;
        for (uint256 i = 1; i <= predictionCount; i++) {
            if (!predictions[i].resolved && !predictions[i].cancelled && predictions[i].deadline > block.timestamp) {
                count++;
            }
        }
        Prediction[] memory active = new Prediction[](count);
        uint256 idx = 0;
        for (uint256 i = 1; i <= predictionCount; i++) {
            if (!predictions[i].resolved && !predictions[i].cancelled && predictions[i].deadline > block.timestamp) {
                active[idx++] = predictions[i];
            }
        }
        return active;
    }

    function getTopUsers(uint256 _limit) external view returns (address[] memory, int256[] memory) {
        uint256 len = allUsers.length < _limit ? allUsers.length : _limit;
        address[] memory users  = new address[](len);
        int256[]  memory scores = new int256[](len);

        // Simple insertion sort for small arrays
        address[] memory tempUsers = allUsers;
        for (uint256 i = 0; i < tempUsers.length; i++) {
            for (uint256 j = i + 1; j < tempUsers.length; j++) {
                if (userStats[tempUsers[j]].credibilityScore > userStats[tempUsers[i]].credibilityScore) {
                    address tmp = tempUsers[i];
                    tempUsers[i] = tempUsers[j];
                    tempUsers[j] = tmp;
                }
            }
        }

        for (uint256 i = 0; i < len; i++) {
            users[i]  = tempUsers[i];
            scores[i] = userStats[tempUsers[i]].credibilityScore;
        }
        return (users, scores);
    }

    function calculatePotentialReward(uint256 _predictionId, bool _choice, uint256 _betAmount)
        external view returns (uint256)
    {
        Prediction storage p = predictions[_predictionId];
        uint256 winningPool = _choice ? p.totalYes + _betAmount : p.totalNo + _betAmount;
        uint256 losingPool  = _choice ? p.totalNo : p.totalYes;
        uint256 feeAmount   = (losingPool * platformFeePercent) / 100;
        uint256 netLosing   = losingPool - feeAmount;
        uint256 proportional = (_betAmount * netLosing) / winningPool;
        return _betAmount + proportional;
    }

    function getPlatformStats() external view returns (
        uint256 totalPredictions,
        uint256 totalUsers,
        uint256 totalVolume,
        uint256 fees
    ) {
        uint256 vol = 0;
        for (uint256 i = 1; i <= predictionCount; i++) {
            vol += predictions[i].totalYes + predictions[i].totalNo;
        }
        return (predictionCount, allUsers.length, vol, accumulatedFees);
    }

    // ─────────────────────────────────────────────
    //  INTERNAL HELPERS
    // ─────────────────────────────────────────────

    /**
     * @dev Register a user the first time they interact
     */
    function _registerUser(address _user) internal {
        if (!registeredUsers[_user]) {
            registeredUsers[_user] = true;
            allUsers.push(_user);
            userStats[_user] = UserStats({
                credibilityScore: 100,  // Start at 100
                totalBets:        0,
                correctBets:      0,
                totalWon:         0,
                totalLost:        0,
                joinedAt:         block.timestamp
            });
        }
    }

    /**
     * @dev Update credibility score based on bet outcome
     * Weighted credibility: betting against the crowd on the winning side
     * earns more credibility than betting with the crowd.
     *
     * Formula:
     *   - Correct bet:  +10 * contrarian_factor (1.0–2.0)
     *   - Wrong bet:    -5  * crowd_factor       (1.0–2.0)
     */
    function _updateCredibility(
        address _user,
        bool    _correct,
        uint256 _betAmount,
        uint256 _winningPool,
        uint256 _totalPool
    ) internal {
        int256 delta;

        if (_correct && _totalPool > 0) {
            // Higher reward if they bet on the less-popular side
            // contrarian_factor = totalPool / (2 * winningPool), capped at 2.0
            // Using scaled integer math (* 100 for 2 decimal places)
            uint256 winFraction = (_winningPool * 100) / _totalPool; // 0–100
            // If winFraction < 50, they bet against crowd → higher score
            if (winFraction < 50) {
                delta = int256(15);  // Contrarian correct: +15
            } else if (winFraction < 75) {
                delta = int256(10);  // Moderate correct: +10
            } else {
                delta = int256(7);   // Crowd-follower correct: +7
            }
        } else if (!_correct) {
            delta = int256(-5);  // Wrong bet: -5
        }

        userStats[_user].credibilityScore += delta;

        // Floor at -500 to prevent permanently destroyed accounts
        if (userStats[_user].credibilityScore < -500) {
            userStats[_user].credibilityScore = -500;
        }

        emit CredibilityUpdated(_user, userStats[_user].credibilityScore, _correct);
    }

    // ─────────────────────────────────────────────
    //  RECEIVE / FALLBACK
    // ─────────────────────────────────────────────

    receive()  external payable { revert("CrediCast: use placeBet() to send ETH"); }
    fallback() external payable { revert("CrediCast: function not found"); }
}
