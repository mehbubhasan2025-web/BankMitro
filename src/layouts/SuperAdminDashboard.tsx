'use client';

import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  Settings,
  CreditCard,
  Percent,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Key,
  FileText,
  Bell,
  Globe,
  Wallet,
  ArrowLeftRight,
  Receipt,
  AlertTriangle,
  Shield,
  BookOpen,
  DollarSign,
} from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ApkDownloadButton } from '@/components/ApkDownloadButton';

interface SuperAdminDashboardProps {
  children: React.ReactNode;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

import { MessageSquare } from 'lucide-react';

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/super-admin', icon: LayoutDashboard },
  { name: 'Public Messages', href: '/super-admin/public-messages', icon: MessageSquare },
  { name: 'Wallet Management', href: '/super-admin/wallet', icon: Wallet },
  { name: 'Wallet Dashboard', href: '/super-admin/wallet-dashboard', icon: Wallet },
  { name: 'Wallet Transfer', href: '/super-admin/wallet-transfer', icon: ArrowLeftRight },
  { name: 'Wallet Ledger', href: '/super-admin/wallet-ledger', icon: BookOpen },
  { name: 'Transaction Log', href: '/super-admin/transaction-log', icon: Receipt },
  { name: 'Settlement History', href: '/super-admin/settlement-history', icon: DollarSign },
  { name: 'Error Log', href: '/super-admin/error-log', icon: AlertTriangle },
  { name: 'Admin Audit Log', href: '/super-admin/admin-audit-log', icon: Shield },
  { name: 'Admin Management', href: '/super-admin/admins', icon: Users },
  { name: 'Admin Credentials', href: '/super-admin/admin-credentials', icon: Key },
  { name: 'User Management', href: '/super-admin/users', icon: Users },
  { name: 'Brand Management', href: '/super-admin/brands', icon: Building2 },
  { name: 'Domain Management', href: '/super-admin/domains', icon: Globe },
  { name: 'Commission Slabs', href: '/super-admin/commission-slabs', icon: Percent },
  { name: 'Government Services', href: '/super-admin/government-services', icon: FileText },
  { name: 'UPI Payments', href: '/super-admin/upi-payments', icon: CreditCard },
  { name: 'Eko API Config', href: '/super-admin/eko-config', icon: Key },
  { name: 'Settings', href: '/super-admin/settings', icon: Settings },
];

export default function SuperAdminDashboard({ children }: SuperAdminDashboardProps) {
  // Initialize sidebar state - always open on desktop (lg:), controlled on mobile
  const [sidebarOpen, setSidebarOpen] = useState(false); // Start closed on mobile
  
  // Debug log
  useEffect(() => {
    console.log('SuperAdminDashboard mounted, sidebarOpen:', sidebarOpen);
  }, [sidebarOpen]);
  const [user, setUser] = useState<{ fullName: string; email: string; role: string } | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Check if user is super admin
      if (parsedUser.role !== 'super_admin') {
        navigate('/dashboard');
      }
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar backdrop - only show on mobile when sidebar is open */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - always visible on desktop (lg:), toggle on mobile */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-br from-blue-600 via-blue-700 to-amber-600 border-r border-blue-800/30
          transform transition-transform duration-200 ease-in-out
          lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-between px-6 border-b border-white/20">
            <Link to="/super-admin" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center">
                <span className="text-white font-bold text-lg">SA</span>
              </div>
              <span className="font-semibold text-lg text-white">Super Admin</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 hover:bg-white/10 rounded-md text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium
                    transition-colors
                    ${isActive
                      ? 'bg-white/20 text-white font-semibold'
                      : 'text-white/90 hover:bg-white/10 hover:text-white'
                    }
                  `}
                  onClick={() => {
                    // Only close sidebar on mobile (< 768px)
                    if (window.innerWidth < 768) {
                      setSidebarOpen(false);
                    }
                  }}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User menu */}
          <div className="border-t border-white/20 p-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex w-full items-center gap-3 px-3 py-2 rounded-md hover:bg-white/10 transition-colors">
                  <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {user?.fullName?.charAt(0) || 'S'}
                    </span>
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-white">{user?.fullName || 'Super Admin'}</p>
                    <p className="text-xs text-white/70">{user?.email || ''}</p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-white/70" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Super Admin Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/super-admin/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 hover:bg-accent rounded-md"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Bank Mitro - Super Admin Panel</h1>
          </div>
          <div className="flex items-center gap-2">
            <ApkDownloadButton variant="outline" size="icon" showText={false} />
            <Button variant="outline" size="icon">
              <Bell className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
