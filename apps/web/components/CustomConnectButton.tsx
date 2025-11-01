'use client';

import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { useState } from 'react';

/**
 * 自定義連接按鈕組件 - 使用 MetaMask
 * 連接 EVM 鏈（Celo）進行演示
 */
export default function CustomConnectButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const [showHelp, setShowHelp] = useState(false);

  // 獲取 MetaMask 連接器
  const metaMaskConnector = connectors.find(
    (connector) => connector.id === 'metaMask' || connector.id === 'injected'
  );

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-end">
          <span className="text-xs text-energy-600 font-medium">
            MetaMask 已連接
          </span>
          <span className="text-xs text-gray-500 font-mono">
            {address.substring(0, 6)}...{address.substring(address.length - 4)}
          </span>
        </div>
        <button
          onClick={() => disconnect()}
          className="btn-secondary px-4 py-2 text-sm"
        >
          斷開
        </button>
      </div>
    );
  }

  const handleConnect = () => {
    if (metaMaskConnector) {
      connect({ connector: metaMaskConnector });
    } else {
      setShowHelp(true);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleConnect}
        disabled={isPending || !metaMaskConnector}
        className="btn-primary px-6 py-3 font-semibold transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
      >
        {isPending ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>連接中...</span>
          </>
        ) : (
          <>
            <span>🦊</span>
            <span>連接 MetaMask</span>
          </>
        )}
      </button>

      {!metaMaskConnector && (
        <div className="mt-2">
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="text-xs text-amber-600 hover:text-amber-700 underline"
          >
            {showHelp ? '隱藏' : '顯示'} 安裝說明
          </button>
          {showHelp && (
            <div className="absolute top-full left-0 mt-2 glass-card p-4 text-sm max-w-xs z-50 shadow-xl">
              <div className="space-y-2">
                <p className="font-semibold text-gray-800">安裝 MetaMask</p>
                <ol className="list-decimal list-inside space-y-1 text-xs text-gray-600">
                  <li>前往 MetaMask 官網或 Chrome Web Store</li>
                  <li>點擊「下載」或「添加到 Chrome」</li>
                  <li>按照指引創建或導入錢包</li>
                  <li>刷新此頁面後點擊「連接 MetaMask」</li>
                </ol>
                <a
                  href="https://metamask.io/download/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-2 btn-success text-center text-xs py-2"
                >
                  安裝 MetaMask
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {metaMaskConnector && !isConnected && (
        <div className="mt-2 text-xs text-gray-500 italic">
          💡 點擊按鈕連接 MetaMask 錢包
        </div>
      )}
    </div>
  );
}

