'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';

export default function TradingMarket() {
  const { isConnected } = useAccount();
  const [orderType, setOrderType] = useState<'buy' | 'sell'>('sell');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orders, setOrders] = useState<Array<{
    id: string;
    type: 'buy' | 'sell';
    amount: string;
    price: string;
    timestamp: Date;
    status: 'pending' | 'active' | 'cancelled';
  }>>([]);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);

  // 實時市場數據
  const [marketData, setMarketData] = useState({
    currentPrice: 0.15,
    volume24h: 1234.56,
    marketDepth: 5678.90,
  });
  const [updateTrigger, setUpdateTrigger] = useState(0); // 觸發動畫

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected) {
      alert('請先連接錢包');
      return;
    }

    setIsSubmitting(true);
    
    // 模擬交易提交（延遲以模擬真實交易）
    setTimeout(() => {
      const newOrder = {
        id: `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: orderType,
        amount,
        price,
        timestamp: new Date(),
        status: 'active' as const,
      };
      
      setOrders(prev => [newOrder, ...prev]);
      setIsSubmitting(false);
      
      // 顯示成功消息
      alert(`${orderType === 'sell' ? '賣單' : '買單'}創建成功！\n數量: ${amount} kWh\n價格: ${price} USDC/kWh`);
      
      // 重置表單
      setAmount('');
      setPrice('');
    }, 1500);
  };

  // 實時更新市場數據
  useEffect(() => {
    const updateMarketData = () => {
      setMarketData(prev => {
        // 價格在 0.14-0.16 之間波動
        const priceChange = (Math.random() - 0.5) * 0.02;
        const newPrice = Math.max(0.14, Math.min(0.16, prev.currentPrice + priceChange));
        
        // 成交量在 ±5% 範圍內變化
        const volumeChange = (Math.random() - 0.5) * 0.1;
        const newVolume = Math.max(1000, prev.volume24h * (1 + volumeChange));
        
        // 市場深度在 ±3% 範圍內變化
        const depthChange = (Math.random() - 0.5) * 0.06;
        const newDepth = Math.max(5000, prev.marketDepth * (1 + depthChange));
        
        const newData = {
          currentPrice: Number(newPrice.toFixed(4)),
          volume24h: Number(newVolume.toFixed(2)),
          marketDepth: Number(newDepth.toFixed(2)),
        };
        
        // 觸發更新動畫
        setUpdateTrigger(prev => prev + 1);
        
        return newData;
      });
    };

    // 每 2 秒更新一次市場數據
    const interval = setInterval(updateMarketData, 2000);
    updateMarketData(); // 立即執行一次

    return () => clearInterval(interval);
  }, []);

  // 撤銷訂單
  const handleCancelOrder = (orderId: string) => {
    setCancellingOrderId(orderId);
    
    // 模擬撤銷過程
    setTimeout(() => {
      setOrders(prev => prev.map(order => 
        order.id === orderId 
          ? { ...order, status: 'cancelled' as const }
          : order
      ));
      
      // 延遲移除已撤銷的訂單（顯示撤銷狀態 2 秒後移除）
      setTimeout(() => {
        setOrders(prev => prev.filter(order => order.id !== orderId));
        setCancellingOrderId(null);
      }, 2000);
    }, 800);
  };

  // 獲取活動訂單（未撤銷的訂單）
  const activeOrders = orders.filter(order => order.status !== 'cancelled');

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
        
        {activeOrders.length > 0 && (
          <div className="glass-card p-4 bg-gradient-to-r from-energy-50/60 to-sky-50/60 border-energy-300/40">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-lg">📋</span>
                <p className="font-semibold text-gray-800">我的訂單 ({activeOrders.length})</p>
              </div>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {activeOrders.map((order) => (
                <div
                  key={order.id}
                  className={`glass-card p-3 bg-white/60 rounded-lg border ${
                    order.type === 'sell' 
                      ? 'border-red-200/50' 
                      : 'border-energy-200/50'
                  } ${
                    cancellingOrderId === order.id ? 'opacity-50' : ''
                  } transition-all duration-300`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{order.type === 'sell' ? '📤' : '📥'}</span>
                        <span className={`font-semibold text-sm ${
                          order.type === 'sell' ? 'text-red-600' : 'text-energy-600'
                        }`}>
                          {order.type === 'sell' ? '賣單' : '買單'}
                        </span>
                        {order.status === 'cancelled' && (
                          <span className="badge-danger text-xs">已撤銷</span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-500">數量:</span>
                          <span className="ml-1 font-medium text-gray-700">{order.amount} kWh</span>
                        </div>
                        <div>
                          <span className="text-gray-500">價格:</span>
                          <span className="ml-1 font-medium text-gray-700">{order.price} USDC</span>
                        </div>
                        <div>
                          <span className="text-gray-500">總額:</span>
                          <span className="ml-1 font-medium text-gray-700">
                            ${(parseFloat(order.amount) * parseFloat(order.price)).toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">時間:</span>
                          <span className="ml-1 font-medium text-gray-700 text-[10px]">
                            {order.timestamp.toLocaleTimeString('zh-TW')}
                          </span>
                        </div>
                      </div>
                    </div>
                    {order.status === 'active' && (
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        disabled={cancellingOrderId === order.id || !isConnected}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                          cancellingOrderId === order.id
                            ? 'bg-gray-300 text-gray-500 cursor-wait'
                            : 'bg-red-500 hover:bg-red-600 text-white hover:shadow-md'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {cancellingOrderId === order.id ? (
                          <span className="flex items-center gap-1">
                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            撤銷中...
                          </span>
                        ) : (
                          '撤銷'
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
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
            <span 
              key={`price-${updateTrigger}`}
              className="font-mono font-bold text-sky-600 transition-all duration-300 number-pulse"
            >
              {marketData.currentPrice.toFixed(4)} USDC/kWh
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg">
            <span className="text-sm font-medium text-gray-600">24h 成交量:</span>
            <span 
              key={`volume-${updateTrigger}`}
              className="font-mono font-bold text-energy-600 transition-all duration-300 number-pulse"
            >
              {marketData.volume24h.toLocaleString('zh-TW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kWh
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-white/60 rounded-lg">
            <span className="text-sm font-medium text-gray-600">市場深度:</span>
            <span 
              key={`depth-${updateTrigger}`}
              className="font-mono font-bold text-gray-700 transition-all duration-300 number-pulse"
            >
              {marketData.marketDepth.toLocaleString('zh-TW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kWh
            </span>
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

