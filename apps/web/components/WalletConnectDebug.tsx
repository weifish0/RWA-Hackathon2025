'use client';

import { useCurrentWallet } from '@mysten/dapp-kit';
import { useEffect, useState } from 'react';

/**
 * 錢包連接調試組件（僅用於開發）
 * 幫助診斷錢包連接問題
 */
export default function WalletConnectDebug() {
  const { currentWallet, isConnected } = useCurrentWallet();
  const [showDebug, setShowDebug] = useState(false);
  const [hasWalletExtension, setHasWalletExtension] = useState<boolean | null>(null);

  useEffect(() => {
    // 只在開發模式下顯示
    if (process.env.NODE_ENV === 'development') {
      setShowDebug(true);
    }

    // 檢查是否有錢包擴展 - 更全面的檢測方式
    const checkWalletExtension = () => {
      if (typeof window !== 'undefined') {
        const win = window as any;
        
        // 檢查多種可能的 Sui Wallet 標識
        // Sui Wallet 使用 Wallet Standard，可能通過 window.suiWallet 或其他方式暴露
        const possibleWalletKeys = [
          'suiWallet',
          '__sui_wallet__',
          'sui',
          'wallet',
          // 檢查 Wallet Standard
          'navigator' in window && (navigator as any).wallets,
        ];

        let hasExtension = false;
        
        // 方法1: 直接檢查全局對象
        for (const key of ['suiWallet', '__sui_wallet__', 'sui']) {
          if (win[key]) {
            hasExtension = true;
            console.log(`✅ 檢測到 Sui Wallet (${key})`);
            break;
          }
        }

        // 方法2: 檢查 Wallet Standard (新版本可能使用)
        if (!hasExtension && win.navigator?.wallets) {
          const wallets = win.navigator.wallets;
          if (Array.isArray(wallets)) {
            hasExtension = wallets.some((w: any) => 
              w?.name?.toLowerCase().includes('sui') || 
              w?.icon?.includes('sui')
            );
          }
        }

        // 方法3: 檢查 DOM 中是否有 Sui Wallet 注入的元素
        if (!hasExtension) {
          try {
            // 某些錢包會注入 iframe 或其他元素
            const hasInjectedElement = document.querySelector('[data-wallet="sui"]') !== null;
            if (hasInjectedElement) {
              hasExtension = true;
            }
          } catch (e) {
            // 忽略錯誤
          }
        }

        setHasWalletExtension(hasExtension);
        
        if (!hasExtension) {
          console.log('🔍 錢包檢測詳情:', {
            windowKeys: Object.keys(win).filter(k => k.toLowerCase().includes('sui') || k.toLowerCase().includes('wallet')),
            navigatorWallets: win.navigator?.wallets,
          });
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
          {currentWallet && (
            <>
              <div>
                <strong>錢包名稱:</strong> {currentWallet.name || 'Unknown'}
              </div>
              <div>
                <strong>錢包地址:</strong>{' '}
                <span className="font-mono text-[10px]">
                  {currentWallet.address?.substring(0, 8)}...
                  {currentWallet.address?.substring(currentWallet.address.length - 6)}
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
              ⚠️ 手動檢測未發現錢包
              <br />
              <span className="text-gray-600 italic">
                💡 但 ConnectButton 仍可能工作，因為它使用 Wallet Standard API
              </span>
              <br />
              <br />
              如果已安裝但仍無法連接：
              <br />
              1. 刷新頁面（F5）
              <br />
              2. 確認 Sui Wallet 已啟用
              <br />
              3. 點擊 Connect Wallet 按鈕嘗試連接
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
                  currentWallet: currentWallet
                    ? {
                        name: currentWallet.name,
                        address: currentWallet.address,
                      }
                    : null,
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

