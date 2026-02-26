'use client';

import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building2, CreditCard, TrendingUp, Wallet, Activity } from 'lucide-react';

interface DashboardStats {
  totalAdmins: number;
  totalBrands: number;
  pendingUpiRequests: number;
  totalCommission: number;
  activeUsers: number;
  todayTransactions: number;
}

export default function SuperAdminHomePage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalAdmins: 0,
    totalBrands: 0,
    pendingUpiRequests: 0,
    totalCommission: 0,
    activeUsers: 0,
    todayTransactions: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/super-admin/dashboard-stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Admins',
      value: stats.totalAdmins,
      icon: Users,
      description: 'White-label admins',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Total Brands',
      value: stats.totalBrands,
      icon: Building2,
      description: 'Active brands',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Pending UPI Requests',
      value: stats.pendingUpiRequests,
      icon: CreditCard,
      description: 'Awaiting approval',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Total Commission',
      value: `₹${stats.totalCommission.toLocaleString()}`,
      icon: TrendingUp,
      description: 'All time earnings',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Active Users',
      value: stats.activeUsers,
      icon: Activity,
      description: 'Across all brands',
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-100',
    },
    {
      title: 'Today Transactions',
      value: stats.todayTransactions,
      icon: Wallet,
      description: 'All services',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
    },
  ];

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Super Admin Dashboard</h2>
          <p className="text-muted-foreground">Manage all white-label admins, brands, and configurations</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? '...' : stat.value}
                </div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <a
                href="/super-admin/admins"
                className="flex flex-col items-center justify-center p-6 border border-border rounded-lg hover:bg-accent transition-colors"
              >
                <Users className="h-8 w-8 mb-2 text-primary" />
                <span className="text-sm font-medium">Create Admin</span>
              </a>
              <a
                href="/super-admin/brands"
                className="flex flex-col items-center justify-center p-6 border border-border rounded-lg hover:bg-accent transition-colors"
              >
                <Building2 className="h-8 w-8 mb-2 text-primary" />
                <span className="text-sm font-medium">Add Brand</span>
              </a>
              <a
                href="/super-admin/upi-payments"
                className="flex flex-col items-center justify-center p-6 border border-border rounded-lg hover:bg-accent transition-colors"
              >
                <CreditCard className="h-8 w-8 mb-2 text-primary" />
                <span className="text-sm font-medium">Review UPI</span>
              </a>
              <a
                href="/super-admin/commission"
                className="flex flex-col items-center justify-center p-6 border border-border rounded-lg hover:bg-accent transition-colors"
              >
                <TrendingUp className="h-8 w-8 mb-2 text-primary" />
                <span className="text-sm font-medium">Set Commission</span>
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions across the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Activity log will be displayed here</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </SuperAdminDashboard>
  );
}
