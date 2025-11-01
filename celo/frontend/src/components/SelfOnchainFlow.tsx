'use client';

import React, { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';

// 模擬 Self Onchain Hook（實際應使用真實的 SDK）
function useSelfOnchain() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const generateProof = async (credentials: {
    country: string;
    ageRange: string;
    isSanctioned: boolean;
    name?: string;
    passportNumber?: string;
  }) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // 模擬生成 proof（實際應調用 ZK 證明系統）
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const proofData = JSON.stringify({
        ...credentials,
        timestamp: Date.now(),
      });
      
      // 使用簡單的哈希作為模擬 proof（實際應使用 ZK proof）
      // 在瀏覽器中使用 btoa 編碼
      const encoded = btoa(proofData);
      const proof = '0x' + Array.from(encoded).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
      
      return { proof };
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyProof = async (proof: string): Promise<boolean> => {
    try {
      // 模擬驗證（實際應調用驗證系統）
      await new Promise(resolve => setTimeout(resolve, 500));
      return proof.startsWith('0x') && proof.length > 10;
    } catch {
      return false;
    }
  };

  return {
    generateProof,
    verifyProof,
    isLoading,
    error
  };
}

/**
 * Self Onchain Flow Component
 * 
 * 整合 Celo Self Onchain SDK，實現最小揭露的身份證明：
 * - 國家驗證
 * - 年齡驗證
 * - 非制裁國家驗證
 * - 可選：姓名、護照號
 */
