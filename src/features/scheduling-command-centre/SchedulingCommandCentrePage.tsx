import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { addDays, format } from 'date-fns';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { recommendSlots, detectScheduleConflicts } from '@/domain/scheduling/engine';
import { schedulePracticalLessonTx } from '@/database/transactions/operations';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatTime } from '@/lib/utils';

export function SchedulingCommandCentrePage() {
  const branchId = useAppStore((s) => s.selectedBranchId);
  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const enrolments = useLiveQuery(() => db.enrolments.toArray(), []) ?? [];
  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  const lessons = useLiveQuery(() => db.practicalLessons.toArray(), []) ?? [];
  const theory = useLiveQuery(() => db.theoryClasses.toArray(), []) ?? [];
  const mocks = useLiveQuery(() => db.mockTests.toArray(), []) ?? [];
  const exceptions = useLiveQuery(() => db.availabilityExceptions.toArray(), []) ?? [];
  const maintenance = useLiveQuery(() => db.vehicleMaintenance.toArray(), []) ?? [];

  const [studentId, setStudentId] = useState('stu-kavitha-42');
  const [windowPref, setWindowPref] = useState<'Any' | 'Morning' | 'Afternoon' | 'Evening'>('Morning');

  const activeStudents = students.filter((s) => (branchId === 'all' || s.branchId === branchId) && s.status !== 'Archived');
  const selectedEnr = enrolments.find((e) => e.studentId === studentId && e.status === 'Active');
  const selectedBranch = branches.find((b) => b.id === (selectedEnr?.branchId ?? 'br-erode'));

  const recommendations = useMemo(() => {
    if (!selectedEnr || !selectedBranch) return [];
    const dates = Array.from({ length: 6 }, (_, i) => format(addDays(new Date(), i + 1), 'yyyy-MM-dd'));
    return recommendSlots({
      studentId: selectedEnr.studentId,
      branch: selectedBranch,
      dates,
      durationMin: selectedEnr.lessonDurationMin,
      vehicleCategory: selectedEnr.preferredVehicleCategory,
      transmission: selectedEnr.preferredTransmission,
      preferredInstructorId: selectedEnr.assignedInstructorId,
      preferredWindow: windowPref,
      instructors,
      vehicles,
      existingLessons: lessons,
      existingTheoryClasses: theory,
      existingMockTests: mocks,
      instructorExceptions: exceptions,
      vehicleMaintenance: maintenance,
      limit: 8,
    });
  }, [selectedEnr, selectedBranch, windowPref, instructors, vehicles, lessons, theory, mocks, exceptions, maintenance]);

  const conflicts = useMemo(
    () =>
      detectScheduleConflicts({
        lessons: branchId === 'all' ? lessons : lessons.filter((l) => l.branchId === branchId),
        theoryClasses: theory,
        instructors,
        vehicles,
        exceptions,
        maintenance,
      }),
    [lessons, theory, instructors, vehicles, exceptions, maintenance, branchId]
  );

  return (
    <div>
      <PageHeader
        title="Scheduling Command Centre"
        description="Explainable Smart Slot Recommendation Engine paired with real-time conflict auditing across instructors, vehicles, leave and maintenance."
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="card-surface p-4 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#087F8C]" />
              <h2 className="font-display text-[16px] font-bold">Smart Slot Recommendations</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="h-8.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2.5 text-[12px]">
                {activeStudents.slice(0, 40).map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>
                ))}
              </select>
              <select value={windowPref} onChange={(e) => setWindowPref(e.target.value as any)} className="h-8.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2.5 text-[12px]">
                <option value="Any">Any Time</option>
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recommendations.length === 0 ? (
              <p className="text-[13px] text-[var(--text-muted)] py-6 col-span-2 text-center">
                No conflict-free slots match the current filters. Try changing the time window or adding a waiting-list entry.
              </p>
            ) : (
              recommendations.map((rec, i) => (
                <div key={`${rec.date}-${rec.startTime}-${rec.instructor.id}-${i}`} className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] p-3 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[13px]">{formatDate(rec.date)}</span>
                      <span className="font-mono text-[12px] font-semibold text-[#087F8C] dark:text-[#70D6DC]">
                        {formatTime(rec.startTime)}
                      </span>
                    </div>
                    <div className="mt-1 text-[12px] text-[var(--text-secondary)]">
                      {rec.instructor.name} · <span className="font-mono">{rec.vehicle.vehicleCode}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-[var(--text-muted)]">{rec.explanation}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      if (!selectedEnr) return;
                      const res = await schedulePracticalLessonTx({
                        studentId: selectedEnr.studentId,
                        enrolmentId: selectedEnr.id,
                        instructorId: rec.instructor.id,
                        vehicleId: rec.vehicle.id,
                        date: rec.date,
                        startTime: rec.startTime,
                        durationMin: selectedEnr.lessonDurationMin,
                      });
                      if (res.ok) toast.success(`Booked ${res.lesson?.lessonRef}`);
                      else toast.error(res.error);
                    }}
                  >
                    Confirm Recommended Slot
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-surface p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {conflicts.length === 0 ? (
                <CheckCircle2 className="h-4 w-4 text-[#23834F]" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-[#C84A4A]" />
              )}
              <h2 className="font-display text-[15px] font-bold">Conflict Auditor</h2>
            </div>
            <StatusBadge label={`${conflicts.length} found`} tone={conflicts.length === 0 ? 'green' : 'red'} dot={false} />
          </div>
          {conflicts.length === 0 ? (
            <div className="rounded-lg border border-[#23834F]/25 bg-[#23834F]/8 p-4 text-[12.5px] text-[#1b693e] dark:text-[#86e3b0]">
              All active practical lessons, instructor leave blocks and vehicle maintenance windows are conflict-free.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
              {conflicts.map((c) => (
                <div key={c.id} className="rounded-lg border border-[#C84A4A]/25 bg-[#C84A4A]/6 p-2.5 text-[12px]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#a33333] dark:text-[#f5b0b0]">{c.type}</span>
                    <span className="font-mono text-[10.5px]">{formatDate(c.date)}</span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">{c.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
