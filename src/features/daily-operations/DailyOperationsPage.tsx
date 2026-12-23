import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarPlus, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { completePracticalLessonTx } from '@/database/transactions/operations';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { QuickLessonModal } from '@/components/scheduling/QuickLessonModal';
import { formatDate, formatTime, todayISO } from '@/lib/utils';

export function DailyOperationsPage() {
  const branchId = useAppStore((s) => s.selectedBranchId);
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [quickOpen, setQuickOpen] = useState(false);

  const lessons = useLiveQuery(() => db.practicalLessons.toArray(), []) ?? [];
  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  const waitingList = useLiveQuery(() => db.waitingList.toArray(), []) ?? [];

  const stuMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const instMap = useMemo(() => new Map(instructors.map((i) => [i.id, i])), [instructors]);
  const vehMap = useMemo(() => new Map(vehicles.map((v) => [v.id, v])), [vehicles]);

  const dayLessons = lessons
    .filter((l) => l.date === selectedDate && (branchId === 'all' || l.branchId === branchId))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const confirmed = dayLessons.filter((l) => l.status === 'Scheduled' || l.status === 'Confirmed' || l.status === 'In Progress' || l.status === 'Checked In');
  const completed = dayLessons.filter((l) => l.status === 'Completed');
  const pendingWait = waitingList.filter(
    (w) => (w.status === 'Waiting' || w.status === 'Slot Suggested') && (branchId === 'all' || w.branchId === branchId)
  );

  const handleComplete = async (lessonId: string) => {
    const res = await completePracticalLessonTx({ lessonId });
    if (!res.ok) toast.error(res.error ?? 'Could not complete lesson');
    else toast.success('Lesson completed and credit consumed.');
  };

  return (
    <div>
      <PageHeader
        title="Daily Operations Command Centre"
        description={`Coordinate unassigned requests, confirmed driving lessons and completions for ${formatDate(selectedDate)}.`}
        actions={
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-9 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-3 text-[13px]"
            />
            <Button size="sm" onClick={() => setQuickOpen(true)}>
              <CalendarPlus className="h-3.5 w-3.5" /> Assign Lesson
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Column 1: Unassigned / Waiting Requests */}
        <div className="card-surface p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-[15px] font-bold">Unassigned / Waiting</h2>
            <StatusBadge label={`${pendingWait.length}`} tone="amber" dot={false} />
          </div>
          <div className="space-y-2.5 flex-1">
            {pendingWait.length === 0 ? (
              <p className="text-[12.5px] text-[var(--text-muted)] py-6 text-center">All requests assigned.</p>
            ) : (
              pendingWait.map((w) => (
                <div key={w.id} className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[13px]">{stuMap.get(w.studentId)?.name ?? 'Student'}</span>
                    <StatusBadge label={w.priority} />
                  </div>
                  <p className="mt-1 text-[11.5px] text-[var(--text-secondary)]">
                    {w.preferredVehicleCategory} · {w.preferredTimeFrom}–{w.preferredTimeTo}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 w-full"
                    onClick={() => setQuickOpen(true)}
                  >
                    Assign Slot
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 2: Confirmed Lessons */}
        <div className="card-surface p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-[15px] font-bold">Confirmed & In Progress</h2>
            <StatusBadge label={`${confirmed.length}`} tone="teal" dot={false} />
          </div>
          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {confirmed.length === 0 ? (
              <p className="text-[12.5px] text-[var(--text-muted)] py-6 text-center">No active lessons on this date.</p>
            ) : (
              confirmed.map((l) => (
                <div key={l.id} className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] font-semibold text-[#087F8C] dark:text-[#70D6DC] flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {formatTime(l.startTime)}
                    </span>
                    <StatusBadge label={l.status} />
                  </div>
                  <div className="mt-1 font-semibold text-[13px]">{stuMap.get(l.studentId)?.name ?? 'Student'}</div>
                  <div className="text-[11.5px] text-[var(--text-secondary)]">
                    {instMap.get(l.instructorId)?.name ?? '—'} · <span className="font-mono">{vehMap.get(l.vehicleId)?.vehicleCode ?? '—'}</span>
                  </div>
                  <Button variant="secondary" size="sm" className="mt-2.5 w-full" onClick={() => handleComplete(l.id)}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Column 3: Completed Lessons */}
        <div className="card-surface p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-[15px] font-bold">Completed Lessons</h2>
            <StatusBadge label={`${completed.length}`} tone="green" dot={false} />
          </div>
          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {completed.length === 0 ? (
              <p className="text-[12.5px] text-[var(--text-muted)] py-6 text-center">No completed lessons yet.</p>
            ) : (
              completed.map((l) => (
                <div key={l.id} className="rounded-lg border border-[#23834F]/25 bg-[#23834F]/5 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11.5px] text-[var(--text-secondary)]">{formatTime(l.startTime)}</span>
                    <StatusBadge label="Completed" />
                  </div>
                  <div className="mt-1 font-semibold text-[13px]">{stuMap.get(l.studentId)?.name ?? 'Student'}</div>
                  <div className="text-[11.5px] text-[var(--text-secondary)]">
                    {instMap.get(l.instructorId)?.name ?? '—'} · {vehMap.get(l.vehicleId)?.vehicleCode ?? '—'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <QuickLessonModal open={quickOpen} onOpenChange={setQuickOpen} defaultDate={selectedDate} />
    </div>
  );
}
