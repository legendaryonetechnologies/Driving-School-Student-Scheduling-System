import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Users,
  UserPlus,
  Gauge,
  Presentation,
  UserCheck,
  CarFront,
  BadgeIndianRupee,
  AlertCircle,
  Download,
  CalendarPlus,
  Clock,
  AlertTriangle,
  ArrowRight,
  Wrench,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader, KpiCard } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { QuickLessonModal } from '@/components/scheduling/QuickLessonModal';
import { formatDate, formatINR, formatTime, todayISO } from '@/lib/utils';
import { exportToPDF } from '@/utils/export';
import { detectScheduleConflicts } from '@/domain/scheduling/engine';

const CHART_COLORS = ['#087F8C', '#5266BC', '#D89B38', '#23834F', '#9064B7', '#C84A4A'];

export function DashboardPage() {
  const navigate = useNavigate();
  const branchId = useAppStore((s) => s.selectedBranchId);
  const [quickOpen, setQuickOpen] = useState(false);

  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const enrolments = useLiveQuery(() => db.enrolments.toArray(), []) ?? [];
  const courses = useLiveQuery(() => db.courses.toArray(), []) ?? [];
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  const lessons = useLiveQuery(() => db.practicalLessons.toArray(), []) ?? [];
  const theoryClasses = useLiveQuery(() => db.theoryClasses.toArray(), []) ?? [];
  const fees = useLiveQuery(() => db.studentFees.toArray(), []) ?? [];
  const payments = useLiveQuery(() => db.payments.toArray(), []) ?? [];
  const maintenance = useLiveQuery(() => db.vehicleMaintenance.toArray(), []) ?? [];
  const reschedules = useLiveQuery(() => db.rescheduleRequests.toArray(), []) ?? [];
  const exceptions = useLiveQuery(() => db.availabilityExceptions.toArray(), []) ?? [];
  const testAppointments = useLiveQuery(() => db.testAppointments.toArray(), []) ?? [];
  const mockTests = useLiveQuery(() => db.mockTests.toArray(), []) ?? [];

  const today = todayISO();
  const currentMonth = today.slice(0, 7);

  const inBranch = <T extends { branchId: string }>(arr: T[]) =>
    branchId === 'all' ? arr : arr.filter((x) => x.branchId === branchId);

  const bStudents = useMemo(() => inBranch(students), [students, branchId]);
  const bEnrolments = useMemo(() => inBranch(enrolments), [enrolments, branchId]);
  const bInstructors = useMemo(() => inBranch(instructors), [instructors, branchId]);
  const bVehicles = useMemo(() => inBranch(vehicles), [vehicles, branchId]);
  const bLessons = useMemo(() => inBranch(lessons), [lessons, branchId]);
  const bTheory = useMemo(() => inBranch(theoryClasses), [theoryClasses, branchId]);
  const bFees = useMemo(() => inBranch(fees), [fees, branchId]);
  const bPayments = useMemo(() => inBranch(payments), [payments, branchId]);
  const bMaintenance = useMemo(() => inBranch(maintenance), [maintenance, branchId]);
  const bReschedules = useMemo(() => inBranch(reschedules), [reschedules, branchId]);

  const activeStudents = bStudents.filter((s) => s.status !== 'Archived' && s.status !== 'Withdrawn' && s.status !== 'Course Completed').length;
  const newAdmissionsMonth = bStudents.filter((s) => s.enrolmentDate.startsWith(currentMonth)).length;
  const todayLessons = bLessons
    .filter((l) => l.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const todayTheory = bTheory.filter((t) => t.date === today).length;
  const availableInstructors = bInstructors.filter((i) => i.active && i.availabilityStatus === 'Available').length;
  const availableVehicles = bVehicles.filter((v) => v.status === 'Available' || v.status === 'Scheduled' || v.status === 'In Training').length;
  const monthlyCollectionPaise = bPayments
    .filter((p) => p.date.startsWith(currentMonth))
    .reduce((s, p) => s + p.amountPaise, 0);
  const outstandingPaise = bFees.reduce((s, f) => s + Math.max(0, f.outstandingPaise), 0);

  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const instMap = useMemo(() => new Map(instructors.map((i) => [i.id, i])), [instructors]);
  const vehMap = useMemo(() => new Map(vehicles.map((v) => [v.id, v])), [vehicles]);
  const branchName = branchId === 'all' ? 'All Branches' : branches.find((b) => b.id === branchId)?.name ?? 'Selected Branch';

  const conflicts = useMemo(
    () =>
      detectScheduleConflicts({
        lessons: bLessons,
        theoryClasses: bTheory,
        instructors: bInstructors,
        vehicles: bVehicles,
        exceptions: inBranch(exceptions),
        maintenance: bMaintenance,
      }),
    [bLessons, bTheory, bInstructors, bVehicles, exceptions, bMaintenance, branchId]
  );

  // Course-wise enrolment chart
  const courseChartData = useMemo(() => {
    const counts = new Map<string, number>();
    bEnrolments.forEach((e) => {
      const cName = courses.find((c) => c.id === e.courseId)?.name ?? e.courseNameSnapshot;
      const short = cName.length > 18 ? `${cName.slice(0, 18)}…` : cName;
      counts.set(short, (counts.get(short) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value })).slice(0, 6);
  }, [bEnrolments, courses]);

  // Branch performance chart
  const branchPerfData = useMemo(
    () =>
      branches.map((b) => ({
        name: b.city,
        students: students.filter((s) => s.branchId === b.id).length,
        collectionK: Math.round(
          payments.filter((p) => p.branchId === b.id).reduce((s, p) => s + p.amountPaise, 0) / 100000
        ),
      })),
    [branches, students, payments]
  );

  // Lesson completion trend (last 7 days)
  const lessonTrendData = useMemo(() => {
    const dates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().slice(0, 10);
    });
    return dates.map((d) => ({
      day: formatDate(d, 'dd MMM'),
      completed: bLessons.filter((l) => l.date === d && l.status === 'Completed').length,
      scheduled: bLessons.filter((l) => l.date === d && (l.status === 'Scheduled' || l.status === 'Confirmed' || l.status === 'In Progress')).length,
    }));
  }, [bLessons]);

  const activeMaintenance = bMaintenance.filter((m) => m.status !== 'Completed' && m.status !== 'Cancelled');
  const pendingResched = bReschedules.filter((r) => r.status === 'Requested' || r.status === 'Under Review');
  const overdueFeesCount = bFees.filter((f) => f.status === 'Overdue').length;
  const upcomingMocks = inBranch(mockTests).filter((m) => m.status === 'Scheduled').length;
  const upcomingTests = inBranch(testAppointments).filter((t) => t.date >= today && t.status !== 'Cancelled').length;

  const handleDownloadSummary = async () => {
    await exportToPDF({
      filename: `LEO-Operations-Summary-${today}`,
      title: `Driving School Operations Summary — ${branchName}`,
      subtitle: `Business Date: ${formatDate(today)} · Generated locally`,
      headers: ['Metric', 'Value'],
      rows: [
        ['Active Students', activeStudents],
        ['New Admissions This Month', newAdmissionsMonth],
        ["Today's Driving Lessons", todayLessons.length],
        ["Today's Theory Classes", todayTheory],
        ['Available Instructors', `${availableInstructors} / ${bInstructors.length}`],
        ['Available Training Vehicles', `${availableVehicles} / ${bVehicles.length}`],
        ['Monthly Fee Collection', formatINR(monthlyCollectionPaise)],
        ['Outstanding Student Fees', formatINR(outstandingPaise)],
        ['Active Maintenance Blocks', activeMaintenance.length],
        ['Pending Rescheduling Requests', pendingResched.length],
      ],
    });
  };

  return (
    <div>
      <PageHeader
        title="Driving School Operations"
        description={`${branchName} · ${formatDate(today, 'EEEE, dd MMMM yyyy')} — Live overview of admissions, lessons, fleet and finance.`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleDownloadSummary}>
              <Download className="h-3.5 w-3.5" /> Download Summary
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/admissions')}>
              <UserPlus className="h-3.5 w-3.5" /> New Admission
            </Button>
            <Button size="sm" onClick={() => setQuickOpen(true)}>
              <CalendarPlus className="h-3.5 w-3.5" /> Schedule Lesson
            </Button>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <KpiCard
          label="Active Students"
          value={activeStudents}
          sublabel={`${bStudents.filter((s) => s.status === 'Course Completed').length} completed courses`}
          icon={<Users className="h-4 w-4" />}
          accent="teal"
          onClick={() => navigate('/students')}
        />
        <KpiCard
          label="New Admissions (Month)"
          value={newAdmissionsMonth}
          sublabel={`Total ${bStudents.length} student profiles`}
          icon={<UserPlus className="h-4 w-4" />}
          accent="navy"
          onClick={() => navigate('/admissions')}
        />
        <KpiCard
          label="Today's Driving Lessons"
          value={todayLessons.length}
          sublabel={`${todayLessons.filter((l) => l.status === 'Completed').length} completed today`}
          icon={<Gauge className="h-4 w-4" />}
          accent="teal"
          onClick={() => navigate('/practical-lessons')}
        />
        <KpiCard
          label="Today's Theory Classes"
          value={todayTheory}
          sublabel={`${bTheory.filter((t) => t.status === 'Scheduled').length} upcoming sessions`}
          icon={<Presentation className="h-4 w-4" />}
          accent="indigo"
          onClick={() => navigate('/theory-classes')}
        />
        <KpiCard
          label="Available Instructors"
          value={`${availableInstructors} / ${bInstructors.length}`}
          sublabel={`${bInstructors.filter((i) => i.availabilityStatus === 'On Leave').length} on leave`}
          icon={<UserCheck className="h-4 w-4" />}
          accent="green"
          onClick={() => navigate('/instructors')}
        />
        <KpiCard
          label="Available Vehicles"
          value={`${availableVehicles} / ${bVehicles.length}`}
          sublabel={`${activeMaintenance.length} maintenance blocks`}
          icon={<CarFront className="h-4 w-4" />}
          accent="amber"
          onClick={() => navigate('/vehicles')}
        />
        <KpiCard
          label="Monthly Fee Collection"
          value={formatINR(monthlyCollectionPaise)}
          sublabel="Simulated local receipts"
          icon={<BadgeIndianRupee className="h-4 w-4" />}
          accent="green"
          onClick={() => navigate('/finance/collection')}
        />
        <KpiCard
          label="Outstanding Student Fees"
          value={formatINR(outstandingPaise)}
          sublabel={`${overdueFeesCount} overdue accounts`}
          icon={<AlertCircle className="h-4 w-4" />}
          accent="red"
          onClick={() => navigate('/finance/outstanding')}
        />
      </div>

      {/* Training Lifecycle Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-5">
        {[
          { label: 'Awaiting First Lesson', val: bStudents.filter((s) => s.status === 'Active' || s.status === 'Training Scheduled').length, to: '/students' },
          { label: 'Currently Training', val: bStudents.filter((s) => s.status === 'Training In Progress').length, to: '/student-progress' },
          { label: 'Upcoming Mock Tests', val: upcomingMocks, to: '/mock-tests' },
          { label: 'Completed Courses', val: bStudents.filter((s) => s.status === 'Course Completed').length, to: '/licence/completions' },
          { label: 'Test Appointments', val: upcomingTests, to: '/licence/appointments' },
          { label: 'Schedule Conflicts', val: conflicts.length, to: '/scheduling/conflicts' },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => navigate(item.to)}
            className="card-surface px-3.5 py-2.5 text-left hover:border-[#087F8C]/50 transition-colors cursor-pointer"
          >
            <div className="text-[11px] text-[var(--text-muted)] truncate">{item.label}</div>
            <div className="mt-0.5 font-display text-[20px] font-bold text-[var(--text-primary)] tabular-nums">
              {item.val}
            </div>
          </button>
        ))}
      </div>

      {/* Live Daily Schedule + Operational Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-5">
        <div className="card-surface xl:col-span-2 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#087F8C]" />
              <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
                Live Daily Schedule — {formatDate(today, 'dd MMM yyyy')}
              </h2>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/calendar')}>
              Master Calendar <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead className="sticky top-0 bg-[var(--bg-surface)] z-10 border-b border-[var(--border-color)]">
                <tr>
                  <th className="px-3.5 py-2 font-semibold text-[var(--text-secondary)]">Time</th>
                  <th className="px-3.5 py-2 font-semibold text-[var(--text-secondary)]">Student</th>
                  <th className="px-3.5 py-2 font-semibold text-[var(--text-secondary)]">Instructor</th>
                  <th className="px-3.5 py-2 font-semibold text-[var(--text-secondary)]">Vehicle</th>
                  <th className="px-3.5 py-2 font-semibold text-[var(--text-secondary)]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {todayLessons.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[var(--text-muted)]">
                      No practical lessons scheduled for today in this branch.
                    </td>
                  </tr>
                ) : (
                  todayLessons.slice(0, 14).map((l) => (
                    <tr key={l.id} className="hover:bg-[var(--bg-surface)]/45">
                      <td className="px-3.5 py-2 font-mono text-[11.5px] whitespace-nowrap text-[var(--text-primary)]">
                        {formatTime(l.startTime)}
                      </td>
                      <td className="px-3.5 py-2 font-medium text-[var(--text-primary)] whitespace-nowrap">
                        {studentMap.get(l.studentId)?.name ?? 'Student'}
                      </td>
                      <td className="px-3.5 py-2 text-[var(--text-secondary)] whitespace-nowrap">
                        {instMap.get(l.instructorId)?.name ?? '—'}
                      </td>
                      <td className="px-3.5 py-2 font-mono text-[11.5px] text-[var(--text-secondary)] whitespace-nowrap">
                        {vehMap.get(l.vehicleId)?.vehicleCode ?? '—'}
                      </td>
                      <td className="px-3.5 py-2">
                        <StatusBadge label={l.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-surface flex flex-col">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#D89B38]" />
              <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
                Operational Alerts
              </h2>
            </div>
          </div>
          <div className="p-3.5 space-y-2.5 flex-1">
            <button
              onClick={() => navigate('/vehicles/maintenance')}
              className="flex w-full items-start gap-2.5 rounded-lg border border-[#B86C39]/25 bg-[#B86C39]/8 p-2.5 text-left hover:bg-[#B86C39]/12 cursor-pointer"
            >
              <Wrench className="h-4 w-4 text-[#B86C39] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                  {activeMaintenance.length} Vehicle Maintenance Block{activeMaintenance.length === 1 ? '' : 's'}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Blocked automatically from practical lesson scheduling.
                </div>
              </div>
            </button>

            <button
              onClick={() => navigate('/rescheduling')}
              className="flex w-full items-start gap-2.5 rounded-lg border border-[#D89B38]/30 bg-[#D89B38]/8 p-2.5 text-left hover:bg-[#D89B38]/14 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4 text-[#B17B25] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                  {pendingResched.length} Pending Rescheduling Requests
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Review proposed alternative slots & transfer reservations.
                </div>
              </div>
            </button>

            <button
              onClick={() => navigate('/finance/outstanding')}
              className="flex w-full items-start gap-2.5 rounded-lg border border-[#C84A4A]/25 bg-[#C84A4A]/8 p-2.5 text-left hover:bg-[#C84A4A]/12 cursor-pointer"
            >
              <AlertCircle className="h-4 w-4 text-[#C84A4A] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                  {overdueFeesCount} Overdue Student Fee Accounts
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  Total receivables: {formatINR(outstandingPaise)}
                </div>
              </div>
            </button>

            <div className="pt-2 border-t border-[var(--border-color)]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Quick Actions
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={() => navigate('/admissions')}>New Admission</Button>
                <Button variant="outline" size="sm" onClick={() => setQuickOpen(true)}>Book Lesson</Button>
                <Button variant="outline" size="sm" onClick={() => navigate('/finance/collection')}>Collect Fee</Button>
                <Button variant="outline" size="sm" onClick={() => navigate('/daily-operations')}>Daily Ops</Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card-surface p-4">
          <h3 className="font-display text-[14px] font-bold text-[var(--text-primary)] mb-3">
            Practical Lesson Activity (7 Days)
          </h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={lessonTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)', fontSize: 12 }} />
                <Area type="monotone" dataKey="completed" name="Completed" stroke="#23834F" fill="#23834F" fillOpacity={0.2} />
                <Area type="monotone" dataKey="scheduled" name="Scheduled" stroke="#087F8C" fill="#087F8C" fillOpacity={0.18} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-4">
          <h3 className="font-display text-[14px] font-bold text-[var(--text-primary)] mb-3">
            Course-wise Enrolments
          </h3>
          <div className="h-[220px] w-full flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={courseChartData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={2}>
                  {courseChartData.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-4">
          <h3 className="font-display text-[14px] font-bold text-[var(--text-primary)] mb-3">
            Branch Performance (Students & ₹k)
          </h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchPerfData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)', fontSize: 12 }} />
                <Bar dataKey="students" name="Students" fill="#087F8C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collectionK" name="Collected (₹k)" fill="#D89B38" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <QuickLessonModal open={quickOpen} onOpenChange={setQuickOpen} />
    </div>
  );
}
