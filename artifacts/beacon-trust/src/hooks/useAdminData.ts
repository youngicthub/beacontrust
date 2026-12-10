import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/apiClient';
import type { Customer, CustomerDetail, Transaction, AuditLog, InternationalTransfer, KycDocument } from '@/types';

export interface AdminApplication {
  id: string; application_kind: 'card' | 'loan'; status: 'pending' | 'approved' | 'rejected';
  first_name: string; last_name: string; email: string; username: string; created_at: string;
  card_type?: string; purpose: string; amount?: number; term_months?: number; employment_status?: string; monthly_income?: number; admin_note?: string | null;
}

export type PendingTransfer =
  | (Transaction & { kind: 'transaction'; first_name: string; last_name: string; username: string; account_number: string })
  | (InternationalTransfer & { kind: 'international'; first_name: string; last_name: string; username: string });

interface AdminStats {
  totalCustomers: number;
  pendingApprovals: number;
  activeAccounts: number;
  suspendedAccounts: number;
  blockedAccounts: number;
  todayRegistrations: number;
  totalTransactions: number;
  pendingTransactions: number;
  pendingIntlTransfers: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalTransfers: number;
  revenue: number;
}

export function useAdminStats() {
  return useQuery<AdminStats>({
    queryKey: ['admin-stats'],
    queryFn: () => api.get<AdminStats>('/admin/stats'),
  });
}

export function useAdminCustomers(search?: string, status?: string) {
  return useQuery<Customer[]>({
    queryKey: ['admin-customers', search, status],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      const qs = params.toString();
      return api.get<Customer[]>(`/admin/customers${qs ? '?' + qs : ''}`);
    },
  });
}

export function useAdminTransactions(search?: string, type?: string) {
  return useQuery<Transaction[]>({
    queryKey: ['admin-transactions', search, type],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (type) params.set('type', type);
      const qs = params.toString();
      return api.get<Transaction[]>(`/admin/transactions${qs ? '?' + qs : ''}`);
    },
  });
}

export function useAdminAuditLogs(search?: string) {
  return useQuery<AuditLog[]>({
    queryKey: ['admin-audit-logs', search],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const qs = params.toString();
      return api.get<AuditLog[]>(`/admin/audit-logs${qs ? '?' + qs : ''}`);
    },
  });
}

export function useAdminInternationalTransfers(status?: string) {
  return useQuery<InternationalTransfer[]>({
    queryKey: ['admin-intl-transfers', status],
    queryFn: () => {
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      const qs = params.toString();
      return api.get<InternationalTransfer[]>(`/admin/international-transfers${qs ? '?' + qs : ''}`);
    },
  });
}

// Alias used by AdminInternational page
export const useAdminIntlTransfers = useAdminInternationalTransfers;

export function useAdminPendingTransfers() {
  return useQuery<PendingTransfer[]>({
    queryKey: ['admin-pending-transfers'],
    queryFn: () => api.get<PendingTransfer[]>('/admin/pending-transfers'),
    refetchInterval: 30000,
  });
}

export function useAdminApplications(status = 'all') {
  return useQuery<AdminApplication[]>({ queryKey: ['admin-applications', status], queryFn: () => api.get<AdminApplication[]>(`/admin/applications?status=${status}`) });
}

export interface AdminKycDocument extends KycDocument {
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  account_number: string | null;
}

export function useAdminKycDocuments(status = 'pending') {
  return useQuery<AdminKycDocument[]>({
    queryKey: ['admin-kyc-documents', status],
    queryFn: () => api.get<AdminKycDocument[]>(`/admin/kyc-documents?status=${status}`),
  });
}

export function useCustomerDetail(customerId: string | undefined) {
  return useQuery<CustomerDetail>({
    queryKey: ['admin-customer-detail', customerId],
    queryFn: () => api.get<CustomerDetail>(`/admin/customers/${customerId}/detail`),
    enabled: !!customerId,
  });
}
