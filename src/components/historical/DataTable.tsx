import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Search, Download, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { SensorReading } from '../../data/mockData';
import { useMonitoring } from '../../contexts/MonitoringContext';

const statusColors = {
  normal: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
  warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
};

interface DataTableProps {
  onExport: (format: 'csv' | 'excel', data: SensorReading[]) => void;
}

export function DataTable({ onExport }: DataTableProps) {
  const { historicalData } = useMonitoring();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const filteredData = historicalData.filter(reading => {
    const searchTimestamp = new Date(reading.timestamp).toLocaleString().toLowerCase();
    const matchesSearch = searchTerm === '' || 
      searchTimestamp.includes(searchTerm.toLowerCase()) ||
      (reading.status && reading.status.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || reading.status === statusFilter;
    
    const now = new Date();
    let matchesDate = true;
    if (dateFilter === '24h') {
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      matchesDate = new Date(reading.timestamp) >= yesterday;
    } else if (dateFilter === '7d') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      matchesDate = new Date(reading.timestamp) >= weekAgo;
    } else if (dateFilter === '30d') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      matchesDate = new Date(reading.timestamp) >= monthAgo;
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="space-y-4"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Historical Generator Data
            <div className="flex space-x-2">
              <Button
                onClick={() => onExport('csv', filteredData)}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>CSV</span>
              </Button>
              <Button
                onClick={() => onExport('excel', filteredData)}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Excel</span>
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by timestamp or status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All time</SelectItem>
                <SelectItem value="24h">Last 24 hours</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Battery Temperature (°C)</TableHead>
                  <TableHead>Voltage (V)</TableHead>
                  <TableHead>Current (A)</TableHead>
                  <TableHead>Hose Pressure (PSI)</TableHead>
                  <TableHead>Gas Pressure (PSI)</TableHead>
                  <TableHead>Frequency (Hz)</TableHead>
                  <TableHead>Battery Percentage (%)</TableHead>
                  <TableHead>Power (W)</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.map((reading, index) => (
                  <motion.tr
                    key={reading.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-muted/50 transition-colors"
                  >
                    <TableCell className="font-medium">
                      {new Date(reading.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell>{reading.temperature}</TableCell>
                    <TableCell>{reading.voltage}</TableCell>
                    <TableCell>{reading.current}</TableCell>
                    <TableCell>{reading.pressureHose}</TableCell>
                    <TableCell>{reading.pressureGas}</TableCell>
                    <TableCell>{reading.frequency}</TableCell>
                    <TableCell>{reading.batteryCapacity}</TableCell>
                    <TableCell>{reading.power}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[reading.status as keyof typeof statusColors]} variant="secondary">
                        {reading.status}
                      </Badge>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredData.length)} of{' '}
              {filteredData.length} results
            </p>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-3 text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}