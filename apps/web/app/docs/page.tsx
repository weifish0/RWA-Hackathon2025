'use client';

import Link from 'next/link';
import CustomConnectButton from '@/components/CustomConnectButton';

interface DocSection {
  id: string;
  title: string;
  icon: string;
  description: string;
  items: Array<{
    title: string;
    description: string;
    link?: string;
  }>;
}

export default function DocsPage() {
  const docSections: DocSection[] = [
    {
      id: 'getting-started',
      title: '快速開始',
      icon: '🚀',
      description: '了解如何開始使用綠能共享平台',
      items: [
        {
          title: '平台簡介',
          description: '了解平台的核心功能和價值主張',
        },
        {
          title: '連接錢包',
          description: '學習如何連接 MetaMask 錢包並開始使用',
        },
        {
          title: '註冊電表',
          description: '如何將您的電表註冊到區塊鏈網絡',
        },
      ],
    },
    {
      id: 'trading',
      title: '交易指南',
      icon: '💹',
      description: '學習如何進行能源交易',
      items: [
        {
          title: '創建訂單',
          description: '如何創建買單或賣單',
        },
        {
          title: '撤銷訂單',
          description: '如何撤銷已創建的訂單',
        },
        {
          title: '查看市場',
          description: '了解市場價格和深度信息',
        },
      ],
    },
    {
      id: 'technology',
      title: '技術文檔',
      icon: '🔧',
      description: '深入了解平台的技術架構',
      items: [
        {
          title: '區塊鏈架構',
          description: 'Sui 和 Celo 區塊鏈集成',
          link: '/docs/blockchain',
        },
        {
          title: 'IoT 整合',
          description: '智能電表與 MQTT 通信協議',
          link: '/docs/iot',
        },
        {
          title: 'RWA 標準',
          description: '實體資產上鏈標準和實現',
          link: '/docs/rwa',
        },
        {
          title: 'API 文檔',
          description: '後端 API 接口文檔',
          link: '/docs/api',
        },
      ],
    },
    {
      id: 'security',
      title: '安全性',
      icon: '🔐',
      description: '平台安全措施和最佳實踐',
      items: [
        {
          title: '錢包安全',
          description: '如何安全地管理您的錢包',
        },
        {
          title: '身份驗證',
          description: 'Self Onchain 身份驗證流程',
        },
        {
          title: '隱私保護',
          description: 'Oasis ROFL 框架的隱私保護機制',
        },
      ],
    },
    {
      id: 'faq',
      title: '常見問題',
      icon: '❓',
      description: '解答常見的使用問題',
      items: [
        {
          title: '如何獲取 Energy Credit?',
          description: '通過註冊電表並上傳能源數據來獲得',
        },
        {
          title: '交易費用是多少?',
          description: '平台使用區塊鏈網絡標準 gas 費用',
        },
        {
          title: '支持哪些錢包?',
          description: '目前支持 MetaMask 和 Sui Wallet',
        },
      ],
    },
  ];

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
                📚 文件
              </h1>
              <p className="text-gray-600">平台使用指南和技術文檔</p>
            </div>
          </div>
          <CustomConnectButton />
        </div>
      </header>

      {/* 文檔分類 */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {docSections.map((section) => (
            <div
              key={section.id}
              className="glass-card-hover bg-gradient-to-br from-white/40 to-energy-50/30 border-energy-200/30"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-energy-400 to-energy-600 rounded-xl flex items-center justify-center text-2xl shadow-md">
                  {section.icon}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{section.title}</h2>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-4">{section.description}</p>
              <ul className="space-y-2">
                {section.items.map((item, index) => (
                  <li key={index}>
                    {item.link ? (
                      <Link
                        href={item.link}
                        className="block p-3 bg-white/60 rounded-lg hover:bg-white/80 transition-all group"
                      >
                        <h3 className="font-semibold text-gray-800 group-hover:text-energy-600 mb-1">
                          {item.title}
                        </h3>
                        <p className="text-xs text-gray-500">{item.description}</p>
                      </Link>
                    ) : (
                      <div className="p-3 bg-white/60 rounded-lg">
                        <h3 className="font-semibold text-gray-800 mb-1">{item.title}</h3>
                        <p className="text-xs text-gray-500">{item.description}</p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 快速連結 */}
        <div className="mt-12 glass-card-strong p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>🔗</span>
            <span>快速連結</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href="https://docs.sui.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-center"
            >
              Sui 文檔
            </a>
            <a
              href="https://docs.celo.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-center"
            >
              Celo 文檔
            </a>
            <a
              href="https://github.com/MystenLabs/sui"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-center"
            >
              Sui GitHub
            </a>
            <Link href="/" className="btn-secondary text-center">
              返回首頁
            </Link>
          </div>
        </div>

        {/* 項目信息 */}
        <div className="mt-8 glass-card p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">項目信息</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600 mb-1">項目名稱:</p>
              <p className="font-semibold text-gray-800">綠能共享平台</p>
            </div>
            <div>
              <p className="text-gray-600 mb-1">版本:</p>
              <p className="font-semibold text-gray-800">v1.0.0 (Demo)</p>
            </div>
            <div>
              <p className="text-gray-600 mb-1">區塊鏈網絡:</p>
              <p className="font-semibold text-gray-800">Sui Testnet, Celo Alfajores</p>
            </div>
            <div>
              <p className="text-gray-600 mb-1">許可證:</p>
              <p className="font-semibold text-gray-800">MIT License</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

