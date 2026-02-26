import { lazy } from 'react';
import { RouteObject } from 'react-router-dom';

const LoginPage = lazy(() => import('./pages/login'));
const LandingPage = lazy(() => import('./pages/landing'));
const HomePage = lazy(() => import('./pages/index'));
const NotFoundPage = lazy(() => import('./pages/_404'));
const AdminUsersPage = lazy(() => import('./pages/admin/users'));
const AdminNetworkPage = lazy(() => import('./pages/admin/network'));
const AdminCommissionPage = lazy(() => import('./pages/admin/commission'));
const DistributorCommissionPage = lazy(() => import('./pages/distributor/commission'));
const WalletPage = lazy(() => import('./pages/wallet'));
const ReportsPage = lazy(() => import('./pages/reports'));
const ProfilePage = lazy(() => import('./pages/profile'));
const SupportPage = lazy(() => import('./pages/support'));
const AepsPage = lazy(() => import('./pages/aeps-optimized'));
const DmtPage = lazy(() => import('./pages/dmt'));
const RechargePage = lazy(() => import('./pages/recharge'));
const BbpsPage = lazy(() => import('./pages/bbps'));
const CmsPage = lazy(() => import('./pages/cms'));
const PanCardPage = lazy(() => import('./pages/pancard'));
const GovernmentServicesPage = lazy(() => import('./pages/government-services'));
const TransactionsPage = lazy(() => import('./pages/transactions'));
const SettingsPage = lazy(() => import('./pages/settings'));
const SettlementPage = lazy(() => import('./pages/settlement'));
const AepsOnboardingPage = lazy(() => import('./pages/aeps-onboarding'));
const UpdateUserIdsPage = lazy(() => import('./pages/update-userids'));
const MyCommissionPage = lazy(() => import('./pages/my-commission'));
const DownloadPage = lazy(() => import('./pages/download'));

// Super Admin Pages
const SuperAdminLoginPage = lazy(() => import('./pages/super-admin/login'));
const SuperAdminHomePage = lazy(() => import('./pages/super-admin/index'));
const SuperAdminAdminsPage = lazy(() => import('./pages/super-admin/admins'));
const TestAdminPage = lazy(() => import('./pages/test-admin'));
const SuperAdminBrandsPage = lazy(() => import('./pages/super-admin/brands'));
const SuperAdminCommissionPage = lazy(() => import('./pages/super-admin/commission'));
const SuperAdminEkoConfigPage = lazy(() => import('./pages/super-admin/eko-config'));
const SuperAdminUpiPaymentsPage = lazy(() => import('./pages/super-admin/upi-payments'));
const SuperAdminSettingsPage = lazy(() => import('./pages/super-admin/settings'));
const SuperAdminCommissionSlabsPage = lazy(() => import('./pages/super-admin/commission-slabs'));
// const SuperAdminCommissionPackagesPage = lazy(() => import('./pages/super-admin/commission-packages'));
const SuperAdminAdminCredentialsPage = lazy(() => import('./pages/super-admin/admin-credentials'));
const SuperAdminUsersPage = lazy(() => import('./pages/super-admin/users'));
const SuperAdminGovernmentServicesPage = lazy(() => import('./pages/super-admin/government-services'));
const SuperAdminDomainsPage = lazy(() => import('./pages/super-admin/domains'));
const SuperAdminPublicMessagesPage = lazy(() => import('./pages/super-admin/public-messages'));
const SuperAdminWalletPage = lazy(() => import('./pages/super-admin/wallet'));
const SuperAdminWalletDashboardPage = lazy(() => import('./pages/super-admin/wallet-dashboard'));
const SuperAdminWalletTransferPage = lazy(() => import('./pages/super-admin/wallet-transfer'));
const SuperAdminTransactionLogPage = lazy(() => import('./pages/super-admin/transaction-log'));
const SuperAdminErrorLogPage = lazy(() => import('./pages/super-admin/error-log'));
const SuperAdminAdminAuditLogPage = lazy(() => import('./pages/super-admin/admin-audit-log'));
const SuperAdminWalletLedgerPage = lazy(() => import('./pages/super-admin/wallet-ledger'));
const SuperAdminSettlementHistoryPage = lazy(() => import('./pages/super-admin/settlement-history'));
const AdminPublicMessagesPage = lazy(() => import('./pages/admin/public-messages'));
const ProjectDownloadPage = lazy(() => import('./pages/project-download'));

