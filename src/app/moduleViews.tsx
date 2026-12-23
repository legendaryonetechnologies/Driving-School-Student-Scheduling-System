import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { CollectionModulePage } from '@/components/tables/CollectionModulePage';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR, formatTime, todayISO } from '@/lib/utils';
import { computeOverdueDays, getAgeingBucket, computeFinancialSummary } from '@/domain/finance/calculations';
import { computeInstructorUtilisation } from '@/domain/progress/metrics';
import { CarFront, Users, Calendar, BadgeIndianRupee, Wrench, FileBarChart, Building2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PageHeader, KpiCard } from '@/components/ui/PageHeader';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { BRAND } from '@/config/brand';

export const EnrolmentsView = () => (
  <CollectionModulePage
    title="Course Enrolments"
    description="Active and completed course enrolments preserving package fee and credit snapshots."
    exportName="LEO-Enrolments"
    fetcher={() => db.enrolments.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'enrolmentNo', header: 'Enrolment No', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'courseNameSnapshot', header: 'Course' },
      { accessorKey: 'packageNameSnapshot', header: 'Package' },
      { accessorKey: 'includedPracticalCredits', header: 'Practical Credits' },
      { accessorKey: 'packageFeeSnapshotPaise', header: 'Snapshot Fee', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'expiryDate', header: 'Expiry', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Enrolment No', 'Course', 'Package', 'Credits', 'Fee', 'Expiry', 'Status']}
    csvRow={(e) => [e.enrolmentNo, e.courseNameSnapshot, e.packageNameSnapshot, e.includedPracticalCredits, formatINR(e.packageFeeSnapshotPaise), e.expiryDate, e.status]}
  />
);

export const BatchesView = () => (
  <CollectionModulePage
    title="Student Batches"
    description="Group theory and organised training batches with room capacity tracking."
    exportName="LEO-Batches"
    fetcher={() => db.batches.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'code', header: 'Code', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'name', header: 'Batch Name', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'room', header: 'Room' },
      { accessorKey: 'timeSlot', header: 'Time', cell: ({ getValue }) => formatTime(getValue() as string) },
      { accessorKey: 'maxCapacity', header: 'Max Capacity' },
      { accessorKey: 'startDate', header: 'Start', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Code', 'Name', 'Room', 'Time', 'Capacity', 'Start', 'Status']}
    csvRow={(b) => [b.code, b.name, b.room, b.timeSlot, b.maxCapacity, b.startDate, b.status]}
  />
);

export const StudentDocumentsView = () => (
  <CollectionModulePage
    title="Student Documents Checklist"
    description="Fictional demonstration administrative acknowledgements and eligibility checklists. No genuine IDs stored."
    exportName="LEO-Student-Documents"
    fetcher={() => db.studentDocuments.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'referenceNo', header: 'Reference', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'category', header: 'Document Category' },
      { accessorKey: 'recordedDate', header: 'Recorded', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Reference', 'Category', 'Recorded', 'Status']}
    csvRow={(d) => [d.referenceNo, d.category, d.recordedDate, d.status]}
  />
);

export const FollowUpsView = () => (
  <CollectionModulePage
    title="Student Follow-ups"
    description="Recorded CRM follow-up outcomes and next scheduled contact dates."
    exportName="LEO-FollowUps"
    fetcher={() => db.followUps.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'method', header: 'Method' },
      { accessorKey: 'outcome', header: 'Outcome' },
      { accessorKey: 'nextFollowUpDate', header: 'Next Follow-up', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'executive', header: 'Executive' },
    ]}
    csvHeaders={['Date', 'Method', 'Outcome', 'Next Follow-up', 'Executive']}
    csvRow={(f) => [f.date, f.method, f.outcome, f.nextFollowUpDate ?? '', f.executive]}
  />
);

export const CoursesView = () => (
  <CollectionModulePage
    title="Driving Courses"
    description="Configurable demonstration training programmes across manual, automatic, EV, two-wheeler and commercial categories."
    exportName="LEO-Courses"
    fetcher={() => db.courses.toArray()}
    columns={[
      { accessorKey: 'code', header: 'Code', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'name', header: 'Course Name', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'vehicleCategory', header: 'Category' },
      { accessorKey: 'transmission', header: 'Transmission' },
      { accessorKey: 'practicalSessions', header: 'Practical' },
      { accessorKey: 'theorySessions', header: 'Theory' },
      { accessorKey: 'baseFeePaise', header: 'Base Fee', cell: ({ getValue }) => formatINR(getValue() as number) },
    ]}
    csvHeaders={['Code', 'Course', 'Category', 'Transmission', 'Practical', 'Theory', 'Base Fee']}
    csvRow={(c) => [c.code, c.name, c.vehicleCategory, c.transmission, c.practicalSessions, c.theorySessions, formatINR(c.baseFeePaise)]}
  />
);

export const PackagesView = () => (
  <CollectionModulePage
    title="Course Packages"
    description="Foundation, Professional, Comprehensive and specialised credit packages with illustrative INR pricing."
    exportName="LEO-Packages"
    fetcher={() => db.packages.toArray()}
    columns={[
      { accessorKey: 'name', header: 'Package', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'practicalCredits', header: 'Practical Credits' },
      { accessorKey: 'theoryCredits', header: 'Theory' },
      { accessorKey: 'assessmentCredits', header: 'Assessments' },
      { accessorKey: 'validityDays', header: 'Validity (Days)' },
      { accessorKey: 'baseFeePaise', header: 'Illustrative Fee', cell: ({ getValue }) => <span className="font-semibold tabular-nums">{formatINR(getValue() as number)}</span> },
      { accessorKey: 'instalmentEligible', header: 'Instalments', cell: ({ getValue }) => <StatusBadge label={getValue() ? 'Eligible' : 'Full Only'} tone={getValue() ? 'green' : 'gray'} dot={false} /> },
    ]}
    csvHeaders={['Package', 'Practical', 'Theory', 'Assessments', 'Validity', 'Fee']}
    csvRow={(p) => [p.name, p.practicalCredits, p.theoryCredits, p.assessmentCredits, p.validityDays, formatINR(p.baseFeePaise)]}
  />
);

export const CurriculumView = () => (
  <CollectionModulePage
    title="Training Curriculum"
    description="Internal demonstration curriculum milestones across manual, automatic and two-wheeler programmes."
    exportName="LEO-Curriculum"
    fetcher={() => db.curriculum.toArray()}
    columns={[
      { accessorKey: 'sequence', header: '#' },
      { accessorKey: 'name', header: 'Milestone Module', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'expectedSessions', header: 'Expected Sessions' },
      { accessorKey: 'supervisionCategory', header: 'Supervision' },
      { accessorKey: 'assessmentCriteria', header: 'Criteria' },
    ]}
    csvHeaders={['Seq', 'Module', 'Sessions', 'Supervision', 'Criteria']}
    csvRow={(m) => [m.sequence, m.name, m.expectedSessions, m.supervisionCategory, m.assessmentCriteria]}
  />
);

export const TheoryClassesView = () => (
  <CollectionModulePage
    title="Theory Classes"
    description="Scheduled classroom theory sessions. Instructors assigned here are blocked from conflicting practical lessons."
    exportName="LEO-Theory-Classes"
    fetcher={() => db.theoryClasses.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'classRef', header: 'Class Ref', cell: ({ getValue }) => <span className="font-mono text-[12px] text-[#5266BC]">{getValue() as string}</span> },
      { accessorKey: 'topic', header: 'Topic', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'classroom', header: 'Classroom' },
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'startTime', header: 'Time', cell: ({ getValue }) => formatTime(getValue() as string) },
      { accessorKey: 'maxCapacity', header: 'Capacity' },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Topic', 'Classroom', 'Date', 'Time', 'Capacity', 'Status']}
    csvRow={(t) => [t.classRef, t.topic, t.classroom, t.date, t.startTime, t.maxCapacity, t.status]}
  />
);

