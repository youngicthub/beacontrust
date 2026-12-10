import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.NEON_DATABASE_URL);

await sql`ALTER TABLE international_transfers
  ADD COLUMN IF NOT EXISTS swift_bic text,
  ADD COLUMN IF NOT EXISTS iban text,
  ADD COLUMN IF NOT EXISTS beneficiary_address text,
  ADD COLUMN IF NOT EXISTS review_note text,
  ADD COLUMN IF NOT EXISTS reviewed_by text,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz`;

console.log('Migration OK');
