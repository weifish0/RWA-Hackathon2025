// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title EnergyCreditWrapper
 * @dev Wraps Sui Energy Credits as ERC-20 tokens on Zircuit
 * This enables trading via Gud Trading Engine
 */
contract EnergyCreditWrapper is ERC20, Ownable {
    // Bridge adapter contract (manages cross-chain mint/burn)
    address public bridgeAdapter;
    
    // Mapping: Sui credit ID -> Zircuit balance
    mapping(bytes32 => uint256) public suiCreditBalances;
    
    // Total supply cap (if needed)
    uint256 public maxSupply;
    
    event Minted(address indexed to, uint256 amount, bytes32 suiCreditId);
    event Burned(address indexed from, uint256 amount, bytes32 suiCreditId);
    event BridgeAdapterUpdated(address oldAdapter, address newAdapter);

    constructor(
        string memory name,
        string memory symbol,
        uint256 _maxSupply,
        address _initialOwner
    ) ERC20(name, symbol) Ownable(_initialOwner) {
        maxSupply = _maxSupply;
    }

    /**
     * @dev Set bridge adapter (only owner)
     */
    function setBridgeAdapter(address _bridgeAdapter) external onlyOwner {
        address oldAdapter = bridgeAdapter;
        bridgeAdapter = _bridgeAdapter;
        emit BridgeAdapterUpdated(oldAdapter, _bridgeAdapter);
    }

    /**
     * @dev Mint wrapped tokens (only bridge adapter)
     * @param to Recipient address
     * @param amount Amount to mint (in smallest unit, e.g. milli-kWh)
     * @param suiCreditId Sui credit identifier
     */
    function mint(
        address to,
        uint256 amount,
        bytes32 suiCreditId
    ) external {
        require(msg.sender == bridgeAdapter, "EnergyCreditWrapper: only bridge can mint");
        require(totalSupply() + amount <= maxSupply, "EnergyCreditWrapper: exceeds max supply");
        
        suiCreditBalances[suiCreditId] += amount;
        _mint(to, amount);
        
        emit Minted(to, amount, suiCreditId);
    }

    /**
     * @dev Burn wrapped tokens and prepare for redemption on Sui
     * @param amount Amount to burn
     * @param suiCreditId Sui credit identifier to redeem
     */
    function burn(uint256 amount, bytes32 suiCreditId) external {
        require(
            suiCreditBalances[suiCreditId] >= amount,
            "EnergyCreditWrapper: insufficient credit balance"
        );
        
        suiCreditBalances[suiCreditId] -= amount;
        _burn(msg.sender, amount);
        
        emit Burned(msg.sender, amount, suiCreditId);
    }

    /**
     * @dev Get available balance for a specific Sui credit
     */
    function getSuiCreditBalance(bytes32 suiCreditId) external view returns (uint256) {
        return suiCreditBalances[suiCreditId];
    }
}

