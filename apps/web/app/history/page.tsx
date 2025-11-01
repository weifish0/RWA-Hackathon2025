'use client';

import Link from 'next/link';
import { useAccount } from 'wagmi';
import { useState, useEffect } from 'react';
import CustomConnectButton from '@/components/CustomConnectButton';

interface Transaction {
  id: string;
  type: 'buy' | 'sell' | 'transfer' | 'mint';
  amount: number;
  price?: number;
  total?: number;
  from?: string;
  to?: string;
  timestamp: Date;
  status: 'completed' | 'pending' | 'failed';
  txHash?: string;
}

export default function HistoryPage() {
  const { isConnected, address } = useAccount();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'buy' | 'sell' | 'transfer'>('all');

  // 模擬交易歷史數據
  useEffect(() => {
    const generateMockTransactions = (): Transaction[] => {
      const now = Date.now();
      return [
        {
          id: 'tx-001',
          type: 'sell',
          amount: 10.5,
          price: 0.15,
          total: 1.575,
          from: address || '0x1234...5678',
          to: '0xabcd...efgh',
          timestamp: new Date(now - 2 * 3600000), // 2小時前
          status: 'completed',
          txHash: '0xa1b2c3d4e5f6...',
        },
        {
          id: 'tx-002',
          type: 'buy',
          amount: 5.2,
          price: 0.145,
          total: 0.754,
          from: '0x9876...5432',
          to: address || '0x1234...5678',
          timestamp: new Date(now - 5 * 3600000), // 5小時前
          status: 'completed',
          txHash: '0xf1e2d3c4b5a6...',
        },
        {
          id: 'tx-003',
          type: 'mint',
          amount: 25.0,
          from: undefined,
          to: address || '0x1234...5678',
          timestamp: new Date(now - 24 * 3600000), // 1天前
          status: 'completed',
          txHash: '0x1234abcd5678...',
        },
        {
          id: 'tx-004',
          type: 'sell',
          amount: 8.3,
          price: 0.152,
          total: 1.262,
          from: address || '0x1234...5678',
          to: '0x1111...2222',
          timestamp: new Date(now - 2 * 24 * 3600000), // 2天前
          status: 'completed',
          txHash: '0xabcd1234efgh...',
        },
        {
          id: 'tx-005',
          type: 'buy',
          amount: 12.0,
          price: 0.148,
          total: 1.776,
          from: '0x3333...4444',
          to: address || '0x1234...5678',
          timestamp: new Date(now - 3 * 24 * 3600000), // 3天前
          status: 'pending',
        },
      ];
    };

    setLoading(true);
    setTimeout(() => {
      setTransactions(generateMockTransactions());
      setLoading(false);
    }, 500);
  }, [address]);

  // 過濾交易
  const filteredTransactions =
    filter === 'all'
      ? transactions
      : transactions.filter(tx => tx.type === filter);

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'buy':
        return '📥';
      case 'sell':
        return '📤';
      case 'transfer':
        return '🔄';
      case 'mint':
        return '✨';
      default:
        return '📝';
    }
  };

  const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'completed':
        return <span className="badge-success">已完成</span>;
      case 'pending':
        return <span className="badge-warning">處理中</span>;
      case 'failed':
        return <span className="badge-danger">失敗</span>;
    }
  };

  return (
    <main className="min-h-screen p-6 md:p-8 lg:p-12 relative">
      {/* 標題區域 */}
      <header className="mb-8 animate-fade-in">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="btn-secondary px-4 py-2 text-sm">
              ← 返回首頁
            </Link>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-gradient mb-2">
                📜 交易歷史
              </h1>
              <p className="text-gray-600">查看所有能源交易記錄</p>
            </div>
          </div>
          <CustomConnectButton />
        </div>
      </header>

      {/* 連接提示 */}
      {!isConnected && (
        <div className="glass-card-strong mb-8 border-amber-200/50 bg-amber-50/30">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <p className="text-amber-800 font-medium">
              請先連接 MetaMask 錢包以查看交易歷史
            </p>
          </div>
        </div>
      )}

      {/* 過濾器 */}
      {isConnected && (
        <div className="mb-6 max-w-7xl mx-auto">
          <div className="glass-card p-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-semibold text-gray-600">篩選:</span>
              {(['all', 'buy', 'sell', 'transfer'] as const).map((filterType) => (
                <button
                  key={filterType}
                  onClick={() => setFilter(filterType)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    filter === filterType
                      ? 'bg-energy-500 text-white shadow-md'
                      : 'bg-white text-gray-600 hover:bg-energy-50'
                  }`}
                >
                  {filterType === 'all'
                    ? '全部'
                    : filterType === 'buy'
                    ? '買入'
                    : filterType === 'sell'
                    ? '賣出'
                    : '轉帳'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 交易列表 */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-energy-200 border-t-energy-500 rounded-full animate-spin"></div>
              <p className="text-gray-600 font-medium">載入中...</p>
            </div>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <span className="text-6xl mb-4 block">📭</span>
            <p className="text-xl font-semibold text-gray-700 mb-2">尚無交易記錄</p>
            <p className="text-gray-500">開始交易後，記錄會顯示在這裡</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTransactions.map((tx) => (
              <div
                key={tx.id}
                className="glass-card-hover p-5 bg-gradient-to-r from-white/40 to-energy-50/30 border-energy-200/30"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-energy-400 to-energy-600 rounded-xl flex items-center justify-center text-2xl shadow-md">
                      {getTransactionIcon(tx.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-gray-800">
                          {tx.type === 'buy'
                            ? '買入能源'
                            : tx.type === 'sell'
                            ? '賣出能源'
                            : tx.type === 'mint'
                            ? '鑄造能源信用'
                            : '轉帳'}
                        </h3>
                        {getStatusBadge(tx.status)}
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500">數量:</span>
                          <span className="ml-2 font-semibold text-energy-600">
                            {tx.amount.toFixed(2)} kWh
                          </span>
                        </div>
                        {tx.price && (
                          <div>
                            <span className="text-gray-500">價格:</span>
                            <span className="ml-2 font-semibold text-gray-700">
                              ${tx.price.toFixed(4)}/kWh
                            </span>
                          </div>
                        )}
                        {tx.total && (
                          <div>
                            <span className="text-gray-500">總額:</span>
                            <span className="ml-2 font-semibold text-energy-700">
                              ${tx.total.toFixed(2)}
                            </span>
                          </div>
                        )}
                        <div>
                          <span className="text-gray-500">時間:</span>
                          <span className="ml-2 font-medium text-gray-700">
                            {tx.timestamp.toLocaleString('zh-TW')}
                          </span>
                        </div>
                      </div>
                      {tx.txHash && (
                        <div className="mt-2 text-xs">
                          <span className="text-gray-500">交易哈希:</span>
                          <span className="ml-2 font-mono text-energy-600">
                            {tx.txHash}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  {tx.txHash && (
                    <button className="btn-secondary px-4 py-2 text-sm whitespace-nowrap">
                      查看詳情
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

