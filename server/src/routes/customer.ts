/// <reference path="../types/session.d.ts" />
import { Router } from 'express';
import { sql, generateReference } from '../lib/db';
import { requireAuth } from '../middlewares/auth';

const router = Router();
router.use(requireAuth);

// ── Card and loan applications ────────────────────────────────────────────

router.get('/card-applications', async (req, res) => {
  try {
    const rows = await sql`SELECT id, card_type, purpose, status, admin_note, created_at, reviewed_at
      FROM card_applications WHERE customer_id = ${req.session.userId!} ORDER BY created_at DESC`;
    res.json(rows);
  } catch (err: unknown) { res.status(500).json({ error: err instanceof Error ? err.message : 'Could not load card applications' }); }
});

router.post('/card-applications', async (req, res) => {
  const { cardType = 'debit', purpose } = req.body as { cardType?: string; purpose?: string };
  if (!['debit', 'credit', 'virtual'].includes(cardType) || !purpose?.trim()) {
    res.status(400).json({ error: 'Choose a valid card type and tell us how you plan to use it' }); return;
  }
  try {
    const [existing] = await sql`SELECT id FROM card_applications WHERE customer_id = ${req.session.userId!} AND status = 'pending' LIMIT 1`;
    if (existing) { res.status(409).json({ error: 'You already have a card application under review' }); return; }
    const [application] = await sql`INSERT INTO card_applications (customer_id, card_type, purpose)
      VALUES (${req.session.userId!}, ${cardType}, ${purpose.trim()}) RETURNING *`;
    res.status(201).json(application);
  } catch (err: unknown) { res.status(500).json({ error: err instanceof Error ? err.message : 'Card application failed' }); }
});

router.get('/loan-applications', async (req, res) => {
  try {
    const rows = await sql`SELECT id, loan_type, amount, term_months, purpose, employment_status, monthly_income, status, admin_note, created_at, reviewed_at
      FROM loan_applications WHERE customer_id = ${req.session.userId!} ORDER BY created_at DESC`;
    res.json(rows);
  } catch (err: unknown) { res.status(500).json({ error: err instanceof Error ? err.message : 'Could not load loan applications' }); }
});

router.post('/loan-applications', async (req, res) => {
  const { loanType = 'personal', amount, termMonths, purpose, employmentStatus, monthlyIncome } = req.body as Record<string, unknown>;
  const loanAmount = Number(amount); const term = Number(termMonths); const income = Number(monthlyIncome);
  if (!['personal', 'auto', 'home'].includes(String(loanType)) || !Number.isFinite(loanAmount) || loanAmount < 500 || loanAmount > 1000000 || ![12, 24, 36, 48, 60].includes(term) || typeof purpose !== 'string' || purpose.trim().length < 10 || !Number.isFinite(income) || income <= 0) {
    res.status(400).json({ error: 'Enter a valid loan type, amount, term, purpose, and monthly income' }); return;
  }
  try {
    const [existing] = await sql`SELECT id FROM loan_applications WHERE customer_id = ${req.session.userId!} AND status = 'pending' LIMIT 1`;
    if (existing) { res.status(409).json({ error: 'You already have a loan application under review' }); return; }
    const [application] = await sql`INSERT INTO loan_applications (customer_id, loan_type, amount, term_months, purpose, employment_status, monthly_income)
      VALUES (${req.session.userId!}, ${String(loanType)}, ${loanAmount}, ${term}, ${purpose.trim()}, ${String(employmentStatus || 'employed')}, ${income}) RETURNING *`;
    res.status(201).json(application);
  } catch (err: unknown) { res.status(500).json({ error: err instanceof Error ? err.message : 'Loan application failed' }); }
});

// ── Profile ────────────────────────────────────────────────────────────────

router.get('/profile', async (req, res) => {
  const [c] = await sql`SELECT * FROM customers WHERE id = ${req.session.userId!}`;
  if (!c) { res.status(404).json({ error: 'Not found' }); return; }
  const { password_hash: _, ...rest } = c as Record<string, unknown>;
  res.json({ ...rest, user_id: rest.id });
});

router.patch('/profile', async (req, res) => {
  const { firstName, lastName, middleName, phoneNumber, gender, dateOfBirth, nationality, residentialAddress, occupation } = req.body;
  try {
    await sql`
      UPDATE customers SET
        first_name = ${firstName},
        last_name = ${lastName},
        middle_name = ${middleName || null},
        phone_number = ${phoneNumber || null},
        gender = ${gender || null},
        date_of_birth = ${dateOfBirth || null},
        nationality = ${nationality || null},
        residential_address = ${residentialAddress || null},
        occupation = ${occupation || null},
        updated_at = NOW()
      WHERE id = ${req.session.userId!}
    `;
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Update failed' });
  }
});

