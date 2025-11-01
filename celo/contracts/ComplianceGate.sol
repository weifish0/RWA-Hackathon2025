// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ComplianceGate
 * @dev 驗證 Celo Self Onchain SDK 生成的身份證明
 * 
 * 功能：
 * - 驗證用戶的最小揭露憑證（國家、年齡、非制裁）
 * - 記錄已驗證的用戶地址
 * - 作為交易前的合規檢查門檻
 */
contract ComplianceGate is Ownable {
    // 映射：用戶地址 -> 驗證狀態
    mapping(address => bool) public verifiedUsers;
    
    // 映射：proof hash -> 是否已使用
    mapping(bytes32 => bool) public usedProofs;
    
    // Self Onchain SDK 驗證器地址
    address public selfOnchainVerifier;
    
    event UserVerified(address indexed user, bytes32 proofHash);
    event VerificationRevoked(address indexed user);
    event VerifierUpdated(address oldVerifier, address newVerifier);

    constructor(address _selfOnchainVerifier, address _initialOwner) Ownable(_initialOwner) {
        selfOnchainVerifier = _selfOnchainVerifier;
    }

    /**
     * @dev 更新驗證器地址
     */
    function setVerifier(address _verifier) external onlyOwner {
        address oldVerifier = selfOnchainVerifier;
        selfOnchainVerifier = _verifier;
        emit VerifierUpdated(oldVerifier, _verifier);
    }

    /**
     * @dev 驗證 Self Onchain proof
     * @param proof Self Onchain SDK 生成的證明
     * @return isValid 是否有效
     */
    function verifyProof(bytes calldata proof) external returns (bool) {
        require(selfOnchainVerifier != address(0), "ComplianceGate: verifier not set");
        
        // 計算 proof hash
        bytes32 proofHash = keccak256(proof);
        
        // 檢查是否已使用
        require(!usedProofs[proofHash], "ComplianceGate: proof already used");
        
        // 調用 Self Onchain 驗證器
        // 注意：實際實現需要根據 Self Onchain SDK 的文檔調整
        (bool success, bytes memory result) = selfOnchainVerifier.delegatecall(
            abi.encodeWithSignature("verify(bytes)", proof)
        );
        
        require(success, "ComplianceGate: verification failed");
        
        bool isValid = abi.decode(result, (bool));
        
        if (isValid) {
            // 標記 proof 為已使用
            usedProofs[proofHash] = true;
            
            // 標記用戶為已驗證
            verifiedUsers[msg.sender] = true;
            
            emit UserVerified(msg.sender, proofHash);
        }
        
        return isValid;
    }

    /**
     * @dev 檢查用戶是否已通過驗證
     */
    function isVerified(address user) external view returns (bool) {
        return verifiedUsers[user];
    }

    /**
     * @dev 撤銷用戶驗證（僅 owner）
     */
    function revokeVerification(address user) external onlyOwner {
        verifiedUsers[user] = false;
        emit VerificationRevoked(user);
    }

    /**
     * @dev 批量檢查多個用戶
     */
    function batchCheck(address[] calldata users) external view returns (bool[] memory) {
        bool[] memory results = new bool[](users.length);
        for (uint256 i = 0; i < users.length; i++) {
            results[i] = verifiedUsers[users[i]];
        }
        return results;
    }
}

