import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/apiClient';
import type { Customer, Account, Transaction, Beneficiary, InternationalTransfer, KycDocument, SupportTicket } from '@/types';
import type { DepositMethod } from '@/lib/api';

export function useCustomerProfile() {
  return useQuery<Customer>({
    queryKey: ['customer-profile'],
    queryFn: () => api.get<Customer>('/customer/profile'),
  });
}

export function useAccount() {
  return useQuery<Account | null>({
    queryKey: ['customer-account'],
    queryFn: () => api.get<Account | null>('/customer/account'),
  });
}

export function useTransactions(limit = 100) {
  return useQuery<Transaction[]>({
    queryKey: ['customer-transactions', limit],
    queryFn: () => api.get<Transaction[]>(`/customer/transactions?limit=${limit}`),
  });
}

export function useDepositMethods() {
  return useQuery<DepositMethod[]>({
    queryKey: ['customer-deposit-methods'],
    queryFn: () => api.get<DepositMethod[]>('/customer/deposit-methods'),
  });
}

export function useBeneficiaries() {
  return useQuery<Beneficiary[]>({
    queryKey: ['customer-beneficiaries'],
    queryFn: () => api.get<Beneficiary[]>('/customer/beneficiaries'),
  });
}

export function useInternationalTransfers() {
  return useQuery<InternationalTransfer[]>({
    queryKey: ['customer-intl-transfers'],
    queryFn: () => api.get<InternationalTransfer[]>('/customer/international-transfers'),
  });
}

export function useKycDocuments() {
  return useQuery<KycDocument[]>({
    queryKey: ['kyc-docs'],
    queryFn: () => api.get<KycDocument[]>('/customer/kyc-documents'),
  });
}

export function useSupportTickets() {
  return useQuery<SupportTicket[]>({
    queryKey: ['tickets'],
    queryFn: () => api.get<SupportTicket[]>('/customer/support-tickets'),
  });
}