// ── Account ────────────────────────────────────────────────────────────────

router.get('/account', async (req, res) => {
  const [acc] = await sql`
    SELECT a.id, a.customer_id, COALESCE(a.account_number, c.account_number) AS account_number,
           COALESCE(a.account_type, a.type, 'savings') AS account_type,
           COALESCE(a.available_balance, a.balance, 0) AS available_balance,
           COALESCE(a.ledger_balance, a.balance, 0) AS ledger_balance,
           COALESCE(a.savings_balance, 0) AS savings_balance,
           COALESCE(a.status, 'active') AS status,
           a.currency, a.created_at
    FROM accounts a
    JOIN customers c ON c.id = a.customer_id
    WHERE a.customer_id = ${req.session.userId!}
  `;
  res.json(acc || null);
});

// ── Transactions ───────────────────────────────────────────────────────────

router.get('/transactions', async (req, res) => {
  const limit = Math.min(Number(req.query['limit']) || 100, 500);
  const [rows, accRow] = await Promise.all([
    sql`
      SELECT * FROM transactions
      WHERE customer_id = ${req.session.userId!}
      ORDER BY COALESCE(effective_at, created_at) DESC, created_at DESC
      LIMIT ${limit}
    `,
    sql`SELECT COALESCE(available_balance, balance, 0) AS balance FROM accounts WHERE customer_id = ${req.session.userId!}`,
  ]);

  // Compute running balance (newest-first ordering)
  const currentBalance = Number((accRow[0] as { balance: number } | undefined)?.balance ?? 0);
  let runningBal = currentBalance;

  const mapped = (rows as Record<string, unknown>[]).map((t) => {
    const rb = runningBal;
    if (t['type'] === 'credit') runningBal -= Number(t['amount']);
    else runningBal += Number(t['amount']);

    // Map counterparty fields to match frontend Transaction type
    const isDebit = t['type'] === 'debit';
    const counterpartyName = (isDebit ? t['recipient_name'] : t['sender_name']) ?? null;
    const counterpartyAccount = (isDebit ? t['recipient_account'] : t['sender_account']) ?? null;
    const counterpartyBank = (isDebit ? t['recipient_bank'] : null) ?? null;

    // Determine transfer_kind from category / bank field
    let transferKind: string | null = null;
    if (t['category'] === 'transfer') {
      transferKind = t['recipient_bank'] === 'Beacon Trust' || !isDebit ? 'internal' : 'local';
    } else if (t['category'] === 'intl_transfer') {
      transferKind = 'international';
    }

    const { amendment_reason: _amendmentReason, ...customerTransaction } = t;
    const isAdjustment = t['category'] === 'adjustment';

    return {
      ...customerTransaction,
      // Keep internal correction records useful for balances while presenting
      // them like ordinary account activity to the customer.
      ...(isAdjustment ? {
        category: t['type'] === 'credit' ? 'deposit' : 'withdrawal',
        narration: t['type'] === 'credit' ? 'Account credit' : 'Account debit',
      } : {}),
      counterparty_name: counterpartyName,
      counterparty_account: counterpartyAccount,
      counterparty_bank: counterpartyBank,
      transfer_kind: transferKind,
      charges: 0,
      running_balance: rb,
    };
  });

  res.json(mapped);
});

router.get('/deposit-methods', async (_req, res) => {
  try {
    const rows = await sql`
      SELECT method, instructions
      FROM deposit_methods
      WHERE enabled = TRUE AND instructions <> ''
      ORDER BY CASE method WHEN 'crypto' THEN 1 WHEN 'paypal' THEN 2 ELSE 3 END
    `;
    res.json(rows);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Could not load deposit methods' });
  }
});

// ── Beneficiaries ──────────────────────────────────────────────────────────

router.get('/beneficiaries', async (req, res) => {
  const rows = await sql`
    SELECT * FROM beneficiaries
    WHERE customer_id = ${req.session.userId!}
      AND type NOT IN ('transaction', 'credit', 'debit', 'transfer', 'intl_transfer')
    ORDER BY is_favorite DESC, created_at DESC
  `;
  res.json(rows);
});

