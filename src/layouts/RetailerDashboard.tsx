'use client';

import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  Wallet,
  History,
  FileText,
  User,
  Settings,
  HelpCircle,
  Menu,
  X,
  LogOut,
  Bell,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  Fingerprint,
  Send,
  Smartphone,
  Zap,
  Banknote,
  CreditCard,
  Building2,
  Percent,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ApkDownloadButton } from '@/components/ApkDownloadButton';
import { UserMessageDialog } from '@/components/UserMessageDialog';

interface RetailerDashboardProps {
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'AEPS',
    href: '/aeps',
    icon: Fingerprint,
  },
  {
    label: 'DMT',
    href: '/dmt',
    icon: Send,
  },
  {
    label: 'Recharge',
    href: '/recharge',
    icon: Smartphone,
  },
  {
    label: 'BBPS',
    href: '/bbps',
    icon: Zap,
  },
  {
    label: 'CMS',
    href: '/cms',
    icon: Banknote,
  },
  {
    label: 'PAN Card',
    href: '/pancard',
    icon: CreditCard,
  },
  {
    label: 'Government Services',
    href: '/government-services',
    icon: Building2,
  },
  {
    label: 'My Commission',
    href: '/my-commission',
    icon: Percent,
  },
  {
    label: 'Wallet',
    href: '/wallet',
    icon: Wallet,
  },
  {
    label: 'Transactions',
    href: '/transactions',
    icon: History,
  },
  {
    label: 'Reports',
    href: '/reports',
    icon: FileText,
  },
  {
    label: 'Profile',
    href: '/profile',
    icon: User,
  },
  {
    label: 'Settings',
    href: '/settings',
    icon: Settings,
  },
  {
    label: 'Support',
    href: '/support',
    icon: HelpCircle,
    badge: '2',
  },
];

