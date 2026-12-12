import postgres from 'postgres';

let connectionString = process.env['NEON_DATABASE_URL'] || process.env['DATABASE_URL'];
if (!connectionString) throw new Error('DATABASE_URL is required');
// Strip accidental "KEY=value" prefix (e.g. user pasted "DATABASE_URL=postgres://...")
if (!/^postgres(ql)?:\/\//i.test(connectionString) && connectionString.includes('=')) {
  connectionString = connectionString.slice(connectionString.indexOf('=') + 1);
}

const isSsl = connectionString.includes('sslmode=require') || connectionString.includes('neon.tech');
export const sql = postgres(connectionString, {
  ...(isSsl ? { ssl: 'require' as const } : {}),
  connect_timeout: 10,
  idle_timeout: 20,
});

const SCHEMA = `
  -- Session table for connect-pg-simple (must be created before app starts)
  CREATE TABLE IF NOT EXISTS "session" (
    "sid"    VARCHAR   NOT NULL COLLATE "default",
    "sess"   JSON      NOT NULL,
    "expire" TIMESTAMP(6) NOT NULL,
    CONSTRAINT "session_pkey" PRIMARY KEY ("sid") NOT DEFERRABLE INITIALLY IMMEDIATE
  ) WITH (OIDS=FALSE);
  CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");

  CREATE TABLE IF NOT EXISTS admins (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email       TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name        TEXT NOT NULL DEFAULT 'Administrator',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS customers (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username             TEXT UNIQUE NOT NULL,
    email                TEXT UNIQUE NOT NULL,
    password_hash        TEXT NOT NULL,
    first_name           TEXT NOT NULL,
    last_name            TEXT NOT NULL,
    middle_name          TEXT,
    phone_number         TEXT,
    gender               TEXT,
    date_of_birth        TEXT,
    nationality          TEXT,
    residential_address  TEXT,
    occupation           TEXT,
    account_number       TEXT UNIQUE,
    pin_hash             TEXT,
    status               TEXT NOT NULL DEFAULT 'pending',
    login_enabled        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    effective_registration_at TIMESTAMPTZ,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS accounts (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    balance     NUMERIC(15,2) NOT NULL DEFAULT 0,
    currency    TEXT NOT NULL DEFAULT 'USD',
    type        TEXT NOT NULL DEFAULT 'savings',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id       UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    type              TEXT NOT NULL,
    amount            NUMERIC(15,2) NOT NULL,
    currency          TEXT NOT NULL DEFAULT 'USD',
    category          TEXT,
    reference         TEXT UNIQUE,
    narration         TEXT,
    status            TEXT NOT NULL DEFAULT 'completed',
    recipient_name    TEXT,
    recipient_account TEXT,
    recipient_bank    TEXT,
    sender_name       TEXT,
    sender_account    TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    effective_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    amended_at        TIMESTAMPTZ,
    amendment_reason  TEXT,
    related_transaction_id UUID
  );

  CREATE TABLE IF NOT EXISTS beneficiaries (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id    UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    name           TEXT NOT NULL,
    account_number TEXT NOT NULL,
    bank_name      TEXT,
    bank_code      TEXT,
    is_favorite    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS international_transfers (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id       UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    recipient_name    TEXT NOT NULL,
    recipient_bank    TEXT,
    recipient_account TEXT,
    recipient_country TEXT,
    swift_bic         TEXT,
    iban              TEXT,
    beneficiary_address TEXT,
    currency          TEXT,
    amount_usd        NUMERIC(15,2),
    amount_in_currency NUMERIC(15,2),
    exchange_rate     NUMERIC(10,6),
    purpose           TEXT,
    narration         TEXT,
    status            TEXT NOT NULL DEFAULT 'pending',
    reviewed_by       TEXT,
    reviewed_at       TIMESTAMPTZ,
    review_note       TEXT,
    effective_at      TIMESTAMPTZ,
    amended_at        TIMESTAMPTZ,
    amendment_reason  TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS kyc_documents (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id     UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    document_type   TEXT,
    document_number TEXT,
    document_url    TEXT,
    status          TEXT NOT NULL DEFAULT 'pending',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS support_tickets (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    subject     TEXT NOT NULL,
    message     TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'open',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    message     TEXT NOT NULL,
    type        TEXT NOT NULL DEFAULT 'info',
    is_read     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_type TEXT,
    actor_id   TEXT,
    actor_name TEXT,
    action     TEXT,
    status     TEXT,
    ip         TEXT,
    device     TEXT,
    metadata   JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS deposit_methods (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    method        TEXT UNIQUE NOT NULL,
    enabled       BOOLEAN NOT NULL DEFAULT FALSE,
    instructions  TEXT NOT NULL DEFAULT '',
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS card_applications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    card_type   TEXT NOT NULL DEFAULT 'debit',
    purpose     TEXT,
    status      TEXT NOT NULL DEFAULT 'pending',
    admin_note  TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES admins(id)
  );

  CREATE TABLE IF NOT EXISTS loan_applications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id     UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    loan_type       TEXT NOT NULL DEFAULT 'personal',
    amount          NUMERIC(15,2) NOT NULL,
    term_months     INTEGER NOT NULL,
    purpose         TEXT NOT NULL,
    employment_status TEXT,
    monthly_income  NUMERIC(15,2),
    status          TEXT NOT NULL DEFAULT 'pending',
    admin_note      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at     TIMESTAMPTZ,
    reviewed_by     UUID REFERENCES admins(id)
  );
`;

