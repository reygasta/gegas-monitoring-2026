import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { motion } from 'motion/react';
import { Power } from 'lucide-react';

interface RelayControlProps {
  id: string;
  name: string;
  enabled: boolean;
  status: 'active' | 'inactive';
  onToggle: (id: string) => void;
  delay?: number;
}

export function RelayControl({ id, name, enabled, status, onToggle, delay = 0 }: RelayControlProps) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0, scale: 0.95 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
    >
      <Card className="h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-medium">{name}</CardTitle>
          <Power className={`h-5 w-5 ${enabled ? 'text-green-500' : 'text-gray-400'}`} />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Control</span>
            <Switch
              checked={enabled}
              onCheckedChange={() => onToggle(id)}
              className="data-[state=checked]:bg-green-500"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Status</span>
            <div className="flex items-center space-x-2">
              <motion.div
                animate={{
                  scale: enabled ? [1, 1.2, 1] : 1,
                  opacity: enabled ? [0.7, 1, 0.7] : 0.5,
                }}
                transition={{
                  duration: 2,
                  repeat: enabled ? Infinity : 0,
                  ease: "easeInOut"
                }}
                className={`w-3 h-3 rounded-full ${
                  enabled ? 'bg-green-500' : 'bg-gray-400'
                }`}
              />
              <Badge 
                variant={enabled ? "default" : "secondary"}
                className={enabled ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' : ''}
              >
                {status}
              </Badge>
            </div>
          </div>
          
          <div className="text-xs text-muted-foreground">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}