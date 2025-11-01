import mqtt from 'mqtt';
import * as dotenv from 'dotenv';

dotenv.config();

interface MeterData {
  meterId: string;
  timestamp: number;
  production: number;  // kWh produced
  consumption: number; // kWh consumed
  netFlow: number;     // production - consumption
  voltage: number;
  frequency: number;
}

class EnergyMeterSimulator {
  private client: mqtt.MqttClient | null = null;
  private brokerUrl: string;
  private interval: number;
  private meters: Map<string, { baseProduction: number; baseConsumption: number }> = new Map();

  constructor(brokerUrl: string = 'mqtt://localhost:1883', interval: number = 300000) {
    this.brokerUrl = brokerUrl;
    this.interval = interval;
    this.initializeMeters();
  }

  private initializeMeters() {
    // 初始化 5 個模擬電表
    for (let i = 1; i <= 5; i++) {
      const meterId = `METER-${String(i).padStart(4, '0')}`;
      this.meters.set(meterId, {
        baseProduction: 2 + Math.random() * 3,  // 2-5 kWh baseline
        baseConsumption: 1 + Math.random() * 2  // 1-3 kWh baseline
      });
    }
  }

  private generateMeterData(meterId: string): MeterData {
    const config = this.meters.get(meterId)!;
    
    // 模擬太陽能發電：白天高、晚上低
    const hour = new Date().getHours();
    const solarMultiplier = hour >= 6 && hour <= 18 
      ? 0.5 + (1 - Math.abs(hour - 12) / 6) * 1.5 
      : 0.1;
    
    // 模擬用電：早晚高峰
    const consumptionMultiplier = (hour >= 7 && hour <= 9) || (hour >= 18 && hour <= 22)
      ? 1.5
      : 0.8;

    const production = config.baseProduction * solarMultiplier * (0.9 + Math.random() * 0.2);
    const consumption = config.baseConsumption * consumptionMultiplier * (0.9 + Math.random() * 0.2);
    const netFlow = production - consumption;

    return {
      meterId,
      timestamp: Date.now(),
      production: Math.round(production * 100) / 100,
      consumption: Math.round(consumption * 100) / 100,
      netFlow: Math.round(netFlow * 100) / 100,
      voltage: 220 + (Math.random() - 0.5) * 10,
      frequency: 50 + (Math.random() - 0.5) * 0.5
    };
  }

  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client = mqtt.connect(this.brokerUrl, {
        clientId: `energy-simulator-${Date.now()}`,
        reconnectPeriod: 5000
      });

      this.client.on('connect', () => {
        console.log(`✅ Connected to MQTT broker at ${this.brokerUrl}`);
        resolve();
      });

      this.client.on('error', (error) => {
        console.error('❌ MQTT connection error:', error);
        reject(error);
      });

      this.client.on('offline', () => {
        console.warn('⚠️  MQTT client offline');
      });
    });
  }

  public startSimulation() {
    if (!this.client || !this.client.connected) {
      console.error('❌ MQTT client not connected');
      return;
    }

    console.log(`🔄 Starting simulation (interval: ${this.interval / 1000}s)`);

    setInterval(() => {
      for (const meterId of this.meters.keys()) {
        const data = this.generateMeterData(meterId);
        const topic = `energy/meter/${meterId}/data`;
        const payload = JSON.stringify(data);

        this.client!.publish(topic, payload, { qos: 1 }, (error) => {
          if (error) {
            console.error(`❌ Failed to publish data for ${meterId}:`, error);
          } else {
            console.log(`📤 Published: ${topic} - Net: ${data.netFlow} kWh`);
          }
        });
      }
    }, this.interval);
  }

  public disconnect() {
    if (this.client) {
      this.client.end();
      console.log('👋 Disconnected from MQTT broker');
    }
  }
}

// 主程序
const brokerUrl = process.env.MQTT_BROKER 
  ? `mqtt://${process.env.MQTT_BROKER}:${process.env.MQTT_PORT || 1883}`
  : 'mqtt://mosquitto:1883';

const interval = parseInt(process.env.SIM_INTERVAL || '300000', 10);

const simulator = new EnergyMeterSimulator(brokerUrl, interval);

simulator.connect()
  .then(() => {
    simulator.startSimulation();
    
    // 優雅關閉
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down simulator...');
      simulator.disconnect();
      process.exit(0);
    });
  })
  .catch((error) => {
    console.error('❌ Failed to start simulator:', error);
    process.exit(1);
  });