const MIGRATIONS = `
  -- customers
  ALTER TABLE customers DROP COLUMN IF EXISTS bvn;
  ALTER TABLE customers ADD COLUMN IF NOT EXISTS avatar_url TEXT;
  ALTER TABLE customers ADD COLUMN IF NOT EXISTS customer_id TEXT;
  ALTER TABLE customers ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
  ALTER TABLE customers ADD COLUMN IF NOT EXISTS effective_registration_at TIMESTAMPTZ;
  ALTER TABLE transactions ADD COLUMN IF NOT EXISTS effective_at TIMESTAMPTZ;
  ALTER TABLE transactions ADD COLUMN IF NOT EXISTS amended_at TIMESTAMPTZ;
  ALTER TABLE transactions ADD COLUMN IF NOT EXISTS amendment_reason TEXT;
  ALTER TABLE transactions ADD COLUMN IF NOT EXISTS related_transaction_id UUID;
  ALTER TABLE international_transfers ADD COLUMN IF NOT EXISTS swift_bic TEXT;
  ALTER TABLE international_transfers ADD COLUMN IF NOT EXISTS iban TEXT;
  ALTER TABLE international_transfers ADD COLUMN IF NOT EXISTS beneficiary_address TEXT;
  ALTER TABLE international_transfers ADD COLUMN IF NOT EXISTS reviewed_by TEXT;
  ALTER TABLE international_transfers ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
  ALTER TABLE international_transfers ADD COLUMN IF NOT EXISTS review_note TEXT;
  ALTER TABLE international_transfers ADD COLUMN IF NOT EXISTS effective_at TIMESTAMPTZ;
  ALTER TABLE international_transfers ADD COLUMN IF NOT EXISTS amended_at TIMESTAMPTZ;
  ALTER TABLE international_transfers ADD COLUMN IF NOT EXISTS amendment_reason TEXT;

  -- accounts (add typed aliases; original "balance" and "type" columns stay)
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS available_balance NUMERIC(15,2);
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS ledger_balance NUMERIC(15,2);
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS savings_balance NUMERIC(15,2);
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS account_type TEXT;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS status TEXT;
  ALTER TABLE accounts ADD COLUMN IF NOT EXISTS account_number TEXT;

  -- beneficiaries
  ALTER TABLE beneficiaries ADD COLUMN IF NOT EXISTS nickname TEXT;
  ALTER TABLE beneficiaries ADD COLUMN IF NOT EXISTS beneficiary_type TEXT;

  -- support_tickets
  ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS category TEXT;
  ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS priority TEXT;
  ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS reply TEXT;
  ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS replied_by TEXT;
  ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS replied_at TIMESTAMPTZ;
  ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

  -- kyc_documents
  ALTER TABLE kyc_documents ADD COLUMN IF NOT EXISTS doc_type TEXT;
  ALTER TABLE kyc_documents ADD COLUMN IF NOT EXISTS file_name TEXT;
  ALTER TABLE kyc_documents ADD COLUMN IF NOT EXISTS file_url TEXT;
  ALTER TABLE kyc_documents ADD COLUMN IF NOT EXISTS mime_type TEXT;
  ALTER TABLE kyc_documents ADD COLUMN IF NOT EXISTS reviewed_by TEXT;
  ALTER TABLE kyc_documents ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
  ALTER TABLE kyc_documents ADD COLUMN IF NOT EXISTS review_note TEXT;

  INSERT INTO deposit_methods (method, enabled, instructions)
  VALUES
    ('crypto', FALSE, ''),
    ('paypal', FALSE, ''),
    ('bank_transfer', FALSE, '')
  ON CONFLICT (method) DO NOTHING;

  ALTER TABLE card_applications ADD COLUMN IF NOT EXISTS admin_note TEXT;
  ALTER TABLE loan_applications ADD COLUMN IF NOT EXISTS admin_note TEXT;
`;

