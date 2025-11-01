'use client';

import { useEffect, useState } from 'react';
import { useAccount } from 'wagmi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface MeterData {
  meterId: string;
  timestamp: number;
  production: number;
  consumption: number;
  netFlow: number;
}

export default function Dashboard() {
  const { address } = useAccount();
  const [data, setData] = useState<MeterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalProduction: 0,
    totalConsumption: 0,
    totalNetFlow: 0,
  });
  const [updateTrigger, setUpdateTrigger] = useState(0); // 觸發動畫

  // 模擬數據生成函數 - 添加平滑變化
  const generateMockData = (previousData?: MeterData[]) => {
    // 如果有舊數據，基於舊數據進行小幅變化，使變化更平滑
    if (previousData && previousData.length > 0) {
      return previousData.map((oldData, i) => {
        // 最新的數據點變化更大，舊的數據點變化較小
        const changeFactor = i === previousData.length - 1 ? 0.3 : 0.1;
        const production = Math.max(0.5, oldData.production + (Math.random() - 0.5) * changeFactor * 2);
        const consumption = Math.max(0.3, oldData.consumption + (Math.random() - 0.5) * changeFactor * 1.5);
        const netFlow = production - consumption;
        
        return {
          meterId: 'METER-0001',
          timestamp: Date.now() - (previousData.length - 1 - i) * 3600000,
          production: Number(production.toFixed(2)),
          consumption: Number(consumption.toFixed(2)),
          netFlow: Number(netFlow.toFixed(2)),
        };
      });
    }

    // 初始數據生成
    const mockData: MeterData[] = Array.from({ length: 24 }, (_, i) => ({
      meterId: 'METER-0001',
      timestamp: Date.now() - (24 - i) * 3600000,
      production: 2 + Math.random() * 2,
      consumption: 1 + Math.random() * 1.5,
      netFlow: 0,
    })).map(d => {
      const production = Number(d.production.toFixed(2));
      const consumption = Number(d.consumption.toFixed(2));
      return {
        ...d,
        production,
        consumption,
        netFlow: Number((production - consumption).toFixed(2)),
      };
    });

    return mockData;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 使用函數式更新，保留舊數據以實現平滑變化
        setData(prevData => {
          const mockData = generateMockData(prevData.length > 0 ? prevData : undefined);
          
          setSummary({
            totalProduction: mockData.reduce((sum, d) => sum + d.production, 0),
            totalConsumption: mockData.reduce((sum, d) => sum + d.consumption, 0),
            totalNetFlow: mockData.reduce((sum, d) => sum + d.netFlow, 0),
          });
          
          // 觸發更新動畫
          setUpdateTrigger(prev => prev + 1);
          
          return mockData;
        });
      } catch (error) {
        console.error('Failed to generate data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // 每 3 秒更新一次，讓數據實時跳動
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [address]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-energy-200 border-t-energy-500 rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">載入中...</p>
        </div>
      </div>
    );
  }

  const chartData = data.map(d => ({
    time: new Date(d.timestamp).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }),
    production: d.production,
    consumption: d.consumption,
    netFlow: d.netFlow,
  }));

  return (
    <div className="space-y-6">
      {/* 統計摘要 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card bg-gradient-to-br from-white/40 to-energy-50/30 border-energy-200/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">總發電量</p>
            <span className="text-2xl">🌞</span>
          </div>
          <p 
            key={`production-${updateTrigger}`}
            className="text-3xl font-bold text-energy-600 mb-1 transition-all duration-500 number-pulse"
          >
            {summary.totalProduction.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500">kWh</p>
        </div>
        <div className="glass-card bg-gradient-to-br from-white/40 to-sky-50/30 border-sky-200/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">總用電量</p>
            <span className="text-2xl">🔌</span>
          </div>
          <p 
            key={`consumption-${updateTrigger}`}
            className="text-3xl font-bold text-sky-600 mb-1 transition-all duration-500 number-pulse"
          >
            {summary.totalConsumption.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500">kWh</p>
        </div>
        <div className={`glass-card ${summary.totalNetFlow >= 0 ? 'bg-gradient-to-br from-white/40 to-amber-50/30 border-amber-200/30' : 'bg-gradient-to-br from-white/40 to-red-50/30 border-red-200/30'}`}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">淨流量</p>
            <span className="text-2xl">{summary.totalNetFlow >= 0 ? '⚡' : '⚠️'}</span>
          </div>
          <p 
            key={`netflow-${updateTrigger}`}
            className={`text-3xl font-bold mb-1 transition-all duration-500 number-pulse ${summary.totalNetFlow >= 0 ? 'text-amber-600' : 'text-red-600'}`}
          >
            {summary.totalNetFlow >= 0 ? '+' : ''}{summary.totalNetFlow.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500">kWh</p>
        </div>
      </div>

      {/* 圖表 */}
      <div className="glass-card p-4">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-800 mb-1">24小時能源趨勢</h3>
          <p className="text-sm text-gray-500">即時監控能源生產與消費</p>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="time" 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb', 
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="production" 
                stroke="#22c55e" 
                strokeWidth={3}
                name="發電量"
                dot={{ fill: '#22c55e', r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line 
                type="monotone" 
                dataKey="consumption" 
                stroke="#0ea5e9" 
                strokeWidth={3}
                name="用電量"
                dot={{ fill: '#0ea5e9', r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line 
                type="monotone" 
                dataKey="netFlow" 
                stroke="#f59e0b" 
                strokeWidth={2}
                strokeDasharray="5 5"
                name="淨流量"
                dot={{ fill: '#f59e0b', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 當前餘額（模擬數據） */}
      <div className="glass-card bg-gradient-to-br from-gray-50/40 to-white/40 border-gray-200/30">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-600 mb-1">Energy Credit 餘額</p>
            {address ? (
              <>
                <p 
                  key={`balance-${updateTrigger}`}
                  className="text-3xl font-bold text-energy-600 mb-1 transition-all duration-500 number-pulse"
                >
                  {summary.totalNetFlow >= 0 ? summary.totalNetFlow.toFixed(2) : '0.00'} <span className="text-lg text-gray-500">kWh</span>
                </p>
                <p className="text-xs text-energy-600 flex items-center gap-1">
                  <span>⚡</span>
                  <span>基於淨流量計算（模擬數據）</span>
                </p>
              </>
            ) : (
              <>
                <p className="text-3xl font-bold text-gray-400 mb-1">
                  -- <span className="text-lg text-gray-400">kWh</span>
                </p>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <span>💡</span>
                  <span>連接錢包以查看餘額</span>
                </p>
              </>
            )}
          </div>
          <div className="w-16 h-16 bg-gradient-to-br from-energy-400 to-energy-600 rounded-2xl flex items-center justify-center shadow-md">
            <span className="text-3xl">⚡</span>
          </div>
        </div>
      </div>
    </div>
  );
}

