// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./EnergyCreditWrapper.sol";

/**
 * @title BridgeAdapter
 * @dev Manages cross-chain asset flow between Sui and Zircuit
 * Handles locking/unlocking and minting/burning of wrapped tokens
 */
contract BridgeAdapter is Ownable {
    EnergyCreditWrapper public wrapper;
    
    // Mapping: Sui transaction hash -> processed
    mapping(bytes32 => bool) public processedSuiTxs;
    
    // Authorized relayer
    address public relayer;
    
    event CreditLocked(address indexed user, uint256 amount, bytes32 suiTxHash);
    event CreditUnlocked(address indexed user, uint256 amount, bytes32 suiTxHash);
    event RelayerUpdated(address oldRelayer, address newRelayer);

    constructor(address _wrapper, address _initialOwner) Ownable(_initialOwner) {
        wrapper = EnergyCreditWrapper(_wrapper);
    }

    /**
     * @dev Set authorized relayer
     */
    function setRelayer(address _relayer) external onlyOwner {
        address oldRelayer = relayer;
        relayer = _relayer;
        emit RelayerUpdated(oldRelayer, _relayer);
    }

    /**
     * @dev Lock Sui credits and mint wrapped tokens on Zircuit
     * Called by relayer after verifying Sui transaction
     */
    function lockAndMint(
        address to,
        uint256 amount,
        bytes32 suiCreditId,
        bytes32 suiTxHash
    ) external {
        require(msg.sender == relayer, "BridgeAdapter: only relayer");
        require(!processedSuiTxs[suiTxHash], "BridgeAdapter: already processed");
        
        processedSuiTxs[suiTxHash] = true;
        wrapper.mint(to, amount, suiCreditId);
        
        emit CreditLocked(to, amount, suiTxHash);
    }

    /**
     * @dev Burn wrapped tokens and prepare unlock on Sui
     * User initiates burn, relayer handles actual unlock on Sui
     */
    function burnAndUnlock(
        address user,
        uint256 amount,
        bytes32 suiCreditId,
        bytes32 suiTxHash
    ) external {
        require(msg.sender == relayer, "BridgeAdapter: only relayer");
        
        wrapper.burn(amount, suiCreditId);
        
        emit CreditUnlocked(user, amount, suiTxHash);
    }
}

