'use client';

import { useAccount } from 'wagmi';
import { useEffect, useState } from 'react';

/**
 * 錢包連接調試組件（僅用於開發）
 * 幫助診斷錢包連接問題
 */
export default function WalletConnectDebug() {
  const { address, isConnected } = useAccount();
  const [showDebug, setShowDebug] = useState(false);
  const [hasWalletExtension, setHasWalletExtension] = useState<boolean | null>(null);

  useEffect(() => {
    // 只在開發模式下顯示
    if (process.env.NODE_ENV === 'development') {
      setShowDebug(true);
    }

    // 檢查是否有 MetaMask 擴展
    const checkWalletExtension = () => {
      if (typeof window !== 'undefined') {
        const win = window as any;
        
        // 檢查 MetaMask
        const hasMetaMask = !!win.ethereum?.isMetaMask;
        
        setHasWalletExtension(hasMetaMask);
        
        if (!hasMetaMask) {
          console.log('🔍 未檢測到 MetaMask 擴展');
        } else {
          console.log('✅ 檢測到 MetaMask');
        }
      }
    };

    // 延遲檢測，給擴展一些時間加載
    const timeoutId = setTimeout(checkWalletExtension, 500);
    checkWalletExtension(); // 立即檢測一次

    return () => clearTimeout(timeoutId);
  }, []);

  if (!showDebug) return null;

  return (
    <div className="fixed bottom-4 right-4 glass-card p-4 text-xs max-w-sm z-50 shadow-lg">
      <button
        onClick={() => setShowDebug(!showDebug)}
        className="mb-2 text-gray-500 hover:text-gray-700 font-semibold"
      >
        {showDebug ? '隱藏' : '顯示'} 調試信息
      </button>
      {showDebug && (
        <div className="space-y-2">
          <div>
            <strong>連接狀態:</strong> {isConnected ? '✅ 已連接' : '❌ 未連接'}
          </div>
          {address && (
            <>
              <div>
                <strong>錢包名稱:</strong> MetaMask
              </div>
              <div>
                <strong>錢包地址:</strong>{' '}
                <span className="font-mono text-[10px]">
                  {address.substring(0, 8)}...
                  {address.substring(address.length - 6)}
                </span>
              </div>
            </>
          )}
          {hasWalletExtension !== null && (
            <div>
              <strong>擴展檢測:</strong>{' '}
              {hasWalletExtension ? (
                <span className="text-energy-600">✅ 已檢測到</span>
              ) : (
                <span className="text-amber-600">❌ 未檢測到</span>
              )}
            </div>
          )}
          {!isConnected && hasWalletExtension === false && (
            <div className="text-amber-600 font-semibold text-[10px] mt-2 p-2 bg-amber-50 rounded">
              ⚠️ 未檢測到 MetaMask 擴展
              <br />
              <br />
              如果已安裝但仍無法連接：
              <br />
              1. 刷新頁面（F5）
              <br />
              2. 確認 MetaMask 已啟用並解鎖
              <br />
              3. 點擊 Connect Wallet 按鈕嘗試連接
              <br />
              4. 確認已連接到正確的網絡（Celo Alfajores）
            </div>
          )}
          <details className="mt-2">
            <summary className="cursor-pointer text-gray-600 hover:text-gray-800">
              查看詳細信息
            </summary>
            <pre className="mt-2 text-[10px] overflow-auto max-h-40 bg-gray-50 p-2 rounded">
              {JSON.stringify(
                {
                  isConnected,
                  address,
                  hasWalletExtension,
                },
                null,
                2
              )}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}

