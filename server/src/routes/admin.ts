/// <reference path="../types/session.d.ts" />
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { sql, generateReference, generateAccountNumber } from '../lib/db';
import { requireAdmin } from '../middlewares/auth';

const router = Router();
router.use(requireAdmin);

// ── KYC review ─────────────────────────────────────────────────────────────

router.get('/kyc-documents', async (req, res) => {
  const status = String(req.query['status'] || 'pending');
  try {
    const rows = await sql`SELECT kd.id, kd.customer_id, kd.doc_type, kd.file_name, kd.file_url, kd.mime_type,
      kd.status, kd.reviewed_by, kd.reviewed_at, kd.review_note, kd.created_at,
      c.first_name, c.last_name, c.email, c.username, c.account_number
      FROM kyc_documents kd JOIN customers c ON c.id = kd.customer_id
      WHERE (${status} = 'all' OR kd.status = ${status}) ORDER BY kd.created_at ASC`;
    res.json(rows);
  } catch (err: unknown) { res.status(500).json({ error: err instanceof Error ? err.message : 'Could not load KYC documents' }); }
});

router.post('/kyc-documents/:id/review', async (req, res) => {
  const { decision, note } = req.body as { decision?: string; note?: string };
  const reviewDecision = decision === 'approved' || decision === 'rejected' ? decision : undefined;
  const documentId = req.params['id'];
  const adminId = req.session.userId;
  if (!reviewDecision) { res.status(400).json({ error: 'Decision must be approved or rejected' }); return; }
  if (!documentId) { res.status(400).json({ error: 'Document ID is required' }); return; }
  if (!adminId) { res.status(401).json({ error: 'Admin session is required' }); return; }
  if (reviewDecision === 'rejected' && (!note || note.trim().length < 5)) { res.status(400).json({ error: 'Add a reason when rejecting a document' }); return; }
  try {
    const [doc] = await sql`UPDATE kyc_documents SET status = ${reviewDecision}, reviewed_by = ${adminId}, reviewed_at = NOW(), review_note = ${note?.trim() || null}
      WHERE id = ${documentId} AND status = 'pending' RETURNING customer_id, doc_type`;
    if (!doc) { res.status(404).json({ error: 'Pending KYC document not found' }); return; }
    await sql`INSERT INTO notifications (customer_id, title, message, type) VALUES (${doc.customer_id}, ${`KYC document ${reviewDecision}`}, ${note?.trim() || `Your ${String(doc.doc_type).replace('_', ' ')} has been ${reviewDecision}.`}, ${reviewDecision === 'approved' ? 'success' : 'info'})`;
    await logAdminAudit(adminId, `${reviewDecision}_kyc_document`, 'success', { documentId, docType: doc.doc_type, note: note?.trim() || null });
    res.json({ success: true });
  } catch (err: unknown) { res.status(500).json({ error: err instanceof Error ? err.message : 'KYC review failed' }); }
});

// ── Card and loan applications ────────────────────────────────────────────

router.get('/applications', async (req, res) => {
  const status = String(req.query['status'] || 'all');
  try {
    const cards = await sql`SELECT ca.*, c.first_name, c.last_name, c.email, c.username, 'card' AS application_kind
      FROM card_applications ca JOIN customers c ON c.id = ca.customer_id
      WHERE (${status} = 'all' OR ca.status = ${status}) ORDER BY ca.created_at DESC`;
    const loans = await sql`SELECT la.*, c.first_name, c.last_name, c.email, c.username, 'loan' AS application_kind
      FROM loan_applications la JOIN customers c ON c.id = la.customer_id
      WHERE (${status} = 'all' OR la.status = ${status}) ORDER BY la.created_at DESC`;
    res.json([...cards, ...loans].sort((a, b) => new Date(String(b.created_at)).getTime() - new Date(String(a.created_at)).getTime()));
  } catch (err: unknown) { res.status(500).json({ error: err instanceof Error ? err.message : 'Could not load applications' }); }
});

router.post('/applications/:kind/:id/review', async (req, res) => {
  const { decision, note } = req.body as { decision?: string; note?: string };
  const reviewDecision = decision === 'approved' || decision === 'rejected' ? decision : undefined;
  const applicationKind = req.params['kind'];
  const applicationId = req.params['id'];
  const adminId = req.session.userId;
  if (!reviewDecision) { res.status(400).json({ error: 'Decision must be approved or rejected' }); return; }
  if (applicationKind !== 'card' && applicationKind !== 'loan') { res.status(400).json({ error: 'Invalid application type' }); return; }
  if (!applicationId) { res.status(400).json({ error: 'Application ID is required' }); return; }
  if (!adminId) { res.status(401).json({ error: 'Admin session is required' }); return; }
  try {
    const table = applicationKind === 'card' ? 'card_applications' : 'loan_applications';
    const rows = table === 'card_applications'
      ? await sql`UPDATE card_applications SET status = ${reviewDecision}, admin_note = ${note?.trim() || null}, reviewed_at = NOW(), reviewed_by = ${adminId} WHERE id = ${applicationId} AND status = 'pending' RETURNING customer_id`
      : await sql`UPDATE loan_applications SET status = ${reviewDecision}, admin_note = ${note?.trim() || null}, reviewed_at = NOW(), reviewed_by = ${adminId} WHERE id = ${applicationId} AND status = 'pending' RETURNING customer_id`;
    const application = rows[0] as { customer_id?: string } | undefined;
    if (!application) { res.status(404).json({ error: 'Pending application not found' }); return; }
    if (!application.customer_id) { res.status(500).json({ error: 'Application has no customer' }); return; }
    await sql`INSERT INTO notifications (customer_id, title, message, type) VALUES (${application.customer_id}, ${`${applicationKind === 'card' ? 'Card' : 'Loan'} application ${reviewDecision}`}, ${note?.trim() || `Your ${applicationKind} application has been ${reviewDecision}.`}, ${reviewDecision === 'approved' ? 'success' : 'info'})`;
    await logAdminAudit(adminId, `${reviewDecision}_${applicationKind}_application`, 'success', { applicationId, note: note?.trim() || null });
    res.json({ success: true });
  } catch (err: unknown) { res.status(500).json({ error: err instanceof Error ? err.message : 'Application review failed' }); }
});

