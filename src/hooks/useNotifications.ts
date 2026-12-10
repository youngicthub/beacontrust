import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/apiClient';
import type { Notification } from '@/types';

export function useNotifications() {
  const queryClient = useQueryClient();

  const query = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: () => api.get<Notification[]>('/customer/notifications'),
    refetchInterval: 30_000,
  });

  const markAsRead = async (id: string) => {
    await api.patch(`/customer/notifications/${id}/read`);
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const markAllAsRead = async () => {
    await api.patch('/customer/notifications/read-all');
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  // Transaction activity belongs in the statement, not the notification feed.
  const notifications = (query.data ?? []).filter(
    (n) => n.title !== 'Welcome to Beacon Trust!' && !['credit', 'debit'].includes(n.type as string)
  );
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return {
    ...query,
    notifications,
    unreadCount,
    markAsRead: { mutate: markAsRead },
    markAllAsRead: { mutate: markAllAsRead },
  };
}
