import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, CalendarPlus, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { completePracticalLessonTx } from '@/database/transactions/operations';
import { computeCreditBalance } from '@/domain/lesson-credits/ledger';
import { PageHeader, KpiCard } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { QuickLessonModal } from '@/components/scheduling/QuickLessonModal';
import { cn, formatDate, formatINR, formatTime } from '@/lib/utils';

const TABS = ['Overview', 'Practical Lessons', 'Lesson Credits', 'Assessments', 'Fees & Payments', 'Licence Coordination'] as const;

export function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [quickOpen, setQuickOpen] = useState(false);

  const student = useLiveQuery(() => (id ? db.students.get(id) : undefined), [id]);
  const enrolment = useLiveQuery(() => (id ? db.enrolments.where('studentId').equals(id).first() : undefined), [id]);
  const credits = useLiveQuery(() => (id ? db.lessonCredits.where('studentId').equals(id).toArray() : []), [id]) ?? [];
  const lessons = useLiveQuery(() => (id ? db.practicalLessons.where('studentId').equals(id).toArray() : []), [id]) ?? [];
  const fee = useLiveQuery(() => (id ? db.studentFees.where('studentId').equals(id).first() : undefined), [id]);
  const payments = useLiveQuery(() => (id ? db.payments.where('studentId').equals(id).toArray() : []), [id]) ?? [];
  const assessments = useLiveQuery(() => (id ? db.assessments.where('studentId').equals(id).toArray() : []), [id]) ?? [];
  const ll = useLiveQuery(() => (id ? db.learnerLicences.where('studentId').equals(id).first() : undefined), [id]);
  const dl = useLiveQuery(() => (id ? db.drivingLicences.where('studentId').equals(id).first() : undefined), [id]);
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];

  if (!student) {
    return (
      <div className="card-surface p-8 text-center">
        <p className="text-[var(--text-secondary)]">Student record not found.</p>
        <Link to="/students" className="mt-3 inline-block text-[#087F8C] hover:underline">Back to Student Directory</Link>
      </div>
    );
  }

  const balance = enrolment ? computeCreditBalance(enrolment, credits, 'practical') : null;
  const inst = instructors.find((i) => i.id === student.assignedInstructorId);

  return (
    <div>
      <Link to="/students" className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)] hover:text-[#087F8C] mb-2">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Student Directory
      </Link>
      <PageHeader
        title={student.name}
        description={`${student.studentId} · ${enrolment?.courseNameSnapshot ?? 'Course'} (${enrolment?.packageNameSnapshot ?? ''}) · Instructor: ${inst?.name ?? 'Unassigned'}`}
        badge={<StatusBadge label={student.status} />}
        actions={
          <Button size="sm" onClick={() => setQuickOpen(true)}>
            <CalendarPlus className="h-3.5 w-3.5" /> Schedule Lesson
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <KpiCard label="Completed Lessons" value={balance?.consumed ?? 0} sublabel={`Out of ${balance?.totalEntitled ?? 0} entitled`} icon={<CheckCircle2 className="h-4 w-4" />} accent="green" />
        <KpiCard label="Future Reserved" value={balance?.reserved ?? 0} sublabel="Scheduled bookings" icon={<CalendarPlus className="h-4 w-4" />} accent="teal" />
        <KpiCard label="Unreserved Credits" value={balance?.available ?? 0} sublabel="Ready to book" icon={<CheckCircle2 className="h-4 w-4" />} accent="amber" />
        <KpiCard label="Outstanding Fee" value={formatINR(fee?.outstandingPaise ?? 0)} sublabel={`Paid ${formatINR(fee?.amountPaidPaise ?? 0)}`} icon={<CheckCircle2 className="h-4 w-4" />} accent={fee && fee.outstandingPaise > 0 ? 'red' : 'green'} />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-[var(--border-color)] mb-4 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-3.5 py-2 text-[13px] font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer',
              tab === t ? 'border-[#087F8C] text-[#087F8C] dark:text-[#70D6DC]' : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="card-surface p-4">
        {tab === 'Overview' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
            <div><div className="text-[11px] text-[var(--text-muted)]">Admission No</div><div className="font-mono">{student.admissionNo}</div></div>
            <div><div className="text-[11px] text-[var(--text-muted)]">Demo Phone</div><div className="font-mono">{student.phone}</div></div>
            <div><div className="text-[11px] text-[var(--text-muted)]">Demo Email</div><div>{student.email}</div></div>
            <div><div className="text-[11px] text-[var(--text-muted)]">City</div><div>{student.city}</div></div>
            <div><div className="text-[11px] text-[var(--text-muted)]">Enrolment Date</div><div>{formatDate(student.enrolmentDate)}</div></div>
            <div><div className="text-[11px] text-[var(--text-muted)]">Experience</div><div>{student.previousExperience}</div></div>
          </div>
        )}

        {tab === 'Practical Lessons' && (
          <div className="space-y-2">
            {lessons.length === 0 ? <p className="text-[var(--text-muted)] text-[13px]">No practical lessons recorded yet.</p> : lessons.sort((a, b) => b.date.localeCompare(a.date)).map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-color)] p-3 text-[13px]">
                <div>
                  <span className="font-mono font-semibold text-[#087F8C]">{l.lessonRef}</span> · {formatDate(l.date)} {formatTime(l.startTime)} · {vehicles.find((v) => v.id === l.vehicleId)?.vehicleCode ?? ''}
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={l.status} />
                  {(l.status === 'Scheduled' || l.status === 'Confirmed') && (
                    <Button size="sm" variant="outline" onClick={async () => {
                      const r = await completePracticalLessonTx({ lessonId: l.id });
                      if (r.ok) toast.success('Lesson completed & credit consumed once.');
                      else toast.error(r.error);
                    }}>Complete</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'Lesson Credits' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-[var(--border-color)] text-[var(--text-secondary)]">
                <tr><th className="py-2 pr-3">Reference</th><th className="py-2 pr-3">Kind</th><th className="py-2 pr-3">Qty</th><th className="py-2">Reason</th></tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {credits.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2 pr-3 font-mono">{c.reference}</td>
                    <td className="py-2 pr-3"><StatusBadge label={c.kind} dot={false} /></td>
                    <td className="py-2 pr-3 font-mono">{c.quantity}</td>
                    <td className="py-2 text-[var(--text-secondary)]">{c.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'Assessments' && (
          <div className="space-y-2.5">
            {assessments.length === 0 ? <p className="text-[var(--text-muted)] text-[13px]">No internal assessments recorded yet.</p> : assessments.map((a) => (
              <div key={a.id} className="rounded-lg border border-[var(--border-color)] p-3">
                <div className="flex justify-between"><span className="font-semibold text-[13px]">{a.category}</span><StatusBadge label={a.level} /></div>
                <p className="text-[12px] text-[var(--text-secondary)] mt-1">{a.observation} (Score: {a.score}/100 — Internal Demo)</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'Fees & Payments' && (
          <div className="space-y-3 text-[13px]">
            {fee && (
              <div className="grid grid-cols-3 gap-3 rounded-lg bg-[var(--bg-surface)] p-3">
                <div><div className="text-[11px] text-[var(--text-muted)]">Net Payable</div><div className="font-bold tabular-nums">{formatINR(fee.totalPayablePaise)}</div></div>
                <div><div className="text-[11px] text-[var(--text-muted)]">Paid</div><div className="font-bold text-[#23834F] tabular-nums">{formatINR(fee.amountPaidPaise)}</div></div>
                <div><div className="text-[11px] text-[var(--text-muted)]">Outstanding</div><div className="font-bold text-[#C84A4A] tabular-nums">{formatINR(fee.outstandingPaise)}</div></div>
              </div>
            )}
            {payments.map((p) => (
              <div key={p.id} className="flex justify-between border-b border-[var(--border-color)] py-2">
                <span><span className="font-mono">{p.receiptNo}</span> · {formatDate(p.date)} · {p.method}</span>
                <span className="font-semibold tabular-nums">{formatINR(p.amountPaise)}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'Licence Coordination' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
            <div className="rounded-lg border border-[var(--border-color)] p-3.5">
              <div className="font-semibold mb-1">Learner Licence (Demo)</div>
              {ll ? <><div className="font-mono text-[12px]">{ll.applicationRef}</div><div className="mt-1"><StatusBadge label={ll.status} /></div></> : <p className="text-[var(--text-muted)]">Not initiated.</p>}
            </div>
            <div className="rounded-lg border border-[var(--border-color)] p-3.5">
              <div className="font-semibold mb-1">Driving Licence Process (Demo)</div>
              {dl ? <><div className="font-mono text-[12px]">{dl.applicationRef}</div><div className="mt-1"><StatusBadge label={dl.status} /></div></> : <p className="text-[var(--text-muted)]">Not initiated.</p>}
            </div>
          </div>
        )}
      </div>

      <QuickLessonModal open={quickOpen} onOpenChange={setQuickOpen} defaultStudentId={student.id} defaultInstructorId={student.assignedInstructorId} />
    </div>
  );
}