export const routes: RouteObject[] = [
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/super-admin/login',
    element: <SuperAdminLoginPage />,
  },
  {
    path: '/update-userids',
    element: <UpdateUserIdsPage />,
  },
  {
    path: '/download',
    element: <DownloadPage />,
  },
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/dashboard',
    element: <HomePage />,
  },
  {
    path: '/admin/users',
    element: <AdminUsersPage />,
  },
  {
    path: '/admin/network',
    element: <AdminNetworkPage />,
  },
  {
    path: '/admin/commission',
    element: <AdminCommissionPage />,
  },
  {
    path: '/distributor/commission',
    element: <DistributorCommissionPage />,
  },
  {
    path: '/my-commission',
    element: <MyCommissionPage />,
  },
  {
    path: '/wallet',
    element: <WalletPage />,
  },
  {
    path: '/reports',
    element: <ReportsPage />,
  },
  {
    path: '/profile',
    element: <ProfilePage />,
  },
  {
    path: '/support',
    element: <SupportPage />,
  },
  {
    path: '/aeps',
    element: <AepsPage />,
  },
  {
    path: '/dmt',
    element: <DmtPage />,
  },
  {
    path: '/recharge',
    element: <RechargePage />,
  },
  {
    path: '/bbps',
    element: <BbpsPage />,
  },
  {
    path: '/cms',
    element: <CmsPage />,
  },
  {
    path: '/pancard',
    element: <PanCardPage />,
  },
  {
    path: '/government-services',
    element: <GovernmentServicesPage />,
  },
  {
    path: '/transactions',
    element: <TransactionsPage />,
  },
  {
    path: '/settings',
    element: <SettingsPage />,
  },
  {
    path: '/settlement',
    element: <SettlementPage />,
  },
  {
    path: '/aeps-onboarding',
    element: <AepsOnboardingPage />,
  },
  // Super Admin Routes
  {
    path: '/super-admin',
    element: <SuperAdminHomePage />,
  },
  {
    path: '/super-admin/admins',
    element: <SuperAdminAdminsPage />,
  },
  {
    path: '/test-admin',
    element: <TestAdminPage />,
  },
  {
    path: '/super-admin/admin-credentials',
    element: <SuperAdminAdminCredentialsPage />,
  },
  {
    path: '/super-admin/users',
    element: <SuperAdminUsersPage />,
  },
  {
    path: '/super-admin/brands',
    element: <SuperAdminBrandsPage />,
  },
  {
    path: '/super-admin/commission',
    element: <SuperAdminCommissionPage />,
  },
  {
    path: '/super-admin/eko-config',
    element: <SuperAdminEkoConfigPage />,
  },
  {
    path: '/super-admin/upi-payments',
    element: <SuperAdminUpiPaymentsPage />,
  },
  {
    path: '/super-admin/settings',
    element: <SuperAdminSettingsPage />,
  },
  {
    path: '/super-admin/commission-slabs',
    element: <SuperAdminCommissionSlabsPage />,
  },
  // Temporarily disabled due to build error
  // {
  //   path: '/super-admin/commission-packages',
  //   element: <SuperAdminCommissionPackagesPage />,
  // },
  {
    path: '/super-admin/government-services',
    element: <SuperAdminGovernmentServicesPage />,
  },
  {
    path: '/super-admin/domains',
    element: <SuperAdminDomainsPage />,
  },
  {
    path: '/super-admin/public-messages',
    element: <SuperAdminPublicMessagesPage />,
  },
  {
    path: '/super-admin/wallet',
    element: <SuperAdminWalletPage />,
  },
  {
    path: '/super-admin/wallet-dashboard',
    element: <SuperAdminWalletDashboardPage />,
  },
  {
    path: '/super-admin/wallet-transfer',
    element: <SuperAdminWalletTransferPage />,
  },
  {
    path: '/super-admin/transaction-log',
    element: <SuperAdminTransactionLogPage />,
  },
  {
    path: '/super-admin/error-log',
    element: <SuperAdminErrorLogPage />,
  },
  {
    path: '/super-admin/admin-audit-log',
    element: <SuperAdminAdminAuditLogPage />,
  },
  {
    path: '/super-admin/wallet-ledger',
    element: <SuperAdminWalletLedgerPage />,
  },
  {
    path: '/super-admin/settlement-history',
    element: <SuperAdminSettlementHistoryPage />,
  },
  {
    path: '/admin/public-messages',
    element: <AdminPublicMessagesPage />,
  },
  {
    path: '/project-download',
    element: <ProjectDownloadPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
];
