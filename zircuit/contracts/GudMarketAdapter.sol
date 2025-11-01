// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "./EnergyCreditWrapper.sol";

/**
 * @title GudMarketAdapter
 * @dev Adapter for Gud Trading Engine integration
 * Handles order creation, matching, and settlement
 * 
 * Note: This is a simplified adapter. In production, this would
 * integrate directly with Gud Trading Engine's orderbook contract.
 */
interface IGudTradingEngine {
    function createOrder(
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        uint256 minAmountOut,
        uint256 deadline
    ) external returns (uint256 orderId);
    
    function matchOrder(uint256 orderId) external;
    
    function cancelOrder(uint256 orderId) external;
}

contract GudMarketAdapter is Ownable {
    EnergyCreditWrapper public energyCredit;
    IERC20 public quoteToken; // e.g., kUSD or USDC
    IGudTradingEngine public gudEngine;
    
    // User orders
    mapping(address => uint256[]) public userOrders;
    mapping(uint256 => address) public orderOwner;
    
    event OrderCreated(address indexed user, uint256 orderId, uint256 amount);
    event OrderMatched(uint256 indexed orderId, address indexed buyer, address indexed seller);
    event OrderCancelled(uint256 indexed orderId);

    constructor(
        address _energyCredit,
        address _quoteToken,
        address _gudEngine,
        address _initialOwner
    ) Ownable(_initialOwner) {
        energyCredit = EnergyCreditWrapper(_energyCredit);
        quoteToken = IERC20(_quoteToken);
        gudEngine = IGudTradingEngine(_gudEngine);
    }

    /**
     * @dev Create a sell order (Energy Credit -> Quote Token)
     */
    function createSellOrder(
        uint256 energyAmount,
        uint256 minQuoteAmount,
        uint256 deadline
    ) external returns (uint256) {
        require(
            energyCredit.transferFrom(msg.sender, address(this), energyAmount),
            "GudMarketAdapter: transfer failed"
        );
        
        // Approve Gud Engine to spend
        energyCredit.approve(address(gudEngine), energyAmount);
        
        uint256 orderId = gudEngine.createOrder(
            address(energyCredit),
            address(quoteToken),
            energyAmount,
            minQuoteAmount,
            deadline
        );
        
        userOrders[msg.sender].push(orderId);
        orderOwner[orderId] = msg.sender;
        
        emit OrderCreated(msg.sender, orderId, energyAmount);
        return orderId;
    }

    /**
     * @dev Create a buy order (Quote Token -> Energy Credit)
     */
    function createBuyOrder(
        uint256 quoteAmount,
        uint256 minEnergyAmount,
        uint256 deadline
    ) external returns (uint256) {
        require(
            quoteToken.transferFrom(msg.sender, address(this), quoteAmount),
            "GudMarketAdapter: transfer failed"
        );
        
        quoteToken.approve(address(gudEngine), quoteAmount);
        
        uint256 orderId = gudEngine.createOrder(
            address(quoteToken),
            address(energyCredit),
            quoteAmount,
            minEnergyAmount,
            deadline
        );
        
        userOrders[msg.sender].push(orderId);
        orderOwner[orderId] = msg.sender;
        
        emit OrderCreated(msg.sender, orderId, quoteAmount);
        return orderId;
    }

    /**
     * @dev Match an existing order
     */
    function matchOrder(uint256 orderId) external {
        address owner = orderOwner[orderId];
        require(owner != address(0), "GudMarketAdapter: invalid order");
        
        gudEngine.matchOrder(orderId);
        
        emit OrderMatched(orderId, msg.sender, owner);
    }

    /**
     * @dev Cancel an order
     */
    function cancelOrder(uint256 orderId) external {
        require(orderOwner[orderId] == msg.sender, "GudMarketAdapter: not owner");
        
        gudEngine.cancelOrder(orderId);
        
        emit OrderCancelled(orderId);
    }

    /**
     * @dev Get user's active orders
     */
    function getUserOrders(address user) external view returns (uint256[] memory) {
        return userOrders[user];
    }
}

