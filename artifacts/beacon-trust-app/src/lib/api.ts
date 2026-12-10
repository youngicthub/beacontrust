import { api } from './apiClient';

export const bankingApi = {
  // Admin
  approveCustomer: (customerId: string) =>
    api.post('/admin/approve', { customerId }),
  assignAccount: (customerId: string) =>
    api.post<{ success: boolean; account_number: string; customer_id: string }>('/admin/assign-account', { customerId }),
  rejectCustomer: (customerId: string, reason?: string) =>
    api.post('/admin/reject', { customerId, reason }),
  fundAccount: (customerId: string, amount: number, category: string, narration: string, reference?: string, effectiveAt?: string, amendmentReason?: string) =>
    api.post<{ success: boolean; account: unknown }>('/admin/fund', { customerId, amount, category, narration, reference, effectiveAt, amendmentReason }),
  setCustomerStatus: (customerId: string, status: string) =>
    api.post('/admin/set-status', { customerId, status }),
  reverseTransaction: (txnId: string) =>
    api.post('/admin/reverse', { txnId }),
  deleteTransaction: (txnId: string) =>
    api.delete<{ success: boolean }>(`/admin/transactions/${txnId}`),
  getDepositMethods: () =>
    api.get<DepositMethod[]>('/admin/deposit-methods'),
  updateDepositMethod: (method: string, enabled: boolean, instructions: string) =>
    api.patch<DepositMethod>(`/admin/deposit-methods/${method}`, { enabled, instructions }),
  adjustTransaction: (txnId: string, amount: number, reason: string, effectiveAt?: string) =>
    api.post<{ success: boolean; reference: string }>('/admin/adjust-transaction', { txnId, amount, reason, effectiveAt }),
  adjustRegistrationDate: (customerId: string, effectiveRegistrationAt: string, reason: string) =>
    api.post('/admin/customers/' + customerId + '/registration-date', { effectiveRegistrationAt, reason }),
  reviewIntlTransfer: (intlId: string, decision: 'approved' | 'rejected', note?: string) =>
    api.post('/admin/intl-review', { intlId, decision, note }),
  resetPin: (customerId: string, newPinHash: string) =>
    api.post('/admin/reset-pin', { customerId, newPinHash }),
  resetPassword: (customerId: string, newPassword: string) =>
    api.post('/admin/reset-password', { customerId, newPassword }),
  toggleLogin: (customerId: string, enabled: boolean) =>
    api.post('/admin/toggle-login', { customerId, enabled }),

  // Customer transfers
  internalTransfer: (recipientAccount: string, amount: number, narration: string, pinHash: string) =>
    api.post('/customer/transfer/internal', { recipientAccount, amount, narration, pinHash }),
  localTransfer: (
    amount: number,
    narration: string,
    counterpartyName: string,
    counterpartyAccount: string,
    counterpartyBank: string,
    pinHash: string,
  ) =>
    api.post('/customer/transfer/local', { amount, narration, counterpartyName, counterpartyAccount, counterpartyBank, pinHash }),
  internationalTransfer: (payload: {
    accountId?: string;
    destinationCountry: string;
    currency: string;
    beneficiaryName: string;
    beneficiaryBank?: string;
    routingNumber?: string;
    swiftBic?: string;
    iban?: string;
    beneficiaryAddress?: string;
    amount: number;
    exchangeRate: number;
    purpose?: string;
    narration?: string;
  }) => api.post('/customer/transfer/international', payload),

  // Lookup
  lookupAccount: (accountNumber: string) =>
    api.post<{ name: string; accountNumber: string }>('/customer/lookup-account', { accountNumber }),

  // Audit
  logAudit: (action: string, status: string, metadata?: Record<string, unknown>, actorType?: string) =>
    api.post('/customer/audit', { action, status, metadata, actorType }),
};

export interface DepositMethod {
  id?: string;
  method: 'crypto' | 'paypal' | 'bank_transfer';
  enabled?: boolean;
  instructions: string;
  updated_at?: string;
}
