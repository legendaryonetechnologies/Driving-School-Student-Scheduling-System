import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate } from '@/lib/utils';

export function NotificationsPage() {
  const navigate = useNavigate();
  const notifications = useLiveQuery(() => db.notifications.toArray(), []) ?? [];
  const active = useMemo(
    () => notifications.filter((n) => !n.dismissed).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [notifications]
  );

  const markAllRead = async () => {
    await Promise.all(active.filter((n) => !n.read).map((n) => db.notifications.update(n.id, { read: true })));
    toast.success('All notifications marked as read.');
  };

  return (
    <div>
      <PageHeader
        title="Notification Centre"
        description="Local operational alerts for maintenance blocks, rescheduling requests, overdue instalments and scheduling updates."
        actions={
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
          </Button>
        }
      />

      <div className="space-y-2.5 max-w-4xl">
        {active.length === 0 ? (
          <div className="card-surface p-10 text-center text-[var(--text-muted)] text-[13px]">
            No active notifications.
          </div>
        ) : (
          active.map((n) => (
            <div
              key={n.id}
              className={`card-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${!n.read ? 'border-l-4 border-l-[#087F8C]' : 'opacity-80'}`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <Bell className="h-4 w-4 text-[#087F8C] mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[13.5px]">{n.title}</span>
                    <StatusBadge label={n.priority} />
                    <span className="text-[11px] text-[var(--text-muted)]">{formatDate(n.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">{n.message}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {n.linkTo && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await db.notifications.update(n.id, { read: true });
                      navigate(n.linkTo!);
                    }}
                  >
                    Open
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => db.notifications.update(n.id, { dismissed: true })}
                  aria-label="Dismiss notification"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
