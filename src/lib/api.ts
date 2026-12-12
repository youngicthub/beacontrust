import { api } from './apiClient';

export const bankingApi = {
  applyForCard: (cardType: string, purpose: string) => api.post('/customer/card-applications', { cardType, purpose }),
  applyForLoan: (payload: { loanType: string; amount: number; termMonths: number; purpose: string; employmentStatus: string; monthlyIncome: number }) => api.post('/customer/loan-applications', payload),
  reviewApplication: (kind: 'card' | 'loan', id: string, decision: 'approved' | 'rejected', note?: string) => api.post(`/admin/applications/${kind}/${id}/review`, { decision, note }),
  reviewKycDocument: (id: string, decision: 'approved' | 'rejected', note?: string) => api.post(`/admin/kyc-documents/${id}/review`, { decision, note }),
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
  adjustTransaction: (txnId: string, amount: number, reason: string, effectiveAt?: string) =>
    api.post<{ success: boolean; reference: string }>('/admin/adjust-transaction', { txnId, amount, reason, effectiveAt }),
  backdateTransaction: (txnId: string, effectiveAt: string, reason: string) =>
    api.post<{ success: boolean }>('/admin/transactions/' + txnId + '/effective-date', { effectiveAt, reason }),
  adjustRegistrationDate: (customerId: string, effectiveRegistrationAt: string, reason: string) =>
    api.post('/admin/customers/' + customerId + '/registration-date', { effectiveRegistrationAt, reason }),
  reviewIntlTransfer: (intlId: string, decision: 'approved' | 'rejected', note?: string, effectiveAt?: string, reason?: string) =>
    api.post('/admin/intl-review', { intlId, decision, note, effectiveAt, reason }),
  reviewTransfer: (txnId: string, decision: 'approved' | 'rejected', effectiveAt?: string, reason?: string, note?: string) =>
    api.post('/admin/transfer-review', { txnId, decision, effectiveAt, reason, note }),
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
