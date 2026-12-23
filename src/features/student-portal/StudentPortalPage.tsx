import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { PageHeader, KpiCard } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { computeCreditBalance } from '@/domain/lesson-credits/ledger';
import { formatDate, formatINR, formatTime } from '@/lib/utils';
import { Calendar, Coins, Award, CreditCard } from 'lucide-react';
import { useState } from 'react';

export function StudentPortalPage() {
  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const [selectedId, setSelectedId] = useState('stu-kavitha-42');

  const student = students.find((s) => s.id === selectedId) ?? students.find((s) => s.studentId === 'LEO-STD-0042') ?? students[0];
  const enrolment = useLiveQuery(
    () => (student ? db.enrolments.where('studentId').equals(student.id).first() : undefined),
    [student?.id]
  );
  const credits = useLiveQuery(
    () => (enrolment ? db.lessonCredits.where('enrolmentId').equals(enrolment.id).toArray() : []),
    [enrolment?.id]
  ) ?? [];
  const lessons = useLiveQuery(
    () => (student ? db.practicalLessons.where('studentId').equals(student.id).toArray() : []),
    [student?.id]
  ) ?? [];
  const fee = useLiveQuery(
    () => (student ? db.studentFees.where('studentId').equals(student.id).first() : undefined),
    [student?.id]
  );
  const assessments = useLiveQuery(
    () => (student ? db.assessments.where('studentId').equals(student.id).toArray() : []),
    [student?.id]
  ) ?? [];
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];

  if (!student) return null;

  const balance = enrolment ? computeCreditBalance(enrolment, credits, 'practical') : null;
  const upcoming = lessons.filter((l) => l.status === 'Scheduled' || l.status === 'Confirmed').sort((a, b) => a.date.localeCompare(b.date));
  const inst = instructors.find((i) => i.id === student.assignedInstructorId);

  return (
    <div>
      <PageHeader
        title="Student Demonstration View"
        description="Preview the personal training schedule, lesson credit balance, assessments and fee summary as seen by a learner."
        badge={<StatusBadge label="Simulated Student View" tone="purple" />}
        actions={
          <select
            value={student.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="h-9 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-3 text-[13px]"
          >
            {students.slice(0, 50).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.studentId})
              </option>
            ))}
          </select>
        }
      />

      <div className="card-surface p-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[20px] font-bold">{student.name}</h2>
          <p className="text-[12.5px] text-[var(--text-secondary)]">
            <span className="font-mono">{student.studentId}</span> · {enrolment?.courseNameSnapshot ?? 'Course'} ({enrolment?.packageNameSnapshot}) · Instructor: {inst?.name ?? 'Unassigned'}
          </p>
        </div>
        <StatusBadge label={student.status} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <KpiCard label="Completed Lessons" value={balance?.consumed ?? 0} sublabel={`Of ${balance?.totalEntitled ?? 0} entitled`} icon={<Calendar className="h-4 w-4" />} accent="green" />
        <KpiCard label="Future Reserved" value={balance?.reserved ?? 0} sublabel="Upcoming booked slots" icon={<Coins className="h-4 w-4" />} accent="teal" />
        <KpiCard label="Unreserved Credits" value={balance?.available ?? 0} sublabel="Available to schedule" icon={<Award className="h-4 w-4" />} accent="amber" />
        <KpiCard label="Fee Balance" value={formatINR(fee?.outstandingPaise ?? 0)} sublabel={`Paid ${formatINR(fee?.amountPaidPaise ?? 0)}`} icon={<CreditCard className="h-4 w-4" />} accent={fee && fee.outstandingPaise > 0 ? 'red' : 'green'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card-surface p-4">
          <h3 className="font-display text-[15px] font-bold mb-3">Upcoming Practical Schedule</h3>
          {upcoming.length === 0 ? (
            <p className="text-[13px] text-[var(--text-muted)] py-6 text-center">No upcoming lessons booked.</p>
          ) : (
            <div className="space-y-2.5">
              {upcoming.map((l) => (
                <div key={l.id} className="flex items-center justify-between rounded-lg border border-[var(--border-color)] p-3">
                  <div>
                    <div className="font-semibold text-[13px]">{formatDate(l.date)} · {formatTime(l.startTime)}</div>
                    <div className="text-[11.5px] text-[var(--text-secondary)]">
                      {l.lessonRef} · {vehicles.find((v) => v.id === l.vehicleId)?.vehicleCode ?? 'Vehicle'}
                    </div>
                  </div>
                  <StatusBadge label={l.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-4">
          <h3 className="font-display text-[15px] font-bold mb-3">Internal Skill Assessments</h3>
          {assessments.length === 0 ? (
            <p className="text-[13px] text-[var(--text-muted)] py-6 text-center">No assessments recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {assessments.map((a) => (
                <div key={a.id} className="rounded-lg border border-[var(--border-color)] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[13px]">{a.category}</span>
                    <StatusBadge label={a.level} />
                  </div>
                  <p className="mt-1 text-[11.5px] text-[var(--text-secondary)]">{a.observation}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
