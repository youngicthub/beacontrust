export type CustomerStatus =
  | 'pending'
  | 'active'
  | 'suspended'
  | 'restricted'
  | 'blocked'
  | 'closed'
  | 'rejected';

export type AccountStatus = 'active' | 'frozen' | 'closed';
export type TxnType = 'credit' | 'debit';
export type TxnCategory =
  | 'deposit'
  | 'withdrawal'
  | 'transfer'
  | 'salary'
  | 'bonus'
  | 'adjustment'
  | 'intl_transfer'
  | 'fee'
  | 'reversal';
export type TxnStatus = 'completed' | 'pending' | 'failed' | 'reversed' | 'cancelled';
export type TransferKind = 'internal' | 'local' | 'international';
export type IntlStatus = 'pending' | 'approved' | 'rejected' | 'cancelled' | 'reversed';
export type BeneficiaryType = 'internal' | 'external' | 'international';
export type NotificationType =
  | 'credit'
  | 'debit'
  | 'transfer'
  | 'intl_transfer'
  | 'statement'
  | 'security'
  | 'approval'
  | 'suspension'
  | 'blocking'
  | 'system';
export type KycDocType = 'passport_photo' | 'means_of_id' | 'signature' | 'other';
export type KycStatus = 'pending' | 'approved' | 'rejected';
export type TicketStatus = 'open' | 'answered' | 'resolved' | 'closed';
export type AdminRole = 'admin' | 'super_admin' | 'operator';

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';
export interface CardApplication {
  id: string; card_type: 'debit' | 'credit' | 'virtual'; purpose: string; status: ApplicationStatus;
  admin_note?: string | null; created_at: string; reviewed_at?: string | null;
}
export interface LoanApplication {
  id: string; loan_type: 'personal' | 'auto' | 'home'; amount: number; term_months: number;
  purpose: string; employment_status: string; monthly_income: number; status: ApplicationStatus;
  admin_note?: string | null; created_at: string; reviewed_at?: string | null;
}

export interface Admin {
  id: string;
  user_id: string;
  username: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface Customer {
  id: string;
  user_id: string;
  username: string;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  phone_number: string | null;
  gender: string | null;
  date_of_birth: string | null;
  nationality: string | null;
  residential_address: string | null;
  occupation: string | null;
  pin_hash: string | null;
  status: CustomerStatus;
  customer_id: string | null;
  account_number: string | null;
  login_enabled: boolean;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
  approved_at: string | null;
  effective_registration_at?: string | null;
}

export interface Account {
  id: string;
  customer_id: string;
  account_number: string;
  account_type: 'current' | 'savings';
  available_balance: number;
  ledger_balance: number;
  savings_balance: number;
  status: AccountStatus;
  created_at: string;
}

export interface Transaction {
  id: string;
  account_id: string;
  customer_id: string;
  type: TxnType;
  category: TxnCategory;
  amount: number;
  charges: number;
  narration: string | null;
  reference: string;
  running_balance: number | null;
  status: TxnStatus;
  counterparty_name: string | null;
  counterparty_account: string | null;
  counterparty_bank: string | null;
  transfer_kind: TransferKind | null;
  related_txn_id: string | null;
  created_at: string;
  effective_at?: string;
  amended_at?: string | null;
  amendment_reason?: string | null;
  related_transaction_id?: string | null;
}

export interface InternationalTransfer {
  id: string;
  customer_id: string;
  account_id: string;
  transaction_id: string | null;
  destination_country: string;
  currency: string;
  beneficiary_name: string;
  beneficiary_bank: string | null;
  swift_bic: string | null;
  iban: string | null;
  beneficiary_address: string | null;
  amount: number;
  exchange_rate: number;
  amount_in_currency: number | null;
  purpose: string | null;
  narration: string | null;
  status: IntlStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  created_at: string;
}

export interface Beneficiary {
  id: string;
  customer_id: string;
  nickname: string;
  account_number: string;
  bank_name: string | null;
  bank_code: string | null;
  beneficiary_type: BeneficiaryType;
  country: string | null;
  currency: string | null;
  is_favorite: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  customer_id: string;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  link: string | null;
  created_at: string;
}

export interface KycDocument {
  id: string;
  customer_id: string;
  doc_type: KycDocType;
  file_name: string;
  file_url: string;
  mime_type: string | null;
  status: KycStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  customer_id: string;
  subject: string;
  category: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: TicketStatus;
  message: string;
  reply: string | null;
  replied_by: string | null;
  replied_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  actor_type: 'customer' | 'admin' | 'system';
  actor_id: string | null;
  actor_name: string | null;
  action: string;
  status: 'success' | 'failed';
  ip_address: string | null;
  device_info: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface SessionUser {
  id: string;
  email: string;
  role: 'customer' | 'admin';
  profile: Customer | Admin | null;
}

export interface CustomerDetail {
  customer: Customer;
  account: Account | null;
  transactions: Transaction[];
  kycDocs: KycDocument[];
}
