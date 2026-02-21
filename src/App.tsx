import { useState } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { HistoricalData } from './pages/HistoricalData';
import { Control } from './pages/Control';
import { ExportData } from './pages/ExportData';
import { Account } from './pages/Account';
import { BlockchainIntegrity } from './pages/BlockchainIntegrity';
import { Login } from './pages/Login';
import { ThemeProvider } from './contexts/ThemeContext';
import { MonitoringProvider } from './contexts/MonitoringContext';
import { Toaster } from './components/ui/sonner';
import { NotificationService } from './services/NotificationService';

export default function App() {
  const [currentPath, setCurrentPath] = useState('/');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Handle mobile sidebar body scroll lock
  const handleMobileSidebarToggle = (open: boolean) => {
    setIsMobileSidebarOpen(open);
    if (open) {
      document.body.classList.add('mobile-sidebar-open');
    } else {
      document.body.classList.remove('mobile-sidebar-open');
    }
  };

  const renderPage = () => {
    switch (currentPath) {
      case '/':
        return <Dashboard />;
      case '/historical':
        return <HistoricalData />;
      case '/control':
        return <Control />;
      case '/export':
        return <ExportData />;
      case '/account':
        return <Account />;
      case '/blockchain':
        return <BlockchainIntegrity />;
      default:
        return <Dashboard />;
    }
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    // Request browser notification permission after login
    NotificationService.requestPermission();
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentPath('/');
  };

  if (!isLoggedIn) {
    return (
      <ThemeProvider>
        <Login onLogin={handleLogin} />
        <Toaster position="top-right" />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <MonitoringProvider>
        <div className="min-h-screen bg-background">
          <div className="flex h-screen">
            <Sidebar
              currentPath={currentPath}
              onNavigate={setCurrentPath}
              isMobileOpen={isMobileSidebarOpen}
              onMobileToggle={handleMobileSidebarToggle}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header
                onNavigate={setCurrentPath}
                onLogout={handleLogout}
                onMobileMenuToggle={() => handleMobileSidebarToggle(!isMobileSidebarOpen)}
              />
              <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6">
                {renderPage()}
              </main>
            </div>
          </div>
          <Toaster position="top-right" />
        </div>
      </MonitoringProvider>
    </ThemeProvider>
  );
}