import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { motion } from 'motion/react';
import { useMonitoring } from '../../contexts/MonitoringContext';
import { useState, useEffect } from 'react';

export function DataChart() {
  const { generatorState, historicalData } = useMonitoring();
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const hours = 24;
    const hoursAgo = new Date(Date.now() - hours * 60 * 60 * 1000);

    const data = historicalData
      .filter(reading => new Date(reading.timestamp) >= hoursAgo)
      .map(reading => ({
        time: new Date(reading.timestamp).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        temperature: reading.temperature,
        voltage: generatorState.isRunning ? reading.voltage : 0,
        current: generatorState.isRunning ? reading.current : 0,
        pressureHose: reading.pressureHose,
        pressureGas: reading.pressureGas,
        frequency: generatorState.isRunning ? reading.frequency : 0,
        batteryCapacity: reading.batteryCapacity,
        power: generatorState.isRunning ? reading.power : 0,
      }))
      .reverse();

      setChartData(data);
  }, [historicalData, generatorState.isRunning]);

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.4, duration: 0.3 }}
    >
      <Card className="col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Real-time Generator Data (Last 24 Hours)</CardTitle>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${generatorState.isRunning ? 'bg-green-500' : 'bg-gray-400'}`} />
              <span className="text-sm text-muted-foreground">
                Generator {generatorState.isRunning ? 'ON' : 'OFF'}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 12, fill: 'var(--foreground)' }}
                axisLine={{ stroke: 'var(--border)' }}
                tickLine={{ stroke: 'var(--border)' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: 'var(--foreground)' }}
                axisLine={{ stroke: 'var(--border)' }}
                tickLine={{ stroke: 'var(--border)' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  color: 'var(--card-foreground)'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="temperature" 
                stroke="var(--chart-1)" 
                strokeWidth={2}
                dot={{ r: 2, fill: "var(--chart-1)" }}
                name="Battery Temperature (°C)"
              />
              <Line 
                type="monotone" 
                dataKey="voltage" 
                stroke="var(--chart-2)" 
                strokeWidth={2}
                dot={{ r: 2, fill: "var(--chart-2)" }}
                name="Voltage (V)"
              />
              <Line 
                type="monotone" 
                dataKey="current" 
                stroke="var(--chart-3)" 
                strokeWidth={2}
                dot={{ r: 2, fill: "var(--chart-3)" }}
                name="Current (A)"
              />
              <Line 
                type="monotone" 
                dataKey="pressureHose" 
                stroke="var(--chart-4)" 
                strokeWidth={2}
                dot={{ r: 2, fill: "var(--chart-4)" }}
                name="Hose Pressure (PSI)"
              />
              <Line 
                type="monotone" 
                dataKey="pressureGas" 
                stroke="#14b8a6" // Teal color for new parameter
                strokeWidth={2}
                dot={{ r: 2, fill: "#14b8a6" }}
                name="Gas Pressure (PSI)"
              />
              <Line 
                type="monotone" 
                dataKey="frequency" 
                stroke="var(--chart-5)" 
                strokeWidth={2}
                dot={{ r: 2, fill: "var(--chart-5)" }}
                name="Frequency (Hz)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  );
}