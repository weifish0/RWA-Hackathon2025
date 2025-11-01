'use client';

import { useState } from 'react';
import { useCurrentWallet } from '@mysten/dapp-kit';

export default function TradingMarket() {
  const { isConnected } = useCurrentWallet();
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('sell');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState<{ type: 'buy' | 'sell'; amount: string; price: string; timestamp: Date } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected) {
      alert('請先連接錢包');
      return;
    }

    setIsSubmitting(true);
    
    // 模擬交易提交（延遲以模擬真實交易）
    setTimeout(() => {
      setLastOrder({
        type: orderType,
        amount,
        price,
        timestamp: new Date(),
      });
      setIsSubmitting(false);
      
      // 顯示成功消息
      alert(`${orderType === 'sell' ? '賣單' : '買單'}創建成功！\n數量: ${amount} kWh\n價格: ${price} USDC/kWh`);
      
      // 重置表單
      setAmount('');
      setPrice('');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* 訂單類型切換 */}
      <div className="flex gap-3 p-1 bg-gray-100 rounded-xl">
        <button
          onClick={() => setOrderType('sell')}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
            orderType === 'sell' 
              ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md scale-105' 
              : 'bg-transparent text-gray-600 hover:bg-white'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <span>📤</span>
            <span>賣出</span>
          </span>
        </button>
        <button
          onClick={() => setOrderType('buy')}
          className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
            orderType === 'buy' 
              ? 'bg-gradient-to-r from-energy-500 to-energy-600 text-white shadow-md scale-105' 
              : 'bg-transparent text-gray-600 hover:bg-white'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <span>📥</span>
            <span>買入</span>
          </span>
        </button>
      </div>

      {/* 訂單表單 */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">
            {orderType === 'sell' ? '賣出數量' : '買入數量'} (kWh)
          </label>
          <div className="relative">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.001"
              min="0"
              className="input"
              required
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
              kWh
            </div>
          </div>
        </div>

        <div>
          <label className="label">
            {orderType === 'sell' ? '最低價格' : '最高價格'} (USDC/kWh)
          </label>
          <div className="relative">
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="input"
              required
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
              USDC
            </div>
          </div>
        </div>

        {amount && price && (
          <div className="glass-card p-4 bg-gradient-to-r from-energy-50/40 to-sky-50/40 border-energy-200/30">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-gray-700">預估總金額:</span>
              <span className="text-xl font-bold text-energy-700">
                ${(parseFloat(amount) * parseFloat(price)).toFixed(2)} USDC
              </span>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={!isConnected || isSubmitting}
          className={`w-full ${orderType === 'sell' ? 'btn-danger' : 'btn-success'} ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <span className="flex items-center justify-center gap-2">
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>處理中...</span>
              </>
            ) : (
              <>
                {orderType === 'sell' ? '📤' : '📥'}
                <span>{orderType === 'sell' ? '創建賣單' : '創建買單'}</span>
              </>
            )}
          </span>
        </button>
        
        {lastOrder && (
          <div className="glass-card p-4 bg-gradient-to-r from-energy-50/60 to-sky-50/60 border-energy-300/40 animate-fade-in">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{lastOrder.type === 'sell' ? '📤' : '📥'}</span>
              <p className="font-semibold text-gray-800">最新訂單</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-600">類型:</span>
                <span className="ml-2 font-medium">{lastOrder.type === 'sell' ? '賣單' : '買單'}</span>
              </div>
              <div>
                <span className="text-gray-600">數量:</span>
                <span className="ml-2 font-medium">{lastOrder.amount} kWh</span>
              </div>
              <div>
                <span className="text-gray-600">價格:</span>
                <span className="ml-2 font-medium">{lastOrder.price} USDC/kWh</span>
              </div>
              <div>
                <span className="text-gray-600">時間:</span>
                <span className="ml-2 font-medium text-xs">{lastOrder.timestamp.toLocaleTimeString('zh-TW')}</span>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* 市場資訊 */}
      <div className="glass-card bg-gradient-to-br from-sky-50/40 to-energy-50/40 border-sky-200/30">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">📊</span>
          <h3 className="font-bold text-gray-800 text-lg">市場資訊</h3>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg">
            <span className="text-sm font-medium text-gray-600">當前價格:</span>
            <span className="font-mono font-bold text-sky-600">0.15 USDC/kWh</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg">
            <span className="text-sm font-medium text-gray-600">24h 成交量:</span>
            <span className="font-mono font-bold text-energy-600">1,234.56 kWh</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg">
            <span className="text-sm font-medium text-gray-600">市場深度:</span>
            <span className="font-mono font-bold text-gray-700">5,678.90 kWh</span>
          </div>
        </div>
      </div>

      {/* 連接提示 */}
      {!isConnected && (
        <div className="glass-card p-4 bg-gradient-to-r from-amber-50/40 to-amber-100/40 border-amber-200/30 animate-pulse-soft">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <p className="text-sm font-semibold text-amber-800">
              請先連接錢包以進行交易
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

