'use client';

import { useCurrentWallet, ConnectButton } from '@mysten/dapp-kit';
import Link from 'next/link';
import Dashboard from '@/components/Dashboard';
import TradingMarket from '@/components/TradingMarket';
import SelfOnchainFlow from '@/components/SelfOnchainFlow';

export default function Home() {
  const { currentWallet, isConnected } = useCurrentWallet();

  return (
    <main className="min-h-screen p-6 md:p-8 lg:p-12 relative">
      {/* 標題區域 */}
      <header className="mb-8 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center mb-4">
          <div className="w-16 h-16 bg-gradient-energy rounded-2xl flex items-center justify-center shadow-glow mr-4">
            <span className="text-3xl">⚡</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gradient">
            綠能共享平台
          </h1>
        </div>
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
          基於區塊鏈與IoT的P2P潔淨能源交易平台
        </p>
      </header>

      {/* 錢包連接狀態卡片 */}
      <div className="mb-8 max-w-4xl mx-auto animate-slide-up">
        <div className={`glass-card-strong ${isConnected ? 'bg-gradient-to-r from-energy-50/50 to-sky-50/50 border-energy-200/50' : 'border-amber-200/50 bg-amber-50/30'}`}>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-energy-500 animate-pulse-soft' : 'bg-amber-500'}`}></div>
              {isConnected ? (
                <div>
                  <p className="text-energy-700 font-semibold flex items-center gap-2">
                    <span>✅</span> 已連接錢包
                  </p>
                  <p className="text-sm text-gray-600 font-mono mt-1">
                    {currentWallet?.address?.substring(0, 12)}...{currentWallet?.address?.substring(currentWallet.address.length - 8)}
                  </p>
                </div>
              ) : (
                <p className="text-amber-800 font-medium">請連接 Sui 錢包以開始使用</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isConnected && (
                <span className="badge-success">已就緒</span>
              )}
              <ConnectButton />
            </div>
          </div>
        </div>
      </div>

      {/* 主要功能區塊 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 mb-8 max-w-7xl mx-auto">
        {/* 儀表板 */}
        <section className="glass-card-hover animate-slide-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-energy-400 to-energy-600 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-2xl">📊</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-800">能源儀表板</h2>
          </div>
          <Dashboard />
        </section>

        {/* 交易市場 */}
        <section className="glass-card-hover animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-sky-600 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-2xl">💹</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-800">交易市場</h2>
          </div>
          <TradingMarket />
        </section>
      </div>

      {/* 身份驗證 */}
      <section className="glass-card-hover mb-8 max-w-7xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
            <span className="text-2xl">🔐</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-800">身份驗證</h2>
          <span className="badge-info">Self Onchain</span>
        </div>
        <SelfOnchainFlow />
      </section>

      {/* 導航連結 */}
      <nav className="flex flex-wrap gap-4 justify-center max-w-4xl mx-auto animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <Link
          href="/meters"
          className="btn-secondary flex items-center gap-2"
        >
          <span>🔌</span>
          <span>電表管理</span>
        </Link>
        <Link
          href="/history"
          className="btn-secondary flex items-center gap-2"
        >
          <span>📜</span>
          <span>交易歷史</span>
        </Link>
        <Link
          href="/docs"
          className="btn-secondary flex items-center gap-2"
        >
          <span>📚</span>
          <span>文件</span>
        </Link>
      </nav>
    </main>
  );
}

