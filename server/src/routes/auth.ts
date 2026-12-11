/// <reference path="../types/session.d.ts" />
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { sql, generateAccountNumber } from '../lib/db.js';
import { requireAuth } from '../middlewares/auth.js';
import { signToken } from '../lib/jwt.js';

const router = Router();

// PATCH /api/auth/change-password
router.patch('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body as { currentPassword: string; newPassword: string };
  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'currentPassword and newPassword are required' }); return;
  }
  try {
    const role = req.session.role;
    if (role === 'admin') {
      const [admin] = await sql`SELECT * FROM admins WHERE id = ${req.session.userId!}`;
      if (!admin) { res.status(404).json({ error: 'Admin not found' }); return; }
      const ok = await bcrypt.compare(currentPassword, admin.password_hash);
      if (!ok) { res.status(400).json({ error: 'Current password is incorrect' }); return; }
      const hash = await bcrypt.hash(newPassword, 10);
      await sql`UPDATE admins SET password_hash = ${hash} WHERE id = ${req.session.userId!}`;
    } else {
      const [customer] = await sql`SELECT * FROM customers WHERE id = ${req.session.userId!}`;
      if (!customer) { res.status(404).json({ error: 'Account not found' }); return; }
      const ok = await bcrypt.compare(currentPassword, customer.password_hash);
      if (!ok) { res.status(400).json({ error: 'Current password is incorrect' }); return; }
      const hash = await bcrypt.hash(newPassword, 10);
      await sql`UPDATE customers SET password_hash = ${hash}, updated_at = NOW() WHERE id = ${req.session.userId!}`;
    }
    res.json({ success: true });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to change password' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const {
    username, email: rawEmail, password, firstName, lastName, middleName,
    phoneNumber, gender, dateOfBirth, nationality,
    residentialAddress, occupation, pinHash,
  } = req.body as Record<string, string>;

  if (!username || !password || !firstName || !lastName || !rawEmail) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  const email = rawEmail.toLowerCase().trim();

  try {
    // Check for existing username or email
    const [existing] = await sql`SELECT id, username, email FROM customers WHERE username = ${username.toLowerCase().trim()} OR email = ${email} LIMIT 1`;
    if (existing) {
      if (existing.username === username.toLowerCase().trim()) {
        res.status(409).json({ error: 'Username already taken' });
      } else {
        res.status(409).json({ error: 'Email already registered' });
      }
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const accountNumber = generateAccountNumber();

    // Register with status='active' immediately — no email verification or
    // manual admin approval required for basic registration.
    const [customer] = await sql`
      INSERT INTO customers (
        username, email, password_hash, first_name, last_name, middle_name,
        phone_number, gender, date_of_birth, nationality, residential_address,
        occupation, account_number, pin_hash, status, login_enabled, approved_at, effective_registration_at
      ) VALUES (
        ${username.toLowerCase().trim()}, ${email}, ${passwordHash},
        ${firstName}, ${lastName}, ${middleName || null},
        ${phoneNumber || null}, ${gender || null}, ${dateOfBirth || null},
        ${nationality || null}, ${residentialAddress || null},
        ${occupation || null}, ${accountNumber}, ${pinHash || null},
         'active', true, NOW(), NOW()
      ) RETURNING *
    `;

    // Automatically create a bank account so the dashboard works right away.
    await sql`
      INSERT INTO accounts (customer_id, balance, currency, type, available_balance, ledger_balance, savings_balance, account_type, status, account_number)
      VALUES (${customer.id}, 0, 'USD', 'savings', 0, 0, 0, 'savings', 'active', ${accountNumber})
    `;

    // Welcome notification
    await sql`
      INSERT INTO notifications (customer_id, title, message, type)
      VALUES (${customer.id}, 'Welcome to Beacon Trust!', ${`Hi ${firstName}, your account has been created successfully. Your account number is ${accountNumber}.`}, 'info')
    `;

    req.session.userId = customer.id;
    req.session.role = 'customer';

    const token = signToken({ userId: customer.id, role: 'customer' });
    res.json({ success: true, token, user: sanitizeCustomer(customer) });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Registration failed';
    if (msg.includes('duplicate') || msg.includes('unique')) {
      res.status(409).json({ error: 'Username or account number already exists' });
    } else {
      res.status(500).json({ error: msg });
    }
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { identifier, password } = req.body as { identifier: string; password: string };
  if (!identifier || !password) {
    res.status(400).json({ error: 'Identifier and password are required' });
    return;
  }

  const id = identifier.trim().toLowerCase();

  try {
    // Check admin — look up dynamically in admins table
    // Support bare 'admin' shorthand (returns first admin), or a full email match
    const isAdminAttempt = id === 'admin' || id.includes('@');
    if (isAdminAttempt) {
      const adminRows = id === 'admin'
        ? await sql`SELECT * FROM admins ORDER BY created_at LIMIT 1`
        : await sql`SELECT * FROM admins WHERE email = ${id} LIMIT 1`;
      const admin = adminRows[0];
      if (admin) {
        const ok = await bcrypt.compare(password, admin.password_hash);
        if (!ok) { res.status(401).json({ error: 'Invalid credentials' }); return; }
        req.session.userId = admin.id;
        req.session.role = 'admin';
        const adminToken = signToken({ userId: admin.id, role: 'admin' });
        res.json({ success: true, token: adminToken, user: { id: admin.id, email: admin.email, role: 'admin', profile: sanitizeAdmin(admin) } });
        return;
      }
      // If no admin matched, fall through to customer lookup
    }

    // Find customer by username, account number, or email
    const [customer] = await sql`
      SELECT * FROM customers
      WHERE username = ${id}
         OR account_number = ${id}
         OR email = ${id}
      LIMIT 1
    `;

    if (!customer) { res.status(401).json({ error: 'Account not found' }); return; }
    if (!customer.login_enabled) { res.status(403).json({ error: 'Your account access has been disabled. Contact support.' }); return; }

    const ok = await bcrypt.compare(password, customer.password_hash);
    if (!ok) { res.status(401).json({ error: 'Incorrect password' }); return; }

    req.session.userId = customer.id;
    req.session.role = 'customer';
    const customerToken = signToken({ userId: customer.id, role: 'customer' });
    res.json({ success: true, token: customerToken, user: { id: customer.id, email: customer.email, role: 'customer', profile: sanitizeCustomer(customer) } });
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Login failed' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  const { userId, role } = req.session;
  try {
    if (role === 'admin') {
      const [admin] = await sql`SELECT * FROM admins WHERE id = ${userId!} LIMIT 1`;
      if (!admin) { res.status(404).json({ error: 'Not found' }); return; }
      res.json({ id: admin.id, email: admin.email, role: 'admin', profile: sanitizeAdmin(admin) });
    } else {
      const [customer] = await sql`SELECT * FROM customers WHERE id = ${userId!} LIMIT 1`;
      if (!customer) { res.status(404).json({ error: 'Not found' }); return; }
      res.json({ id: customer.id, email: customer.email, role: 'customer', profile: sanitizeCustomer(customer) });
    }
  } catch (err: unknown) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error' });
  }
});

function sanitizeCustomer(c: Record<string, unknown>) {
  const { password_hash: _, ...rest } = c;
  return { ...rest, user_id: rest.id }; // expose user_id = id for frontend compat
}

function sanitizeAdmin(a: Record<string, unknown>) {
  const { password_hash: _, ...rest } = a;
  return {
    ...rest,
    user_id: rest.id,
    // Aliases expected by the frontend Admin type
    full_name: rest.name,
    username: rest.email,
    role: 'admin',
    is_active: true,
    last_login_at: null,
  };
}

export default router;
