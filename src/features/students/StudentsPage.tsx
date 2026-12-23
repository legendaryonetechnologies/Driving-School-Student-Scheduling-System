import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import type { ColumnDef } from '@tanstack/react-table';
import { UserPlus } from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR } from '@/lib/utils';
import { exportToCSV, exportToExcel } from '@/utils/export';
import type { Student } from '@/types/models';

export function StudentsPage() {
  const navigate = useNavigate();
  const branchId = useAppStore((s) => s.selectedBranchId);
  const [statusFilter, setStatusFilter] = useState('All');

  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const enrolments = useLiveQuery(() => db.enrolments.toArray(), []) ?? [];
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const fees = useLiveQuery(() => db.studentFees.toArray(), []) ?? [];
  const lessons = useLiveQuery(() => db.practicalLessons.toArray(), []) ?? [];

  const enrMap = useMemo(() => new Map(enrolments.map((e) => [e.studentId, e])), [enrolments]);
  const instMap = useMemo(() => new Map(instructors.map((i) => [i.id, i])), [instructors]);
  const feeMap = useMemo(() => new Map(fees.map((f) => [f.studentId, f])), [fees]);

  const filtered = useMemo(
    () =>
      students.filter(
        (s) => (branchId === 'all' || s.branchId === branchId) && (statusFilter === 'All' || s.status === statusFilter)
      ),
    [students, branchId, statusFilter]
  );

  const columns: ColumnDef<Student>[] = [
    {
      accessorKey: 'studentId',
      header: 'Student ID',
      cell: ({ getValue }) => <span className="font-mono text-[12px] font-medium text-[#087F8C] dark:text-[#70D6DC]">{getValue() as string}</span>,
    },
    { accessorKey: 'name', header: 'Student Name', cell: ({ getValue }) => <span className="font-semibold">{getValue() as string}</span> },
    {
      id: 'course',
      header: 'Course',
      cell: ({ row }) => <span className="text-[12px]">{enrMap.get(row.original.id)?.courseNameSnapshot ?? '—'}</span>,
    },
    {
      id: 'instructor',
      header: 'Instructor',
      cell: ({ row }) => instMap.get(row.original.assignedInstructorId ?? '')?.name ?? 'Unassigned',
    },
    { accessorKey: 'enrolmentDate', header: 'Enrolled', cell: ({ getValue }) => formatDate(getValue() as string) },
    {
      id: 'progress',
      header: 'Completed',
      cell: ({ row }) => {
        const enr = enrMap.get(row.original.id);
        const done = lessons.filter((l) => l.studentId === row.original.id && l.status === 'Completed').length;
        const total = enr ? enr.includedPracticalCredits + enr.additionalPracticalCredits : 0;
        return <span className="font-mono text-[12px] tabular-nums">{done} / {total}</span>;
      },
    },
    {
      id: 'feeStatus',
      header: 'Balance',
      cell: ({ row }) => {
        const f = feeMap.get(row.original.id);
        return (
          <div className="flex flex-col">
            <span className="text-[12px] font-medium tabular-nums">{formatINR(f?.outstandingPaise ?? 0)}</span>
            {f && <span className="text-[10px] text-[var(--text-muted)]">{f.status}</span>}
          </div>
        );
      },
    },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
  ];

  const headers = ['Student ID', 'Name', 'Course', 'Instructor', 'Enrolled', 'Status'];
  const rows = () =>
    filtered.map((s) => [
      s.studentId,
      s.name,
      enrMap.get(s.id)?.courseNameSnapshot ?? '',
      instMap.get(s.assignedInstructorId ?? '')?.name ?? '',
      s.enrolmentDate,
      s.status,
    ]);

  return (
    <div>
      <PageHeader
        title="Student Directory"
        description="Complete roster of active, scheduled, in-progress and completed driving school learners. Click any row to open the student profile."
        actions={
          <Button size="sm" onClick={() => navigate('/admissions')}>
            <UserPlus className="h-3.5 w-3.5" /> New Admission
          </Button>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search by student name or ID (e.g., LEO-STD-0042)..."
        onRowClick={(s) => navigate(`/students/${s.id}`)}
        onExportCSV={() => exportToCSV('LEO-Students', headers, rows())}
        onExportExcel={() => exportToExcel('LEO-Students', 'Students', headers, rows())}
        toolbarExtra={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2.5 text-[12px]"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Training Scheduled">Training Scheduled</option>
            <option value="Training In Progress">Training In Progress</option>
            <option value="Course Completed">Course Completed</option>
          </select>
        }
      />
    </div>
  );
}
