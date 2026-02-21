import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Power, AlertTriangle, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../components/ui/alert-dialog';
import { useMonitoring } from '../contexts/MonitoringContext';

export function Control() {
  const { generatorState, startGenerator, stopGenerator } = useMonitoring();
  const [isGensetLoading, setIsGensetLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Update current time every second for real-time display
  useEffect(() => {
    if (!generatorState.isRunning) return;

    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [generatorState.isRunning]);

  const handleGensetToggle = async () => {
    setIsGensetLoading(true);

    // Immediate generator control for real-time response
    const wasRunning = generatorState.isRunning;

    try {
      if (wasRunning) {
        await stopGenerator();
        toast.success(
          'Generator successfully stopped',
          {
            description: 'Generator status is now OFF',
          }
        );
      } else {
        await startGenerator();
        toast.success(
          'Generator successfully started',
          {
            description: 'Generator status is now ON',
          }
        );
      }
    } catch (error) {
      toast.error(
        'Generator control failed',
        {
          description: 'Please try again or check connection',
        }
      );
    } finally {
      setIsGensetLoading(false);
    }
  };

  const formatUptime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const secs = Math.floor((Date.now() - (generatorState.startTime?.getTime() || 0)) / 1000) % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div>
        <h1>Generator Control</h1>
        <p className="text-muted-foreground">
          Main control to start and stop the generator
        </p>
      </div>

      {/* Safety Notice */}
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Warning: Ensure all safety protocols are met before operating the generator.
          Generator operation requires proper supervision.
        </AlertDescription>
      </Alert>

      {/* Grid layout for Generator Status and Main Control */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Genset Status */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <Card className="border-2 border-dashed border-border bg-card/50 control-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-6 w-6" />
                <span>Generator Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between generator-status-item">
                <span className="text-sm sm:text-base">Operation Status</span>
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${generatorState.isRunning
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                  }`}>
                  <div className={`w-2 h-2 rounded-full ${generatorState.isRunning ? 'bg-green-500' : 'bg-gray-400'
                    }`} />
                  {generatorState.isRunning ? 'RUNNING' : 'STOPPED'}
                </div>
              </div>
              <div className="flex items-center justify-between generator-status-item">
                <span className="text-sm sm:text-base">Last Changed</span>
                <span className="text-sm text-muted-foreground">
                  {generatorState.startTime?.toLocaleTimeString('en-US') || 'Never'}
                </span>
              </div>
              <div className="flex items-center justify-between generator-status-item">
                <span className="text-sm sm:text-base">Operation Time</span>
                <span className="text-sm text-muted-foreground font-mono">
                  {generatorState.isRunning ? formatUptime(generatorState.runtime) : '00:00:00'}
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Control - Generator */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <Card className="border-2 border-dashed border-border bg-card/50 control-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Power className="h-6 w-6" />
                <span>Main Control</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-medium mb-2">
                  {generatorState.isRunning ? 'Stop Generator' : 'Start Generator'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {generatorState.isRunning
                    ? 'Click to stop the generator'
                    : 'Click to start the generator'
                  }
                </p>
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="lg"
                    variant={generatorState.isRunning ? "destructive" : "default"}
                    className="w-full h-14 sm:h-16 text-base sm:text-lg control-button"
                    disabled={isGensetLoading}
                  >
                    {isGensetLoading ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-6 h-6 border-2 border-white border-t-transparent rounded-full mr-2"
                      />
                    ) : (
                      <Power className="h-6 w-6 mr-2" />
                    )}
                    {generatorState.isRunning ? 'STOP GENERATOR' : 'START GENERATOR'}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="alert-dialog-content">
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Confirm {generatorState.isRunning ? 'Stopping' : 'Starting'} Generator
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to {generatorState.isRunning ? 'stop' : 'start'} the generator?
                      This action will {generatorState.isRunning ? 'halt' : 'begin'} generator operation.
                    </AlertDialogDescription>
                    {!generatorState.isRunning && (
                      <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded text-sm">
                        <strong>Note:</strong> Ensure all systems are ready before starting the generator.
                      </div>
                    )}
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleGensetToggle}
                      className={generatorState.isRunning ? "bg-destructive hover:bg-destructive/90" : ""}
                    >
                      Yes, {generatorState.isRunning ? 'Stop' : 'Start'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}