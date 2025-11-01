/**
 * 完成貨幣註冊的腳本
 * 
 * 這個腳本調用 finalize_registration 來完成 Currency 對象的註冊
 */

import { SuiClient, getFullnodeUrl } from '@mysten/sui.js/client';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import { Ed25519Keypair } from '@mysten/sui.js/keypairs/ed25519';
import * as dotenv from 'dotenv';

dotenv.config();

// Coin Registry 對象 ID（共享對象）
const COIN_REGISTRY_ID = '0x5';
// Currency 對象 ID（在 Coin Registry 中）
const CURRENCY_ID = '0x6d29154824e7b4202cfe1fca6ddaa257d54130b6410edd9b4bb3a887056d3857';
// 貨幣類型
const COIN_TYPE = '0x2186e06661d8dfffffdb80bf71cf20587b24f311f16f2b036187feabf1464e98::energy::ENERGY';

async function finalizeRegistration() {
  // 初始化 Sui 客戶端
  const suiClient = new SuiClient({
    url: getFullnodeUrl(process.env.SUI_NETWORK || 'testnet'),
  });

  // 獲取私鑰
  const privateKey = process.env.RELAYER_PRIVATE_KEY;
  if (!privateKey) {
    throw new Error('RELAYER_PRIVATE_KEY not found in .env');
  }

  // 解析私鑰（支持 hex 和 base64）
  let keyBytes: Uint8Array;
  try {
    keyBytes = Buffer.from(privateKey, 'hex');
  } catch {
    keyBytes = Buffer.from(privateKey, 'base64');
  }

  const keypair = Ed25519Keypair.fromSecretKey(keyBytes);
  const address = keypair.toSuiAddress();

  console.log(`📍 使用地址: ${address}`);

  // 創建 Transaction Block
  const txb = new TransactionBlock();

  // 調用 finalize_registration
  // 參數 1: Coin Registry 共享對象
  // 參數 2: Currency 對象（從 Coin Registry 接收）
  txb.moveCall({
    target: '0x2::coin_registry::finalize_registration',
    typeArguments: [COIN_TYPE],
    arguments: [
      txb.object(COIN_REGISTRY_ID), // Coin Registry 共享對象
      txb.object(CURRENCY_ID),      // Currency 對象
    ],
  });

  // 設置 gas budget
  txb.setGasBudget(100000000);

  // 執行交易
  console.log('🚀 執行 finalize_registration...');
  const result = await suiClient.signAndExecuteTransactionBlock({
    signer: keypair,
    transactionBlock: txb,
    options: {
      showEffects: true,
      showObjectChanges: true,
    },
  });

  console.log('✅ 交易成功！');
  console.log(`📄 交易摘要: ${result.digest}`);
  console.log('\n📊 交易結果:');
  console.log(JSON.stringify(result, null, 2));

  return result;
}

// 執行
finalizeRegistration().catch(console.error);

