import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Download, FileSpreadsheet, FileText, Database, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { useMonitoring } from '../contexts/MonitoringContext';

export function ExportData() {
  const { historicalData = [], exportCSV, exportExcel } = useMonitoring();
  
  const totalRecords = historicalData.length;
  const lastWeekRecords = historicalData.filter(
    reading => new Date(reading.timestamp) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  ).length;
  const lastMonthRecords = historicalData.filter(
    reading => new Date(reading.timestamp) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  ).length;

  const getFilteredData = (timeRange: string) => {
    switch (timeRange) {
      case 'Last 7 days':
        return historicalData.filter(
          reading => new Date(reading.timestamp) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        );
      case 'Last 30 days':
        return historicalData.filter(
          reading => new Date(reading.timestamp) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        );
      default:
        return historicalData;
    }
  };

  const handleExport = (format: 'csv' | 'excel', timeRange: string) => {
    const data = getFilteredData(timeRange);
    const filename = `generator_data_${timeRange.replace(/\s+/g, '_').toLowerCase()}_${new Date().toISOString().split('T')[0]}`;
    
    if (data.length === 0) {
      toast.error("No data available for the selected range.");
      return;
    }

    if (format === 'csv') {
      exportCSV(data, filename);
    } else {
      exportExcel(data, filename);
    }

    toast.success(`Exporting as ${format.toUpperCase()} started...`);
  };

  const exportOptions = [
    {
      title: 'Complete Dataset',
      description: 'Export all available generator data',
      records: totalRecords,
      timeRange: 'All time',
      icon: Database,
      delay: 0,
    },
    {
      title: 'Last 7 Days',
      description: 'Export generator data from the past week',
      records: lastWeekRecords,
      timeRange: 'Last 7 days',
      icon: Calendar,
      delay: 0.1,
    },
    {
      title: 'Last 30 Days',
      description: 'Export generator data from the past month',
      records: lastMonthRecords,
      timeRange: 'Last 30 days',
      icon: Calendar,
      delay: 0.2,
    },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h1>Export Data</h1>
        <p className="text-muted-foreground">
          Download generator data in various formats for analysis and reporting
        </p>
      </div>

       <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Data Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{totalRecords}</div>
                <div className="text-sm text-muted-foreground">Total Records</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{lastWeekRecords}</div>
                <div className="text-sm text-muted-foreground">Last 7 Days</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{lastMonthRecords}</div>
                <div className="text-sm text-muted-foreground">Last 30 Days</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {exportOptions.map((option) => (
          <motion.div
            key={option.title}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: option.delay + 0.2 }}
            whileHover={{ y: -2, transition: { duration: 0.2 } }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <option.icon className="h-5 w-5" />
                  <span>{option.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {option.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Records available:</span>
                  <Badge variant="secondary">
                    {option.records.toLocaleString()}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <Button
                    onClick={() => handleExport('csv', option.timeRange)}
                    className="w-full"
                    variant="outline"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Download CSV
                  </Button>
                  
                  <Button
                    onClick={() => handleExport('excel', option.timeRange)}
                    className="w-full"
                    variant="outline"
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Download Excel
                  </Button>
                </div>
                
                <div className="text-xs text-muted-foreground">
                  Data includes: Temperature, Voltage, Current, Pressures, Frequency, Battery, Power, Status, and Timestamps
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Download className="h-5 w-5" />
              <span>Bulk Export</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-4">
                  Download all available data in both CSV and Excel formats simultaneously.
                  This option includes the complete dataset with all generator readings and metadata.
                </p>
                <div className="text-sm font-medium">
                  Total size: ~{Math.round(totalRecords * 0.15)}KB
                </div>
              </div>
              <div className="flex flex-col space-y-2 md:w-48">
                <Button
                  onClick={() => {
                    const filename = `generator_complete_data_${new Date().toISOString().split('T')[0]}`;
                    exportCSV(historicalData, filename);
                    setTimeout(() => exportExcel(historicalData, filename), 1000);
                  }}
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download All
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}