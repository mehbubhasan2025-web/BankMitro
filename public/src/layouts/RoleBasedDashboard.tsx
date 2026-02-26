import { ReactNode } from 'react';
import AdminDashboard from './AdminDashboard';
import DistributorDashboard from './DistributorDashboard';
import RetailerDashboard from './RetailerDashboard';

interface RoleBasedDashboardProps {
  children: ReactNode;
}

export default function RoleBasedDashboard({ children }: RoleBasedDashboardProps) {
  // Get user from localStorage
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  if (!user) {
    // If no user, default to retailer dashboard
    return <RetailerDashboard>{children}</RetailerDashboard>;
  }

  // Route to appropriate dashboard based on role
  switch (user.role) {
    case 'admin':
      return <AdminDashboard>{children}</AdminDashboard>;
    case 'distributor':
      return <DistributorDashboard>{children}</DistributorDashboard>;
    case 'retailer':
    default:
      return <RetailerDashboard>{children}</RetailerDashboard>;
  }
}
