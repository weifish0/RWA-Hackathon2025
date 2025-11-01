import mqtt from 'mqtt';
import axios from 'axios';
import express from 'express';
import * as dotenv from 'dotenv';

dotenv.config();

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

class EnergyGateway {
  private mqttClient: mqtt.MqttClient | null = null;
  private brokerUrl: string;
  private roflApiUrl: string;
  private batchBuffer: Map<string, MeterData[]> = new Map();
  private batchInterval: NodeJS.Timeout | null = null;
  private app: express.Application;
  private port: number = 3001;

  constructor(brokerUrl: string, roflApiUrl: string) {
    this.brokerUrl = brokerUrl;
    this.roflApiUrl = roflApiUrl;
    this.app = express();
    this.setupExpress();
  }

  private setupExpress() {
    this.app.use(express.json());
    
    this.app.get('/health', (req, res) => {
      res.json({ 
        status: 'healthy', 
        mqttConnected: this.mqttClient?.connected || false,
        bufferSize: Array.from(this.batchBuffer.values()).reduce((sum, arr) => sum + arr.length, 0)
      });
    });

    this.app.get('/stats', (req, res) => {
      const stats = {
        buffers: Object.fromEntries(
          Array.from(this.batchBuffer.entries()).map(([key, value]) => [key, value.length])
        )
      };
      res.json(stats);
    });

    this.app.listen(this.port, () => {
      console.log(`🌐 Gateway HTTP server running on port ${this.port}`);
    });
  }

  public async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.mqttClient = mqtt.connect(this.brokerUrl, {
        clientId: `energy-gateway-${Date.now()}`,
        reconnectPeriod: 5000
      });

      this.mqttClient.on('connect', () => {
        console.log(`✅ Connected to MQTT broker at ${this.brokerUrl}`);
        
        // 訂閱所有電表數據主題
        this.mqttClient!.subscribe('energy/meter/+/data', { qos: 1 }, (error) => {
          if (error) {
            console.error('❌ Failed to subscribe:', error);
            reject(error);
          } else {
            console.log('📡 Subscribed to energy/meter/+/data');
            this.startBatchProcessing();
            resolve();
          }
        });
      });

      this.mqttClient.on('error', (error) => {
        console.error('❌ MQTT connection error:', error);
        reject(error);
      });

      this.mqttClient.on('message', (topic, message) => {
        try {
          const data: MeterData = JSON.parse(message.toString());
          this.handleMeterData(data);
        } catch (error) {
          console.error(`❌ Failed to parse message from ${topic}:`, error);
        }
      });
    });
  }

  private handleMeterData(data: MeterData) {
    // 將數據加入批次緩衝區
    if (!this.batchBuffer.has(data.meterId)) {
      this.batchBuffer.set(data.meterId, []);
    }
    this.batchBuffer.get(data.meterId)!.push(data);
  }

  private startBatchProcessing() {
    // 每 5 分鐘或累積一定數量後，發送批次數據到 ROFL
    this.batchInterval = setInterval(async () => {
      if (this.batchBuffer.size === 0) {
        return;
      }

      const batch: BatchData = {
        timestamp: Date.now(),
        meters: []
      };

      // 收集所有電表數據
      for (const [meterId, dataArray] of this.batchBuffer.entries()) {
        batch.meters.push(...dataArray);
        this.batchBuffer.set(meterId, []); // 清空緩衝區
      }

      if (batch.meters.length > 0) {
        await this.sendToRofl(batch);
      }
    }, 300000); // 5 分鐘
  }

  private async sendToRofl(batch: BatchData) {
    try {
      console.log(`📤 Sending batch to ROFL (${batch.meters.length} records)`);
      
      const response = await axios.post(
        `${this.roflApiUrl}/api/ingest`,
        batch,
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );

      console.log(`✅ ROFL response: ${JSON.stringify(response.data)}`);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error(`❌ Failed to send to ROFL: ${error.message}`);
      } else {
        console.error(`❌ Unexpected error:`, error);
      }
    }
  }

  public disconnect() {
    if (this.batchInterval) {
      clearInterval(this.batchInterval);
    }
    if (this.mqttClient) {
      this.mqttClient.end();
      console.log('👋 Disconnected from MQTT broker');
    }
  }
}

// 主程序
const brokerUrl = process.env.MQTT_BROKER
  ? `mqtt://${process.env.MQTT_BROKER}:${process.env.MQTT_PORT || 1883}`
  : 'mqtt://mosquitto:1883';

const roflApiUrl = process.env.ROFL_API_URL || 'http://localhost:8080';

const gateway = new EnergyGateway(brokerUrl, roflApiUrl);

gateway.connect()
  .then(() => {
    console.log('🚀 Gateway service started');
    
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down gateway...');
      gateway.disconnect();
      process.exit(0);
    });
  })
  .catch((error) => {
    console.error('❌ Failed to start gateway:', error);
    process.exit(1);
  });

