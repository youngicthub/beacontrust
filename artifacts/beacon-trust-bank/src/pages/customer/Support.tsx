import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HelpCircle, Plus, MessageSquare, CheckCircle2, Clock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '@/components/ui/AppCard';
import { Button } from '@/components/ui/AppButton';
import { Input, Select, Textarea } from '@/components/ui/AppInput';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { TicketStatusBadge } from '@/components/ui/AppBadge';
import { useSupportTickets } from '@/hooks/useCustomerData';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/apiClient';
import { formatDate } from '@/lib/utils';

const schema = z.object({
  subject: z.string().min(3, 'Enter a subject'),
  category: z.string().min(1, 'Select a category'),
  priority: z.string().min(1, 'Select priority'),
  message: z.string().min(10, 'Enter at least 10 characters'),
});

type FormData = z.infer<typeof schema>;

export function SupportPage() {
  const { data: tickets = [], isLoading } = useSupportTickets();
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      await api.post('/customer/support-tickets', {
        subject: data.subject,
        message: data.message,
        category: data.category,
        priority: data.priority,
      });
      toast.success('Ticket created', 'Our team will respond shortly');
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      setModalOpen(false);
      reset();
    } catch (err) {
      toast.error('Failed', (err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Support</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tickets.length} tickets</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>New Ticket</Button>
      </div>

      {isLoading ? (
        <Card className="p-5"><div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />)}</div></Card>
      ) : tickets.length === 0 ? (
        <Card className="p-8">
          <EmptyState
            icon={<HelpCircle className="h-6 w-6" />}
            title="No support tickets"
            description="Need help? Create a ticket and our team will assist you."
            action={<Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>New Ticket</Button>}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {tickets.map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-900 dark:text-white">{t.subject}</h3>
                      <TicketStatusBadge status={t.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{t.message}</p>
                    <div className="mt-3 flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDate(t.created_at)}</span>
                      <span className="capitalize">{t.category}</span>
                      <span className="capitalize">{t.priority} priority</span>
                    </div>
                  </div>
                </div>
                {t.reply && (
                  <div className="mt-3 p-3 rounded-xl bg-brand-50 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-800">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle2 className="h-4 w-4 text-success-600" />
                      <span className="text-xs font-semibold text-brand-700 dark:text-brand-300">Support Response</span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{t.reply}</p>
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Support Ticket" size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Subject" placeholder="Brief description of your issue" error={errors.subject?.message} {...register('subject')} />
          <div className="grid sm:grid-cols-2 gap-4">
            <Select label="Category" defaultValue="" error={errors.category?.message} {...register('category')}>
              <option value="" disabled>Select category</option>
              <option value="account">Account Issue</option>
              <option value="transaction">Transaction Problem</option>
              <option value="card">Card Issue</option>
              <option value="transfer">Transfer Issue</option>
              <option value="general">General Inquiry</option>
            </Select>
            <Select label="Priority" defaultValue="normal" error={errors.priority?.message} {...register('priority')}>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
          </div>
          <Textarea label="Message" placeholder="Describe your issue in detail" error={errors.message?.message} {...register('message')} />
          <Button type="submit" fullWidth loading={submitting} leftIcon={<MessageSquare className="h-4 w-4" />}>Submit Ticket</Button>
        </form>
      </Modal>
    </div>
  );
}
