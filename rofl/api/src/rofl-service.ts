import * as crypto from 'crypto';

interface MeterData {
  meterId: string;
  timestamp: number;
  production: number;
  consumption: number;
  netFlow: number;
  voltage: number;
  frequency: number;
}

interface BatchData {
  timestamp: number;
  meters: MeterData[];
}

interface Proof {
  hash: string;
  attestation: string; // TEE attestation (simulated)
  summary: EnergySummary;
  contentHash: string;
  timestamp: number;
}

interface EnergySummary {
  totalProduction: number;
  totalConsumption: number;
  totalNetFlow: number;
  meterCount: number;
  validMeters: string[];
  anomalies: string[];
}

/**
 * ROFL Service - 模擬 TEE 環境中的隱私計算
 * 
 * 在真實環境中，此服務會在 Oasis ROFL TEE 容器中運行
 * 這裡提供一個模擬實現，展示核心功能：
 * 1. 數據聚合與驗證
 * 2. 異常檢測（反作弊）
 * 3. TEE attestation 生成
 * 4. 密碼學證明
 */
export class ROFLService {
  private proofStore: Map<string, Proof> = new Map();

  /**
   * 處理批次數據並生成證明
   * 在 TEE 環境中，原始數據不會洩露，只輸出聚合結果和證明
   */
  public async processAndProve(batchData: BatchData): Promise<Proof> {
    // 1. 數據驗證與異常檢測
    const { validMeters, anomalies } = this.detectAnomalies(batchData.meters);

    // 2. 聚合計算（只在有效數據上）
    const validData = batchData.meters.filter(m => 
      validMeters.includes(m.meterId)
    );

    const summary: EnergySummary = {
      totalProduction: validData.reduce((sum, m) => sum + m.production, 0),
      totalConsumption: validData.reduce((sum, m) => sum + m.consumption, 0),
      totalNetFlow: validData.reduce((sum, m) => sum + m.netFlow, 0),
      meterCount: validData.length,
      validMeters,
      anomalies
    };

    // 3. 生成內容哈希（用於 Seal 驗證）
    const contentHash = this.generateContentHash(batchData);

    // 4. 生成 TEE attestation（模擬）
    const attestation = this.generateAttestation(summary, contentHash);

    // 5. 生成證明哈希
    const proofHash = crypto
      .createHash('sha256')
      .update(JSON.stringify({ summary, contentHash, attestation }))
      .digest('hex');

    const proof: Proof = {
      hash: proofHash,
      attestation,
      summary,
      contentHash,
      timestamp: Date.now()
    };

    // 存儲證明（在真實環境中，這會在鏈上或可信存儲中）
    this.proofStore.set(proofHash, proof);

    console.log(`✅ Generated proof: ${proofHash.substring(0, 16)}...`);
    console.log(`   Summary: ${summary.totalNetFlow.toFixed(2)} kWh net flow from ${summary.meterCount} meters`);

    return proof;
  }

  /**
   * 異常檢測 - 識別可疑的數據模式
   * 在 TEE 中執行，確保檢測邏輯不被外部觀察
   */
  private detectAnomalies(meters: MeterData[]): {
    validMeters: string[];
    anomalies: string[];
  } {
    const validMeters: string[] = [];
    const anomalies: string[] = [];

    for (const meter of meters) {
      let isValid = true;

      // 檢測 1: 電壓範圍異常
      if (meter.voltage < 200 || meter.voltage > 240) {
        isValid = false;
        anomalies.push(`${meter.meterId}: Voltage out of range (${meter.voltage}V)`);
      }

      // 檢測 2: 頻率範圍異常
      if (meter.frequency < 49.5 || meter.frequency > 50.5) {
        isValid = false;
        anomalies.push(`${meter.meterId}: Frequency out of range (${meter.frequency}Hz)`);
      }

      // 檢測 3: 發電量異常高（可能是作弊）
      if (meter.production > 10) {
        isValid = false;
        anomalies.push(`${meter.meterId}: Unrealistic production (${meter.production} kWh)`);
      }

      // 檢測 4: 負數消耗（數據錯誤）
      if (meter.consumption < 0) {
        isValid = false;
        anomalies.push(`${meter.meterId}: Negative consumption`);
      }

      if (isValid) {
        validMeters.push(meter.meterId);
      }
    }

    return { validMeters, anomalies };
  }

  /**
   * 生成內容哈希 - 用於 Seal 驗證
   */
  private generateContentHash(batchData: BatchData): string {
    const dataString = JSON.stringify(batchData);
    return crypto.createHash('sha256').update(dataString).digest('hex');
  }

  /**
   * 生成 TEE attestation（模擬）
   * 在真實環境中，這會是 TEE 硬體生成的證明
   */
  private generateAttestation(summary: EnergySummary, contentHash: string): string {
    // 模擬 TEE attestation 格式
    const attestationData = {
      teeType: 'SGX', // 或 'TEE'
      enclaveHash: this.generateEnclaveHash(),
      summaryHash: crypto
        .createHash('sha256')
        .update(JSON.stringify(summary))
        .digest('hex'),
      contentHash,
      timestamp: Date.now(),
      signature: 'mock-tee-signature-' + crypto.randomBytes(16).toString('hex')
    };

    return Buffer.from(JSON.stringify(attestationData)).toString('base64');
  }

  /**
   * 生成 enclave hash（模擬）
   */
  private generateEnclaveHash(): string {
    // 在真實環境中，這是 TEE enclave 的測量值
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * 獲取證明
   */
  public async getProof(hash: string): Promise<Proof | null> {
    return this.proofStore.get(hash) || null;
  }

  /**
   * 驗證證明
   */
  public async verifyProof(proof: Proof, expectedData?: any): Promise<boolean> {
    // 驗證證明哈希
    const expectedHash = crypto
      .createHash('sha256')
      .update(JSON.stringify({ 
        summary: proof.summary, 
        contentHash: proof.contentHash, 
        attestation: proof.attestation 
      }))
      .digest('hex');

    if (expectedHash !== proof.hash) {
      return false;
    }

    // 驗證 TEE attestation（簡化）
    try {
      const attestationData = JSON.parse(
        Buffer.from(proof.attestation, 'base64').toString()
      );
      
      // 檢查基本字段
      if (!attestationData.teeType || !attestationData.enclaveHash) {
        return false;
      }
    } catch {
      return false;
    }

    // 如果有預期數據，驗證內容哈希匹配
    if (expectedData) {
      const expectedContentHash = this.generateContentHash(expectedData);
      if (expectedContentHash !== proof.contentHash) {
        return false;
      }
    }

    return true;
  }
}

