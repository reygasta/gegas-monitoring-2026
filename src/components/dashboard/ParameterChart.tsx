import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Badge } from '../ui/badge';
import { TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';

interface ParameterData {
  time: string;
  value: number;
  timestamp: number;
}

interface ParameterChartProps {
  title: string;
  unit: string;
  currentValue: number;
  minSafe: number;
  maxSafe: number;
  warningMin: number;
  warningMax: number;
  color: string;
  icon: React.ReactNode;
  data: ParameterData[];
  delay?: number;
}

export function ParameterChart({ 
  title, 
  unit, 
  currentValue, 
  minSafe, 
  maxSafe,
  warningMin,
  warningMax, 
  color, 
  icon, 
  data,
  delay = 0 
}: ParameterChartProps) {
  const [trend, setTrend] = useState<'up' | 'down' | 'stable'>('stable');
  const [status, setStatus] = useState<'normal' | 'warning' | 'critical'>('normal');

  useEffect(() => {
    if (data.length >= 2) {
      const current = data[data.length - 1].value;
      const previous = data[data.length - 2].value;
      const diff = current - previous;
      if (diff > 0.5) setTrend('up');
      else if (diff < -0.5) setTrend('down');
      else setTrend('stable');
    }

    if (currentValue < minSafe || currentValue > maxSafe) {
      setStatus('critical');
    } else if (currentValue < warningMin || currentValue > warningMax) {
      setStatus('warning');
    } else {
      setStatus('normal');
    }
  }, [data, currentValue, minSafe, maxSafe, warningMin, warningMax]);

  const getStatusColors = () => {
    switch (status) {
      case 'normal':
        return {
          text: 'text-green-700 dark:text-green-400',
          bg: 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
        };
      case 'warning':
        return {
          text: 'text-orange-700 dark:text-orange-400',
          bg: 'bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800'
        };
      case 'critical':
        return {
          text: 'text-red-700 dark:text-red-400',
          bg: 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'
        };
    }
  };

  const statusColors = getStatusColors();

  const getStatusText = () => {
    switch (status) {
      case 'normal': return 'Normal';
      case 'warning': return 'Warning';
      case 'critical': return 'Critical';
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />;
      default:
        return <div className="h-4 w-4 bg-gray-500 dark:bg-gray-400 rounded-full" />;
    }
  };

  const getIconBgColor = (colorCode: string) => {
    const colorMap: { [key: string]: string } = {
      '1': 'bg-red-100 dark:bg-red-900/20',
      '2': 'bg-blue-100 dark:bg-blue-900/20', 
      '3': 'bg-yellow-100 dark:bg-yellow-900/20',
      '4': 'bg-green-100 dark:bg-green-900/20',
      '5': 'bg-teal-100 dark:bg-teal-900/20',
      '6': 'bg-purple-100 dark:bg-purple-900/20'
    };
    return colorMap[colorCode] || 'bg-gray-100 dark:bg-gray-900/20';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
    >
      <Card className="border-2 border-dashed border-border bg-card/50 hover:bg-card/80 transition-all duration-300">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`p-2 rounded-lg ${getIconBgColor(color)}`}>
                {icon}
              </div>
              <div>
                <h3 className="text-sm font-medium">{title}</h3>
                <p className="text-xs text-muted-foreground">Real-time monitoring</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {getTrendIcon()}
              <Badge 
                className={`text-xs font-semibold border ${statusColors.bg} ${statusColors.text}`}
                variant="secondary"
              >
                {getStatusText()}
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Current Value */}
          <div className="text-center">
            <div className={`text-2xl font-bold ${statusColors.text}`}>
              {currentValue.toFixed(2)} {unit}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Safe: {minSafe}–{maxSafe} {unit} | Warning: &lt;{warningMin} or &gt;{warningMax} {unit}
            </div>
          </div>

          {/* Chart */}
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  dataKey="time" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                  domain={['dataMin - 5', 'dataMax + 5']}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--foreground)'
                  }}
                  formatter={(value: number) => [`${value.toFixed(2)} ${unit}`, title]}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke={`var(--chart-${color})`}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: `var(--chart-${color})` }}
                />
                {/* Critical limit indicators */}
                <Line type="monotone" dataKey={() => maxSafe} stroke="#dc2626" strokeDasharray="5 5" strokeWidth={1} dot={false} />
                <Line type="monotone" dataKey={() => minSafe} stroke="#dc2626" strokeDasharray="5 5" strokeWidth={1} dot={false} />
                {/* Warning limit indicators */}
                <Line type="monotone" dataKey={() => warningMax} stroke="#ea580c" strokeDasharray="3 3" strokeWidth={1} dot={false} />
                <Line type="monotone" dataKey={() => warningMin} stroke="#ea580c" strokeDasharray="3 3" strokeWidth={1} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Status Info */}
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-red-500 rounded-full opacity-60"></div>
                <span className="text-muted-foreground">Critical</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-orange-500 rounded-full opacity-60"></div>
                <span className="text-muted-foreground">Warning</span>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              {status === 'critical' && <AlertTriangle className="h-3 w-3 text-red-600 dark:text-red-400" />}
              <span className={statusColors.text}>
                {status === 'normal' ? 'Within normal range' : 
                 status === 'warning' ? 'Approaching limits' : 'Requires immediate attention'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
