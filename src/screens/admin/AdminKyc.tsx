import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Check, ExternalLink, FileText, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/AppButton';
import { Textarea } from '@/components/ui/AppInput';
import { useAdminKycDocuments, type AdminKycDocument } from '@/hooks/useAdminData';
import { bankingApi } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/lib/utils';

const labels: Record<string, string> = {
  passport_photo: 'Passport photograph',
  means_of_id: 'Means of ID',
  signature: 'Signature',
};

export function AdminKycPage() {
  const [status, setStatus] = useState('pending');
  const [reviewing, setReviewing] = useState<AdminKycDocument | null>(null);
  const [decision, setDecision] = useState<'approved' | 'rejected'>('approved');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const { data: documents = [], isLoading } = useAdminKycDocuments(status);
  const toast = useToast();
  const queryClient = useQueryClient();

  const review = async () => {
    if (!reviewing) return;
    if (decision === 'rejected' && note.trim().length < 5) {
      toast.error('Reason required', 'Add a short reason before rejecting this document.');
      return;
    }
    setLoading(true);
    try {
      await bankingApi.reviewKycDocument(reviewing.id, decision, note);
      toast.success(`Document ${decision}`, 'The customer has been notified.');
      setReviewing(null);
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['admin-kyc-documents'] });
      queryClient.invalidateQueries({ queryKey: ['kyc-docs'] });
    } catch (err) {
      toast.error('Review failed', (err as Error).message);
    } finally { setLoading(false); }
  };

  return <div className="space-y-6">
    <div><h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">KYC Review</h2><p className="mt-1 text-sm text-slate-500">Verify customer identity documents before enabling withdrawals and transfers.</p></div>
    <div className="flex gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">{[['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected'], ['all', 'All']].map(([value, label]) => <button key={value} onClick={() => setStatus(value)} className={`rounded-lg px-4 py-2 text-sm font-medium ${status === value ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'}`}>{label}</button>)}</div>
    {isLoading ? <Card className="p-6 text-sm text-slate-400">Loading KYC documents…</Card> : documents.length === 0 ? <Card className="p-10 text-center"><BadgeCheck className="mx-auto h-8 w-8 text-slate-300" /><p className="mt-3 text-sm text-slate-500">No {status === 'all' ? '' : status} KYC documents.</p></Card> : <div className="grid gap-4 lg:grid-cols-2">{documents.map((doc) => <Card key={doc.id} className="p-5">
      <div className="flex items-start justify-between gap-4"><div><p className="font-semibold text-slate-900 dark:text-white">{doc.first_name} {doc.last_name}</p><p className="text-sm text-slate-500">{doc.email} · @{doc.username}</p><p className="text-xs text-slate-400 mt-1">{doc.account_number || 'No account assigned'} · Submitted {formatDate(doc.created_at)}</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">{doc.status}</span></div>
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"><div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30"><FileText className="h-5 w-5" /></div><div className="min-w-0 flex-1"><p className="text-sm font-medium text-slate-900 dark:text-white">{labels[doc.doc_type] || doc.doc_type}</p><p className="truncate text-xs text-slate-400">{doc.file_name}</p></div><a href={doc.file_url} target="_blank" rel="noreferrer" className="text-brand-600 hover:text-brand-700" aria-label="Open document"><ExternalLink className="h-4 w-4" /></a></div>
      {doc.review_note && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">{doc.review_note}</p>}
      {doc.status === 'pending' && <div className="mt-4 flex gap-2"><Button fullWidth leftIcon={<Check className="h-4 w-4" />} onClick={() => { setReviewing(doc); setDecision('approved'); }}>Approve</Button><Button fullWidth variant="secondary" className="text-danger-600" leftIcon={<X className="h-4 w-4" />} onClick={() => { setReviewing(doc); setDecision('rejected'); }}>Reject</Button></div>}
    </Card>)}</div>}
    {reviewing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"><Card className="w-full max-w-md p-6"><h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Review KYC document</h3><p className="mt-1 text-sm text-slate-500">{reviewing.first_name} {reviewing.last_name} · {labels[reviewing.doc_type]}</p><div className="mt-4 space-y-4"><div className="flex gap-2"><button className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium ${decision === 'approved' ? 'border-success-500 bg-success-50 text-success-700' : 'border-slate-200 text-slate-500'}`} onClick={() => setDecision('approved')}>Approve</button><button className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium ${decision === 'rejected' ? 'border-danger-500 bg-danger-50 text-danger-700' : 'border-slate-200 text-slate-500'}`} onClick={() => setDecision('rejected')}>Reject</button></div><Textarea label={decision === 'rejected' ? 'Reason (required)' : 'Note (optional)'} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note for the customer" /><div className="flex gap-2"><Button variant="secondary" fullWidth onClick={() => setReviewing(null)}>Cancel</Button><Button fullWidth loading={loading} onClick={review}>{decision === 'approved' ? 'Approve document' : 'Reject document'}</Button></div></div></Card></div>}
  </div>;
}