export default function RetailerDashboard({ children }: RetailerDashboardProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Get user info from localStorage
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [brand, setBrand] = useState<any>(null);

  // Fetch brand data
  useEffect(() => {
    if (user?.brandId) {
      const fetchBrandData = async () => {
        try {
          const response = await fetch(`/api/brands/${user.brandId}`);
          if (response.ok) {
            const data = await response.json();
            setBrand(data.brand);
          }
        } catch (error) {
          console.error('Failed to fetch brand data:', error);
        }
      };
      fetchBrandData();
    }
  }, [user?.brandId]);

  // Fetch wallet balance
  useEffect(() => {
    async function fetchWalletBalance() {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/wallet/transactions', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setWalletBalance(data.balance || 0);
        }
      } catch (error) {
        console.error('Failed to fetch wallet balance:', error);
      }
    }
    if (user) {
      fetchWalletBalance();
    }
  }, [user]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const token = localStorage.getItem('token');
      
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
      }
      
      // Clear localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    } finally {
      setIsLoggingOut(false);
      setShowLogoutDialog(false);
    }
  };

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Header */}
      <header className="lg:hidden bg-background border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <div className="flex items-center gap-2">
              {brand?.logoUrl ? (
                <img src={brand.logoUrl} alt={brand.brandName} className="h-8 w-8 object-contain" />
              ) : (
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <Fingerprint className="h-5 w-5 text-primary-foreground" />
                </div>
              )}
              <span className="font-bold text-lg">{brand?.brandName || user?.businessName || user?.fullName || 'Bank Mitro'}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Install App Button */}
            <ApkDownloadButton variant="ghost" size="icon" showText={false} />
            
            {/* Mobile Wallet Balance */}
            <Link to="/wallet">
              <div className="flex items-center gap-1.5 px-2 py-1 bg-primary/10 rounded-lg">
                <Wallet className="h-4 w-4 text-primary" />
                <div className="flex items-center text-primary font-bold text-sm">
                  <IndianRupee className="h-3 w-3" />
                  <span>50K</span>
                </div>
              </div>
            </Link>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full" />
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-amber-600 border-r border-blue-800/30 transition-all duration-300',
          'lg:translate-x-0 flex flex-col',
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          isSidebarOpen ? 'w-64' : 'w-20'
        )}
      >
        {/* Sidebar Header */}
        <div className="h-16 border-b border-white/20 flex items-center justify-between px-4 flex-shrink-0">
          {isSidebarOpen && (
            brand?.logoUrl ? (
              <img src={brand.logoUrl} alt={brand.brandName} className="h-10 w-10 object-contain bg-white/20 rounded-lg p-1" />
            ) : (
              <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center">
                <Fingerprint className="h-6 w-6 text-white" />
              </div>
            )
          )}
          {!isSidebarOpen && (
            brand?.logoUrl ? (
              <img src={brand.logoUrl} alt={brand.brandName} className="h-10 w-10 object-contain bg-white/20 rounded-lg p-1 mx-auto" />
            ) : (
              <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center mx-auto">
                <Fingerprint className="h-6 w-6 text-white" />
              </div>
            )
          )}
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:flex text-white hover:bg-white/10"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-white/20 flex-shrink-0">
          {isSidebarOpen ? (
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center">
                <User className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate text-white">{user?.fullName || 'User'}</p>
                <p className="text-xs text-white/70">{user?.email || ''}</p>
                <Badge variant="secondary" className="mt-1 text-xs capitalize bg-white/20 text-white border-white/30">
                  {user?.role?.replace('_', ' ') || 'Retailer'}
                </Badge>
              </div>
            </div>
          ) : (
            <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center mx-auto">
              <User className="h-6 w-6 text-white" />
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 min-h-0">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors relative',
                      active
                        ? 'bg-white/20 text-white font-semibold'
                        : 'hover:bg-white/10 text-white/90',
                      !isSidebarOpen && 'justify-center'
                    )}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {isSidebarOpen && (
                      <span className="flex-1 font-medium">{item.label}</span>
                    )}
                    {isSidebarOpen && item.badge && (
                      <Badge
                        variant="destructive"
                        className="h-5 min-w-5 flex items-center justify-center text-xs px-1.5"
                      >
                        {item.badge}
                      </Badge>
                    )}
                    {!isSidebarOpen && item.badge && (
                      <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-white/20 flex-shrink-0">
          <Button
            variant="outline"
            className={cn('w-full border-white/30 text-white hover:bg-white/10 hover:text-white', !isSidebarOpen && 'px-0')}
            onClick={() => setShowLogoutDialog(true)}
          >
            <LogOut className="h-4 w-4" />
            {isSidebarOpen && <span className="ml-2">Logout</span>}
          </Button>
        </div>

        {/* Logout Confirmation Dialog */}
        <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to logout? You will need to login again to access your account.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isLoggingOut}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleLogout} disabled={isLoggingOut}>
                {isLoggingOut ? 'Logging out...' : 'Logout'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </aside>

      {/* Main Content */}
      <div
        className={cn(
          'transition-all duration-300',
          'lg:ml-64',
          !isSidebarOpen && 'lg:ml-20'
        )}
      >
        {/* Desktop Header */}
        <header className="hidden lg:block bg-background border-b border-border sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            <div>
              <h2 className="text-xl font-bold">Welcome back, {user?.fullName?.split(' ')[0] || 'User'}!</h2>
              <p className="text-sm text-muted-foreground">Here's your dashboard overview</p>
            </div>
            <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-2">
              <UserMessageDialog />
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-blue-600 to-amber-600 bg-clip-text text-transparent">
                {user?.businessName || user?.fullName || 'Bank Mitro'}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              {/* Wallet Balance Display */}
              <Link to="/wallet">
                <Card className="hover:shadow-md transition-shadow cursor-pointer border-primary/20">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Wallet className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Wallet Balance</p>
                        <p className="text-lg font-bold flex items-center text-primary">
                          <IndianRupee className="h-4 w-4" />
                          {walletBalance.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full" />
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
