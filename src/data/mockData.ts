export interface SensorReading {
  id: string;
  timestamp: string;
  temperature: number;
  voltage: number;
  current: number;
  pressureHose: number; // in PSI - Changed from pressure
  pressureGas: number; // in PSI - New parameter
  frequency: number; // in Hz
  batteryCapacity: number; // in %
  power: number; // in Watts
  status: 'normal' | 'warning' | 'critical';
}

export interface RelayState {
  id: string;
  name: string;
  enabled: boolean;
  status: 'active' | 'inactive';
}

// Generate mock sensor data
const generateMockData = (): SensorReading[] => {
  const data: SensorReading[] = [];
  const now = new Date();
  
  for (let i = 0; i < 100; i++) {
    const timestamp = new Date(now.getTime() - i * 60000); // Every minute
    const baseTemp = 25 + Math.sin(i * 0.1) * 5;
    const baseVoltage = 12 + Math.sin(i * 0.05) * 2;
    const baseCurrent = 2.5 + Math.sin(i * 0.08) * 0.5;
    const basePressureHose = 17.4 + Math.sin(i * 0.06) * 4.35; // 1.2-1.5 Bar = ~17.4-21.75 PSI
    const basePressureGas = 800 + Math.sin(i * 0.02) * 100; // Gas cylinder pressure
    const baseFrequency = 50 + Math.sin(i * 0.04) * 2;
    const baseBatteryCapacity = 85 + Math.sin(i * 0.03) * 10;
    const basePower = 1500 + Math.sin(i * 0.07) * 300;
    
    // Add some randomness
    const temperature = Number((baseTemp + (Math.random() - 0.5) * 2).toFixed(1));
    const voltage = Number((baseVoltage + (Math.random() - 0.5) * 0.5).toFixed(2));
    const current = Number((baseCurrent + (Math.random() - 0.5) * 0.2).toFixed(2));
    const pressureHose = Number((basePressureHose + (Math.random() - 0.5) * 1.5).toFixed(1)); // PSI
    const pressureGas = Number((basePressureGas + (Math.random() - 0.5) * 50).toFixed(1)); // PSI
    const frequency = Number((baseFrequency + (Math.random() - 0.5) * 1).toFixed(1));
    const batteryCapacity = Number((Math.max(0, Math.min(100, baseBatteryCapacity + (Math.random() - 0.5) * 5))).toFixed(1));
    const power = Number((basePower + (Math.random() - 0.5) * 100).toFixed(0));
    
    // Determine status based on values
    let status: 'normal' | 'warning' | 'critical' = 'normal';
    if (temperature > 35 || voltage > 14 || current > 3 || pressureHose > 25 || pressureGas < 100 || frequency < 48 || frequency > 52 || batteryCapacity < 30 || power > 1800) {
      status = 'warning';
    }
    if (temperature > 40 || voltage > 15 || current > 3.5 || pressureHose > 30 || pressureGas < 50 || frequency < 47 || frequency > 53 || batteryCapacity < 20 || power > 2000) {
      status = 'critical';
    }
    
    data.push({
      id: `reading-${i}`,
      timestamp: timestamp.toISOString(),
      temperature,
      voltage,
      current,
      pressureHose,
      pressureGas,
      frequency,
      batteryCapacity,
      power,
      status,
    });
  }
  
  return data.reverse(); // Most recent first
};

export const mockSensorData = generateMockData();

export const mockRelayStates: RelayState[] = [
  { id: 'relay-1', name: 'Cooling System', enabled: true, status: 'active' },
  { id: 'relay-2', name: 'Ventilation Fan', enabled: false, status: 'inactive' },
  { id: 'relay-3', name: 'Heating Element', enabled: true, status: 'active' },
  { id: 'relay-4', name: 'Alarm System', enabled: false, status: 'inactive' },
];

export const getLatestReading = (generatorRunning: boolean = true): SensorReading => {
  const baseReading = mockSensorData[0];
  
  // If generator is OFF, set electrical parameters to 0
  if (!generatorRunning) {
    return {
      ...baseReading,
      voltage: 0,
      current: 0,
      frequency: 0,
      power: 0,
      status: 'normal' // Generator off is normal state
    };
  }
  
  return baseReading;
};

export const getChartData = (hours: number = 24, generatorRunning: boolean = true) => {
  const hoursAgo = new Date(Date.now() - hours * 60 * 60 * 1000);
  return mockSensorData
    .filter(reading => new Date(reading.timestamp) >= hoursAgo)
    .map(reading => ({
      time: new Date(reading.timestamp).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      temperature: reading.temperature,
      voltage: generatorRunning ? reading.voltage : 0,
      current: generatorRunning ? reading.current : 0,
      pressureHose: reading.pressureHose,
      pressureGas: reading.pressureGas,
      frequency: generatorRunning ? reading.frequency : 0,
      batteryCapacity: reading.batteryCapacity,
      power: generatorRunning ? reading.power : 0,
    }))
    .reverse();
};

// Generate realtime data for charts (last 20 data points)
export const generateRealtimeData = (generatorRunning: boolean = true) => {
  const data = [];
  const now = new Date();
  
  for (let i = 19; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60000); // Every minute
    const time = timestamp.toLocaleTimeString('en-US', { hour12: false });
    
    // Generate realistic fluctuating values
    const baseTemp = 28 + Math.sin(i * 0.1) * 3;
    const baseVoltage = 12.5 + Math.sin(i * 0.05) * 1.5;
    const baseCurrent = 2.8 + Math.sin(i * 0.08) * 0.4;
    const basePressureHose = 18 + Math.sin(i * 0.06) * 3;
    const basePressureGas = 750 + Math.sin(i * 0.02) * 80;
    const baseFrequency = 50 + Math.sin(i * 0.04) * 1;
    const baseBatteryCapacity = 75 + Math.sin(i * 0.03) * 8;
    const basePower = 1600 + Math.sin(i * 0.07) * 200;
    
    // Add randomness
    data.push({
      time,
      temperature: Number((baseTemp + (Math.random() - 0.5) * 2).toFixed(1)),
      voltage: generatorRunning ? Number((baseVoltage + (Math.random() - 0.5) * 0.5).toFixed(2)) : 0,
      current: generatorRunning ? Number((baseCurrent + (Math.random() - 0.5) * 0.2).toFixed(2)) : 0,
      pressureHose: Number((basePressureHose + (Math.random() - 0.5) * 1.5).toFixed(1)),
      pressureGas: Number((basePressureGas + (Math.random() - 0.5) * 40).toFixed(1)),
      frequency: generatorRunning ? Number((baseFrequency + (Math.random() - 0.5) * 0.5).toFixed(1)) : 0,
      batteryCapacity: Number((Math.max(0, Math.min(100, baseBatteryCapacity + (Math.random() - 0.5) * 3))).toFixed(1)),
      power: generatorRunning ? Number((basePower + (Math.random() - 0.5) * 100).toFixed(0)) : 0,
    });
  }
  
  return data;
};