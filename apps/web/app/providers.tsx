'use client';

import { SuiClientProvider, WalletProvider } from '@mysten/dapp-kit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getFullnodeUrl } from '@mysten/sui.js/client';
import { WagmiProvider } from 'wagmi';
import { createConfig, http } from 'wagmi';
import { celoAlfajores } from 'wagmi/chains';
import { injected, metaMask } from 'wagmi/connectors';
import { useState, useEffect, useMemo } from 'react';

// 創建 Sui 的 QueryClient
const suiQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
    },
  },
});

// 創建 Wagmi 的 QueryClient
const wagmiQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
    },
  },
});

const wagmiConfig = createConfig({
  chains: [celoAlfajores],
  transports: {
    [celoAlfajores.id]: http(),
  },
  // 使用 MetaMask 連接器
  connectors: [
    injected(),
    metaMask({
      dappMetadata: {
        name: '綠能共享平台',
        url: typeof window !== 'undefined' ? window.location.origin : '',
      },
    }),
  ],
});

export function Providers({ children }: { children: React.ReactNode }) {
  // 使用 useEffect 確保只在客戶端設置狀態，避免 SSR 問題
  const [suiNetwork, setSuiNetwork] = useState<'testnet' | 'mainnet'>('testnet');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // 可以從環境變數讀取，但需要在客戶端
    if (typeof window !== 'undefined') {
      const envNetwork = process.env.NEXT_PUBLIC_SUI_NETWORK;
      if (envNetwork === 'mainnet' || envNetwork === 'testnet') {
        setSuiNetwork(envNetwork);
      }
    }
  }, []);

  // 避免 SSR 時出現 localStorage 錯誤
  // 在客戶端渲染前返回空內容，避免 hydration 不匹配
  if (!mounted) {
    return null;
  }

  return (
    <QueryClientProvider client={suiQueryClient}>
      <SuiClientProvider
        networks={{
          testnet: { url: getFullnodeUrl('testnet') },
          mainnet: { url: getFullnodeUrl('mainnet') },
        }}
        defaultNetwork={suiNetwork}
        queryClient={suiQueryClient}
      >
        <WalletProvider 
          autoConnect={false}
          // 啟用所有可用的錢包，包括標準錢包
          enableUnsafeBurner={false}
          // 添加調試信息
          onConnectError={(error) => {
            console.error('Wallet connection error:', error);
            console.error('Error details:', {
              message: error.message,
              name: error.name,
              stack: error.stack,
            });
          }}
          // 連接成功回調
          onConnectSuccess={(wallet) => {
            console.log('✅ 錢包連接成功:', {
              name: wallet.name,
              accounts: wallet.accounts,
            });
          }}
        >
          <QueryClientProvider client={wagmiQueryClient}>
            <WagmiProvider config={wagmiConfig}>
              {children}
            </WagmiProvider>
          </QueryClientProvider>
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  );
}

