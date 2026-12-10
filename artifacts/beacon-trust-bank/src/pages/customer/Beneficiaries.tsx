import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Search, Star, Trash2, Edit2, X, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '@/components/ui/AppCard';
import { Button } from '@/components/ui/AppButton';
import { Input, Select } from '@/components/ui/AppInput';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonRow } from '@/components/ui/AppSkeleton';
import { useBeneficiaries } from '@/hooks/useCustomerData';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/apiClient';
import { cn } from '@/lib/utils';

const schema = z.object({
  nickname: z.string().min(1, 'Enter a nickname'),
  accountNumber: z.string().length(10, 'Enter a 10-digit account number'),
  bankName: z.string().optional(),
  beneficiaryType: z.enum(['internal', 'external', 'international']),
});

type FormData = z.infer<typeof schema>;

export function BeneficiariesPage() {
  const { data: beneficiaries = [], isLoading } = useBeneficiaries();
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const filtered = beneficiaries.filter((b) =>
    b.nickname.toLowerCase().includes(search.toLowerCase()) ||
    b.account_number.includes(search)
  );

  const onSubmit = async (data: FormData) => {
    try {
      const bankName = data.beneficiaryType === 'internal' ? 'Beacon Trust' : (data.bankName || null);
      if (editing) {
        await api.patch(`/customer/beneficiaries/${editing}`, {
          nickname: data.nickname,
          accountNumber: data.accountNumber,
          bankName,
        });
        toast.success('Beneficiary updated');
      } else {
        await api.post('/customer/beneficiaries', {
          nickname: data.nickname,
          accountNumber: data.accountNumber,
          bankName,
          beneficiaryType: data.beneficiaryType,
        });
        toast.success('Beneficiary added');
      }
      queryClient.invalidateQueries({ queryKey: ['customer-beneficiaries'] });
      setModalOpen(false);
      setEditing(null);
      reset();
    } catch (err) {
      toast.error('Failed', (err as Error).message);
    }
  };

  const toggleFavorite = async (id: string, current: boolean) => {
    try {
      await api.patch(`/customer/beneficiaries/${id}/favorite`, { isFavorite: !current });
      queryClient.invalidateQueries({ queryKey: ['customer-beneficiaries'] });
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/customer/beneficiaries/${deleteId}`);
      toast.success('Beneficiary deleted');
      queryClient.invalidateQueries({ queryKey: ['customer-beneficiaries'] });
    } catch { toast.error('Failed'); }
  };

  const openEdit = (b: typeof beneficiaries[0]) => {
    setEditing(b.id);
    reset({ nickname: b.nickname, accountNumber: b.account_number, bankName: b.bank_name || '', beneficiaryType: b.beneficiary_type });
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Beneficiaries</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{beneficiaries.length} saved</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => { setEditing(null); reset(); setModalOpen(true); }}>Add Beneficiary</Button>
      </div>

      <Input placeholder="Search beneficiaries…" leftIcon={<Search className="h-4 w-4" />} value={search} onChange={(e) => setSearch(e.target.value)} />

      {isLoading ? (
        <Card className="p-5"><div className="space-y-3">{[...Array(4)].map((_, i) => <SkeletonRow key={i} />)}</div></Card>
      ) : filtered.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title={search ? 'No matches' : 'No beneficiaries yet'}
            description={search ? 'Try a different search term.' : 'Add beneficiaries to make transfers faster.'}
            action={!search && <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>Add Beneficiary</Button>}
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.03 }}>
                <Card className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 dark:bg-brand-900/40 text-brand-600">
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">{b.nickname}</p>
                      <p className="text-xs text-slate-500 font-mono">{b.account_number}</p>
                      {b.bank_name && <p className="text-xs text-slate-400 mt-0.5">{b.bank_name}</p>}
                    </div>
                    <button onClick={() => toggleFavorite(b.id, b.is_favorite)} className={cn('p-1 rounded-lg transition-colors', b.is_favorite ? 'text-warning-500' : 'text-slate-300 hover:text-warning-500')}>
                      <Star className={cn('h-4 w-4', b.is_favorite && 'fill-current')} />
                    </button>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button variant="ghost" size="sm" leftIcon={<Edit2 className="h-3.5 w-3.5" />} onClick={() => openEdit(b)}>Edit</Button>
                    <Button variant="ghost" size="sm" className="text-danger-600 hover:bg-danger-50" leftIcon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteId(b.id)}>Delete</Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); }} title={editing ? 'Edit Beneficiary' : 'Add Beneficiary'} size="sm">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Nickname" placeholder="e.g. Mom, John" error={errors.nickname?.message} {...register('nickname')} />
          {!editing && (
            <Select label="Type" defaultValue="internal" {...register('beneficiaryType')}>
              <option value="internal">Beacon Trust (Internal)</option>
              <option value="external">Other Bank (Local)</option>
              <option value="international">International</option>
            </Select>
          )}
          <Input label="Account Number" placeholder="10-digit account number" error={errors.accountNumber?.message} {...register('accountNumber')} />
          {(['external', 'international'] as const).some((t) => t === (editing ? 'external' : 'internal')) && (
            <Input label="Bank Name" placeholder="Bank name" {...register('bankName')} />
          )}
          <Button type="submit" fullWidth>{editing ? <><Check className="h-4 w-4" /> Save Changes</> : <><Plus className="h-4 w-4" /> Add Beneficiary</>}</Button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete beneficiary?"
        message="This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
