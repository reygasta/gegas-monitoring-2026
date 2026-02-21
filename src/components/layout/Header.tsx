import { Moon, Sun, Wifi, WifiOff, Bell, AlertTriangle, User, LogOut, Clock, Menu, X } from 'lucide-react';
import { Button } from '../ui/button';
import { useTheme } from '../../contexts/ThemeContext';
import { useMonitoring } from '../../contexts/MonitoringContext';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { Badge } from '../ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { ImageWithFallback } from '../figma/ImageWithFallback';

interface HeaderProps {
  onNavigate: (path: string) => void;
  onLogout: () => void;
  onMobileMenuToggle: () => void;
}

export function Header({ onNavigate, onLogout, onMobileMenuToggle }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { notifications, unreadCount, markAsRead, clearNotification, clearAllNotifications, isConnected } = useMonitoring();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);



  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="h-16 border-b bg-card px-3 sm:px-4 lg:px-6 flex items-center justify-between"
    >
      <div className="flex items-center space-x-2 sm:space-x-4 flex-1 min-w-0">
        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMobileMenuToggle}
          className="lg:hidden flex-shrink-0"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <motion.h1 
          className="text-sm sm:text-lg lg:text-2xl font-semibold text-foreground truncate"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        >
          <span className="hidden sm:inline">Gegas Monitoring System</span>
          <span className="sm:hidden">Gegas Monitor</span>
        </motion.h1>
        
        <motion.div 
          className="hidden sm:flex items-center space-x-2"
          animate={{ 
            opacity: isConnected ? 1 : 0.7,
            scale: isConnected ? 1 : 0.95 
          }}
          transition={{ duration: 0.3 }}
        >
          {isConnected ? (
            <Wifi className="h-4 w-4 text-green-500" />
          ) : (
            <WifiOff className="h-4 w-4 text-red-500" />
          )}
          <span className={`text-xs sm:text-sm ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </motion.div>

        {/* Current Time */}
        <motion.div 
          className="hidden md:flex items-center space-x-2 px-2 sm:px-3 py-1 bg-muted rounded-lg"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          <span className="text-xs sm:text-sm font-medium">
            {currentTime.toLocaleTimeString('en-US', {
              timeZone: 'Asia/Jakarta',
              hour12: false
            })} WIB
          </span>
        </motion.div>
      </div>

      <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4">
        {/* Notifications */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 mr-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-lg">Notifications</h3>
                {notifications.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllNotifications}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    Clear All
                  </Button>
                )}
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="text-center py-8">
                    <Bell className="h-12 w-12 text-muted-foreground/50 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No notifications</p>
                    <p className="text-xs text-muted-foreground mt-1">All caught up!</p>
                  </div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {notifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                      className={`group relative p-3 rounded-lg border transition-colors ${
                        !notification.read ? 'bg-muted/50' : 'bg-background'
                      }`}
                    >
                    <div 
                      className="flex items-start space-x-2 cursor-pointer hover:bg-accent/50 rounded p-1 -m-1 transition-colors"
                      onClick={() => markAsRead(notification.id)}
                      title={notification.read ? "Mark as unread" : "Mark as read"}
                    >
                      {notification.type === 'emergency' ? (
                        <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                      ) : (
                        <Bell className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {notification.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {notification.message}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatTime(notification.timestamp)}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1"></div>
                      )}
                    </div>
                    
                    {/* Clear button */}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <motion.button
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="absolute top-2 right-2 p-1 rounded-full bg-background/80 hover:bg-destructive hover:text-destructive-foreground transition-colors opacity-0 group-hover:opacity-100"
                            onClick={(e) => {
                              e.stopPropagation();
                              clearNotification(notification.id);
                            }}
                          >
                            <X className="h-3 w-3" />
                          </motion.button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Clear notification</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Profile */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="flex items-center space-x-2 px-1 sm:px-2">
              <ImageWithFallback
                src="https://github.com/reygasta/junk-image/blob/main/R.png?raw=true"
                alt="Profile"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover"
              />
              <div className="hidden lg:block text-left">
                <p className="text-sm font-medium">Rey</p>
                <p className="text-xs text-muted-foreground">Admin</p>
              </div>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 mr-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <ImageWithFallback
                  src="https://github.com/reygasta/junk-image/blob/main/R.png?raw=true"
                  alt="Profile"
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-medium">Rey</p>
                  <p className="text-sm text-muted-foreground">Admin</p>
                  <p className="text-xs text-muted-foreground">gegas.trpe@gmail.com</p>
                </div>
              </div>
              <div className="border-t pt-3">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start" 
                  size="sm"
                  onClick={() => onNavigate('/account')}
                >
                  <User className="w-4 h-4 mr-2" />
                  View Profile
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20" 
                  size="sm"
                  onClick={onLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="relative overflow-hidden"
        >
          <motion.div
            animate={{ 
              scale: theme === 'dark' ? 0 : 1,
              rotate: theme === 'dark' ? 180 : 0
            }}
            transition={{ duration: 0.3 }}
            className="absolute"
          >
            <Sun className="h-5 w-5" />
          </motion.div>
          <motion.div
            animate={{ 
              scale: theme === 'dark' ? 1 : 0,
              rotate: theme === 'dark' ? 0 : -180
            }}
            transition={{ duration: 0.3 }}
            className="absolute"
          >
            <Moon className="h-5 w-5" />
          </motion.div>
        </Button>
      </div>
    </motion.header>
  );
}