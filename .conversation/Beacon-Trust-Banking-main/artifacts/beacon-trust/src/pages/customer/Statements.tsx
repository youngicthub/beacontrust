import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Printer, Filter, Calendar, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonRow } from '@/components/ui/Skeleton';
import { useAccount, useTransactions } from '@/hooks/useCustomerData';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { bankingApi } from '@/lib/api';
import { formatCurrency, formatDate, formatTime, downloadCSV, printHTML, cn } from '@/lib/utils';
import type { Customer, Transaction } from '@/types';

type Period = 'today' | '7days' | '30days' | 'this_month' | 'last_month' | 'custom';

export function StatementsPage() {
  const { user } = useAuth();
  const { data: account } = useAccount();
  const { data: transactions = [], isLoading } = useTransactions(500);
  const toast = useToast();
  const customer = user?.profile as Customer | null;
  const [period, setPeriod] = useState<Period>('30days');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const isNotActive = customer?.status !== 'active';
  const transactionDate = (t: Transaction) => new Date(t.effective_at || t.created_at);

  const { filtered, openingBalance, closingBalance } = useMemo(() => {
    const now = new Date();
    let from: Date;
    let to = now;

    switch (period) {
      case 'today': from = new Date(now.setHours(0, 0, 0, 0)); break;
      case '7days': from = new Date(); from.setDate(from.getDate() - 7); break;
      case '30days': from = new Date(); from.setDate(from.getDate() - 30); break;
      case 'this_month': from = new Date(now.getFullYear(), now.getMonth(), 1); break;
      case 'last_month': from = new Date(now.getFullYear(), now.getMonth() - 1, 1); to = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59); break;
      case 'custom': from = fromDate ? new Date(fromDate) : new Date(0); to = toDate ? new Date(toDate + 'T23:59:59') : now; break;
      default: from = new Date(0);
    }

    let result = transactions.filter((t) => {
      const td = transactionDate(t);
      return td >= from && td <= to;
    });

    if (typeFilter !== 'all') {
      result = result.filter((t) => t.type === typeFilter);
    }

    const allBefore = transactions
      .filter((t) => transactionDate(t) < from)
      .sort((a, b) => transactionDate(a).getTime() - transactionDate(b).getTime());
    const opening = allBefore.length > 0 ? Number(allBefore[allBefore.length - 1].running_balance) : 0;

    const sorted = [...result].sort((a, b) => transactionDate(b).getTime() - transactionDate(a).getTime());
    const closing = sorted.length > 0 ? Number(sorted[0].running_balance) : opening;

    return { filtered: sorted, openingBalance: opening, closingBalance: closing };
  }, [transactions, period, fromDate, toDate, typeFilter]);

  const totalCredits = filtered.filter((t) => t.type === 'credit').reduce((s, t) => s + Number(t.amount), 0);
  const totalDebits = filtered.filter((t) => t.type === 'debit').reduce((s, t) => s + Number(t.amount), 0);

  const exportCSV = () => {
    if (filtered.length === 0) { toast.warning('No data', 'No transactions to export'); return; }
    const rows = filtered.map((t) => ({
      Date: formatDate(t.effective_at || t.created_at),
      Time: formatTime(t.effective_at || t.created_at),
      Reference: t.reference,
      Narration: t.narration || '',
      Type: t.type,
      Category: t.category,
      Credit: t.type === 'credit' ? t.amount : '',
      Debit: t.type === 'debit' ? t.amount : '',
      Charges: t.charges,
      Balance: t.running_balance || '',
      Status: t.status,
    }));
    downloadCSV(`beacon-statement-${period}.csv`, rows);
    bankingApi.logAudit('statement_download', 'success', { format: 'csv', period }, 'customer').catch(() => {});
    toast.success('Exported', 'Statement downloaded as CSV');
  };

  const exportPDF = () => {
    if (filtered.length === 0) { toast.warning('No data', 'No transactions to export'); return; }
    const html = generateStatementHTML(filtered, customer, account, period, openingBalance, closingBalance, totalCredits, totalDebits);
    printHTML(html);
    bankingApi.logAudit('statement_download', 'success', { format: 'pdf', period }, 'customer').catch(() => {});
  };

  const printStatement = () => {
    exportPDF();
  };

  if (isNotActive) {
    return (
      <Card className="p-8">
        <EmptyState icon={<FileText className="h-6 w-6" />} title="Statements unavailable" description="Your account must be active to generate statements." />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Statement of Account</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Generate, export, and print your bank statements.</p>
      </div>

      {/* Filters */}
      <Card className="p-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Select label="Period" value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
            <option value="today">Today</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="this_month">Current Month</option>
            <option value="last_month">Previous Month</option>
            <option value="custom">Custom Range</option>
          </Select>
          {period === 'custom' && (
            <>
              <div>
                <label className="label">From Date</label>
                <input type="date" className="input" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
              </div>
              <div>
                <label className="label">To Date</label>
                <input type="date" className="input" value={toDate} onChange={(e) => setToDate(e.target.value)} />
              </div>
            </>
          )}
          <Select label="Type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">All Transactions</option>
            <option value="credit">Credits Only</option>
            <option value="debit">Debits Only</option>
          </Select>
          <div className="flex items-end gap-2">
            <Button variant="secondary" size="sm" fullWidth leftIcon={<Download className="h-4 w-4" />} onClick={exportCSV}>CSV</Button>
            <Button variant="secondary" size="sm" fullWidth leftIcon={<Printer className="h-4 w-4" />} onClick={printStatement}>Print</Button>
          </div>
        </div>
      </Card>

      {/* Summary cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <p className="text-xs text-slate-500">Opening Balance</p>
          <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">{formatCurrency(openingBalance)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-slate-500">Total Credits</p>
          <p className="mt-1 font-display text-xl font-bold text-success-600">{formatCurrency(totalCredits)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-slate-500">Total Debits</p>
          <p className="mt-1 font-display text-xl font-bold text-danger-600">{formatCurrency(totalDebits)}</p>
        </Card>
      </div>

      {/* Transactions table */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Transactions</h3>
          <span className="text-xs text-slate-500">{filtered.length} records</span>
        </div>
        {isLoading ? (
          <div className="space-y-3">{[...Array(6)].map((_, i) => <SkeletonRow key={i} />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={<FileText className="h-6 w-6" />} title="No transactions" description="No transactions found for the selected period." />
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-left text-xs text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-2 font-medium">Date</th>
                  <th className="py-3 px-2 font-medium">Reference</th>
                  <th className="py-3 px-2 font-medium">Narration</th>
                  <th className="py-3 px-2 font-medium text-right">Credit</th>
                  <th className="py-3 px-2 font-medium text-right">Debit</th>
                  <th className="py-3 px-2 font-medium text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-2 whitespace-nowrap">
                      <p className="text-slate-900 dark:text-white">{formatDate(t.effective_at || t.created_at)}</p>
                      <p className="text-xs text-slate-400">{formatTime(t.effective_at || t.created_at)}</p>
                    </td>
                    <td className="py-3 px-2 font-mono text-xs text-slate-500">{t.reference}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', t.type === 'credit' ? 'bg-success-50 dark:bg-success-700/20 text-success-600' : 'bg-danger-50 dark:bg-danger-700/20 text-danger-600')}>
                          {t.type === 'credit' ? <ArrowDownLeft className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                        </span>
                        <span className="text-slate-700 dark:text-slate-200">{t.narration || t.category}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right font-medium text-success-600">{t.type === 'credit' ? formatCurrency(t.amount) : '—'}</td>
                    <td className="py-3 px-2 text-right font-medium text-slate-900 dark:text-white">{t.type === 'debit' ? formatCurrency(t.amount) : '—'}</td>
                    <td className="py-3 px-2 text-right font-semibold text-slate-900 dark:text-white">{formatCurrency(t.running_balance || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function generateStatementHTML(
  txns: Transaction[], customer: Customer | null, account: { account_number: string } | null | undefined,
  period: string, opening: number, closing: number, totalCredits: number, totalDebits: number
) {
  const rows = txns.map((t) => `
    <tr>
      <td>${formatDate(t.effective_at || t.created_at)}</td>
      <td>${formatTime(t.effective_at || t.created_at)}</td>
      <td>${t.reference}</td>
      <td>${t.narration || t.category}</td>
      <td style="text-align:right;color:#10B981">${t.type === 'credit' ? formatCurrency(t.amount) : ''}</td>
      <td style="text-align:right;color:#EF4444">${t.type === 'debit' ? formatCurrency(t.amount) : ''}</td>
      <td style="text-align:right">${formatCurrency(t.running_balance || 0)}</td>
    </tr>
  `).join('');

  return `
    <html><head><title>Bank Statement - ${account?.account_number || ''}</title>
    <style>
      body { font-family: Arial, sans-serif; max-width: 900px; margin: 30px auto; padding: 20px; color: #1e293b; }
      .header { display: flex; justify-content: space-between; border-bottom: 3px solid #0284c7; padding-bottom: 20px; }
      .logo { font-size: 28px; font-weight: bold; color: #0284c7; }
      .info { text-align: right; font-size: 13px; }
      .customer { margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 8px; }
      .summary { display: flex; gap: 20px; margin: 20px 0; }
      .summary div { flex: 1; padding: 10px; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center; }
      table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
      th { background: #0284c7; color: white; padding: 10px; text-align: left; }
      td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
      .footer { margin-top: 30px; text-align: center; font-size: 11px; color: #94a3b8; }
    </style></head><body>
    <div class="header">
      <div><div class="logo">Beacon Trust</div><p style="font-size:12px;color:#64748b">Modern Digital Banking</p></div>
      <div class="info">
        <p><strong>Statement of Account</strong></p>
        <p>Period: ${period.replace('_', ' ').toUpperCase()}</p>
        <p>Generated: ${formatDate(new Date(), true)}</p>
      </div>
    </div>
    <div class="customer">
      <p><strong>${customer?.first_name} ${customer?.last_name}</strong></p>
      <p>Account Number: ${account?.account_number || '—'} | Customer ID: ${customer?.customer_id || '—'}</p>
    </div>
    <div class="summary">
      <div><span style="font-size:11px;color:#64748b">Opening Balance</span><br><strong>${formatCurrency(opening)}</strong></div>
      <div><span style="font-size:11px;color:#64748b">Total Credits</span><br><strong style="color:#10B981">${formatCurrency(totalCredits)}</strong></div>
      <div><span style="font-size:11px;color:#64748b">Total Debits</span><br><strong style="color:#EF4444">${formatCurrency(totalDebits)}</strong></div>
      <div><span style="font-size:11px;color:#64748b">Closing Balance</span><br><strong>${formatCurrency(closing)}</strong></div>
    </div>
    <table>
      <thead><tr><th>Date</th><th>Time</th><th>Reference</th><th>Narration</th><th style="text-align:right">Credit</th><th style="text-align:right">Debit</th><th style="text-align:right">Balance</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="footer">This is a computer generated statement. Beacon Trust is an internationally regulated banking institution.</div>
    </body></html>
  `;
}
