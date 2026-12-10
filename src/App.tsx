import { Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';
import { CurrencyProvider } from '@/context/CurrencyContext';

import { PublicLayout } from '@/components/public/PublicLayout';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { CustomerLayout } from '@/components/portal/CustomerLayout';
import { AdminLayout } from '@/components/portal/AdminLayout';

import { LandingPage } from '@/pages/public/LandingPage';
import {
  PersonalPage, BusinessPage, CardsPage, LoansPage, InvestmentsPage,
  InternationalPage, MobilePage,
} from '@/pages/public/ProductPages';
import { AboutPage, ContactPage, SupportPage } from '@/pages/public/AboutContactSupport';
import {
  CareersPage, BlogPage, FaqsPage, PrivacyPage, TermsPage, CookiesPage,
} from '@/pages/public/InfoPages';

import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { AdminLoginPage } from '@/pages/admin/AdminLogin';

import { CustomerDashboard } from '@/pages/customer/Dashboard';
import { TransfersPage } from '@/pages/customer/Transfers';
import { BeneficiariesPage } from '@/pages/customer/Beneficiaries';
import { StatementsPage } from '@/pages/customer/Statements';
import { NotificationsPage } from '@/pages/customer/Notifications';
import { CustomerCardsPage } from '@/pages/customer/Cards';
import { CustomerLoansPage } from '@/pages/customer/Loans';
import { ProfilePage } from '@/pages/customer/Profile';
import { SettingsPage } from '@/pages/customer/Settings';
import { SupportPage as CustomerSupportPage } from '@/pages/customer/Support';

import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminApprovalsPage } from '@/pages/admin/AdminApprovals';
import { AdminCustomersPage, AdminCustomerDetailPage } from '@/pages/admin/AdminCustomers';
import { AdminTransactionsPage } from '@/pages/admin/AdminTransactions';
import { AdminFundingPage } from '@/pages/admin/AdminFunding';
import { AdminInternationalPage } from '@/pages/admin/AdminInternational';
import { AdminAuditPage } from '@/pages/admin/AdminAudit';
import { AdminSettingsPage } from '@/pages/admin/AdminSettings';
import { AdminApplicationsPage } from '@/pages/admin/AdminApplications';
import { AdminKycPage } from '@/pages/admin/AdminKyc';

import { FullPageLoader } from '@/components/ui/Feedback';
import { IMAGES } from '@/lib/constants';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) return <FullPageLoader />;

  return (
    <Routes>
      {/* Public website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/personal" element={<PersonalPage />} />
        <Route path="/business" element={<BusinessPage />} />
        <Route path="/cards" element={<CardsPage />} />
        <Route path="/loans" element={<LoansPage />} />
        <Route path="/investments" element={<InvestmentsPage />} />
        <Route path="/international" element={<InternationalPage />} />
        <Route path="/mobile" element={<MobilePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/faqs" element={<FaqsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/cookies" element={<CookiesPage />} />
      </Route>

      {/* Customer auth */}
      <Route element={<AuthLayout title="Welcome back" subtitle="Sign in to your Beacon Trust account" sideImage={IMAGES.heroMobile} />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      <Route element={<AuthLayout title="Create your account" subtitle="Join Beacon Trust in minutes" sideImage={IMAGES.investApp} />}>
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Admin auth */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Customer portal */}
      <Route path="/app" element={<ProtectedRoute role="customer"><CustomerLayout /></ProtectedRoute>}>
        <Route index element={<CustomerDashboard />} />
        <Route path="transfers" element={<TransfersPage />} />
        <Route path="beneficiaries" element={<BeneficiariesPage />} />
        <Route path="statements" element={<StatementsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="cards" element={<CustomerCardsPage />} />
        <Route path="loans" element={<CustomerLoansPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="support" element={<CustomerSupportPage />} />
      </Route>

      {/* Admin portal */}
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="approvals" element={<AdminApprovalsPage />} />
        <Route path="applications" element={<AdminApplicationsPage />} />
        <Route path="kyc" element={<AdminKycPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="customers/:id" element={<AdminCustomerDetailPage />} />
        <Route path="transactions" element={<AdminTransactionsPage />} />
        <Route path="funding" element={<AdminFundingPage />} />
        <Route path="international" element={<AdminInternationalPage />} />
        <Route path="audit" element={<AdminAuditPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <CurrencyProvider>
          <ToastProvider>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </ToastProvider>
        </CurrencyProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
