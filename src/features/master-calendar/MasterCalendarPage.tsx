import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarPlus, ChevronLeft, ChevronRight, UserCheck, CarFront, List } from 'lucide-react';
import { addDays, format, parseISO, subDays } from 'date-fns';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { QuickLessonModal } from '@/components/scheduling/QuickLessonModal';
import { cn, formatDate, formatTime, todayISO } from '@/lib/utils';

const TIME_SLOTS = ['07:00', '08:30', '10:00', '11:30', '14:30', '16:00', '17:30', '19:00'];

export function MasterCalendarPage() {
  const branchId = useAppStore((s) => s.selectedBranchId);
  const [date, setDate] = useState(todayISO());
  const [mode, setMode] = useState<'instructor' | 'vehicle' | 'agenda'>('instructor');
  const [modalOpen, setModalOpen] = useState(false);
  const [preset, setPreset] = useState<{ time?: string; instructorId?: string; vehicleId?: string }>({});

  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const lessons = useLiveQuery(() => db.practicalLessons.toArray(), []) ?? [];
  const theory = useLiveQuery(() => db.theoryClasses.toArray(), []) ?? [];
  const maintenance = useLiveQuery(() => db.vehicleMaintenance.toArray(), []) ?? [];

  const stuMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const instList = useMemo(
    () => instructors.filter((i) => i.active && (branchId === 'all' || i.branchId === branchId)),
    [instructors, branchId]
  );
  const vehList = useMemo(
    () => vehicles.filter((v) => branchId === 'all' || v.branchId === branchId),
    [vehicles, branchId]
  );
  const dayLessons = useMemo(
    () => lessons.filter((l) => l.date === date && (branchId === 'all' || l.branchId === branchId) && l.status !== 'Cancelled'),
    [lessons, date, branchId]
  );
  const dayTheory = useMemo(
    () => theory.filter((t) => t.date === date && (branchId === 'all' || t.branchId === branchId) && t.status !== 'Cancelled'),
    [theory, date, branchId]
  );

  const shiftDate = (delta: number) => {
    const d = parseISO(`${date}T00:00:00`);
    setDate(format(delta > 0 ? addDays(d, delta) : subDays(d, Math.abs(delta)), 'yyyy-MM-dd'));
  };

  const openSlot = (opts: { time: string; instructorId?: string; vehicleId?: string }) => {
    setPreset(opts);
    setModalOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="Master Training Calendar"
        description="Resource-based scheduling timeline across instructors and training vehicles. Click any open slot to book a conflict-checked lesson."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-0.5">
              <button onClick={() => setMode('instructor')} className={cn('inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium cursor-pointer', mode === 'instructor' ? 'bg-[#087F8C] text-white' : 'text-[var(--text-secondary)]')}>
                <UserCheck className="h-3.5 w-3.5" /> Instructors
              </button>
              <button onClick={() => setMode('vehicle')} className={cn('inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium cursor-pointer', mode === 'vehicle' ? 'bg-[#087F8C] text-white' : 'text-[var(--text-secondary)]')}>
                <CarFront className="h-3.5 w-3.5" /> Vehicles
              </button>
              <button onClick={() => setMode('agenda')} className={cn('inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium cursor-pointer', mode === 'agenda' ? 'bg-[#087F8C] text-white' : 'text-[var(--text-secondary)]')}>
                <List className="h-3.5 w-3.5" /> Agenda
              </button>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" className="h-8.5 w-8.5" onClick={() => shiftDate(-1)} aria-label="Previous day">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-8.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 text-[12.5px]"
              />
              <Button variant="outline" size="icon" className="h-8.5 w-8.5" onClick={() => shiftDate(1)} aria-label="Next day">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Button size="sm" onClick={() => openSlot({ time: '09:00' })}>
              <CalendarPlus className="h-3.5 w-3.5" /> New Lesson
            </Button>
          </div>
        }
      />

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-[var(--text-secondary)] mb-3">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#087F8C]" /> Practical Lesson</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#5266BC]" /> Theory Class</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#23834F]" /> Completed</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#B86C39]" /> Vehicle Maintenance</span>
      </div>

      {mode === 'agenda' ? (
        <div className="card-surface divide-y divide-[var(--border-color)]">
          {dayLessons.length === 0 && dayTheory.length === 0 ? (
            <p className="p-8 text-center text-[var(--text-muted)] text-[13px]">No sessions scheduled for {formatDate(date)}.</p>
          ) : (
            [...dayLessons].sort((a, b) => a.startTime.localeCompare(b.startTime)).map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[13px]">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] font-semibold text-[#087F8C] dark:text-[#70D6DC] w-20">{formatTime(l.startTime)}</span>
                  <div>
                    <div className="font-semibold">{stuMap.get(l.studentId)?.name ?? 'Student'}</div>
                    <div className="text-[11.5px] text-[var(--text-secondary)]">
                      {l.lessonRef} · {instList.find((i) => i.id === l.instructorId)?.name ?? '—'} · {vehList.find((v) => v.id === l.vehicleId)?.vehicleCode ?? '—'}
                    </div>
                  </div>
                </div>
                <StatusBadge label={l.status} />
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full border-collapse min-w-[920px] text-[12px]">
            <thead>
              <tr className="bg-[var(--bg-surface)] border-b border-[var(--border-color)]">
                <th className="sticky left-0 z-10 bg-[var(--bg-surface)] px-3.5 py-2.5 text-left font-semibold text-[var(--text-secondary)] w-[190px] border-r border-[var(--border-color)]">
                  {mode === 'instructor' ? 'Instructor' : 'Training Vehicle'}
                </th>
                {TIME_SLOTS.map((slot) => (
                  <th key={slot} className="px-2 py-2.5 text-center font-mono text-[11px] font-semibold text-[var(--text-secondary)] border-r border-[var(--border-color)] last:border-r-0">
                    {formatTime(slot)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {(mode === 'instructor' ? instList : vehList).map((res) => {
                const isMaint =
                  mode === 'vehicle' &&
                  maintenance.some(
                    (m) =>
                      m.vehicleId === res.id &&
                      m.blocksScheduling &&
                      m.status !== 'Completed' &&
                      m.status !== 'Cancelled' &&
                      date >= m.scheduledDate &&
                      date <= m.estimatedCompletionDate
                  );

                return (
                  <tr key={res.id} className="hover:bg-[var(--bg-surface)]/30">
                    <td className="sticky left-0 z-10 bg-[var(--bg-card)] px-3.5 py-2.5 border-r border-[var(--border-color)]">
                      <div className="font-semibold text-[var(--text-primary)] truncate">
                        {'instructorCode' in res ? res.name : `${res.vehicleCode}`}
                      </div>
                      <div className="text-[10.5px] text-[var(--text-muted)] truncate">
                        {'instructorCode' in res ? res.specialisation : `${res.nickname} · ${res.transmission}`}
                      </div>
                    </td>
                    {TIME_SLOTS.map((slot) => {
                      if (isMaint) {
                        return (
                          <td key={slot} className="p-1.5 border-r border-[var(--border-color)] last:border-r-0">
                            <div className="rounded-md bg-[#B86C39]/15 border border-[#B86C39]/30 px-2 py-2 text-[10px] font-medium text-[#8c4f26] dark:text-[#f0c09e] text-center">
                              Maintenance
                            </div>
                          </td>
                        );
                      }
                      const matchLesson = dayLessons.find(
                        (l) =>
                          (mode === 'instructor' ? l.instructorId === res.id : l.vehicleId === res.id) &&
                          l.startTime === slot
                      );
                      const matchTheory =
                        mode === 'instructor'
                          ? dayTheory.find((t) => t.instructorId === res.id && t.startTime === slot)
                          : undefined;

                      if (matchLesson) {
                        const completed = matchLesson.status === 'Completed';
                        return (
                          <td key={slot} className="p-1.5 border-r border-[var(--border-color)] last:border-r-0 align-top">
                            <div
                              className={cn(
                                'rounded-md px-2 py-1.5 text-white text-[10.5px] leading-tight',
                                completed ? 'bg-[#23834F]' : 'bg-[#087F8C]'
                              )}
                            >
                              <div className="font-semibold truncate">{stuMap.get(matchLesson.studentId)?.name ?? 'Student'}</div>
                              <div className="opacity-85 font-mono text-[9.5px]">{matchLesson.status}</div>
                            </div>
                          </td>
                        );
                      }
                      if (matchTheory) {
                        return (
                          <td key={slot} className="p-1.5 border-r border-[var(--border-color)] last:border-r-0 align-top">
                            <div className="rounded-md px-2 py-1.5 text-white bg-[#5266BC] text-[10.5px] leading-tight">
                              <div className="font-semibold truncate">Theory Class</div>
                              <div className="opacity-85 truncate">{matchTheory.classroom}</div>
                            </div>
                          </td>
                        );
                      }
                      return (
                        <td key={slot} className="p-1.5 border-r border-[var(--border-color)] last:border-r-0">
                          <button
                            onClick={() =>
                              openSlot({
                                time: slot,
                                instructorId: mode === 'instructor' ? res.id : undefined,
                                vehicleId: mode === 'vehicle' ? res.id : undefined,
                              })
                            }
                            className="w-full h-10 rounded-md border border-dashed border-[var(--border-color)] hover:border-[#087F8C] hover:bg-[#087F8C]/8 text-[10px] text-transparent hover:text-[#087F8C] transition-colors cursor-pointer"
                          >
                            + Book
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <QuickLessonModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        defaultDate={date}
        defaultStartTime={preset.time}
        defaultInstructorId={preset.instructorId}
        defaultVehicleId={preset.vehicleId}
      />
    </div>
  );
}