export const AttendanceView = () => (
  <CollectionModulePage
    title="Student Attendance"
    description="Practical and theory session attendance register. Cancelled lessons are excluded from attendance rate denominators."
    exportName="LEO-Attendance"
    fetcher={() => db.attendance.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'sessionType', header: 'Type', cell: ({ getValue }) => <StatusBadge label={String(getValue()).toUpperCase()} dot={false} /> },
      { accessorKey: 'checkInTime', header: 'Check-In', cell: ({ getValue }) => formatTime(getValue() as string) },
      { accessorKey: 'actualDurationMin', header: 'Duration (m)' },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
      { accessorKey: 'reason', header: 'Reason / Notes' },
    ]}
    csvHeaders={['Date', 'Type', 'Check-In', 'Duration', 'Status', 'Reason']}
    csvRow={(a) => [a.date, a.sessionType, a.checkInTime ?? '', a.actualDurationMin ?? '', a.status, a.reason ?? '']}
  />
);

export const LessonCreditsView = () => (
  <CollectionModulePage
    title="Lesson Credit Register"
    description="Immutable double-entry style ledger tracking opening, purchased, reserved, released and consumed lesson credits."
    exportName="LEO-Lesson-Credits"
    fetcher={() => db.lessonCredits.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'reference', header: 'Reference', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'creditType', header: 'Category' },
      { accessorKey: 'kind', header: 'Transaction', cell: ({ getValue }) => <StatusBadge label={getValue() as string} dot={false} /> },
      { accessorKey: 'quantity', header: 'Qty', cell: ({ getValue }) => <span className="font-mono font-semibold">{getValue() as number}</span> },
      { accessorKey: 'reason', header: 'Reason' },
    ]}
    csvHeaders={['Reference', 'Type', 'Kind', 'Qty', 'Reason']}
    csvRow={(c) => [c.reference, c.creditType, c.kind, c.quantity, c.reason]}
  />
);

