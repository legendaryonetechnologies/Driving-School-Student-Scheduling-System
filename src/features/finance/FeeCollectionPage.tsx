import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { ColumnDef } from '@tanstack/react-table';
import { BadgeIndianRupee, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '@/database/db';
import { recordFeePaymentTx } from '@/database/transactions/operations';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/dialogs/Modal';
import { formatDate, formatINR, rupeesToPaise, todayISO } from '@/lib/utils';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';
import { BRAND } from '@/config/brand';
import type { PaymentMethod, StudentFee } from '@/types/models';

export function FeeCollectionPage() {
  const branchId = useAppStore((s) => s.selectedBranchId);
  const fees = useLiveQuery(() => db.studentFees.toArray(), []) ?? [];
  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const stuMap = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);

  const [selectedFee, setSelectedFee] = useState<StudentFee | null>(null);
  const [amountRupees, setAmountRupees] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(
    () => fees.filter((f) => branchId === 'all' || f.branchId === branchId),
    [fees, branchId]
  );

  const openPay = (fee: StudentFee) => {
    setSelectedFee(fee);
    setAmountRupees(String(Math.round(fee.outstandingPaise / 100)));
    setNotes('');
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFee) return;
    const paise = rupeesToPaise(Number(amountRupees));
    const res = await recordFeePaymentTx({
      feeId: selectedFee.id,
      amountPaise: paise,
      method,
      date: todayISO(),
      notes,
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Payment recorded! Receipt: ${res.payment?.receiptNo}`);
    if (res.payment) {
      await exportToPDF({
        filename: `Receipt-${res.payment.receiptNo}`,
        title: `Fee Receipt — ${res.payment.receiptNo}`,
        subtitle: `Student: ${stuMap.get(selectedFee.studentId)?.name ?? ''} · Date: ${formatDate(todayISO())}`,
        headers: ['Receipt No', 'Method', 'Amount Paid', 'Remaining Balance'],
        rows: [[res.payment.receiptNo, method, formatINR(paise), formatINR(res.updatedFee?.outstandingPaise ?? 0)]],
        disclaimer: BRAND.receiptDisclaimer,
      });
    }
    setSelectedFee(null);
  };

  const columns: ColumnDef<StudentFee>[] = [
    { accessorKey: 'feeRef', header: 'Fee Ref', cell: ({ getValue }) => <span className="font-mono text-[12px]">{getValue() as string}</span> },
    { id: 'student', header: 'Student', cell: ({ row }) => <span className="font-semibold">{stuMap.get(row.original.studentId)?.name ?? '—'}</span> },
    { accessorKey: 'totalPayablePaise', header: 'Total Payable', cell: ({ getValue }) => <span className="tabular-nums">{formatINR(getValue() as number)}</span> },
    { accessorKey: 'amountPaidPaise', header: 'Paid', cell: ({ getValue }) => <span className="tabular-nums text-[#23834F]">{formatINR(getValue() as number)}</span> },
    { accessorKey: 'outstandingPaise', header: 'Outstanding', cell: ({ getValue }) => <span className="tabular-nums font-semibold">{formatINR(getValue() as number)}</span> },
    { accessorKey: 'dueDate', header: 'Due Date', cell: ({ getValue }) => formatDate(getValue() as string) },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge label={getValue() as string} /> },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) =>
        row.original.outstandingPaise > 0 ? (
          <Button size="sm" onClick={(e) => { e.stopPropagation(); openPay(row.original); }}>
            <BadgeIndianRupee className="h-3.5 w-3.5" /> Collect
          </Button>
        ) : (
          <span className="text-[11px] text-[#23834F] font-medium">Settled</span>
        ),
    },
  ];

  const headers = ['Fee Ref', 'Student', 'Payable', 'Paid', 'Outstanding', 'Due Date', 'Status'];
  const rows = () =>
    filtered.map((f) => [
      f.feeRef,
      stuMap.get(f.studentId)?.name ?? '',
      formatINR(f.totalPayablePaise),
      formatINR(f.amountPaidPaise),
      formatINR(f.outstandingPaise),
      f.dueDate,
      f.status,
    ]);

  return (
    <div>
      <PageHeader
        title="Fee Collection & Receipts"
        description="Record simulated local fee payments, generate numbered demonstration receipts and automatically update student balances."
        badge={<StatusBadge label="Simulated Local Receipts" tone="amber" />}
      />

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search student fees by ref or name..."
        onExportCSV={() => exportToCSV('LEO-Fee-Register', headers, rows())}
        onExportExcel={() => exportToExcel('LEO-Fee-Register', 'Fees', headers, rows())}
      />

      <Modal
        open={Boolean(selectedFee)}
        onOpenChange={(o) => !o && setSelectedFee(null)}
        title="Record Fee Payment (Demo)"
        description={selectedFee ? `${selectedFee.feeRef} · Outstanding: ${formatINR(selectedFee.outstandingPaise)}` : ''}
      >
        <form onSubmit={handlePay} className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-medium mb-1">Amount (₹)</label>
            <input type="number" min={1} max={selectedFee ? selectedFee.outstandingPaise / 100 : undefined} value={amountRupees} onChange={(e) => setAmountRupees(e.target.value)} required className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
          </div>
          <div>
            <label className="block text-[12px] font-medium mb-1">Payment Method</label>
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
              <option>UPI</option><option>Cash</option><option>Debit Card</option><option>Credit Card</option><option>Bank Transfer</option><option>Cheque</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium mb-1">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 py-2 text-[13px]" />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-color)]">
            <Button type="button" variant="outline" onClick={() => setSelectedFee(null)}>Cancel</Button>
            <Button type="submit">
              <Printer className="h-3.5 w-3.5" /> Record & Download Receipt PDF
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
