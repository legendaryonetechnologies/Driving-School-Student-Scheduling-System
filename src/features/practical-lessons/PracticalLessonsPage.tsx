import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { ColumnDef } from '@tanstack/react-table';
import { CalendarPlus, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { cancelPracticalLessonTx, completePracticalLessonTx } from '@/database/transactions/operations';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { QuickLessonModal } from '@/components/scheduling/QuickLessonModal';
import { formatDate, formatTime } from '@/lib/utils';
import { exportToCSV, exportToExcel } from '@/utils/export';
import type { PracticalLesson } from '@/types/models';

export function PracticalLessonsPage() {
  const branchId = useAppStore((s) => s.selectedBranchId);
  const [statusFilter, setStatusFilter] = useState('All');
  const [quickOpen, setQuickOpen] = useState(false);

  const lessons = useLiveQuery(() => db.practicalLessons.toArray(), []) ?? [];
  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];

  const stuMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);
  const instMap = useMemo(() => new Map(instructors.map((i) => [i.id, i])), [instructors]);
  const vehMap = useMemo(() => new Map(vehicles.map((v) => [v.id, v])), [vehicles]);

  const filtered = useMemo(
    () =>
      lessons
        .filter((l) => (branchId === 'all' || l.branchId === branchId) && (statusFilter === 'All' || l.status === statusFilter))
        .sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime)),
    [lessons, branchId, statusFilter]
  );

  const columns: ColumnDef<PracticalLesson>[] = [
    { accessorKey: 'lessonRef', header: 'Lesson Ref', cell: ({ getValue }) => <span className="font-mono text-[12px] text-[#087F8C] dark:text-[#70D6DC]">{getValue() as string}</span> },
    { id: 'student', header: 'Student', cell: ({ row }) => <span className="font-medium">{stuMap.get(row.original.studentId)?.name ?? '—'}</span> },
    { id: 'instructor', header: 'Instructor', cell: ({ row }) => instMap.get(row.original.instructorId)?.name ?? '—' },
    { id: 'vehicle', header: 'Vehicle', cell: ({ row }) => <span className="font-mono text-[11.5px]">{vehMap.get(row.original.vehicleId)?.vehicleCode ?? '—'}</span> },
    { accessorKey: 'date', header: 'Date', cell: ({ getValue }) => formatDate(getValue() as string) },
    { accessorKey: 'startTime', header: 'Time', cell: ({ getValue }) => <span className="font-mono text-[11.5px]">{formatTime(getValue() as string)}</span> },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const l = row.original;
        if (l.status !== 'Scheduled' && l.status !== 'Confirmed' && l.status !== 'In Progress') return null;
        return (
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={async (e) => {
                e.stopPropagation();
                const res = await completePracticalLessonTx({ lessonId: l.id });
                if (res.ok) toast.success(`Completed ${l.lessonRef}`);
                else toast.error(res.error);
              }}
            >
              <CheckCircle2 className="h-3 w-3 text-[#23834F]" /> Complete
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={async (e) => {
                e.stopPropagation();
                const res = await cancelPracticalLessonTx({ lessonId: l.id, reason: 'Cancelled from schedule register' });
                if (res.ok) toast.info(`Cancelled ${l.lessonRef} & released credit`);
                else toast.error(res.error);
              }}
            >
              <XCircle className="h-3.5 w-3.5 text-[#C84A4A]" />
            </Button>
          </div>
        );
      },
    },
  ];

  const headers = ['Ref', 'Student', 'Instructor', 'Vehicle', 'Date', 'Time', 'Status'];
  const rows = () =>
    filtered.map((l) => [
      l.lessonRef,
      stuMap.get(l.studentId)?.name ?? '',
      instMap.get(l.instructorId)?.name ?? '',
      vehMap.get(l.vehicleId)?.vehicleCode ?? '',
      l.date,
      l.startTime,
      l.status,
    ]);

  return (
    <div>
      <PageHeader
        title="Practical Driving Lessons"
        description="Manage individual behind-the-wheel lesson bookings, transactional completions and credit-releasing cancellations."
        actions={
          <Button size="sm" onClick={() => setQuickOpen(true)}>
            <CalendarPlus className="h-3.5 w-3.5" /> Schedule Lesson
          </Button>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search lessons by ref, student or status..."
        onExportCSV={() => exportToCSV('LEO-Practical-Lessons', headers, rows())}
        onExportExcel={() => exportToExcel('LEO-Practical-Lessons', 'Practical Lessons', headers, rows())}
        toolbarExtra={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2.5 text-[12px]"
          >
            <option value="All">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Confirmed">Confirmed</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Absent">Absent</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        }
      />

      <QuickLessonModal open={quickOpen} onOpenChange={setQuickOpen} />
    </div>
  );
}
