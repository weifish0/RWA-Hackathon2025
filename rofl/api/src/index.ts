import express, { Request, Response } from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import { ROFLService } from './rofl-service';

dotenv.config();

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

const roflService = new ROFLService();

// 健康檢查
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'healthy',
    service: 'ROFL API',
    timestamp: new Date().toISOString()
  });
});

// 數據攝入端點
app.post('/api/ingest', async (req: Request, res: Response) => {
  try {
    const batchData = req.body;
    
    if (!batchData.meters || !Array.isArray(batchData.meters)) {
      return res.status(400).json({ error: 'Invalid batch data format' });
    }

    console.log(`📥 Received batch with ${batchData.meters.length} meter records`);

    // 處理並生成證明
    const result = await roflService.processAndProve(batchData);

    res.json({
      success: true,
      proof: {
        hash: result.hash,
        attestation: result.attestation,
        summary: result.summary,
        contentHash: result.contentHash,
        timestamp: result.timestamp
      },
      summary: result.summary,
      contentHash: result.contentHash,
      timestamp: result.timestamp
    });
  } catch (error) {
    console.error('❌ Error processing batch:', error);
    res.status(500).json({ 
      error: 'Failed to process batch',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// 獲取證明
app.get('/api/proof/:hash', async (req: Request, res: Response) => {
  try {
    const { hash } = req.params;
    const proof = await roflService.getProof(hash);

    if (!proof) {
      return res.status(404).json({ error: 'Proof not found' });
    }

    res.json(proof);
  } catch (error) {
    console.error('❌ Error fetching proof:', error);
    res.status(500).json({ 
      error: 'Failed to fetch proof',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// 驗證證明
app.post('/api/verify', async (req: Request, res: Response) => {
  try {
    const { proof, data } = req.body;
    const isValid = await roflService.verifyProof(proof, data);

    res.json({
      valid: isValid,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error verifying proof:', error);
    res.status(500).json({ 
      error: 'Failed to verify proof',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

app.listen(port, () => {
  console.log(`🚀 ROFL API server running on port ${port}`);
  console.log(`📍 Endpoints:`);
  console.log(`   POST /api/ingest - Submit batch data for processing`);
  console.log(`   GET  /api/proof/:hash - Retrieve proof by hash`);
  console.log(`   POST /api/verify - Verify a proof`);
});