router.post('/beneficiaries', async (req, res) => {
  const { nickname, accountNumber, bankName, bankCode, beneficiaryType } = req.body;
  try {
    const [row] = await sql`
      INSERT INTO beneficiaries (customer_id, nickname, name, account_number, bank_name, bank_code, beneficiary_type)
      VALUES (${req.session.userId!}, ${nickname}, ${nickname}, ${accountNumber}, ${bankName || null}, ${bankCode || null}, ${beneficiaryType || 'internal'})
      RETURNING *
    `;
    res.json(row);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.patch('/beneficiaries/:id', async (req, res) => {
  const { nickname, accountNumber, bankName } = req.body;
  try {
    await sql`
      UPDATE beneficiaries SET nickname = ${nickname}, name = ${nickname},
        account_number = ${accountNumber}, bank_name = ${bankName || null}
      WHERE id = ${req.params['id']} AND customer_id = ${req.session.userId!}
    `;
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.delete('/beneficiaries/:id', async (req, res) => {
  await sql`DELETE FROM beneficiaries WHERE id = ${req.params['id']} AND customer_id = ${req.session.userId!}`;
  res.json({ success: true });
});

router.patch('/beneficiaries/:id/favorite', async (req, res) => {
  const { isFavorite } = req.body;
  await sql`UPDATE beneficiaries SET is_favorite = ${!!isFavorite} WHERE id = ${req.params['id']} AND customer_id = ${req.session.userId!}`;
  res.json({ success: true });
});

// ── International transfers ────────────────────────────────────────────────

router.get('/international-transfers', async (req, res) => {
  const rows = await sql`
    SELECT * FROM international_transfers
    WHERE customer_id = ${req.session.userId!}
    ORDER BY created_at DESC
  `;
  res.json(rows);
});

// ── KYC Documents ──────────────────────────────────────────────────────────

router.get('/kyc-documents', async (req, res) => {
  const rows = await sql`
    SELECT id, customer_id,
           COALESCE(doc_type, document_type) AS doc_type,
           COALESCE(file_name, document_url, 'unknown') AS file_name,
           COALESCE(file_url, document_url) AS file_url,
           mime_type, status, reviewed_by, reviewed_at, review_note, created_at
    FROM kyc_documents
    WHERE customer_id = ${req.session.userId!}
    ORDER BY created_at DESC
  `;
  res.json(rows);
});

router.post('/kyc-documents', async (req, res) => {
  const { docType, fileName, fileUrl, mimeType } = req.body;
  const allowedTypes = ['passport_photo', 'means_of_id', 'signature'];
  const allowedMime = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  try {
    if (!allowedTypes.includes(String(docType)) || typeof fileName !== 'string' || !fileName.trim() || typeof fileUrl !== 'string' || !fileUrl.startsWith('data:') || !allowedMime.includes(String(mimeType))) {
      res.status(400).json({ error: 'Upload a valid passport photo, ID, or signature as a JPG, PNG, WEBP, or PDF' }); return;
    }
    if (fileUrl.length > 14_000_000) { res.status(413).json({ error: 'File is too large. Please upload a document under 10 MB.' }); return; }
    const [pending] = await sql`SELECT id FROM kyc_documents WHERE customer_id = ${req.session.userId!} AND COALESCE(doc_type, document_type) = ${docType} AND status = 'pending' LIMIT 1`;
    if (pending) { res.status(409).json({ error: 'This document is already awaiting review' }); return; }
    const [row] = await sql`
      INSERT INTO kyc_documents (customer_id, doc_type, document_type, file_name, file_url, document_url, mime_type, status)
      VALUES (${req.session.userId!}, ${docType || null}, ${docType || null}, ${fileName || null}, ${fileUrl || null}, ${fileUrl || null}, ${mimeType || null}, 'pending')
      RETURNING id, customer_id, COALESCE(doc_type, document_type) AS doc_type,
                COALESCE(file_name, 'unknown') AS file_name,
                COALESCE(file_url, document_url) AS file_url,
                mime_type, status, reviewed_by, reviewed_at, review_note, created_at
    `;
    res.json(row);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

// ── Support tickets ────────────────────────────────────────────────────────

router.get('/support-tickets', async (req, res) => {
  const rows = await sql`
    SELECT * FROM support_tickets
    WHERE customer_id = ${req.session.userId!}
    ORDER BY created_at DESC
  `;
  res.json(rows);
});

router.post('/support-tickets', async (req, res) => {
  const { subject, message, category, priority } = req.body;
  try {
    const [row] = await sql`
      INSERT INTO support_tickets (customer_id, subject, message, category, priority, status, updated_at)
      VALUES (${req.session.userId!}, ${subject}, ${message}, ${category || null}, ${priority || 'normal'}, 'open', NOW())
      RETURNING *
    `;
    res.json(row);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

// ── Notifications ──────────────────────────────────────────────────────────

router.get('/notifications', async (req, res) => {
  const rows = await sql`
    SELECT * FROM notifications
    WHERE customer_id = ${req.session.userId!}
      AND type NOT IN ('credit', 'debit')
    ORDER BY created_at DESC
    LIMIT 50
  `;
  res.json(rows);
});

router.patch('/notifications/read-all', async (req, res) => {
  await sql`
    UPDATE notifications SET is_read = true
    WHERE customer_id = ${req.session.userId!} AND is_read = false
  `;
  res.json({ success: true });
});

router.patch('/notifications/:id/read', async (req, res) => {
  await sql`
    UPDATE notifications SET is_read = true
    WHERE id = ${req.params['id']} AND customer_id = ${req.session.userId!}
  `;
  res.json({ success: true });
});

// ── Transfers ──────────────────────────────────────────────────────────────

router.post('/lookup-account', async (req, res) => {
  const { accountNumber } = req.body;
  const [c] = await sql`
    SELECT first_name, last_name, account_number FROM customers
    WHERE account_number = ${accountNumber} AND status = 'active'
    LIMIT 1
  `;
  if (!c) { res.status(404).json({ error: 'Account not found or inactive' }); return; }
  res.json({ name: `${c.first_name} ${c.last_name}`, accountNumber: c.account_number });
});

router.post('/transfer/internal', async (req, res) => {
  const { recipientAccount, amount, narration, pinHash } = req.body;
  const customerId = req.session.userId!;

  try {
    if (!(await hasApprovedKyc(customerId))) { res.status(403).json({ error: 'Complete KYC verification before making withdrawals or transfers' }); return; }
    const [sender] = await sql`SELECT * FROM customers WHERE id = ${customerId}`;
    if (!sender) { res.status(404).json({ error: 'Sender not found' }); return; }
    if (sender.pin_hash !== pinHash) { res.status(400).json({ error: 'Incorrect transaction PIN' }); return; }

    const [senderAcc] = await sql`SELECT * FROM accounts WHERE customer_id = ${customerId}`;
    if (!senderAcc) { res.status(400).json({ error: 'No bank account found' }); return; }
    if (Number(senderAcc.balance) < Number(amount)) { res.status(400).json({ error: 'Insufficient balance' }); return; }

    const [recipient] = await sql`SELECT * FROM customers WHERE account_number = ${recipientAccount}`;
    if (!recipient) { res.status(404).json({ error: 'Recipient account not found' }); return; }
    if (recipient.id === customerId) { res.status(400).json({ error: 'Cannot transfer to yourself' }); return; }
    if (recipient.status !== 'active') { res.status(400).json({ error: 'Recipient account is not active' }); return; }

    const ref = generateReference('TFR');
    const senderName = `${sender.first_name} ${sender.last_name}`;
    const recipientName = `${recipient.first_name} ${recipient.last_name}`;
    const amt = Number(amount);

    await sql.begin(async (sql) => {
      await sql`INSERT INTO transactions (customer_id, type, amount, currency, category, reference, narration, status, recipient_name, recipient_account, recipient_bank)
        VALUES (${customerId}, 'debit', ${amt}, ${senderAcc.currency}, 'transfer', ${ref}, ${narration}, 'completed', ${recipientName}, ${recipientAccount}, 'Beacon Trust')`;
      await sql`INSERT INTO transactions (customer_id, type, amount, currency, category, reference, narration, status, sender_name, sender_account)
        VALUES (${recipient.id}, 'credit', ${amt}, ${senderAcc.currency}, 'transfer', ${ref + '-R'}, ${narration}, 'completed', ${senderName}, ${sender.account_number})`;
      await sql`UPDATE accounts SET balance = balance - ${amt}, updated_at = NOW() WHERE customer_id = ${customerId}`;
      await sql`UPDATE accounts SET balance = balance + ${amt}, updated_at = NOW() WHERE customer_id = ${recipient.id}`;
    });

    res.json({ success: true, reference: ref, recipientName });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Transfer failed' });
  }
});

router.post('/transfer/local', async (req, res) => {
  const { amount, narration, counterpartyName, counterpartyAccount, counterpartyBank, pinHash } = req.body;
  const customerId = req.session.userId!;

  try {
    if (!(await hasApprovedKyc(customerId))) { res.status(403).json({ error: 'Complete KYC verification before making withdrawals or transfers' }); return; }
    const [sender] = await sql`SELECT * FROM customers WHERE id = ${customerId}`;
    if (!sender) { res.status(404).json({ error: 'Account not found' }); return; }
    if (sender.pin_hash !== pinHash) { res.status(400).json({ error: 'Incorrect transaction PIN' }); return; }

    const [senderAcc] = await sql`SELECT * FROM accounts WHERE customer_id = ${customerId}`;
    if (!senderAcc) { res.status(400).json({ error: 'No bank account found' }); return; }
    if (Number(senderAcc.balance) < Number(amount)) { res.status(400).json({ error: 'Insufficient balance' }); return; }

    const ref = generateReference('TFR');
    const amt = Number(amount);

    await sql.begin(async (sql) => {
      await sql`INSERT INTO transactions (customer_id, type, amount, currency, category, reference, narration, status, recipient_name, recipient_account, recipient_bank)
        VALUES (${customerId}, 'debit', ${amt}, ${senderAcc.currency}, 'transfer', ${ref}, ${narration}, 'completed', ${counterpartyName}, ${counterpartyAccount}, ${counterpartyBank})`;
      await sql`UPDATE accounts SET balance = balance - ${amt}, updated_at = NOW() WHERE customer_id = ${customerId}`;
    });

    res.json({ success: true, reference: ref });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Transfer failed' });
  }
});

router.post('/transfer/international', async (req, res) => {
  const {
    destinationCountry, currency, beneficiaryName, beneficiaryBank, routingNumber, swiftBic,
    iban, beneficiaryAddress, amount, exchangeRate, purpose, narration,
  } = req.body;
  const customerId = req.session.userId!;

  try {
    if (!(await hasApprovedKyc(customerId))) { res.status(403).json({ error: 'Complete KYC verification before making withdrawals or transfers' }); return; }
    const [row] = await sql`
      INSERT INTO international_transfers (
        customer_id, recipient_name, recipient_bank, recipient_account,
        recipient_country, currency, amount_usd, amount_in_currency, exchange_rate,
        purpose, narration, status
      ) VALUES (
        ${customerId}, ${beneficiaryName}, ${beneficiaryBank || swiftBic || null},
        ${[routingNumber, iban].filter(Boolean).join(' / ') || null}, ${destinationCountry}, ${currency},
        ${Number(amount)}, ${Number(amount) * Number(exchangeRate)},
        ${Number(exchangeRate)}, ${purpose || null}, ${narration || null}, 'pending'
      ) RETURNING *
    `;
    res.json({ success: true, transfer: row });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Transfer failed' });
  }
});

async function hasApprovedKyc(customerId: string): Promise<boolean> {
  const [row] = await sql`SELECT COUNT(DISTINCT COALESCE(doc_type, document_type))::int AS count
    FROM kyc_documents WHERE customer_id = ${customerId} AND status = 'approved'
      AND COALESCE(doc_type, document_type) IN ('passport_photo', 'means_of_id', 'signature')`;
  return Number(row?.count || 0) >= 3;
}

// ── Change PIN ─────────────────────────────────────────────────────────────

router.patch('/change-pin', async (req, res) => {
  const { currentPinHash, newPinHash } = req.body;
  try {
    const [c] = await sql`SELECT pin_hash FROM customers WHERE id = ${req.session.userId!}`;
    if (!c) { res.status(404).json({ error: 'Account not found' }); return; }
    if (c.pin_hash && c.pin_hash !== currentPinHash) {
      res.status(400).json({ error: 'Current PIN is incorrect' }); return;
    }
    await sql`UPDATE customers SET pin_hash = ${newPinHash} WHERE id = ${req.session.userId!}`;
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to update PIN' });
  }
});

// ── Audit ──────────────────────────────────────────────────────────────────

router.post('/audit', async (req, res) => {
  const { action, status, metadata, actorType } = req.body;
  const customerId = req.session.userId!;
  const [c] = await sql`SELECT first_name, last_name FROM customers WHERE id = ${customerId}`;
  await sql`
    INSERT INTO audit_logs (actor_type, actor_id, actor_name, action, status, metadata)
    VALUES (${actorType || 'customer'}, ${customerId}, ${c ? `${c.first_name} ${c.last_name}` : 'Unknown'}, ${action}, ${status}, ${JSON.stringify(metadata || {})})
  `;
  res.json({ success: true });
});

export default router;
