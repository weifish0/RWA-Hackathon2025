'use client';

import Link from 'next/link';
import { useAccount } from 'wagmi';
import { useState, useEffect } from 'react';
import CustomConnectButton from '@/components/CustomConnectButton';

interface Meter {
  id: string;
  name: string;
  location: string;
  status: 'active' | 'inactive' | 'maintenance';
  production: number;
  consumption: number;
  registeredAt: Date;
}

export default function MetersPage() {
  const { isConnected } = useAccount();
  const [meters, setMeters] = useState<Meter[]>([]);
  const [loading, setLoading] = useState(true);

  // 模擬電表數據
  useEffect(() => {
    const generateMockMeters = () => {
      const mockMeters: Meter[] = [
        {
          id: 'METER-0001',
          name: '主電表',
          location: '台北市信義區',
          status: 'active',
          production: 3.5,
          consumption: 2.1,
          registeredAt: new Date(Date.now() - 30 * 24 * 3600000), // 30天前
        },
        {
          id: 'METER-0002',
          name: '太陽能電表',
          location: '新北市板橋區',
          status: 'active',
          production: 5.2,
          consumption: 1.8,
          registeredAt: new Date(Date.now() - 15 * 24 * 3600000), // 15天前
        },
        {
          id: 'METER-0003',
          name: '備用電表',
          location: '桃園市中壢區',
          status: 'inactive',
          production: 0,
          consumption: 0,
          registeredAt: new Date(Date.now() - 7 * 24 * 3600000), // 7天前
        },
      ];
      return mockMeters;
    };

    setLoading(true);
    setTimeout(() => {
      setMeters(generateMockMeters());
      setLoading(false);
    }, 500);
  }, []);

  // 實時更新電表數據
  useEffect(() => {
    if (!isConnected || meters.length === 0) return;

    const updateMeterData = () => {
      setMeters(prevMeters =>
        prevMeters.map(meter => ({
          ...meter,
          production: meter.status === 'active' ? Math.max(0, meter.production + (Math.random() - 0.5) * 0.5) : 0,
          consumption: meter.status === 'active' ? Math.max(0, meter.consumption + (Math.random() - 0.5) * 0.3) : 0,
        }))
      );
    };

    const interval = setInterval(updateMeterData, 3000);
    return () => clearInterval(interval);
  }, [isConnected, meters.length]);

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
                🔌 電表管理
              </h1>
              <p className="text-gray-600">管理您的能源電表設備</p>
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
              請先連接 MetaMask 錢包以查看和管理電表
            </p>
          </div>
        </div>
      )}

      {/* 電表列表 */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-energy-200 border-t-energy-500 rounded-full animate-spin"></div>
              <p className="text-gray-600 font-medium">載入中...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {meters.map((meter) => (
              <div
                key={meter.id}
                className={`glass-card-hover ${
                  meter.status === 'active'
                    ? 'border-energy-200/50 bg-gradient-to-br from-white/40 to-energy-50/30'
                    : meter.status === 'maintenance'
                    ? 'border-amber-200/50 bg-gradient-to-br from-white/40 to-amber-50/30'
                    : 'border-gray-200/50 bg-gradient-to-br from-white/40 to-gray-50/30'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-1">{meter.name}</h3>
                    <p className="text-sm text-gray-500 font-mono">{meter.id}</p>
                  </div>
                  <span
                    className={`badge ${
                      meter.status === 'active'
                        ? 'badge-success'
                        : meter.status === 'maintenance'
                        ? 'badge-warning'
                        : 'badge'
                    }`}
                  >
                    {meter.status === 'active'
                      ? '運行中'
                      : meter.status === 'maintenance'
                      ? '維護中'
                      : '未啟用'}
                  </span>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <span>📍</span>
                    <span className="text-gray-600">{meter.location}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-card p-3 bg-white/60 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">發電量</p>
                      <p className="text-lg font-bold text-energy-600 transition-all duration-500">
                        {meter.production.toFixed(2)} kWh
                      </p>
                    </div>
                    <div className="glass-card p-3 bg-white/60 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">用電量</p>
                      <p className="text-lg font-bold text-sky-600 transition-all duration-500">
                        {meter.consumption.toFixed(2)} kWh
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>📅</span>
                    <span>註冊於: {meter.registeredAt.toLocaleDateString('zh-TW')}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="btn-secondary flex-1 text-sm py-2">
                    查看詳情
                  </button>
                  <button
                    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                      meter.status === 'active'
                        ? 'bg-amber-500 hover:bg-amber-600 text-white'
                        : 'bg-energy-500 hover:bg-energy-600 text-white'
                    }`}
                  >
                    {meter.status === 'active' ? '維護' : '啟用'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 添加電表按鈕 */}
        {isConnected && (
          <div className="mt-8 flex justify-center">
            <button className="btn-primary px-8 py-4 text-lg flex items-center gap-2">
              <span>➕</span>
              <span>註冊新電表</span>
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

