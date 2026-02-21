import { BarChart3, Database, Settings, Download, Activity, User, Menu, X, Shield } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import { useState } from 'react';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isMobileOpen: boolean;
  onMobileToggle: (open: boolean) => void;
}

const navigation = [
  {
    name: 'Dashboard',
    href: '/',
    icon: Activity,
  },
  {
    name: 'Historical Data',
    href: '/historical',
    icon: Database,
  },
  {
    name: 'Control',
    href: '/control',
    icon: Settings,
  },
  {
    name: 'Export Data',
    href: '/export',
    icon: Download,
  },
  {
    name: 'Account Management',
    href: '/account',
    icon: User,
  },
  {
    name: 'Blockchain Integrity',
    href: '/blockchain',
    icon: Shield,
  },
];

export function Sidebar({ currentPath, onNavigate, isMobileOpen, onMobileToggle }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleNavigation = (href: string) => {
    onNavigate(href);
    // Close mobile sidebar after navigation
    if (window.innerWidth < 1024) {
      onMobileToggle(false);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-200"
          onClick={() => onMobileToggle(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "border-r bg-sidebar h-full overflow-hidden transition-all duration-200 ease-out",
          // Desktop behavior
          "hidden lg:block lg:relative lg:z-auto",
          isCollapsed ? "lg:w-[70px]" : "lg:w-64",
          // Mobile behavior  
          "lg:flex",
          isMobileOpen ? "fixed inset-y-0 left-0 z-50 w-64 block" : "lg:block"
        )}
      >
        {/* Header */}
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 min-w-0">
              {(!isCollapsed || isMobileOpen) && (
                <span className="font-semibold text-sidebar-foreground whitespace-nowrap overflow-hidden">
                  Gegas Monitor
                </span>
              )}
            </div>
            {/* Desktop Collapse Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="hidden lg:flex h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent flex-shrink-0"
            >
              {isCollapsed ? (
                <Menu className="h-4 w-4" />
              ) : (
                <X className="h-4 w-4" />
              )}
            </Button>
            {/* Mobile Close Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onMobileToggle(false)}
              className="lg:hidden h-8 w-8 text-sidebar-foreground hover:bg-sidebar-accent flex-shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-4 space-y-1">
          {navigation.map((item) => {
            const isActive = currentPath === item.href;
            return (
              <Button
                key={item.href}
                variant={isActive ? "default" : "ghost"}
                className={cn(
                  "w-full transition-colors duration-150",
                  (isCollapsed && !isMobileOpen) ? "justify-center px-2" : "justify-start",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
                onClick={() => handleNavigation(item.href)}
                title={(isCollapsed && !isMobileOpen) ? item.name : undefined}
              >
                <item.icon className={cn("h-4 w-4 flex-shrink-0", (!isCollapsed || isMobileOpen) && "mr-3")} />
                {(!isCollapsed || isMobileOpen) && (
                  <span className="whitespace-nowrap overflow-hidden">
                    {item.name}
                  </span>
                )}
              </Button>
            );
          })}
        </nav>
      </div>
    </>
  );
}