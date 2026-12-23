import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/dialogs/Modal';
import { formatDate, todayISO, uid } from '@/lib/utils';
import { exportToCSV, exportToExcel } from '@/utils/export';
import type { EnquirySource, EnquiryStatus, StudentEnquiry } from '@/types/models';

export function EnquiriesPage() {
  const navigate = useNavigate();
  const branchId = useAppStore((s) => s.selectedBranchId);
  const [open, setOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');

  const enquiries = useLiveQuery(() => db.enquiries.toArray(), []) ?? [];
  const courses = useLiveQuery(() => db.courses.toArray(), []) ?? [];
  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];

  const [form, setForm] = useState({
    studentName: '',
    phone: '',
    email: '',
    city: 'Erode',
    branchId: branchId !== 'all' ? branchId : 'br-erode',
    interestedCourseId: 'crs-1',
    source: 'Walk-in' as EnquirySource,
    preferredPeriod: 'Morning' as StudentEnquiry['preferredPeriod'],
    preferredTime: '08:00',
    followUpDate: todayISO(),
    notes: '',
  });

  const filtered = useMemo(
    () =>
      enquiries
        .filter((e) => (branchId === 'all' || e.branchId === branchId) && (statusFilter === 'All' || e.status === statusFilter))
        .sort((a, b) => b.enquiryDate.localeCompare(a.enquiryDate)),
    [enquiries, branchId, statusFilter]
  );

  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentName.trim()) return;
    const course = courseMap.get(form.interestedCourseId);
    const ref = `LEO-ENQ-${String(enquiries.length + 1001)}`;
    const dup = enquiries.some((x) => x.phone === form.phone && form.phone.trim() !== '');
    if (dup) {
      toast.warning('Another enquiry exists with this contact placeholder. Review carefully before merging.');
    }
    await db.enquiries.add({
      id: uid(),
      enquiryRef: ref,
      studentName: form.studentName.trim(),
      phone: form.phone || '+91 90000 00000',
      email: form.email || 'lead@demo.example',
      city: form.city,
      enquiryDate: todayISO(),
      branchId: form.branchId,
      interestedCourseId: form.interestedCourseId,
      preferredVehicleCategory: course?.vehicleCategory ?? 'Manual Car',
      preferredTransmission: course?.transmission ?? 'Manual',
      previousExperience: 'Beginner',
      preferredPeriod: form.preferredPeriod,
      preferredTime: form.preferredTime,
      budgetRange: '₹5,000 – ₹10,000',
      source: form.source,
      assignedExecutive: 'Anitha R.',
      followUpDate: form.followUpDate,
      status: 'New',
      notes: form.notes,
      createdAt: new Date().toISOString(),
    });
    await logActivity({
      user: 'Simulated Admin',
      role: 'Admission Executive',
      module: 'Student Enquiries',
      action: 'Enquiry Added',
      recordRef: ref,
      branchId: form.branchId,
      summary: `Created enquiry ${ref} for ${form.studentName}.`,
    });
    toast.success(`Created enquiry ${ref}`);
    setOpen(false);
    setForm((f) => ({ ...f, studentName: '', phone: '', email: '', notes: '' }));
  };

  const columns: ColumnDef<StudentEnquiry>[] = [
    { accessorKey: 'enquiryRef', header: 'Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
    { accessorKey: 'studentName', header: 'Student Name', cell: ({ getValue }) => <span className="font-medium">{getValue() as string}</span> },
    { accessorKey: 'phone', header: 'Demo Contact', cell: ({ getValue }) => <span className="font-mono text-[11.5px] text-[var(--text-secondary)]">{getValue() as string}</span> },
    {
      id: 'course',
      header: 'Interested Course',
      cell: ({ row }) => <span className="text-[12px]">{courseMap.get(row.original.interestedCourseId)?.name ?? '—'}</span>,
    },
    { accessorKey: 'source', header: 'Source' },
    { accessorKey: 'followUpDate', header: 'Follow-up', cell: ({ getValue }) => formatDate(getValue() as string) },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) =>
        row.original.status !== 'Converted' ? (
          <Button
            variant="outline"
            size="sm"
            onClick={(ev) => {
              ev.stopPropagation();
              navigate(`/admissions?enquiryId=${row.original.id}`);
            }}
          >
            Convert <ArrowRight className="h-3 w-3" />
          </Button>
        ) : null,
    },
  ];

  const headers = ['Ref', 'Name', 'Phone', 'Source', 'Follow-up', 'Status'];
  const rows = () => filtered.map((e) => [e.enquiryRef, e.studentName, e.phone, e.source, e.followUpDate, e.status]);

  return (
    <div>
      <PageHeader
        title="Student Enquiries"
        description="Track admissions leads, enquiry sources, follow-up dates and convert qualified prospects into student enrolments."
        actions={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> New Enquiry
          </Button>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search enquiries by name, ref or phone..."
        onExportCSV={() => exportToCSV('LEO-Enquiries', headers, rows())}
        onExportExcel={() => exportToExcel('LEO-Enquiries', 'Enquiries', headers, rows())}
        toolbarExtra={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2.5 text-[12px]"
          >
            <option value="All">All Statuses</option>
            {(['New', 'Contacted', 'Course Explained', 'Follow-up Scheduled', 'Admission Pending', 'Converted', 'Not Interested', 'Closed'] as EnquiryStatus[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        }
      />

      <Modal open={open} onOpenChange={setOpen} title="Add Student Enquiry" size="lg">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium mb-1">Student Name *</label>
              <input value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} required className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Demo Mobile Placeholder</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 90000 00000" className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Branch</label>
              <select value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })} className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Interested Course</label>
              <select value={form.interestedCourseId} onChange={(e) => setForm({ ...form, interestedCourseId: e.target.value })} className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Enquiry Source</label>
              <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value as EnquirySource })} className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                {(['Walk-in', 'Telephone Enquiry', 'Website Enquiry', 'Student Referral', 'Social Media Campaign', 'Corporate Enquiry'] as EnquirySource[]).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Follow-up Date</label>
              <input type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium mb-1">Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 py-2 text-[13px]" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-color)]">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Enquiry</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