export const StudentProgressView = () => (
  <CollectionModulePage
    title="Student Training Progress"
    description="Track completed practical milestones, remaining credits and course completion status."
    exportName="LEO-Student-Progress"
    fetcher={() => db.students.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'studentId', header: 'Student ID', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'name', header: 'Student Name', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'city', header: 'City' },
      { accessorKey: 'previousExperience', header: 'Initial Level' },
      { accessorKey: 'enrolmentDate', header: 'Started', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'status', header: 'Stage', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Student ID', 'Name', 'City', 'Started', 'Stage']}
    csvRow={(s) => [s.studentId, s.name, s.city, s.enrolmentDate, s.status]}
  />
);

export const AssessmentsView = () => (
  <CollectionModulePage
    title="Skill Assessments"
    description="Internal instructor-recorded driving skill observations. Not an official declaration of driving safety or licence eligibility."
    exportName="LEO-Assessments"
    fetcher={() => db.assessments.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'category', header: 'Category', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'score', header: 'Internal Score', cell: ({ getValue }) => <span className="font-mono font-semibold">{getValue() as number}/100</span> },
      { accessorKey: 'level', header: 'Observation Level', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
      { accessorKey: 'improvementRequired', header: 'Improvement Notes' },
    ]}
    csvHeaders={['Date', 'Category', 'Score', 'Level', 'Notes']}
    csvRow={(a) => [a.date, a.category, a.score, a.level, a.improvementRequired]}
  />
);

export const MockTestsView = () => (
  <CollectionModulePage
    title="Mock Driving Tests"
    description="Internal mock assessment scheduling and demonstration evaluation outcomes."
    exportName="LEO-Mock-Tests"
    badge={<StatusBadge label="Internal Demonstration Only" tone="purple" />}
    fetcher={() => db.mockTests.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'mockRef', header: 'Mock Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'templateName', header: 'Template' },
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'startTime', header: 'Time', cell: ({ getValue }) => formatTime(getValue() as string) },
      { accessorKey: 'score', header: 'Score', cell: ({ getValue }) => getValue() ? `${getValue()}/100` : '—' },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Template', 'Date', 'Time', 'Score', 'Status']}
    csvRow={(m) => [m.mockRef, m.templateName, m.date, m.startTime, m.score ?? '', m.status]}
  />
);

export const ReschedulingView = () => (
  <CollectionModulePage
    title="Rescheduling Requests"
    description="Review requested slot changes, preserve original appointment history and transfer credit reservations atomically."
    exportName="LEO-Rescheduling"
    fetcher={() => db.rescheduleRequests.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'requestRef', header: 'Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'originalDate', header: 'Original Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'requestedDate', header: 'Requested Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'requestedStartTime', header: 'Requested Time', cell: ({ getValue }) => formatTime(getValue() as string) },
      { accessorKey: 'reason', header: 'Reason' },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Original', 'Requested', 'Time', 'Reason', 'Status']}
    csvRow={(r) => [r.requestRef, r.originalDate, r.requestedDate, r.requestedStartTime, r.reason, r.status]}
  />
);

export const WaitingListView = () => (
  <CollectionModulePage
    title="Student Waiting List"
    description="Track students awaiting preferred morning, evening or instructor-specific slots."
    exportName="LEO-Waiting-List"
    fetcher={() => db.waitingList.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'preferredVehicleCategory', header: 'Vehicle Category' },
      { accessorKey: 'preferredDateFrom', header: 'From', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'preferredTimeFrom', header: 'Window', cell: ({ row }) => `${row.original.preferredTimeFrom}–${row.original.preferredTimeTo}` },
      { accessorKey: 'priority', header: 'Priority', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
      { accessorKey: 'notes', header: 'Notes' },
    ]}
    csvHeaders={['Category', 'From', 'Window', 'Priority', 'Status', 'Notes']}
    csvRow={(w) => [w.preferredVehicleCategory, w.preferredDateFrom, `${w.preferredTimeFrom}-${w.preferredTimeTo}`, w.priority, w.status, w.notes ?? '']}
  />
);