// ── Stats ──────────────────────────────────────────────────────────────────

router.get('/stats', async (_req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const [
      [totCust], [pendCust], [activeCust], [suspCust], [blockedCust], [todayCust],
      [totTxn], [pendTxn], [pendIntl],
      deposits, withdrawals, transfers,
    ] = await Promise.all([
      sql`SELECT COUNT(*)::int AS n FROM customers`,
      sql`SELECT COUNT(*)::int AS n FROM customers WHERE status = 'pending'`,
      sql`SELECT COUNT(*)::int AS n FROM customers WHERE status = 'active'`,
      sql`SELECT COUNT(*)::int AS n FROM customers WHERE status = 'suspended'`,
      sql`SELECT COUNT(*)::int AS n FROM customers WHERE status = 'blocked'`,
      sql`SELECT COUNT(*)::int AS n FROM customers WHERE created_at >= ${today}::date`,
      sql`SELECT COUNT(*)::int AS n FROM transactions`,
      sql`SELECT COUNT(*)::int AS n FROM transactions WHERE status = 'pending'`,
      sql`SELECT COUNT(*)::int AS n FROM international_transfers WHERE status = 'pending'`,
      sql`SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE type = 'credit' AND category = 'deposit'`,
      sql`SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE type = 'debit' AND category = 'withdrawal'`,
      sql`SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE category = 'transfer'`,
    ]);

    res.json({
      totalCustomers: totCust!.n,
      pendingApprovals: pendCust!.n,
      activeAccounts: activeCust!.n,
      suspendedAccounts: suspCust!.n,
      blockedAccounts: blockedCust!.n,
      todayRegistrations: todayCust!.n,
      totalTransactions: totTxn!.n,
      pendingTransactions: pendTxn!.n,
      pendingIntlTransfers: pendIntl!.n,
      totalDeposits: Number(deposits[0]!.total),
      totalWithdrawals: Number(withdrawals[0]!.total),
      totalTransfers: Number(transfers[0]!.total),
      revenue: Number(deposits[0]!.total) * 0.02,
    });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

// ── Customers ──────────────────────────────────────────────────────────────

router.get('/customers', async (req, res) => {
  const { search, status } = req.query as Record<string, string>;
  try {
    let rows;
    if (search && status && status !== 'all') {
      const s = `%${search}%`;
      rows = await sql`SELECT * FROM customers WHERE status = ${status} AND (first_name ILIKE ${s} OR last_name ILIKE ${s} OR username ILIKE ${s} OR account_number ILIKE ${s}) ORDER BY created_at DESC`;
    } else if (search) {
      const s = `%${search}%`;
      rows = await sql`SELECT * FROM customers WHERE first_name ILIKE ${s} OR last_name ILIKE ${s} OR username ILIKE ${s} OR account_number ILIKE ${s} ORDER BY created_at DESC`;
    } else if (status && status !== 'all') {
      rows = await sql`SELECT * FROM customers WHERE status = ${status} ORDER BY created_at DESC`;
    } else {
      rows = await sql`SELECT * FROM customers ORDER BY created_at DESC`;
    }
    // Strip password hashes
    res.json(rows.map((c: Record<string, unknown>) => { const { password_hash: _, ...r } = c; return { ...r, user_id: r.id }; }));
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.get('/customers/:id/account', async (req, res) => {
  const [customer] = await sql`
    SELECT id FROM customers
    WHERE id::text = ${req.params['id']}
       OR customer_id = ${req.params['id']}
       OR account_number = ${req.params['id']}
       OR username = ${req.params['id']}
    LIMIT 1
  `;
  if (!customer) { res.json(null); return; }
  const [acc] = await sql`SELECT * FROM accounts WHERE customer_id = ${customer.id}`;
  res.json(acc || null);
});

router.get('/customers/:id/detail', async (req, res) => {
  const id = req.params['id'];
  const [customer] = await sql`
    SELECT * FROM customers
    WHERE id::text = ${id}
       OR customer_id = ${id}
       OR account_number = ${id}
       OR username = ${id}
       OR email = ${id}
    LIMIT 1
  `;
  if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }
  const customerId = customer.id;
  const [account] = await sql`SELECT * FROM accounts WHERE customer_id = ${customerId}`;
  const transactions = await sql`SELECT * FROM transactions WHERE customer_id = ${customerId} ORDER BY COALESCE(effective_at, created_at) DESC, created_at DESC LIMIT 20`;
  const kycDocs = await sql`SELECT * FROM kyc_documents WHERE customer_id = ${customerId} ORDER BY created_at DESC`;
  res.json({ customer, account: account || null, transactions, kycDocs });
});

router.patch('/customers/:id', async (req, res) => {
  const id = req.params['id'];
  const body = (req.body ?? {}) as Record<string, unknown>;
  const editableFields = [
    'first_name', 'last_name', 'middle_name', 'email', 'username',
    'phone_number', 'gender', 'date_of_birth', 'nationality',
    'residential_address', 'occupation',
  ] as const;

  const hasField = (field: string) => Object.prototype.hasOwnProperty.call(body, field);
  const cleanRequired = (field: 'first_name' | 'last_name' | 'email' | 'username') => {
    if (!hasField(field)) return null;
    const value = body[field];
    return typeof value === 'string' ? value.trim() : '';
  };
  const firstName = cleanRequired('first_name');
  const lastName = cleanRequired('last_name');
  const email = cleanRequired('email')?.toLowerCase();
  const username = cleanRequired('username')?.toLowerCase();

  if (!editableFields.some(hasField)) {
    res.status(400).json({ error: 'At least one customer field is required' });
    return;
  }
  if ((firstName !== null && !firstName) || (lastName !== null && !lastName) ||
      (email !== null && !email) || (username !== null && !username)) {
    res.status(400).json({ error: 'First name, last name, email, and username cannot be blank' });
    return;
  }

  const value = (field: typeof editableFields[number]) => {
    if (field === 'first_name') return firstName;
    if (field === 'last_name') return lastName;
    if (field === 'email') return email;
    if (field === 'username') return username;
    if (!hasField(field)) return null;
    const raw = body[field];
    if (raw === null) return null;
    return typeof raw === 'string' ? raw.trim() || null : null;
  };

  try {
    const [existing] = await sql`
      SELECT id FROM customers
      WHERE id::text = ${id}
         OR customer_id = ${id}
         OR account_number = ${id}
         OR username = ${id}
         OR email = ${id}
      LIMIT 1
    `;
    if (!existing) { res.status(404).json({ error: 'Customer not found' }); return; }

    const [updated] = await sql`
      UPDATE customers SET
        first_name = CASE WHEN ${hasField('first_name')} THEN ${value('first_name')} ELSE first_name END,
        last_name = CASE WHEN ${hasField('last_name')} THEN ${value('last_name')} ELSE last_name END,
        middle_name = CASE WHEN ${hasField('middle_name')} THEN ${value('middle_name')} ELSE middle_name END,
        email = CASE WHEN ${hasField('email')} THEN ${value('email')} ELSE email END,
        username = CASE WHEN ${hasField('username')} THEN ${value('username')} ELSE username END,
        phone_number = CASE WHEN ${hasField('phone_number')} THEN ${value('phone_number')} ELSE phone_number END,
        gender = CASE WHEN ${hasField('gender')} THEN ${value('gender')} ELSE gender END,
        date_of_birth = CASE WHEN ${hasField('date_of_birth')} THEN ${value('date_of_birth')} ELSE date_of_birth END,
        nationality = CASE WHEN ${hasField('nationality')} THEN ${value('nationality')} ELSE nationality END,
        residential_address = CASE WHEN ${hasField('residential_address')} THEN ${value('residential_address')} ELSE residential_address END,
        occupation = CASE WHEN ${hasField('occupation')} THEN ${value('occupation')} ELSE occupation END,
        updated_at = NOW()
      WHERE id = ${existing.id}
      RETURNING *
    `;

    await logAdminAudit(req.session.userId!, 'update_customer', 'success', {
      customerId: existing.id,
      fields: editableFields.filter(hasField),
    });
    const { password_hash: _, ...safeCustomer } = updated;
    res.json({ ...safeCustomer, user_id: safeCustomer.id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Customer update failed';
    if (message.includes('duplicate key') || message.includes('unique constraint')) {
      res.status(409).json({ error: 'Email or username is already in use' });
      return;
    }
    res.status(500).json({ error: message });
  }
});

// ── Transactions ───────────────────────────────────────────────────────────

router.get('/transactions', async (req, res) => {
  const { search, type } = req.query as Record<string, string>;
  try {
    let rows;
    if (search && type && type !== 'all') {
      const s = `%${search}%`;
      rows = await sql`SELECT t.*, c.first_name, c.last_name, c.username, c.account_number FROM transactions t JOIN customers c ON t.customer_id = c.id WHERE t.type = ${type} AND (t.reference ILIKE ${s} OR t.narration ILIKE ${s}) ORDER BY COALESCE(t.effective_at, t.created_at) DESC, t.created_at DESC LIMIT 200`;
    } else if (search) {
      const s = `%${search}%`;
      rows = await sql`SELECT t.*, c.first_name, c.last_name, c.username, c.account_number FROM transactions t JOIN customers c ON t.customer_id = c.id WHERE t.reference ILIKE ${s} OR t.narration ILIKE ${s} ORDER BY COALESCE(t.effective_at, t.created_at) DESC, t.created_at DESC LIMIT 200`;
    } else if (type && type !== 'all') {
      rows = await sql`SELECT t.*, c.first_name, c.last_name, c.username, c.account_number FROM transactions t JOIN customers c ON t.customer_id = c.id WHERE t.type = ${type} ORDER BY COALESCE(t.effective_at, t.created_at) DESC, t.created_at DESC LIMIT 200`;
    } else {
      rows = await sql`SELECT t.*, c.first_name, c.last_name, c.username, c.account_number FROM transactions t JOIN customers c ON t.customer_id = c.id ORDER BY COALESCE(t.effective_at, t.created_at) DESC, t.created_at DESC LIMIT 200`;
    }
    // Reshape to match frontend expectation: transaction with embedded customers object
    const reshaped = rows.map((r: Record<string, unknown>) => {
      const { first_name, last_name, username, account_number, ...txn } = r;
      return { ...txn, customers: { first_name, last_name, username, account_number } };
    });
    res.json(reshaped);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.get('/deposit-methods', async (_req, res) => {
  try {
    const rows = await sql`SELECT id, method, enabled, instructions, updated_at FROM deposit_methods ORDER BY CASE method WHEN 'crypto' THEN 1 WHEN 'paypal' THEN 2 ELSE 3 END`;
    res.json(rows);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Could not load deposit methods' });
  }
});

router.patch('/deposit-methods/:method', async (req, res) => {
  const method = req.params['method'];
  const { enabled, instructions } = req.body as { enabled?: boolean; instructions?: string };
  if (!['crypto', 'paypal', 'bank_transfer'].includes(method)) {
    res.status(400).json({ error: 'Unsupported deposit method' }); return;
  }
  if (typeof instructions !== 'string') {
    res.status(400).json({ error: 'Instructions are required' }); return;
  }
  try {
    const [row] = await sql`
      UPDATE deposit_methods
      SET enabled = ${Boolean(enabled)}, instructions = ${instructions.trim()}, updated_at = NOW()
      WHERE method = ${method}
      RETURNING id, method, enabled, instructions, updated_at
    `;
    if (!row) { res.status(404).json({ error: 'Deposit method not found' }); return; }
    await logAdminAudit(req.session.userId!, 'update_deposit_method', 'success', { method, enabled: Boolean(enabled) });
    res.json(row);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Could not save deposit method' });
  }
});

// ── Audit Logs ─────────────────────────────────────────────────────────────

router.get('/audit-logs', async (req, res) => {
  const { search } = req.query as Record<string, string>;
  try {
    let rows;
    if (search) {
      const s = `%${search}%`;
      rows = await sql`SELECT * FROM audit_logs WHERE action ILIKE ${s} OR actor_name ILIKE ${s} ORDER BY created_at DESC LIMIT 200`;
    } else {
      rows = await sql`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 200`;
    }
    res.json(rows);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

// ── All pending transfers (transactions + international) ────────────────────

router.get('/pending-transfers', async (_req, res) => {
  try {
    const [txns, intl] = await Promise.all([
      sql`SELECT t.id, t.customer_id, t.type, t.amount, t.currency, t.category, t.reference, t.narration, t.status, t.created_at,
               t.recipient_name, t.recipient_account, t.recipient_bank,
               c.first_name, c.last_name, c.username, c.account_number
          FROM transactions t
          JOIN customers c ON t.customer_id = c.id
          WHERE t.status = 'pending'
          ORDER BY t.created_at DESC`,
      sql`SELECT it.id, it.customer_id, it.recipient_name AS beneficiary_name,
               it.recipient_bank AS beneficiary_bank, it.recipient_account,
               it.swift_bic, it.iban, it.beneficiary_address,
               it.recipient_country AS destination_country, it.currency,
               it.amount_usd AS amount, it.amount_in_currency, it.exchange_rate,
               it.purpose, it.narration, it.status, it.review_note, it.created_at,
               c.first_name, c.last_name, c.username
          FROM international_transfers it
          JOIN customers c ON it.customer_id = c.id
          WHERE it.status = 'pending'
          ORDER BY it.created_at DESC`,
    ]);
    const txnsTagged = (txns as Record<string, unknown>[]).map((r) => ({ ...r, kind: 'transaction' }));
    const intlTagged = (intl as Record<string, unknown>[]).map((r) => ({ ...r, kind: 'international' }));
    const combined = ([...txnsTagged, ...intlTagged] as Record<string, unknown>[]).sort(
      (a, b) => new Date(String(b.created_at)).getTime() - new Date(String(a.created_at)).getTime()
    );
    res.json(combined);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/transfer-review', async (req, res) => {
  const { txnId, decision, effectiveAt, reason, note } = req.body as { txnId?: string; decision?: string; effectiveAt?: string; reason?: string; note?: string };
  const effectiveDate = effectiveAt ? new Date(effectiveAt) : new Date();
  try {
    if (!txnId || !['approved', 'rejected'].includes(String(decision))) { res.status(400).json({ error: 'A transaction and valid decision are required' }); return; }
    if (Number.isNaN(effectiveDate.getTime()) || effectiveDate > new Date()) { res.status(400).json({ error: 'Effective date must be valid and cannot be in the future' }); return; }
    if (decision === 'approved' && effectiveAt && effectiveDate.getTime() < Date.now() - 60_000 && (!reason || reason.trim().length < 5)) { res.status(400).json({ error: 'A reason of at least 5 characters is required for a backdated transfer' }); return; }
    await sql.begin(async (sql) => {
      const [txn] = await sql`SELECT * FROM transactions WHERE id = ${txnId} AND status = 'pending' AND category = 'transfer' FOR UPDATE`;
      if (!txn) throw new Error('Pending transfer not found');
      const [sender] = await sql`SELECT first_name, last_name, account_number FROM customers WHERE id = ${txn.customer_id}`;
      if (decision === 'approved') {
        const [debited] = await sql`UPDATE accounts SET balance = balance - ${txn.amount}, available_balance = available_balance - ${txn.amount}, ledger_balance = ledger_balance - ${txn.amount}, updated_at = NOW() WHERE customer_id = ${txn.customer_id} AND balance >= ${txn.amount} RETURNING id`;
        if (!debited) throw new Error('Insufficient balance to approve this transfer');
        await sql`UPDATE transactions SET status = 'completed', effective_at = ${effectiveDate}, amended_at = ${effectiveAt ? new Date() : null}, amendment_reason = ${reason?.trim() || null} WHERE id = ${txnId}`;
        if (txn.recipient_bank === 'Beacon Trust' && txn.recipient_account) {
          const [recipient] = await sql`SELECT * FROM customers WHERE account_number = ${txn.recipient_account}`;
          if (recipient) {
            await sql`INSERT INTO transactions (customer_id, type, amount, currency, category, reference, narration, status, sender_name, sender_account, effective_at) VALUES (${recipient.id}, 'credit', ${txn.amount}, ${txn.currency}, 'transfer', ${String(txn.reference) + '-R'}, ${txn.narration}, 'completed', ${`${sender?.first_name || ''} ${sender?.last_name || ''}`.trim()}, ${sender?.account_number || null}, ${effectiveDate})`;
            await sql`UPDATE accounts SET balance = balance + ${txn.amount}, available_balance = available_balance + ${txn.amount}, ledger_balance = ledger_balance + ${txn.amount}, updated_at = NOW() WHERE customer_id = ${recipient.id}`;
          }
        }
      } else {
        await sql`UPDATE transactions SET status = 'rejected' WHERE id = ${txnId}`;
      }
      await sql`INSERT INTO notifications (customer_id, title, message, type) VALUES (${txn.customer_id}, 'Transfer Update', ${decision === 'approved' ? 'Your transfer has been approved.' : `Your transfer was rejected${note ? ': ' + note : ''}`}, ${decision === 'approved' ? 'success' : 'error'})`;
    });
    await logAdminAudit(req.session.userId!, `transfer_${decision}`, 'success', { txnId, effectiveAt: effectiveDate.toISOString(), reason: reason || null });
    res.json({ success: true });
  } catch (err: unknown) { res.status(400).json({ error: err instanceof Error ? err.message : 'Transfer review failed' }); }
});

// ── International transfers ────────────────────────────────────────────────

router.get('/international-transfers', async (req, res) => {
  const { status } = req.query as Record<string, string>;
  try {
    let rows;
    if (status && status !== 'all') {
      rows = await sql`SELECT it.*, c.first_name, c.last_name, c.username FROM international_transfers it JOIN customers c ON it.customer_id = c.id WHERE it.status = ${status} ORDER BY it.created_at DESC`;
    } else {
      rows = await sql`SELECT it.*, c.first_name, c.last_name, c.username FROM international_transfers it JOIN customers c ON it.customer_id = c.id ORDER BY it.created_at DESC`;
    }
    res.json(rows);
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

// ── Customer actions ───────────────────────────────────────────────────────

router.post('/approve', async (req, res) => {
  const { customerId } = req.body;
  try {
    const [cust] = await sql`SELECT * FROM customers WHERE id = ${customerId}`;
    if (!cust) { res.status(404).json({ error: 'Customer not found' }); return; }

    // Ensure account number is assigned
    let accNum = cust.account_number;
    if (!accNum) {
      accNum = generateAccountNumber();
      await sql`UPDATE customers SET account_number = ${accNum}, updated_at = NOW() WHERE id = ${customerId}`;
    }

    // Generate customer_id if missing
    if (!cust.customer_id) {
      const custId = `BT${String(Math.floor(Math.random() * 9000000) + 1000000)}`;
      await sql`UPDATE customers SET customer_id = ${custId}, updated_at = NOW() WHERE id = ${customerId}`;
    }

    // Activate customer
    await sql`UPDATE customers SET status = 'active', approved_at = NOW(), updated_at = NOW() WHERE id = ${customerId}`;

    // Create account if one doesn't exist
    const [existing] = await sql`SELECT id FROM accounts WHERE customer_id = ${customerId}`;
    if (!existing) {
      await sql`INSERT INTO accounts (customer_id, balance, available_balance, ledger_balance, savings_balance, currency, type, account_type, status, account_number)
        VALUES (${customerId}, 0, 0, 0, 0, 'USD', 'savings', 'savings', 'active', ${accNum})`;
    } else {
      // Sync account_number if it was missing
      await sql`UPDATE accounts SET account_number = ${accNum}, updated_at = NOW() WHERE customer_id = ${customerId} AND account_number IS NULL`;
    }

    await sql`INSERT INTO notifications (customer_id, title, message, type)
      VALUES (${customerId}, 'Account Approved', ${`Your account has been approved. Your account number is ${accNum}.`}, 'success')`;

    await logAdminAudit(req.session.userId!, 'approve_customer', 'success', { customerId });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

// Assign (or reassign) an account number to a customer who doesn't have one yet
router.post('/assign-account', async (req, res) => {
  const { customerId } = req.body;
  try {
    const [cust] = await sql`SELECT * FROM customers WHERE id = ${customerId}`;
    if (!cust) { res.status(404).json({ error: 'Customer not found' }); return; }

    const accNum = cust.account_number || generateAccountNumber();
    const custId = cust.customer_id || `BT${String(Math.floor(Math.random() * 9000000) + 1000000)}`;

    // Update customer row
    await sql`UPDATE customers SET account_number = ${accNum}, customer_id = ${custId}, status = 'active', approved_at = COALESCE(approved_at, NOW()), updated_at = NOW() WHERE id = ${customerId}`;

    // Create account if one doesn't exist, otherwise sync account_number
    const [existing] = await sql`SELECT id FROM accounts WHERE customer_id = ${customerId}`;
    if (!existing) {
      await sql`INSERT INTO accounts (customer_id, balance, available_balance, ledger_balance, savings_balance, currency, type, account_type, status, account_number)
        VALUES (${customerId}, 0, 0, 0, 0, 'USD', 'savings', 'savings', 'active', ${accNum})`;
    } else {
      await sql`UPDATE accounts SET account_number = ${accNum}, status = 'active', updated_at = NOW() WHERE customer_id = ${customerId}`;
    }

    await sql`INSERT INTO notifications (customer_id, title, message, type)
      VALUES (${customerId}, 'Account Number Assigned', ${`Your account number ${accNum} has been assigned. You can now use all banking features.`}, 'success')`;

    await logAdminAudit(req.session.userId!, 'assign_account', 'success', { customerId, accNum });
    res.json({ success: true, account_number: accNum, customer_id: custId });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/reject', async (req, res) => {
  const { customerId, reason } = req.body;
  try {
    await sql`UPDATE customers SET status = 'blocked', login_enabled = false, updated_at = NOW() WHERE id = ${customerId}`;
    await sql`INSERT INTO notifications (customer_id, title, message, type)
      VALUES (${customerId}, 'Account Application Rejected', ${reason || 'Your account application has been rejected. Contact support for more information.'}, 'error')`;
    await logAdminAudit(req.session.userId!, 'reject_customer', 'success', { customerId, reason });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/set-status', async (req, res) => {
  const { customerId, status } = req.body;
  try {
    await sql`UPDATE customers SET status = ${status}, updated_at = NOW() WHERE id = ${customerId}`;
    await sql`INSERT INTO notifications (customer_id, title, message, type)
      VALUES (${customerId}, 'Account Status Updated', ${`Your account status has been changed to: ${status}`}, 'info')`;
    await logAdminAudit(req.session.userId!, `set_status_${status}`, 'success', { customerId });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/toggle-login', async (req, res) => {
  const { customerId, enabled } = req.body;
  try {
    await sql`UPDATE customers SET login_enabled = ${!!enabled}, updated_at = NOW() WHERE id = ${customerId}`;
    await logAdminAudit(req.session.userId!, enabled ? 'enable_login' : 'disable_login', 'success', { customerId });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/fund', async (req, res) => {
  const { customerId, amount, category, narration, reference, effectiveAt, amendmentReason } = req.body;
  const ref = reference || generateReference('FND');
  const amt = Number(amount);
  const effectiveDate = effectiveAt ? new Date(effectiveAt) : new Date();

  try {
    if (!customerId || !Number.isFinite(amt) || amt <= 0) {
      res.status(400).json({ error: 'customerId and a positive finite amount are required' }); return;
    }
    if (Number.isNaN(effectiveDate.getTime()) || effectiveDate > new Date()) {
      res.status(400).json({ error: 'Effective date must be valid and cannot be in the future' }); return;
    }
    if (effectiveAt && effectiveDate.getTime() < Date.now() - 60_000 && (!amendmentReason || amendmentReason.trim().length < 5)) {
      res.status(400).json({ error: 'A reason of at least 5 characters is required for a backdated entry' }); return;
    }
    const [acc] = await sql`SELECT * FROM accounts WHERE customer_id = ${customerId}`;
    if (!acc) { res.status(404).json({ error: 'Customer has no account. Approve the customer first.' }); return; }

    await sql.begin(async (sql) => {
      await sql`INSERT INTO transactions (customer_id, type, amount, currency, category, reference, narration, status, effective_at, amended_at, amendment_reason)
        VALUES (${customerId}, 'credit', ${amt}, ${acc.currency}, ${category}, ${ref}, ${narration}, 'completed', ${effectiveDate}, ${effectiveAt ? new Date() : null}, ${amendmentReason || null})`;
      // Update all balance fields so the customer dashboard shows the correct amount
      await sql`UPDATE accounts SET
        balance           = balance + ${amt},
        available_balance = available_balance + ${amt},
        ledger_balance    = ledger_balance + ${amt},
        updated_at        = NOW()
        WHERE customer_id = ${customerId}`;
      await sql`INSERT INTO notifications (customer_id, title, message, type)
        VALUES (${customerId}, 'Account Credited', ${`Your account has been credited with $${amt.toFixed(2)} (${category})`}, 'credit')`;
    });

    await logAdminAudit(req.session.userId!, 'fund_account', 'success', {
      customerId, amount: amt, category, effectiveAt: effectiveDate.toISOString(),
      backdated: Boolean(effectiveAt && effectiveDate.getTime() < Date.now() - 60_000),
      amendmentReason: amendmentReason || null,
    });
    const [updatedAcc] = await sql`SELECT * FROM accounts WHERE customer_id = ${customerId}`;
    res.json({ success: true, account: updatedAcc });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Funding failed' });
  }
});

// Correct a posted amount without rewriting the original transaction. The
// correction is a separate, visible adjustment and is fully auditable. The
// amount supplied by the admin is the corrected final amount; only the
// difference is posted to the account.
router.post('/adjust-transaction', async (req, res) => {
  const { txnId, amount, reason, effectiveAt } = req.body as {
    txnId?: string; amount?: number | string; reason?: string; effectiveAt?: string;
  };
  const adjustmentAmount = Number(amount);
  const effectiveDate = effectiveAt ? new Date(effectiveAt) : new Date();
  try {
    if (!txnId || !Number.isFinite(adjustmentAmount) || adjustmentAmount <= 0 || !reason || reason.trim().length < 5) {
      res.status(400).json({ error: 'txnId, a positive amount, and a reason of at least 5 characters are required' }); return;
    }
    if (Number.isNaN(effectiveDate.getTime()) || effectiveDate > new Date()) {
      res.status(400).json({ error: 'Effective date must be valid and cannot be in the future' }); return;
    }
    const [txn] = await sql`SELECT * FROM transactions WHERE id = ${txnId}`;
    if (!txn) { res.status(404).json({ error: 'Transaction not found' }); return; }
    if (txn.status !== 'completed' || !['credit', 'debit'].includes(String(txn.type))) {
      res.status(400).json({ error: 'Only completed deposit or withdrawal transactions can be adjusted' }); return;
    }
    const originalAmount = Number(txn.amount);
    if (adjustmentAmount === originalAmount) {
      res.status(400).json({ error: 'The corrected amount must be different from the original amount' }); return;
    }
    const difference = adjustmentAmount - originalAmount;
    const correctionType = txn.type === 'credit'
      ? (difference > 0 ? 'credit' : 'debit')
      : (difference > 0 ? 'debit' : 'credit');
    const correctionAmount = Math.abs(difference);
    const ref = generateReference('ADJ');
    await sql.begin(async (sql) => {
      const [account] = await sql`SELECT balance FROM accounts WHERE customer_id = ${txn.customer_id} FOR UPDATE`;
      if (!account) throw new Error('Customer account not found');
      const balanceDelta = correctionType === 'credit' ? correctionAmount : -correctionAmount;
      if (Number(account.balance) + balanceDelta < 0) {
        throw new Error('This correction would make the customer account balance negative');
      }
      await sql`INSERT INTO transactions
        (customer_id, type, amount, currency, category, reference, narration, status, effective_at, amended_at, amendment_reason, related_transaction_id)
        VALUES (${txn.customer_id}, ${correctionType}, ${correctionAmount}, ${txn.currency}, 'adjustment', ${ref},
          ${`Audited adjustment of ${txn.reference}`}, 'completed', ${effectiveDate}, NOW(), ${reason.trim()}, ${txnId})`;
      await sql`UPDATE accounts SET
        balance = balance + ${balanceDelta},
        available_balance = available_balance + ${balanceDelta},
        ledger_balance = ledger_balance + ${balanceDelta},
        updated_at = NOW()
        WHERE customer_id = ${txn.customer_id}`;
    });
    await logAdminAudit(req.session.userId!, 'adjust_transaction', 'success', {
      txnId, originalAmount, correctedAmount: adjustmentAmount, difference, reason: reason.trim(), effectiveAt: effectiveDate.toISOString(), reference: ref,
    });
    res.json({ success: true, reference: ref });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Adjustment failed' });
  }
});

// Amend the effective/statement date of an existing transaction while keeping
// its immutable creation timestamp and an audit trail.
router.post('/transactions/:id/effective-date', async (req, res) => {
  const { effectiveAt, reason } = req.body as { effectiveAt?: string; reason?: string };
  const effectiveDate = effectiveAt ? new Date(effectiveAt) : new Date();
  try {
    if (!effectiveAt || Number.isNaN(effectiveDate.getTime()) || effectiveDate > new Date()) {
      res.status(400).json({ error: 'A valid effective date that is not in the future is required' }); return;
    }
    if (!reason || reason.trim().length < 5) {
      res.status(400).json({ error: 'A reason of at least 5 characters is required' }); return;
    }
    const [txn] = await sql`
      UPDATE transactions
      SET effective_at = ${effectiveDate}, amended_at = NOW(), amendment_reason = ${reason.trim()}
      WHERE id = ${req.params['id']} AND status = 'completed' AND type IN ('credit', 'debit')
      RETURNING id, reference, effective_at
    `;
    if (!txn) { res.status(404).json({ error: 'Completed deposit or withdrawal transaction not found' }); return; }
    await logAdminAudit(req.session.userId!, 'adjust_transaction_date', 'success', {
      txnId: txn.id, reference: txn.reference, effectiveAt: effectiveDate.toISOString(), reason: reason.trim(),
    });
    res.json({ success: true, transaction: txn });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Transaction date update failed' });
  }
});

router.delete('/transactions/:id', async (req, res) => {
  const txnId = req.params['id'];
  try {
    const [txn] = await sql`SELECT id, customer_id, type, amount, reference FROM transactions WHERE id = ${txnId}`;
    if (!txn) { res.status(404).json({ error: 'Transaction not found' }); return; }
    const delta = txn.type === 'credit' ? -Number(txn.amount) : Number(txn.amount);
    await sql.begin(async (tx) => {
      await tx`UPDATE accounts SET
        balance = balance + ${delta},
        available_balance = available_balance + ${delta},
        ledger_balance = ledger_balance + ${delta},
        updated_at = NOW()
        WHERE customer_id = ${txn.customer_id}`;
      await tx`DELETE FROM transactions WHERE id = ${txnId}`;
    });
    await logAdminAudit(req.session.userId!, 'delete_transaction', 'success', {
      txnId, reference: txn.reference, amount: Number(txn.amount), type: txn.type,
    });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Transaction deletion failed' });
  }
});

router.post('/customers/:id/registration-date', async (req, res) => {
  const { effectiveRegistrationAt, reason } = req.body as { effectiveRegistrationAt?: string; reason?: string };
  const effectiveDate = effectiveRegistrationAt ? new Date(effectiveRegistrationAt) : new Date();
  try {
    if (!effectiveRegistrationAt || Number.isNaN(effectiveDate.getTime()) || effectiveDate > new Date()) {
      res.status(400).json({ error: 'A valid registration date that is not in the future is required' }); return;
    }
    if (!reason || reason.trim().length < 5) {
      res.status(400).json({ error: 'A reason of at least 5 characters is required' }); return;
    }
    const [customer] = await sql`UPDATE customers SET effective_registration_at = ${effectiveDate}, updated_at = NOW()
      WHERE id = ${req.params['id']} RETURNING id`;
    if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }
    await logAdminAudit(req.session.userId!, 'adjust_registration_date', 'success', {
      customerId: req.params['id'], effectiveRegistrationAt: effectiveDate.toISOString(), reason: reason.trim(),
    });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Registration date update failed' });
  }
});

router.post('/reverse', async (req, res) => {
  const { txnId } = req.body;
  try {
    const [txn] = await sql`SELECT * FROM transactions WHERE id = ${txnId}`;
    if (!txn) { res.status(404).json({ error: 'Transaction not found' }); return; }
    if (txn.status === 'reversed') { res.status(400).json({ error: 'Already reversed' }); return; }

    const ref = generateReference('REV');
    await sql.begin(async (sql) => {
      await sql`UPDATE transactions SET status = 'reversed' WHERE id = ${txnId}`;
      // Opposite credit/debit
      const reverseType = txn.type === 'debit' ? 'credit' : 'debit';
      await sql`INSERT INTO transactions (customer_id, type, amount, currency, category, reference, narration, status)
        VALUES (${txn.customer_id}, ${reverseType}, ${txn.amount}, ${txn.currency}, 'reversal', ${ref}, ${`Reversal of ${txn.reference}`}, 'completed')`;
      if (reverseType === 'credit') {
       await sql`UPDATE accounts SET
         balance = balance + ${txn.amount},
         available_balance = available_balance + ${txn.amount},
         ledger_balance = ledger_balance + ${txn.amount},
         updated_at = NOW() WHERE customer_id = ${txn.customer_id}`;
      } else {
       await sql`UPDATE accounts SET
         balance = balance - ${txn.amount},
         available_balance = available_balance - ${txn.amount},
         ledger_balance = ledger_balance - ${txn.amount},
         updated_at = NOW() WHERE customer_id = ${txn.customer_id}`;
      }
    });

    await logAdminAudit(req.session.userId!, 'reverse_transaction', 'success', { txnId });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Reversal failed' });
  }
});

router.post('/intl-review', async (req, res) => {
  const { intlId, decision, note, effectiveAt, reason } = req.body as { intlId?: string; decision?: string; note?: string; effectiveAt?: string; reason?: string };
  const adminId = req.session.userId;
  const effectiveDate = effectiveAt ? new Date(effectiveAt) : new Date();
  try {
    if (!intlId || !['approved', 'rejected'].includes(String(decision))) { res.status(400).json({ error: 'A transfer and valid decision are required' }); return; }
    if (!adminId) { res.status(401).json({ error: 'Admin session is required' }); return; }
    if (Number.isNaN(effectiveDate.getTime()) || effectiveDate > new Date()) { res.status(400).json({ error: 'Effective date must be valid and cannot be in the future' }); return; }
    if (decision === 'approved' && effectiveAt && effectiveDate.getTime() < Date.now() - 60_000 && (!reason || reason.trim().length < 5)) { res.status(400).json({ error: 'A reason of at least 5 characters is required for a backdated transfer' }); return; }
    let transfer: Record<string, unknown> | undefined;
    await sql.begin(async (sql) => {
      const [locked] = await sql`SELECT * FROM international_transfers WHERE id = ${intlId} AND status = 'pending' FOR UPDATE`;
      if (!locked) throw new Error('Pending international transfer not found');
      transfer = locked as Record<string, unknown>;
      if (decision === 'approved') {
        const [debited] = await sql`UPDATE accounts SET balance = balance - ${locked.amount_usd}, available_balance = available_balance - ${locked.amount_usd}, ledger_balance = ledger_balance - ${locked.amount_usd}, updated_at = NOW() WHERE customer_id = ${locked.customer_id} AND balance >= ${locked.amount_usd} RETURNING id`;
        if (!debited) throw new Error('Insufficient balance to approve this transfer');
      }
      await sql`UPDATE international_transfers SET status = ${decision as 'approved' | 'rejected'}, reviewed_by = ${adminId}, reviewed_at = NOW(), review_note = ${note?.trim() || null}, effective_at = ${decision === 'approved' ? effectiveDate : null}, amended_at = ${decision === 'approved' && effectiveAt ? new Date() : null}, amendment_reason = ${decision === 'approved' ? reason?.trim() || null : null} WHERE id = ${intlId}`;
    });
    if (transfer) {
      const msg = decision === 'approved'
        ? `Your international transfer to ${transfer.recipient_name} has been approved`
        : `Your international transfer to ${transfer.recipient_name} was rejected${note ? ': ' + note : ''}`;
      await sql`INSERT INTO notifications (customer_id, title, message, type)
        VALUES (${transfer.customer_id as string}, 'International Transfer Update', ${msg}, ${decision === 'approved' ? 'success' : 'error'})`;
    }
    await logAdminAudit(adminId, `intl_transfer_${decision}`, 'success', { intlId, effectiveAt: effectiveDate.toISOString(), reason: reason || null });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/reset-pin', async (req, res) => {
  const { customerId, newPinHash } = req.body;
  try {
    await sql`UPDATE customers SET pin_hash = ${newPinHash}, updated_at = NOW() WHERE id = ${customerId}`;
    await sql`INSERT INTO notifications (customer_id, title, message, type)
      VALUES (${customerId}, 'PIN Reset', 'Your transaction PIN has been reset by an administrator.', 'info')`;
    await logAdminAudit(req.session.userId!, 'reset_pin', 'success', { customerId });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.post('/reset-password', async (req, res) => {
  const { customerId, newPassword } = req.body;
  try {
    const hash = await bcrypt.hash(newPassword, 10);
    await sql`UPDATE customers SET password_hash = ${hash}, updated_at = NOW() WHERE id = ${customerId}`;
    await sql`INSERT INTO notifications (customer_id, title, message, type)
      VALUES (${customerId}, 'Password Reset', 'Your password has been reset by an administrator.', 'info')`;
    await logAdminAudit(req.session.userId!, 'reset_password', 'success', { customerId });
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

// ── Helper ─────────────────────────────────────────────────────────────────

async function logAdminAudit(adminId: string, action: string, status: string, metadata: Record<string, unknown>) {
  const [admin] = await sql`SELECT name FROM admins WHERE id = ${adminId}`;
  await sql`INSERT INTO audit_logs (actor_type, actor_id, actor_name, action, status, metadata)
    VALUES ('admin', ${adminId}, ${admin?.name || 'Admin'}, ${action}, ${status}, ${JSON.stringify(metadata)})`;
}

export default router;
