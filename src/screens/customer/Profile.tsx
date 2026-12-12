import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { User, Save, Shield } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/AppButton';
import { Input, Select } from '@/components/ui/AppInput';
import { Avatar } from '@/components/ui/Avatar';
import { useCustomerProfile } from '@/hooks/useCustomerData';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/apiClient';
import { formatDate, cn } from '@/lib/utils';
import type { Customer } from '@/types';

export function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const { data: profile, isLoading } = useCustomerProfile();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      firstName: profile?.first_name || '',
      lastName: profile?.last_name || '',
      middleName: profile?.middle_name || '',
      phoneNumber: profile?.phone_number || '',
      gender: profile?.gender || '',
      dateOfBirth: profile?.date_of_birth || '',
      nationality: profile?.nationality || '',
      residentialAddress: profile?.residential_address || '',
      occupation: profile?.occupation || '',
    },
  });

  // Reset form when profile loads
  if (profile && !editing) {
    const current = {
      firstName: profile.first_name, lastName: profile.last_name, middleName: profile.middle_name || '',
      phoneNumber: profile.phone_number || '', gender: profile.gender || '',
      dateOfBirth: profile.date_of_birth || '', nationality: profile.nationality || '',
      residentialAddress: profile.residential_address || '', occupation: profile.occupation || '',
    };
    // Only reset if values differ to avoid infinite loops
  }

  // Prefer the freshly fetched profile so admin changes, including a
  // backdated registration date, appear without requiring a new login.
  const customer = profile || (user?.profile as Customer);

  const onSave = async (data: Record<string, string>) => {
    setSaving(true);
    try {
      await api.patch('/customer/profile', {
        firstName: data.firstName,
        lastName: data.lastName,
        middleName: data.middleName || null,
        phoneNumber: data.phoneNumber,
        gender: data.gender || null,
        dateOfBirth: data.dateOfBirth || null,
        nationality: data.nationality,
        residentialAddress: data.residentialAddress,
        occupation: data.occupation,
      });
      await refreshProfile();
      queryClient.invalidateQueries({ queryKey: ['customer-profile'] });
      toast.success('Profile updated', 'Your changes have been saved');
      setEditing(false);
    } catch (err) {
      toast.error('Update failed', (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <div className="space-y-4">{[...Array(3)].map((_, i) => <Card key={i} className="h-32 animate-pulse">&nbsp;</Card>)}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">My Profile</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">View and update your personal information</p>
      </div>

      {/* Profile header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            {customer && <Avatar firstName={customer.first_name} lastName={customer.last_name} size="xl" src={customer.avatar_url} />}
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">{customer?.first_name} {customer?.last_name}</h3>
              <p className="text-sm text-slate-500">@{customer?.username}</p>
              {customer?.customer_id && <p className="text-xs text-slate-400 mt-1">Customer ID: {customer.customer_id}</p>}
              <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-3 text-xs text-slate-500">
                <span>Member since {formatDate(customer?.effective_registration_at || customer?.created_at || new Date())}</span>
                {customer?.occupation && <span>· {customer.occupation}</span>}
              </div>
            </div>
            <Button variant={editing ? 'secondary' : 'primary'} leftIcon={editing ? <Shield className="h-4 w-4" /> : <User className="h-4 w-4" />} onClick={() => { setEditing(!editing); if (!editing) reset({ firstName: customer?.first_name, lastName: customer?.last_name, middleName: customer?.middle_name || '', phoneNumber: customer?.phone_number || '', gender: customer?.gender || '', dateOfBirth: customer?.date_of_birth || '', nationality: customer?.nationality || '', residentialAddress: customer?.residential_address || '', occupation: customer?.occupation || '' }); }}>
              {editing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Personal information */}
      <Card className="p-6">
        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-4">Personal Information</h3>
        {editing ? (
          <form onSubmit={handleSubmit(onSave)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="First Name" {...register('firstName')} />
              <Input label="Last Name" {...register('lastName')} />
            </div>
            <Input label="Middle Name (Optional)" {...register('middleName')} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Phone Number" {...register('phoneNumber')} />
              <Select label="Gender" {...register('gender')}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Select>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Date of Birth" type="date" {...register('dateOfBirth')} />
              <Input label="Nationality" {...register('nationality')} />
            </div>
            <Input label="Residential Address" {...register('residentialAddress')} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Occupation" {...register('occupation')} />
            </div>
            <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>Save Changes</Button>
          </form>
        ) : (
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
            {[
              ['First Name', customer?.first_name],
              ['Last Name', customer?.last_name],
              ['Middle Name', customer?.middle_name || '—'],
              ['Phone Number', customer?.phone_number || '—'],
              ['Gender', customer?.gender ? customer.gender.charAt(0).toUpperCase() + customer.gender.slice(1) : '—'],
              ['Date of Birth', customer?.date_of_birth ? formatDate(customer.date_of_birth) : '—'],
              ['Nationality', customer?.nationality || '—'],
              ['Occupation', customer?.occupation || '—'],
              ['Residential Address', customer?.residential_address || '—'],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-slate-400 uppercase tracking-wider">{label}</p>
                <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">{value}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

    </div>
  );
}
