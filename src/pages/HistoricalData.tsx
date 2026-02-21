import { motion } from 'motion/react';
import { DataTable } from '../components/historical/DataTable';
import { toast } from 'sonner';
import { useMonitoring } from '../contexts/MonitoringContext'; // TAMBAHKAN
import { SensorReading } from '../data/mockData'; // TAMBAHKAN

export function HistoricalData() {
  const { exportCSV, exportExcel } = useMonitoring(); // TAMBAHKAN

  // UBAH: handleExport sekarang menerima data
  const handleExport = (format: 'csv' | 'excel', data: SensorReading[]) => {
    const filename = `historical_data_${new Date().toISOString().split('T')[0]}`;

    if (format === 'csv') {
      exportCSV(data, filename);
    } else {
      exportExcel(data, filename);
    }

    toast.success(`Exporting as ${format.toUpperCase()} started...`, {
      description: `Your file will be downloaded shortly.`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h1>Historical Data</h1>
        <p className="text-muted-foreground">
          View and analyze historical generator data with advanced filtering options
        </p>
      </div>

      <DataTable onExport={handleExport} />
    </motion.div>
  );
}