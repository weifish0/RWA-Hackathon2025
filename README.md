# 綠能共享願景：基於區塊鏈與IoT的P2P潔淨能源交易平台

## 專案概述

本專案打造一個去中心化的 P2P 能源交易平台，結合物聯網 (IoT) 設備的即時數據採集能力與區塊鏈的不可篡改特性，為太陽能社區提供透明、高效、可信的綠能交易環境。

### 核心技術棧

- **IoT 模擬層**：MQTT + Docker Compose，模擬智慧電表數據流
- **隱私計量**：Oasis ROFL (Runtime Off-chain Logic) - TEE 環境中的隱私保護計算
- **RWA 基礎設施**：Sui Network - 使用 Move 語言實現能源資產代幣化
- **交易市場**：Zircuit L2 + Gud Trading Engine - 能源信用憑證交易
- **身份驗證**：Celo Self Onchain SDK - 最小揭露的 KYC/合規證明

## 系統架構

```
IoT 模擬器 (MQTT) 
    ↓
資料閘道 (Gateway)
    ↓
ROFL 服務 (TEE 隱私計算)
    ↓
Oracles/Relayer
    ↓
Sui Network (RWA 資產化)
    ↓
Zircuit L2 (交易市場)
```

## 目錄結構

```
.
├── iot/                    # IoT 模擬層
│   ├── docker-compose.yml
│   ├── simulator/         # MQTT 數據模擬器
│   └── gateway/           # 資料閘道
├── rofl/                  # Oasis ROFL 服務
│   ├── service/           # ROFL 任務
│   └── api/               # REST API
├── sui/                   # Sui Move 合約
│   ├── sources/           # Move 源碼
│   ├── scripts/           # 部署腳本
│   └── docs/              # 文檔
├── zircuit/               # Zircuit 合約
│   ├── contracts/         # Solidity 合約
│   ├── scripts/           # 部署腳本
│   └── docs/              # 文檔
├── celo/                  # Celo Self Onchain
│   ├── frontend/          # React 前端
│   └── contracts/         # 驗證合約
└── apps/web/              # Next.js 主應用
```

## 快速開始

### 前置需求

- Docker & Docker Compose
- Node.js 18+
- Sui CLI
- Hardhat / Foundry (for Zircuit contracts)

### 啟動 IoT 模擬層

```bash
cd iot
docker compose up
```

### 部署 Sui 合約

```bash
cd sui
sui move build
sui move test
```

### 部署 Zircuit 合約

```bash
cd zircuit
npm install
npx hardhat deploy --network zircuit
```

### 啟動前端應用

```bash
cd apps/web
npm install
npm run dev
```

## 核心功能

1. **IoT 數據採集**：模擬智慧電表，定期上傳能源產消數據
2. **隱私計算**：使用 ROFL 在 TEE 環境中處理敏感數據
3. **資產代幣化**：將能源生產量轉換為可交易的信用憑證 (kWh Credit)
4. **P2P 交易**：透過 Zircuit 上的 Gud Trading Engine 進行能源信用交易
5. **身份驗證**：使用 Celo Self Onchain 進行最小揭露的合規驗證

## 技術亮點

- **Sui RWA 整合**：使用 Kiosk、zkLogin、Walrus、Seal 實現完整的 RWA 生命週期
- **跨鏈橋接**：Sui ↔ Zircuit 的資產映射與交易流轉
- **隱私保護**：TEE 環境確保敏感計量數據的機密性
- **可驗證性**：所有計算結果提供密碼學證明，確保可信度

## 參與比賽

本專案符合以下獎項要求：

- ✅ Zircuit L2 Pool Prize - 部署於 Zircuit，使用 Gud Trading Engine
- ✅ DeFi Champion - 最佳 Gud Trading Engine 使用
- ✅ 最佳 RWA 應用 - Sui Network 完整整合
- ✅ 國泰 RWA 應用創新獎 - 隱私交易與金融應用
- ✅ 最佳 Self Onchain SDK 整合 - Celo 身份驗證
- ✅ 最佳 Oasis ROFL 框架應用 - TEE 隱私計算
- ✅ imToken 錢包 RWA 創新應用獎 - 錢包整合與支付體驗

## 授權

MIT License

## 聯絡方式

專案 GitHub: [待填入]

