/**
 * Relayer 服務 - 將 ROFL 證明上鏈到 Sui
 * 
 * 功能：
 * 1. 從 ROFL API 獲取證明
 * 2. 將原始數據上傳到 Walrus
 * 3. 使用 Seal 驗證證明
 * 4. 調用 Sui 合約鑄造能源信用
 */

import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

interface ROFLProof {
  hash: string;
  attestation: string;
  summary: {
    totalNetFlow: number;
    meterCount: number;
    validMeters: string[];
  };
  contentHash: string;
  timestamp: number;
}

class SuiRelayer {
  private client: SuiClient;
  private keypair: Ed25519Keypair;
  private packageId: string;
  private treasuryCapId: string;
  private adminCapId: string;
  private roflApiUrl: string;

  constructor() {
    const network = process.env.SUI_NETWORK || 'testnet';
    this.client = new SuiClient({
      url: network === 'mainnet' 
        ? getFullnodeUrl('mainnet')
        : getFullnodeUrl('testnet')
    });

    const privateKey = process.env.RELAYER_PRIVATE_KEY;
    if (!privateKey) {
      throw new Error('RELAYER_PRIVATE_KEY not set');
    }
    // 支持 hex 字符串或 base64
    const privateKeyBytes = privateKey.startsWith('0x') 
      ? Buffer.from(privateKey.slice(2), 'hex')
      : Buffer.from(privateKey, 'base64');
    this.keypair = Ed25519Keypair.fromSecretKey(privateKeyBytes);

    this.packageId = process.env.SUI_PACKAGE_ID || '';
    this.treasuryCapId = process.env.SUI_TREASURY_CAP_ID || '';
    this.adminCapId = process.env.SUI_ADMIN_CAP_ID || '';
    this.roflApiUrl = process.env.ROFL_API_URL || 'http://localhost:8080';
  }

  /**
   * 上傳數據到 Walrus
   */
  async uploadToWalrus(data: any): Promise<string> {
    // TODO: 整合 Walrus SDK
    // 當前返回模擬的 content hash
    // 使用 crypto 模塊計算哈希
    const crypto = await import('crypto');
    const contentHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(data))
      .digest('hex');
    
    console.log(`📦 Uploaded to Walrus: ${contentHash}`);
    return contentHash;
  }

  /**
   * 使用 Seal 驗證證明
   */
  async verifyWithSeal(proof: ROFLProof): Promise<boolean> {
    // TODO: 整合 Seal SDK
    // 當前模擬驗證
    console.log(`🔍 Verifying with Seal: ${proof.hash.substring(0, 16)}...`);
    return true;
  }

  /**
   * 從 ROFL API 獲取最新證明
   */
  async fetchLatestProof(): Promise<ROFLProof | null> {
    try {
      // 這裡需要實現一個端點來獲取最新證明
      // 當前簡化為模擬
      const response = await axios.get(`${this.roflApiUrl}/api/proof/latest`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch proof:', error);
      return null;
    }
  }

  /**
   * 鑄造能源信用到 Sui
   */
  async mintEnergyCredit(
    meterId: string,
    kwhAmount: number,
    proofHash: string,
    sealId: string
  ): Promise<string> {
    const txb = new TransactionBlock();

    // 調用 mint_energy_credit 函數
    txb.moveCall({
      target: `${this.packageId}::energy::mint_energy_credit`,
      arguments: [
        txb.object(this.adminCapId),
        txb.object(this.treasuryCapId),
        txb.pure(meterId),
        txb.pure(kwhAmount),
        txb.pure(proofHash),
        txb.object(sealId),
      ],
    });

    // 執行交易
    const result = await this.client.signAndExecuteTransactionBlock({
      signer: this.keypair,
      transactionBlock: txb,
      options: {
        showEffects: true,
        showEvents: true,
      },
    });

    console.log(`✅ Minted ${kwhAmount} kWh credit. Tx: ${result.digest}`);
    return result.digest;
  }

  /**
   * 主循環 - 定期檢查並處理 ROFL 證明
   */
  async start() {
    console.log('🚀 Sui Relayer started');

    setInterval(async () => {
      const proof = await this.fetchLatestProof();
      
      if (!proof) {
        console.log('⏳ No new proof available');
        return;
      }

      // 驗證 Seal
      const isValid = await this.verifyWithSeal(proof);
      if (!isValid) {
        console.error('❌ Seal verification failed');
        return;
      }

      // 為每個有效電表鑄造信用
      for (const meterId of proof.summary.validMeters) {
        // 計算該電表的貢獻（簡化：平均分配）
        const kwhPerMeter = proof.summary.totalNetFlow / proof.summary.meterCount;
        
        if (kwhPerMeter > 0) {
          await this.mintEnergyCredit(
            meterId,
            Math.round(kwhPerMeter * 100) / 100,
            proof.hash,
            proof.contentHash // 使用 content hash 作為 seal ID
          );
        }
      }
    }, 60000); // 每分鐘檢查一次
  }
}

// 啟動 relayer
// 在 ESM 中，直接執行代碼即可
const relayer = new SuiRelayer();
relayer.start().catch(console.error);

export { SuiRelayer };

