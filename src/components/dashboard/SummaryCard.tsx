import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface SummaryCardProps {
  title: string;
  value: number;
  unit: string;
  icon: LucideIcon;
  status: 'normal' | 'warning' | 'critical';
  trend?: 'up' | 'down' | 'stable';
  delay?: number;
  color: string;
  generatorDependent?: boolean;
  generatorRunning?: boolean;
}

const statusColors = {
  normal: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900 dark:text-green-100 dark:border-green-800',
  warning: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900 dark:text-yellow-100 dark:border-yellow-800',
  critical: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900 dark:text-red-100 dark:border-red-800',
};

const statusText = {
  normal: 'Normal',
  warning: 'Warning',
  critical: 'Critical',
};

export function SummaryCard({ 
  title, 
  value, 
  unit, 
  icon: Icon, 
  status, 
  trend = 'stable',
  delay = 0,
  color,
  generatorDependent = false,
  generatorRunning = true
}: SummaryCardProps) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      className="group cursor-pointer"
      whileHover={{
        scale: 1.03,
        transition: { duration: 0.3, ease: "easeInOut" }
      }}
      whileTap={{
        scale: 0.97,
        transition: { duration: 0.1 }
      }}
    >
      <Card 
        className="h-full border shadow-lg backdrop-blur-sm transition-all duration-300 group-hover:shadow-xl"
        style={{
          background: `linear-gradient(135deg, ${color}15, ${color}25)`,
          borderColor: `${color}40`,
        }}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="flex items-center space-x-2">
            <CardTitle className="text-sm font-medium text-foreground/90">{title}</CardTitle>
            {generatorDependent && (
              <div className={`w-2 h-2 rounded-full ${generatorRunning ? 'bg-green-500' : 'bg-gray-400'}`} />
            )}
          </div>
          <motion.div
            className="p-2 rounded-full"
            style={{ backgroundColor: `${color}20` }}
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.6 }}
          >
            <Icon 
              className="h-4 w-4" 
              style={{ color: color }}
            />
          </motion.div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <motion.div 
                className="text-2xl font-bold text-foreground"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: delay + 0.1, duration: 0.3 }}
              >
                {value.toFixed(1)}
                <span className="text-lg text-muted-foreground ml-1">{unit}</span>
              </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: delay + 0.2, duration: 0.3 }}
            >
              <Badge className={`${statusColors[status]} border font-semibold`} variant="secondary">
                {statusText[status]}
              </Badge>
            </motion.div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}