export const InstructorsView = () => (
  <CollectionModulePage
    title="Instructor Directory"
    description="Driving instructors, supported vehicle categories, working hours and simulated availability status. Qualifications are fictional demonstration records."
    exportName="LEO-Instructors"
    fetcher={() => db.instructors.toArray()}
    branchFilterKey="branchId"
    stats={[
      { label: 'Total Instructors', compute: (r) => r.length, icon: <Users className="h-4 w-4" />, accent: 'navy' },
      { label: 'Available', compute: (r) => r.filter((i) => i.availabilityStatus === 'Available').length, icon: <CheckCircle2 className="h-4 w-4" />, accent: 'green' },
      { label: 'On Leave', compute: (r) => r.filter((i) => i.availabilityStatus === 'On Leave').length, icon: <AlertCircle className="h-4 w-4" />, accent: 'amber' },
      { label: 'Avg Experience (Yrs)', compute: (r) => r.length ? (r.reduce((s, i) => s + i.experienceYears, 0) / r.length).toFixed(1) : 0, icon: <Calendar className="h-4 w-4" />, accent: 'teal' },
    ]}
    columns={[
      { accessorKey: 'instructorCode', header: 'ID', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'name', header: 'Instructor Name', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'specialisation', header: 'Specialisation' },
      { accessorKey: 'supportedCategories', header: 'Categories', cell: ({ getValue }) => (getValue() as string[]).join(', ') },
      { accessorKey: 'startTime', header: 'Shift', cell: ({ row }) => `${row.original.startTime}–${row.original.endTime}` },
      { accessorKey: 'qualificationStatus', header: 'Qualification', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
      { accessorKey: 'availabilityStatus', header: 'Availability', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['ID', 'Name', 'Specialisation', 'Shift', 'Availability']}
    csvRow={(i) => [i.instructorCode, i.name, i.specialisation, `${i.startTime}-${i.endTime}`, i.availabilityStatus]}
  />
);

export function InstructorWorkloadView() {
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const lessons = useLiveQuery(() => db.practicalLessons.toArray(), []) ?? [];

  const data = useMemo(
    () =>
      instructors.map((i) => {
        const u = computeInstructorUtilisation(i, lessons, 6);
        return { name: i.name.split(' ')[0], scheduled: u.scheduledHours, completed: u.completedHours, util: u.utilisationPct };
      }),
    [instructors, lessons]
  );

  return (
    <div>
      <PageHeader title="Instructor Workload & Utilisation" description="Scheduled vs completed instructional hours calculated against configured working capacity." />
      <div className="card-surface p-4 h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
            <Tooltip contentStyle={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)', fontSize: 12 }} />
            <Bar dataKey="scheduled" name="Scheduled Hrs" fill="#087F8C" radius={[4, 4, 0, 0]} />
            <Bar dataKey="completed" name="Completed Hrs" fill="#23834F" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export const InstructorAttendanceView = () => (
  <CollectionModulePage
    title="Instructor Attendance"
    description="Daily instructor arrival, leave status and completed lesson counts."
    exportName="LEO-Instructor-Attendance"
    fetcher={() => db.instructorAttendance.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'arrivalTime', header: 'Arrival', cell: ({ getValue }) => formatTime(getValue() as string) },
      { accessorKey: 'completedLessons', header: 'Completed Lessons' },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Date', 'Arrival', 'Completed', 'Status']}
    csvRow={(a) => [a.date, a.arrivalTime ?? '', a.completedLessons, a.status]}
  />
);

export const InstructorPaymentsView = () => (
  <CollectionModulePage
    title="Instructor Payments"
    description="Lightweight demonstration compensation register (fixed, per lesson, per hour or fixed + incentive)."
    exportName="LEO-Instructor-Payments"
    fetcher={() => db.instructorPayments.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'paymentRef', header: 'Payment Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'period', header: 'Period' },
      { accessorKey: 'eligibleLessons', header: 'Eligible Lessons' },
      { accessorKey: 'totalPayablePaise', header: 'Payable', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'amountPaidPaise', header: 'Paid', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Period', 'Lessons', 'Payable', 'Paid', 'Status']}
    csvRow={(p) => [p.paymentRef, p.period, p.eligibleLessons, formatINR(p.totalPayablePaise), formatINR(p.amountPaidPaise), p.status]}
  />
);

export const AvailabilityExceptionsView = () => (
  <CollectionModulePage
    title="Instructor Availability & Leave Blocks"
    description="Active leave, training and administrative blocks automatically prevent conflicting lesson bookings."
    exportName="LEO-Availability-Exceptions"
    fetcher={() => db.availabilityExceptions.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'date', header: 'Start Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'endDate', header: 'End Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'type', header: 'Block Type', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
      { accessorKey: 'reason', header: 'Reason' },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Start', 'End', 'Type', 'Reason', 'Status']}
    csvRow={(e) => [e.date, e.endDate ?? '', e.type, e.reason, e.status]}
  />
);

export const VehicleMaintenanceView = () => (
  <CollectionModulePage
    title="Vehicle Maintenance"
    description="Maintenance events block affected vehicles from scheduling. Local maintenance logs do not certify roadworthiness."
    exportName="LEO-Vehicle-Maintenance"
    fetcher={() => db.vehicleMaintenance.toArray()}
    branchFilterKey="branchId"
    stats={[
      { label: 'Total Records', compute: (r) => r.length, icon: <Wrench className="h-4 w-4" />, accent: 'navy' },
      { label: 'Active Blocks', compute: (r) => r.filter((m) => m.blocksScheduling && m.status !== 'Completed').length, icon: <AlertCircle className="h-4 w-4" />, accent: 'amber' },
      { label: 'Completed', compute: (r) => r.filter((m) => m.status === 'Completed').length, icon: <CheckCircle2 className="h-4 w-4" />, accent: 'green' },
      { label: 'Est./Actual Cost', compute: (r) => formatINR(r.reduce((s, m) => s + (m.actualCostPaise || m.estimatedCostPaise), 0)), icon: <BadgeIndianRupee className="h-4 w-4" />, accent: 'red' },
    ]}
    columns={[
      { accessorKey: 'maintenanceRef', header: 'Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'description', header: 'Description' },
      { accessorKey: 'scheduledDate', header: 'Start', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'estimatedCompletionDate', header: 'Est. Completion', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'estimatedCostPaise', header: 'Est. Cost', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Category', 'Description', 'Start', 'Completion', 'Cost', 'Status']}
    csvRow={(m) => [m.maintenanceRef, m.category, m.description, m.scheduledDate, m.estimatedCompletionDate, formatINR(m.actualCostPaise || m.estimatedCostPaise), m.status]}
  />
);

export const VehicleUsageView = () => (
  <CollectionModulePage
    title="Vehicle Usage Log"
    description="Odometer-derived distance history linked directly to practical driving lessons."
    exportName="LEO-Vehicle-Usage"
    fetcher={() => db.vehicleUsage.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'purpose', header: 'Purpose' },
      { accessorKey: 'startOdometerKm', header: 'Start Odo (km)', cell: ({ getValue }) => (getValue() as number).toLocaleString('en-IN') },
      { accessorKey: 'endOdometerKm', header: 'End Odo (km)', cell: ({ getValue }) => (getValue() as number).toLocaleString('en-IN') },
      { accessorKey: 'distanceKm', header: 'Distance', cell: ({ getValue }) => <span className="font-mono font-semibold">{getValue() as number} km</span> },
    ]}
    csvHeaders={['Date', 'Purpose', 'Start Odo', 'End Odo', 'Distance (km)']}
    csvRow={(u) => [u.date, u.purpose, u.startOdometerKm, u.endOdometerKm, u.distanceKm]}
  />
);

export const VehicleDocumentsView = () => (
  <CollectionModulePage
    title="Vehicle Documentation"
    description="Illustrative registration, insurance and equipment inspection checklists. Not verified against external databases."
    exportName="LEO-Vehicle-Documents"
    fetcher={() => db.vehicleDocuments.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'referenceNo', header: 'Reference', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'issueDate', header: 'Issue Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'expiryDate', header: 'Expiry Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'reviewStatus', header: 'Review Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Reference', 'Category', 'Issue Date', 'Expiry Date', 'Review']}
    csvRow={(d) => [d.referenceNo, d.category, d.issueDate, d.expiryDate, d.reviewStatus]}
  />
);

export const FuelRecordsView = () => (
  <CollectionModulePage
    title="Fuel & EV Charging Records"
    description="Track petrol, diesel, CNG and electric charging expenditure per training vehicle."
    exportName="LEO-Fuel-Records"
    fetcher={() => db.fuelRecords.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'receiptRef', header: 'Receipt', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'fuelType', header: 'Type' },
      { accessorKey: 'quantity', header: 'Qty', cell: ({ row }) => `${row.original.quantity} ${row.original.unit}` },
      { accessorKey: 'totalAmountPaise', header: 'Amount', cell: ({ getValue }) => <span className="font-semibold tabular-nums">{formatINR(getValue() as number)}</span> },
      { accessorKey: 'stationName', header: 'Station / Charger' },
    ]}
    csvHeaders={['Receipt', 'Date', 'Fuel Type', 'Quantity', 'Amount', 'Station']}
    csvRow={(f) => [f.receiptRef, f.date, f.fuelType, `${f.quantity} ${f.unit}`, formatINR(f.totalAmountPaise), f.stationName]}
  />
);

export const LearnerLicenceView = () => (
  <CollectionModulePage
    title="Learner Licence Records (Demo)"
    description="Local administrative tracking only. Does not connect to government portals or issue actual learner licences."
    exportName="LEO-Learner-Licence-Demo"
    badge={<StatusBadge label="Demonstration Tracking Only" tone="amber" />}
    fetcher={() => db.learnerLicences.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'applicationRef', header: 'Demo Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'vehicleCategory', header: 'Category' },
      { accessorKey: 'applicationDate', header: 'Recorded', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'appointmentDate', header: 'Appointment', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'coordinator', header: 'Coordinator' },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Category', 'Recorded', 'Appointment', 'Coordinator', 'Status']}
    csvRow={(l) => [l.applicationRef, l.vehicleCategory, l.applicationDate ?? '', l.appointmentDate ?? '', l.coordinator, l.status]}
  />
);

export const DrivingLicenceView = () => (
  <CollectionModulePage
    title="Driving Licence Coordination (Demo)"
    description="Separate tracker distinguishing internal training completion from external government-process coordination."
    exportName="LEO-Driving-Licence-Demo"
    badge={<StatusBadge label="No Actual Licence Issuance" tone="amber" />}
    fetcher={() => db.drivingLicences.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'applicationRef', header: 'Demo Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'courseCompleted', header: 'Course Done', cell: ({ getValue }) => <StatusBadge label={getValue() ? 'Yes' : 'Pending'} tone={getValue() ? 'green' : 'amber'} dot={false} /> },
      { accessorKey: 'internalAssessmentDone', header: 'Assessment', cell: ({ getValue }) => <StatusBadge label={getValue() ? 'Done' : 'Pending'} tone={getValue() ? 'green' : 'gray'} dot={false} /> },
      { accessorKey: 'appointmentDate', header: 'Test Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Course Done', 'Assessment', 'Test Date', 'Status']}
    csvRow={(d) => [d.applicationRef, d.courseCompleted ? 'Yes' : 'No', d.internalAssessmentDone ? 'Yes' : 'No', d.appointmentDate ?? '', d.status]}
  />
);

export const TestAppointmentsView = () => (
  <CollectionModulePage
    title="Driving-Test Appointments (Demo)"
    description="Locally recorded demonstration test appointments and resource allocations. Does not book government slots."
    exportName="LEO-Test-Appointments"
    fetcher={() => db.testAppointments.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'appointmentRef', header: 'Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'vehicleCategory', header: 'Category' },
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'testCentre', header: 'Test Centre (Demo)' },
      { accessorKey: 'result', header: 'Result', cell: ({ getValue }) => getValue() ? <StatusBadge label={getValue() as string} /> : '—' },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Category', 'Date', 'Centre', 'Result', 'Status']}
    csvRow={(t) => [t.appointmentRef, t.vehicleCategory, t.date, t.testCentre, t.result ?? '', t.status]}
  />
);

export const CourseCompletionsView = () => (
  <CollectionModulePage
    title="Course Completion Records"
    description={BRAND.completionDisclaimer}
    exportName="LEO-Course-Completions"
    badge={<StatusBadge label="Demo Completion Only" tone="purple" />}
    fetcher={() => db.completions.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'completionRef', header: 'Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'completedPractical', header: 'Practical Done' },
      { accessorKey: 'completedTheory', header: 'Theory Done' },
      { accessorKey: 'completedHours', header: 'Hours' },
      { accessorKey: 'completionDate', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'reviewedBy', header: 'Reviewed By' },
    ]}
    csvHeaders={['Ref', 'Practical', 'Theory', 'Hours', 'Date', 'Reviewed By']}
    csvRow={(c) => [c.completionRef, c.completedPractical, c.completedTheory, c.completedHours, c.completionDate, c.reviewedBy]}
  />
);

export const FeeStructureView = () => (
  <CollectionModulePage
    title="Fee Structure"
    description="Configurable illustrative school revenue components and administrative pass-through items."
    exportName="LEO-Fee-Structure"
    fetcher={() => db.feeComponents.toArray()}
    columns={[
      { accessorKey: 'name', header: 'Component', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'category', header: 'Classification', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
      { accessorKey: 'amountPaise', header: 'Standard Amount', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'effectiveDate', header: 'Effective From', cell: ({ getValue }) => formatDate(getValue() as string) },
    ]}
    csvHeaders={['Component', 'Category', 'Amount', 'Effective Date']}
    csvRow={(f) => [f.name, f.category, formatINR(f.amountPaise), f.effectiveDate]}
  />
);

export const InstalmentsView = () => (
  <CollectionModulePage
    title="Instalment Plans"
    description="Scheduled student fee instalments reconciled against enrolled balances."
    exportName="LEO-Instalments"
    fetcher={() => db.instalments.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'label', header: 'Instalment', cell: ({ getValue }) => <span className="font-medium">{getValue() as string}</span> },
      { accessorKey: 'amountPaise', header: 'Amount', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'paidPaise', header: 'Paid', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'dueDate', header: 'Due Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Label', 'Amount', 'Paid', 'Due Date', 'Status']}
    csvRow={(i) => [i.label, formatINR(i.amountPaise), formatINR(i.paidPaise), i.dueDate, i.status]}
  />
);

export const OutstandingFeesView = () => (
  <CollectionModulePage
    title="Outstanding Fees & Ageing"
    description="Receivables register segmented by overdue ageing buckets. No automated external messages are sent."
    exportName="LEO-Outstanding-Fees"
    fetcher={async () => (await db.studentFees.toArray()).filter((f) => f.outstandingPaise > 0)}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'feeRef', header: 'Fee Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'totalPayablePaise', header: 'Total Fee', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'amountPaidPaise', header: 'Paid', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'outstandingPaise', header: 'Outstanding', cell: ({ getValue }) => <span className="font-semibold text-[#C84A4A] tabular-nums">{formatINR(getValue() as number)}</span> },
      { accessorKey: 'dueDate', header: 'Due Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      {
        id: 'ageing',
        header: 'Ageing Bucket',
        cell: ({ row }) => {
          const days = computeOverdueDays(row.original.dueDate, todayISO());
          return <StatusBadge label={getAgeingBucket(days)} tone={days > 0 ? 'red' : 'green'} />;
        },
      },
    ]}
    csvHeaders={['Ref', 'Total', 'Paid', 'Outstanding', 'Due Date']}
    csvRow={(f) => [f.feeRef, formatINR(f.totalPayablePaise), formatINR(f.amountPaidPaise), formatINR(f.outstandingPaise), f.dueDate]}
  />
);

export const RefundsView = () => (
  <CollectionModulePage
    title="Refunds & Adjustments"
    description="Controlled refund records preserving linked payment history."
    exportName="LEO-Refunds"
    fetcher={() => db.refunds.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'refundRef', header: 'Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'reason', header: 'Reason' },
      { accessorKey: 'approvedPaise', header: 'Approved Amount', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'method', header: 'Method' },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Date', 'Reason', 'Amount', 'Method', 'Status']}
    csvRow={(r) => [r.refundRef, r.date, r.reason, formatINR(r.approvedPaise), r.method, r.status]}
  />
);

export const ExpensesView = () => (
  <CollectionModulePage
    title="Business Expenses"
    description="Branch operating expenditure register using linked references to avoid duplicate cost posting."
    exportName="LEO-Expenses"
    fetcher={() => db.expenses.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'expenseRef', header: 'Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'category', header: 'Category' },
      { accessorKey: 'description', header: 'Description' },
      { accessorKey: 'amountPaise', header: 'Amount', cell: ({ getValue }) => <span className="font-semibold tabular-nums">{formatINR(getValue() as number)}</span> },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Ref', 'Date', 'Category', 'Description', 'Amount', 'Status']}
    csvRow={(e) => [e.expenseRef, e.date, e.category, e.description, formatINR(e.amountPaise), e.status]}
  />
);

export const CashCounterView = () => (
  <CollectionModulePage
    title="Cash Counter & Daily Reconciliation"
    description="Track physical cash opening, collections, refunds, expenses and expected closing balances separately from digital payments."
    exportName="LEO-Cash-Counter"
    fetcher={() => db.cashCounterSessions.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'cashier', header: 'Cashier' },
      { accessorKey: 'openingCashPaise', header: 'Opening', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'cashCollectionsPaise', header: 'Cash In', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'cashExpensesPaise', header: 'Cash Out', cell: ({ getValue }) => formatINR(getValue() as number) },
      { accessorKey: 'expectedClosingPaise', header: 'Expected Closing', cell: ({ getValue }) => <span className="font-semibold tabular-nums">{formatINR(getValue() as number)}</span> },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    ]}
    csvHeaders={['Date', 'Cashier', 'Opening', 'Collections', 'Expenses', 'Expected Closing', 'Status']}
    csvRow={(c) => [c.date, c.cashier, formatINR(c.openingCashPaise), formatINR(c.cashCollectionsPaise), formatINR(c.cashExpensesPaise), formatINR(c.expectedClosingPaise), c.status]}
  />
);

export function FinancialSummaryReportView() {
  const fees = useLiveQuery(() => db.studentFees.toArray(), []) ?? [];
  const payments = useLiveQuery(() => db.payments.toArray(), []) ?? [];
  const refunds = useLiveQuery(() => db.refunds.toArray(), []) ?? [];
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? [];
  const summary = useMemo(() => computeFinancialSummary({ fees, payments, refunds, expenses }), [fees, payments, refunds, expenses]);

  return (
    <div>
      <PageHeader
        title="Financial Summary & Profitability (Demo)"
        description="Integer-paise summary clearly separating billed course value from cash collections. Not an audited financial statement."
        badge={<StatusBadge label="No Double Counting" tone="green" />}
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <KpiCard label="Net Contracted Value" value={formatINR(summary.netContractedPaise)} sublabel={`Gross ${formatINR(summary.billedFeesPaise)}`} icon={<FileBarChart className="h-4 w-4" />} accent="navy" />
        <KpiCard label="Cash & Digital Collections" value={formatINR(summary.collectionsPaise)} sublabel="Simulated local receipts" icon={<BadgeIndianRupee className="h-4 w-4" />} accent="green" />
        <KpiCard label="Outstanding Receivables" value={formatINR(summary.outstandingPaise)} icon={<AlertCircle className="h-4 w-4" />} accent="amber" />
        <KpiCard label="Operating Cash Result" value={formatINR(summary.operatingCashResultPaise)} sublabel={`Expenses ${formatINR(summary.expensesPaise)}`} icon={<CarFront className="h-4 w-4" />} accent={summary.operatingCashResultPaise >= 0 ? 'teal' : 'red'} />
      </div>
    </div>
  );
}

export const BranchesView = () => (
  <CollectionModulePage
    title="Branch Management"
    description="Multi-branch driving school centres in Tamil Nadu (fictional demonstration locations)."
    exportName="LEO-Branches"
    fetcher={() => db.branches.toArray()}
    columns={[
      { accessorKey: 'code', header: 'Code', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'name', header: 'Branch Name', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'city', header: 'City' },
      { accessorKey: 'managerName', header: 'Branch Manager' },
      { accessorKey: 'openTime', header: 'Hours', cell: ({ row }) => `${row.original.openTime}–${row.original.closeTime}` },
      { accessorKey: 'receiptPrefix', header: 'Receipt Prefix', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'active', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() ? 'Active' : 'Inactive'} /> },
    ]}
    stats={[{ label: 'Active Branches', compute: (r) => r.filter((b) => b.active).length, icon: <Building2 className="h-4 w-4" />, accent: 'teal' }]}
    csvHeaders={['Code', 'Name', 'City', 'Manager', 'Hours', 'Prefix']}
    csvRow={(b) => [b.code, b.name, b.city, b.managerName, `${b.openTime}-${b.closeTime}`, b.receiptPrefix]}
  />
);

export const StaffView = () => (
  <CollectionModulePage
    title="Staff Management"
    description="Fictional demonstration staff directory across leadership, admissions, scheduling, fleet, coordination and finance."
    exportName="LEO-Staff"
    fetcher={() => db.staff.toArray()}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'employeeId', header: 'Employee ID', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
      { accessorKey: 'name', header: 'Name', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
      { accessorKey: 'designation', header: 'Designation' },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'joiningDate', header: 'Joined', cell: ({ getValue }) => formatDate(getValue() as string) },
      { accessorKey: 'active', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() ? 'Active' : 'Inactive'} /> },
    ]}
    csvHeaders={['ID', 'Name', 'Designation', 'Department', 'Joined']}
    csvRow={(s) => [s.employeeId, s.name, s.designation, s.department, s.joiningDate]}
  />
);

export const ActivityHistoryView = () => (
  <CollectionModulePage
    title="Activity History"
    description="Read-only operational audit log of admissions, schedule changes, completions, payments and system updates."
    exportName="LEO-Activity-History"
    fetcher={async () => (await db.activityLogs.toArray()).sort((a, b) => b.timestamp.localeCompare(a.timestamp))}
    branchFilterKey="branchId"
    columns={[
      { accessorKey: 'timestamp', header: 'Date & Time', cell: ({ getValue }) => <span className="font-mono text-[11.5px]">{formatDate(getValue() as string, 'dd MMM HH:mm')}</span> },
      { accessorKey: 'user', header: 'User' },
      { accessorKey: 'module', header: 'Module' },
      { accessorKey: 'action', header: 'Action', cell: ({ getValue }) => <StatusBadge label={getValue() as string} dot={false} /> },
      { accessorKey: 'recordRef', header: 'Record Ref', cell: ({ getValue }) => <span className="font-mono text-[11.5px]">{getValue() as string}</span> },
      { accessorKey: 'summary', header: 'Summary' },
    ]}
    csvHeaders={['Timestamp', 'User', 'Module', 'Action', 'Ref', 'Summary']}
    csvRow={(l) => [l.timestamp, l.user, l.module, l.action, l.recordRef, l.summary]}
  />
);
