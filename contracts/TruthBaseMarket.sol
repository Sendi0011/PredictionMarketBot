// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract TruthBaseMarket is Ownable, ReentrancyGuard {
    IERC20 public usdc;
    
    struct Market {
        uint256 id;
        string title;
        string description;
        uint256 resolutionDate;
        bool resolved;
        string resolvedOutcome;
        uint256 totalVolume;
        address creator;
        bool exists;
    }
    
    struct Bet {
        uint256 id;
        address bettor;
        uint256 marketId;
        string prediction;
        uint256 amount;
        uint256 odds;
        bool settled;
        uint256 payout;
    }
    
    mapping(uint256 => Market) public markets;
    mapping(uint256 => Bet) public bets;
    mapping(address => uint256) public userBalance;
    
    uint256 public marketCount = 0;
    uint256 public betCount = 0;
    uint256 public platformFeePercent = 2;
    address public platformTreasury;
    
    event MarketCreated(uint256 indexed marketId, string title, address creator);
    event BetPlaced(uint256 indexed betId, uint256 marketId, address bettor, uint256 amount);
    event MarketResolved(uint256 indexed marketId, string outcome);
    event PayoutDistributed(uint256 indexed betId, address bettor, uint256 amount);
    
    constructor(address _usdc, address _treasury) {
        usdc = IERC20(_usdc);
        platformTreasury = _treasury;
    }
    
    function createMarket(
        string memory _title,
        string memory _description,
        uint256 _resolutionDate
    ) external returns (uint256) {
        require(_resolutionDate > block.timestamp, "Invalid resolution date");
        
        uint256 marketId = marketCount++;
        markets[marketId] = Market({
            id: marketId,
            title: _title,
            description: _description,
            resolutionDate: _resolutionDate,
            resolved: false,
            resolvedOutcome: "",
            totalVolume: 0,
            creator: msg.sender,
            exists: true
        });
        
        emit MarketCreated(marketId, _title, msg.sender);
        return marketId;
    }
    
    function placeBet(
        uint256 _marketId,
        string memory _prediction,
        uint256 _amount,
        uint256 _odds
    ) external nonReentrant returns (uint256) {
        require(markets[_marketId].exists, "Market not found");
        require(!markets[_marketId].resolved, "Market resolved");
        require(block.timestamp < markets[_marketId].resolutionDate, "Market expired");
        
        require(usdc.transferFrom(msg.sender, address(this), _amount), "USDC transfer failed");
        
        uint256 betId = betCount++;
        bets[betId] = Bet({
            id: betId,
            bettor: msg.sender,
            marketId: _marketId,
            prediction: _prediction,
            amount: _amount,
            odds: _odds,
            settled: false,
            payout: 0
        });
        
        markets[_marketId].totalVolume += _amount;
        
        emit BetPlaced(betId, _marketId, msg.sender, _amount);
        return betId;
    }
    
    function resolveMarket(
        uint256 _marketId,
        string memory _outcome
    ) external onlyOwner nonReentrant {
        require(markets[_marketId].exists, "Market not found");
        require(!markets[_marketId].resolved, "Already resolved");
        
        markets[_marketId].resolved = true;
        markets[_marketId].resolvedOutcome = _outcome;
        
        emit MarketResolved(_marketId, _outcome);
    }
    
    function settleBet(
        uint256 _betId,
        bool _isWinner
    ) external onlyOwner nonReentrant {
        Bet storage bet = bets[_betId];
        require(!bet.settled, "Already settled");
        require(markets[bet.marketId].resolved, "Market not resolved");
        
        bet.settled = true;
        
        if (_isWinner) {
            uint256 payout = (bet.amount * bet.odds) / 1e18;
            uint256 fee = (payout * platformFeePercent) / 100;
            uint256 userPayout = payout - fee;
            
            bet.payout = userPayout;
            require(usdc.transfer(bet.bettor, userPayout), "Payout failed");
            require(usdc.transfer(platformTreasury, fee), "Fee transfer failed");
            
            emit PayoutDistributed(_betId, bet.bettor, userPayout);
        }
    }
    
    function getUserBets(address _user) external view returns (uint256[] memory) {
        uint256[] memory userBets = new uint256[](betCount);
        uint256 count = 0;
        
        for (uint256 i = 0; i < betCount; i++) {
            if (bets[i].bettor == _user) {
                userBets[count] = i;
                count++;
            }
        }
        
        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = userBets[i];
        }
        
        return result;
    }
    
    function getMarket(uint256 _marketId) external view returns (Market memory) {
        return markets[_marketId];
    }
    
    function getBet(uint256 _betId) external view returns (Bet memory) {
        return bets[_betId];
    }
}
