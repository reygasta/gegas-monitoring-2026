import { Thermometer, Zap, Battery, Gauge, Radio, BatteryLow, Power, Wind } from 'lucide-react'; // Added Wind for Gas Pressure
import { SummaryCard } from '../components/dashboard/SummaryCard';
import { DataChart } from '../components/dashboard/DataChart';
import { LatestDataTable } from '../components/dashboard/LatestDataTable';
import { ParameterChart } from '../components/dashboard/ParameterChart';
import { useMonitoring } from '../contexts/MonitoringContext';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Skeleton } from '../components/ui/skeleton';

export function Dashboard() {
  const { currentReading, generatorState } = useMonitoring();
  const [chartData, setChartData] = useState<any>({
    temperature: [], voltage: [], current: [],
    pressureHose: [], pressureGas: [], frequency: [], battery: [], power: []
  });

  // Update chart data when currentReading changes
  useEffect(() => {
    if (currentReading) {
      const newTime = new Date().toLocaleTimeString('en-US', { hour12: false });
      const timestamp = Date.now();

      setChartData((prev: any) => ({
        temperature: [...prev.temperature.slice(-19), { time: newTime, value: currentReading.temperature, timestamp }],
        voltage: [...prev.voltage.slice(-19), { time: newTime, value: currentReading.voltage, timestamp }],
        current: [...prev.current.slice(-19), { time: newTime, value: currentReading.current, timestamp }],
        pressureHose: [...prev.pressureHose.slice(-19), { time: newTime, value: currentReading.pressureHose, timestamp }],
        pressureGas: [...prev.pressureGas.slice(-19), { time: newTime, value: currentReading.pressureGas, timestamp }],
        frequency: [...prev.frequency.slice(-19), { time: newTime, value: currentReading.frequency, timestamp }],
        battery: [...prev.battery.slice(-19), { time: newTime, value: currentReading.batteryCapacity, timestamp }],
        power: [...prev.power.slice(-19), { time: newTime, value: currentReading.power, timestamp }]
      }));
    }
  }, [currentReading]);

  // Kalau data belum ada (loading)
  if (!currentReading) {
    return (
      <div className="space-y-6">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted-foreground">
            Waiting for sensor data...
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  // FIXED: Fungsi status parameter dengan threshold yang benar
  const getTemperatureStatus = (temp: number) => {
    if (temp < 19 || temp > 60) return 'critical';
    if (temp < 20 || temp > 50) return 'warning';
    return 'normal';
  };

  const getVoltageStatus = (voltage: number) => {
    if (!generatorState.isRunning) return 'normal';
    if (voltage < 198 || voltage > 231) return 'critical';
    if (voltage < 199 || voltage > 230) return 'warning';
    return 'normal';
  };

  const getCurrentStatus = (current: number) => {
    if (!generatorState.isRunning) return 'normal';
    if (current < 0 || current > 11) return 'critical';
    if (current < 0 || current > 10) return 'warning';
    return 'normal';
  };

  const getPressureHoseStatus = (pressure: number) => {
    if (pressure < 0.4 || pressure > 2.2) return 'critical';
    if (pressure < 0.5 || pressure > 2.0) return 'warning';
    return 'normal';
  };

  const getPressureGasStatus = (pressure: number) => {
    if (pressure < 19 || pressure > 91) return 'critical';
    if (pressure < 20 || pressure > 90) return 'warning';
    return 'normal';
  };

  const getFrequencyStatus = (frequency: number) => {
    if (!generatorState.isRunning) return 'normal';
    if (frequency < 49.4 || frequency > 50.6) return 'critical';
    if (frequency < 49.5 || frequency > 50.5) return 'warning';
    return 'normal';
  };

  const getBatteryStatus = (capacity: number) => {
    if (capacity < 20 || capacity > 100) return 'critical';
    if (capacity < 21 || capacity > 99) return 'warning';
    return 'normal';
  };

  const getPowerStatus = (power: number) => {
    if (!generatorState.isRunning) return 'normal';
    if (power < 0 || power > 2200) return 'critical';
    if (power < 0.5 || power > 2100) return 'warning';
    return 'normal';
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div>
        <h1>Dashboard</h1>
        <p className="text-muted-foreground">
          Real-time generator parameter monitoring and individual analysis
        </p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <div className="flex justify-center mb-6">
          <TabsList className="grid grid-cols-2 w-full max-w-md">
            <TabsTrigger value="overview">Parameter Summary</TabsTrigger>
            <TabsTrigger value="charts">Parameter Charts</TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="overview" className="space-y-6">
          {/* Summary Cards */}
          <div className="space-y-4">
            {/* Top Row: Voltage, Current, Frequency, Power */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <SummaryCard
                title="Voltage"
                value={currentReading.voltage}
                unit="V"
                icon={Zap}
                status={getVoltageStatus(currentReading.voltage)}
                trend="up"
                delay={0}
                color="#3b82f6"
                generatorDependent={true}
                generatorRunning={generatorState.isRunning}
              />
              <SummaryCard
                title="Current"
                value={currentReading.current}
                unit="A"
                icon={Battery}
                status={getCurrentStatus(currentReading.current)}
                trend="stable"
                delay={0.1}
                color="#eab308"
                generatorDependent={true}
                generatorRunning={generatorState.isRunning}
              />
              <SummaryCard
                title="Frequency"
                value={currentReading.frequency}
                unit="Hz"
                icon={Radio}
                status={getFrequencyStatus(currentReading.frequency)}
                trend="stable"
                delay={0.2}
                color="#a855f7"
                generatorDependent={true}
                generatorRunning={generatorState.isRunning}
              />
              <SummaryCard
                title="Power"
                value={currentReading.power}
                unit="W"
                icon={Power}
                status={getPowerStatus(currentReading.power)}
                trend="up"
                delay={0.3}
                color="#6366f1"
                generatorDependent={true}
                generatorRunning={generatorState.isRunning}
              />
            </div>
            
            {/* Bottom Row: Hose Pressure, Gas Pressure, Battery Status, Battery Temperature */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <SummaryCard
                title="Hose Pressure"
                value={currentReading.pressureHose}
                unit="PSI"
                icon={Gauge}
                status={getPressureHoseStatus(currentReading.pressureHose)}
                trend="down"
                delay={0.4}
                color="#22c55e"
              />
               <SummaryCard
                title="Gas Pressure"
                value={currentReading.pressureGas}
                unit="PSI"
                icon={Wind}
                status={getPressureGasStatus(currentReading.pressureGas)}
                trend="down"
                delay={0.5}
                color="#14b8a6" // Teal color
              />
              <SummaryCard
                title="Battery Percentage"
                value={currentReading.batteryCapacity}
                unit="%"
                icon={BatteryLow}
                status={getBatteryStatus(currentReading.batteryCapacity)}
                trend="down"
                delay={0.6}
                color="#f97316"
              />
              <SummaryCard
                title="Battery Temperature"
                value={currentReading.temperature}
                unit="°C"
                icon={Thermometer}
                status={getTemperatureStatus(currentReading.temperature)}
                trend="stable"
                delay={0.7}
                color="#ef4444"
              />
            </div>
          </div>

          {/* Chart and Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <DataChart />
            </div>
            <div className="lg:col-span-1">
              <LatestDataTable />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="charts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ParameterChart
              title="Battery Temperature"
              unit="°C"
              currentValue={currentReading.temperature}
              minSafe={19}
              maxSafe={60}
              warningMin={20}
              warningMax={50}
              color="1"
              icon={<Thermometer className="h-5 w-5 text-red-600" />}
              data={chartData.temperature}
              delay={0}
            />
            <ParameterChart
              title="Voltage"
              unit="V"
              currentValue={currentReading.voltage}
              minSafe={198}
              maxSafe={231}
              warningMin={199}
              warningMax={230}
              color="2"
              icon={<Zap className="h-5 w-5 text-blue-600" />}
              data={chartData.voltage}
              delay={0.1}
            />
            <ParameterChart
              title="Current"
              unit="A"
              currentValue={currentReading.current}
              minSafe={0}
              maxSafe={11}
              warningMin={0}
              warningMax={10}
              color="3"
              icon={<Battery className="h-5 w-5 text-yellow-600" />}
              data={chartData.current}
              delay={0.2}
            />
            <ParameterChart
              title="Hose Pressure"
              unit="PSI"
              currentValue={currentReading.pressureHose}
              minSafe={0.4}
              maxSafe={2.2}
              warningMin={0.5}
              warningMax={2.0}
              color="4"
              icon={<Gauge className="h-5 w-5 text-green-600" />}
              data={chartData.pressureHose}
              delay={0.3}
            />
            <ParameterChart
              title="Gas Pressure"
              unit="PSI"
              currentValue={currentReading.pressureGas}
              minSafe={19}
              maxSafe={91}
              warningMin={20}
              warningMax={90}
              color="5"
              icon={<Wind className="h-5 w-5 text-teal-600" />}
              data={chartData.pressureGas}
              delay={0.4}
            />
            <ParameterChart
              title="Frequency"
              unit="Hz"
              currentValue={currentReading.frequency}
              minSafe={49.4}
              maxSafe={50.6}
              warningMin={49.5}
              warningMax={50.5}
              color="6"
              icon={<Radio className="h-5 w-5 text-purple-600" />}
              data={chartData.frequency}
              delay={0.5}
            />
            <ParameterChart
              title="Battery Percentage"
              unit="%"
              currentValue={currentReading.batteryCapacity}
              minSafe={20}
              maxSafe={100}
              warningMin={21}
              warningMax={99}
              color="1"
              icon={<BatteryLow className="h-5 w-5 text-orange-600" />}
              data={chartData.battery}
              delay={0.6}
            />
            <ParameterChart
              title="Power Output"
              unit="W"
              currentValue={currentReading.power}
              minSafe={0}
              maxSafe={2200}
              warningMin={0.5}
              warningMax={2100}
              color="2"
              icon={<Power className="h-5 w-5 text-indigo-600" />}
              data={chartData.power}
              delay={0.7}
            />
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