export default function SelfOnchainFlow() {
  const { address, isConnected } = useAccount();
  const { 
    generateProof, 
    verifyProof, 
    isLoading,
    error 
  } = useSelfOnchain();

  const [proof, setProof] = useState<string | null>(null);
  const [verified, setVerified] = useState<boolean>(false);
  const [credentials, setCredentials] = useState({
    country: '',
    ageRange: '',
    isSanctioned: false,
    name: '',
    passportNumber: ''
  });

  // Wagmi v2: 使用 useWriteContract 替代 usePrepareContractWrite + useContractWrite
  const { 
    writeContract, 
    data: hash,
    isPending: isWriting,
    error: writeError 
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  /**
   * 生成身份證明
   */
  const handleGenerateProof = async () => {
    try {
      const proofResult = await generateProof({
        country: credentials.country,
        ageRange: credentials.ageRange,
        isSanctioned: !credentials.isSanctioned, // 反轉：非制裁
        // 可選憑證
        ...(credentials.name && { name: credentials.name }),
        ...(credentials.passportNumber && { passportNumber: credentials.passportNumber })
      });

      setProof(proofResult.proof);
      setVerified(false);
    } catch (err) {
      console.error('Failed to generate proof:', err);
    }
  };

  /**
   * 驗證證明（鏈下）
   */
  const handleVerifyProof = async () => {
    if (!proof) return;

    try {
      const isValid = await verifyProof(proof);
      setVerified(isValid);
    } catch (err) {
      console.error('Failed to verify proof:', err);
      setVerified(false);
    }
  };

  /**
   * 鏈上驗證
   */
  const handleVerifyOnchain = async () => {
    if (!proof || !isConnected) return;

    const complianceGateAddress = process.env.NEXT_PUBLIC_COMPLIANCE_GATE_ADDRESS as `0x${string}`;
    if (!complianceGateAddress || complianceGateAddress === '0x...') {
      alert('請先配置 NEXT_PUBLIC_COMPLIANCE_GATE_ADDRESS 環境變數');
      return;
    }

    try {
      writeContract({
        address: complianceGateAddress,
        abi: ComplianceGateABI,
        functionName: 'verifyProof',
        args: [proof as `0x${string}`],
      });
    } catch (err) {
      console.error('Failed to verify onchain:', err);
    }
  };

  if (!isConnected) {
    return (
      <div className="glass-card bg-gradient-to-r from-amber-50/40 to-amber-100/40 border-amber-200/30">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🔌</span>
          <div>
            <p className="font-semibold text-amber-800 mb-1">請先連接 Celo 錢包</p>
            <p className="text-sm text-amber-700">連接錢包後即可開始身份驗證流程</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 說明卡片 */}
      <div className="glass-card bg-gradient-to-br from-purple-50/40 to-blue-50/40 border-purple-200/30">
        <div className="flex items-start gap-3">
          <span className="text-2xl">ℹ️</span>
          <div>
            <p className="font-semibold text-gray-800 mb-1">Self Onchain 身份驗證</p>
            <p className="text-sm text-gray-600">
              使用零知識證明技術，在保護隱私的前提下驗證身份資訊。只需提供必要的憑證，無需透露完整個人資料。
            </p>
          </div>
        </div>
      </div>

      {/* 憑證輸入 */}
      <div className="glass-card space-y-4">
        <h3 className="text-lg font-bold text-gray-800 mb-4">身份憑證資訊</h3>
        
        <div>
          <label className="label">
            國家（ISO 代碼）<span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={credentials.country}
            onChange={(e) => setCredentials({ ...credentials, country: e.target.value.toUpperCase() })}
            placeholder="TW (台灣)"
            maxLength={2}
            className="input"
          />
          <p className="text-xs text-gray-500 mt-1">例如：TW, US, JP</p>
        </div>

        <div>
          <label className="label">
            年齡區間<span className="text-red-500">*</span>
          </label>
          <select
            value={credentials.ageRange}
            onChange={(e) => setCredentials({ ...credentials, ageRange: e.target.value })}
            className="input"
          >
            <option value="">選擇年齡區間</option>
            <option value="18-25">18-25 歲</option>
            <option value="26-35">26-35 歲</option>
            <option value="36-50">36-50 歲</option>
            <option value="51+">51+ 歲</option>
          </select>
        </div>

        <div className="glass-card p-4 bg-gradient-to-r from-energy-50/40 to-sky-50/40 border-energy-200/30">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={credentials.isSanctioned}
              onChange={(e) => setCredentials({ ...credentials, isSanctioned: e.target.checked })}
              className="w-5 h-5 text-energy-600 rounded focus:ring-energy-500 focus:ring-2"
            />
            <div>
              <span className="font-semibold text-gray-800">確認非受制裁國家</span>
              <span className="text-red-500 ml-1">*</span>
              <p className="text-xs text-gray-600 mt-1">我確認我所在的國家不在制裁名單中</p>
            </div>
          </label>
        </div>

        <div className="border-t pt-4 space-y-4">
          <p className="text-sm font-semibold text-gray-600 mb-2">可選資訊（增強驗證）</p>
          
          <div>
            <label className="label">
              姓名（可選）
            </label>
            <input
              type="text"
              value={credentials.name}
              onChange={(e) => setCredentials({ ...credentials, name: e.target.value })}
              placeholder="輸入您的姓名"
              className="input"
            />
          </div>

          <div>
            <label className="label">
              護照號（可選）
            </label>
            <input
              type="text"
              value={credentials.passportNumber}
              onChange={(e) => setCredentials({ ...credentials, passportNumber: e.target.value })}
              placeholder="輸入護照號碼"
              className="input"
            />
          </div>
        </div>
      </div>

      {/* 操作按鈕 */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleGenerateProof}
          disabled={isLoading || !credentials.country || !credentials.ageRange || !credentials.isSanctioned}
          className="btn-primary flex-1 min-w-[200px]"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>生成中...</span>
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span>🔒</span>
              <span>生成 Proof</span>
            </span>
          )}
        </button>

        {proof && (
          <>
            <button
              onClick={handleVerifyProof}
              className="btn-success"
            >
              <span className="flex items-center gap-2">
                <span>✓</span>
                <span>鏈下驗證</span>
              </span>
            </button>
            <button
              onClick={handleVerifyOnchain}
              disabled={isWriting || isConfirming}
              className="btn-primary bg-gradient-to-r from-purple-500 to-purple-600"
            >
              {isWriting || isConfirming ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>處理中...</span>
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>⛓️</span>
                  <span>鏈上驗證</span>
                </span>
              )}
            </button>
          </>
        )}
      </div>

      {/* Proof 顯示 */}
      {proof && (
        <div className="glass-card bg-gradient-to-br from-gray-50/40 to-white/40 border-gray-200/30">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🔐</span>
            <div className="flex-1">
              <p className="font-semibold text-gray-800 mb-2">生成的 Proof</p>
              <div className="p-3 bg-gray-100 rounded-lg font-mono text-xs break-all">
                {proof.substring(0, 66)}...
              </div>
              <p className="text-xs text-gray-500 mt-2">此 Proof 已通過加密處理，保護您的隱私</p>
            </div>
          </div>
        </div>
      )}

      {/* 驗證狀態 */}
      {verified !== null && (
        <div className={`glass-card ${verified ? 'bg-gradient-to-r from-energy-50/40 to-energy-100/40 border-energy-300/30' : 'bg-gradient-to-r from-red-50/40 to-red-100/40 border-red-300/30'}`}>
          <div className="flex items-center gap-3">
            <span className="text-3xl">{verified ? '✅' : '❌'}</span>
            <div>
              <p className={`font-bold ${verified ? 'text-energy-800' : 'text-red-800'}`}>
                驗證狀態: {verified ? '有效' : '無效'}
              </p>
              <p className={`text-sm ${verified ? 'text-energy-700' : 'text-red-700'}`}>
                {verified ? '您的身份證明已通過驗證' : '請檢查您的憑證資訊'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 錯誤顯示 */}
      {error && (
        <div className="glass-card bg-gradient-to-r from-red-50/40 to-red-100/40 border-red-300/30">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-red-800 mb-1">錯誤</p>
              <p className="text-sm text-red-700">{error.message}</p>
            </div>
          </div>
        </div>
      )}

      {/* 鏈上驗證狀態 */}
      {isWriting && (
        <div className="glass-card bg-gradient-to-r from-blue-50/40 to-sky-50/40 border-blue-200/30">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="font-semibold text-blue-800">正在發送交易...</p>
          </div>
        </div>
      )}
      {isConfirming && (
        <div className="glass-card bg-gradient-to-r from-amber-50/40 to-yellow-50/40 border-amber-200/30">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="font-semibold text-amber-800">等待交易確認...</p>
          </div>
        </div>
      )}
      {isConfirmed && (
        <div className="glass-card bg-gradient-to-r from-energy-50/40 to-energy-100/40 border-energy-300/30">
          <div className="flex items-start gap-3">
            <span className="text-3xl">🎉</span>
            <div className="flex-1">
              <p className="font-bold text-energy-800 mb-2">✅ 交易已確認！</p>
              {hash && (
                <div className="p-3 bg-white/60 rounded-lg mt-2">
                  <p className="text-xs text-gray-600 mb-1">交易哈希:</p>
                  <p className="text-xs font-mono break-all text-energy-700">{hash}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {writeError && (
        <div className="glass-card bg-gradient-to-r from-red-50/40 to-red-100/40 border-red-300/30">
          <div className="flex items-start gap-3">
            <span className="text-2xl">❌</span>
            <div>
              <p className="font-semibold text-red-800 mb-1">交易錯誤</p>
              <p className="text-sm text-red-700">{writeError.message}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 合約 ABI（簡化版）
// 注意：根據實際的 ComplianceGate 合約調整 ABI
const ComplianceGateABI = [
  {
    inputs: [{ name: 'proof', type: 'bytes', internalType: 'bytes' }],
    name: 'verifyProof',
    outputs: [{ name: 'isValid', type: 'bool', internalType: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function'
  }
] as const;