export async function initDb() {
  await sql.unsafe(SCHEMA);
  await sql.unsafe(MIGRATIONS);

  // Back-fill computed columns for existing rows
  await sql.unsafe(`
    UPDATE accounts SET available_balance = balance   WHERE available_balance IS NULL;
    UPDATE accounts SET ledger_balance     = balance   WHERE ledger_balance    IS NULL;
    UPDATE accounts SET savings_balance    = 0         WHERE savings_balance   IS NULL;
    UPDATE accounts SET account_type       = type      WHERE account_type      IS NULL;
    UPDATE accounts SET status             = 'active'  WHERE status            IS NULL;
    UPDATE accounts a
      SET account_number = c.account_number
      FROM customers c
      WHERE a.customer_id = c.id AND a.account_number IS NULL;
    UPDATE customers SET effective_registration_at = created_at WHERE effective_registration_at IS NULL;
    UPDATE transactions SET effective_at = created_at WHERE effective_at IS NULL;

    UPDATE beneficiaries SET nickname          = name      WHERE nickname          IS NULL;
    UPDATE beneficiaries SET beneficiary_type  = 'internal' WHERE beneficiary_type IS NULL;

    UPDATE support_tickets SET priority    = 'normal' WHERE priority    IS NULL;
    UPDATE support_tickets SET updated_at  = created_at WHERE updated_at IS NULL;

    UPDATE kyc_documents SET doc_type  = document_type WHERE doc_type  IS NULL;
    UPDATE kyc_documents SET file_url  = document_url  WHERE file_url  IS NULL;
    UPDATE kyc_documents SET file_name = COALESCE(document_url, 'unknown') WHERE file_name IS NULL;
  `);

  // Seed / migrate admin to admin@beacontrust.online
  const bcrypt = await import('bcryptjs');
  const adminPassword = process.env['ADMIN_PASSWORD'] || 'Admin@12345!';
  const newAdminEmail = 'admin@beacontrust.online';
  const hash = await bcrypt.hash(adminPassword, 10);

  // Migrate old domain email if it exists, and update password
  const migrated = await sql`
    UPDATE admins
    SET email = ${newAdminEmail}, password_hash = ${hash}, name = 'Administrator'
    WHERE email = 'admin@beacontrust.bank'
    RETURNING id
  `;

  if (migrated.length === 0) {
    // No old record — create fresh if none exists at all
    const [existing] = await sql`SELECT id FROM admins WHERE email = ${newAdminEmail} LIMIT 1`;
    if (!existing) {
      await sql`
        INSERT INTO admins (email, password_hash, name)
        VALUES (${newAdminEmail}, ${hash}, 'Administrator')
      `;
      console.log(`[init] Admin created. Email: ${newAdminEmail}`);
    }
  } else {
    console.log(`[init] Admin migrated to ${newAdminEmail}`);
  }
}

export function generateAccountNumber(): string {
  return String(Math.floor(1000000000 + Math.random() * 9000000000));
}

export function generateReference(prefix = 'TXN'): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const rand = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${prefix}-${rand}`;
}
