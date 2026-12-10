import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { sql, generateReference, generateAccountNumber } from '../lib/db.js';
import { requireAdmin } from '../middlewares/auth.js';

const router = Router();
router.use(requireAdmin);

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
      rows = await sql`SELECT * FROM customers WHERE status = ${status} AND (first_name ILIKE ${s} OR last_name ILIKE ${s} OR username ILIKE ${s} OR account_number ILIKE ${s}) ORDER BY created_at DESC LIMIT 100`;
    } else if (search) {
      const s = `%${search}%`;
      rows = await sql`SELECT * FROM customers WHERE first_name ILIKE ${s} OR last_name ILIKE ${s} OR username ILIKE ${s} OR account_number ILIKE ${s} ORDER BY created_at DESC LIMIT 100`;
    } else if (status && status !== 'all') {
      rows = await sql`SELECT * FROM customers WHERE status = ${status} ORDER BY created_at DESC LIMIT 100`;
    } else {
      rows = await sql`SELECT * FROM customers ORDER BY created_at DESC LIMIT 100`;
    }
    // Strip password hashes
    res.json(rows.map((c: Record<string, unknown>) => { const { password_hash: _, ...r } = c; return { ...r, user_id: r.id }; }));
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

router.get('/customers/:id/account', async (req, res) => {
  const [acc] = await sql`SELECT * FROM accounts WHERE customer_id = ${req.params['id']}`;
  res.json(acc || null);
});

router.get('/customers/:id/detail', async (req, res) => {
  const id = req.params['id'];
  const [customer] = await sql`SELECT * FROM customers WHERE id = ${id}`;
  if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }
  const [account] = await sql`SELECT * FROM accounts WHERE customer_id = ${id}`;
  const transactions = await sql`SELECT * FROM transactions WHERE customer_id = ${id} ORDER BY COALESCE(effective_at, created_at) DESC, created_at DESC LIMIT 20`;
  const kycDocs = await sql`SELECT * FROM kyc_documents WHERE customer_id = ${id} ORDER BY created_at DESC`;
  res.json({ customer, account: account || null, transactions, kycDocs });
});

// ── Transactions ───────────────────────────────────────────────────────────

router.get('/transactions', async (req, res) => {
  const { search, type } = req.query as Record<string, string>;
  try {
    let rows;
    if (search && type && type !== 'all') {
      const s = `%${search}%`;
      rows = await sql`SELECT t.*, c.first_name, c.last_name, c.username, c.account_number FROM transactions t JOIN customers c ON t.customer_id = c.id WHERE t.type = ${type} AND (t.reference ILIKE ${s} OR t.narration ILIKE ${s}) ORDER BY t.created_at DESC LIMIT 200`;
    } else if (search) {
      const s = `%${search}%`;
      rows = await sql`SELECT t.*, c.first_name, c.last_name, c.username, c.account_number FROM transactions t JOIN customers c ON t.customer_id = c.id WHERE t.reference ILIKE ${s} OR t.narration ILIKE ${s} ORDER BY t.created_at DESC LIMIT 200`;
    } else if (type && type !== 'all') {
      rows = await sql`SELECT t.*, c.first_name, c.last_name, c.username, c.account_number FROM transactions t JOIN customers c ON t.customer_id = c.id WHERE t.type = ${type} ORDER BY t.created_at DESC LIMIT 200`;
    } else {
      rows = await sql`SELECT t.*, c.first_name, c.last_name, c.username, c.account_number FROM transactions t JOIN customers c ON t.customer_id = c.id ORDER BY t.created_at DESC LIMIT 200`;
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
               c.first_name, c.last_name, c.username, c.account_number
          FROM transactions t
          JOIN customers c ON t.customer_id = c.id
          WHERE t.status = 'pending'
          ORDER BY t.created_at DESC`,
      sql`SELECT it.id, it.customer_id, it.beneficiary_name, it.beneficiary_bank, it.swift_bic, it.iban,
               it.destination_country, it.currency, it.amount, it.amount_in_currency, it.exchange_rate,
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
// correction is a separate, visible adjustment and is fully auditable.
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
    if (adjustmentAmount > Number(txn.amount)) {
      res.status(400).json({ error: 'Adjustment cannot exceed the original transaction amount' }); return;
    }
    const reverseType = txn.type === 'credit' ? 'debit' : 'credit';
    const ref = generateReference('ADJ');
    await sql.begin(async (sql) => {
      await sql`INSERT INTO transactions
        (customer_id, type, amount, currency, category, reference, narration, status, effective_at, amended_at, amendment_reason, related_transaction_id)
        VALUES (${txn.customer_id}, ${reverseType}, ${adjustmentAmount}, ${txn.currency}, 'adjustment', ${ref},
          ${`Audited adjustment of ${txn.reference}`}, 'completed', ${effectiveDate}, NOW(), ${reason.trim()}, ${txnId})`;
      const delta = reverseType === 'credit' ? adjustmentAmount : -adjustmentAmount;
      await sql`UPDATE accounts SET
        balance = balance + ${delta},
        available_balance = available_balance + ${delta},
        ledger_balance = ledger_balance + ${delta},
        updated_at = NOW()
        WHERE customer_id = ${txn.customer_id}`;
    });
    await logAdminAudit(req.session.userId!, 'adjust_transaction', 'success', {
      txnId, amount: adjustmentAmount, reason: reason.trim(), effectiveAt: effectiveDate.toISOString(), reference: ref,
    });
    res.json({ success: true, reference: ref });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Adjustment failed' });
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
  const { intlId, decision, note } = req.body;
  try {
    await sql`UPDATE international_transfers SET status = ${decision === 'approved' ? 'approved' : 'rejected'} WHERE id = ${intlId}`;
    const [transfer] = await sql`SELECT * FROM international_transfers WHERE id = ${intlId}`;
    if (transfer) {
      const msg = decision === 'approved'
        ? `Your international transfer to ${transfer.recipient_name} has been approved`
        : `Your international transfer to ${transfer.recipient_name} was rejected${note ? ': ' + note : ''}`;
      await sql`INSERT INTO notifications (customer_id, title, message, type)
        VALUES (${transfer.customer_id}, 'International Transfer Update', ${msg}, ${decision === 'approved' ? 'success' : 'error'})`;
    }
    await logAdminAudit(req.session.userId!, `intl_transfer_${decision}`, 'success', { intlId });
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
