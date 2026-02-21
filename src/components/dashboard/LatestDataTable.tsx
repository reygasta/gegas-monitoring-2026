import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { motion } from 'motion/react';
import { SensorReading } from '../../data/mockData';
import { useState, useEffect } from 'react';
import { useMonitoring } from '../../contexts/MonitoringContext';

const statusColors = {
  normal: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
  warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
};

export function LatestDataTable() {
  const { historicalData } = useMonitoring();
  const [latestData, setLatestData] = useState<SensorReading[]>([]);

  useEffect(() => {
    // Ambil 10 data terbaru dari historicalData
    setLatestData(historicalData.slice(0, 10));
  }, [historicalData]);

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.6, duration: 0.3 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Latest Generator Readings</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Temp</TableHead>
                <TableHead>Voltage</TableHead>
                <TableHead>Current</TableHead>
                <TableHead>Hose Pressure</TableHead>
                <TableHead>Gas Pressure</TableHead>
                <TableHead>Freq</TableHead>
                <TableHead>Battery</TableHead>
                <TableHead>Power</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {latestData.map((reading, index) => (
                <motion.tr
                  key={reading.id}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b hover:bg-muted/50 transition-colors"
                >
                  <TableCell className="font-medium">
                    {new Date(reading.timestamp).toLocaleTimeString()}
                  </TableCell>
                  <TableCell>{reading.temperature}°C</TableCell>
                  <TableCell>{reading.voltage}V</TableCell>
                  <TableCell>{reading.current}A</TableCell>
                  <TableCell>{reading.pressureHose} PSI</TableCell>
                  <TableCell>{reading.pressureGas} PSI</TableCell>
                  <TableCell>{reading.frequency}Hz</TableCell>
                  <TableCell>{reading.batteryCapacity}%</TableCell>
                  <TableCell>{reading.power}W</TableCell>
                  <TableCell>
                    <Badge className={statusColors[reading.status as keyof typeof statusColors]} variant="secondary">
                      {reading.status}
                    </Badge>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </motion.div>
  );
}