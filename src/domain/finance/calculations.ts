import type {
  Expense,
  Instalment,
  Payment,
  Refund,
  StudentFee,
} from '@/types/models';
import { differenceInDays, parseISO } from 'date-fns';

export interface FeeTotals {
  tuitionPaise: number;
  additionalPaise: number;
  discountPaise: number;
  taxPaise: number;
  totalPayablePaise: number;
}

export function calculateFeeTotals(params: {
  tuitionFeePaise: number;
  additionalChargesPaise?: number;
  discountPaise?: number;
  taxRatePct?: number;
}): FeeTotals {
  const tuitionPaise = Math.max(0, Math.round(params.tuitionFeePaise));
  const additionalPaise = Math.max(0, Math.round(params.additionalChargesPaise ?? 0));
  const gross = tuitionPaise + additionalPaise;
  const discountPaise = Math.min(gross, Math.max(0, Math.round(params.discountPaise ?? 0)));
  const taxable = gross - discountPaise;
  const taxPaise = Math.round((taxable * (params.taxRatePct ?? 0)) / 100);
  const totalPayablePaise = taxable + taxPaise;

  return { tuitionPaise, additionalPaise, discountPaise, taxPaise, totalPayablePaise };
}

export function generateEqualInstalments(params: {
  feeId: string;
  studentId: string;
  branchId: string;
  balancePaise: number;
  count: number;
  firstDueDate: string;
  intervalDays?: number;
}): Instalment[] {
  const n = Math.max(1, Math.min(12, Math.round(params.count)));
  const base = Math.floor(params.balancePaise / n);
  const remainder = params.balancePaise - base * n;
  const start = parseISO(`${params.firstDueDate}T00:00:00`);
  const step = params.intervalDays ?? 30;

  return Array.from({ length: n }, (_, idx) => {
    const due = new Date(start);
    due.setDate(due.getDate() + idx * step);
    const amountPaise = idx === n - 1 ? base + remainder : base;
    return {
      id: crypto.randomUUID(),
      feeId: params.feeId,
      studentId: params.studentId,
      branchId: params.branchId,
      sequence: idx + 1,
      label: `Instalment ${idx + 1} of ${n}`,
      amountPaise,
      paidPaise: 0,
      dueDate: due.toISOString().slice(0, 10),
      status: idx === 0 ? 'Due' : 'Upcoming',
    };
  });
}

export function computeOverdueDays(dueDate: string, todayStr: string): number {
  const d = parseISO(`${dueDate}T00:00:00`);
  const t = parseISO(`${todayStr}T00:00:00`);
  return Math.max(0, differenceInDays(t, d));
}

export type AgeingBucket = 'Current' | '1–15 Days' | '16–30 Days' | '31–60 Days' | 'Over 60 Days';

export function getAgeingBucket(overdueDays: number): AgeingBucket {
  if (overdueDays <= 0) return 'Current';
  if (overdueDays <= 15) return '1–15 Days';
  if (overdueDays <= 30) return '16–30 Days';
  if (overdueDays <= 60) return '31–60 Days';
  return 'Over 60 Days';
}

export interface FinancialSummaryMetrics {
  billedFeesPaise: number;
  discountsPaise: number;
  refundsPaise: number;
  netContractedPaise: number;
  collectionsPaise: number;
  outstandingPaise: number;
  expensesPaise: number;
  operatingCashResultPaise: number;
}

/**
 * Computes non-double-counted financial summary using integer paise.
 * Clearly separates billed course value from cash collections.
 */
export function computeFinancialSummary(params: {
  fees: StudentFee[];
  payments: Payment[];
  refunds: Refund[];
  expenses: Expense[];
}): FinancialSummaryMetrics {
  const billedFeesPaise = params.fees.reduce((sum, f) => sum + f.tuitionFeePaise + f.additionalChargesPaise, 0);
  const discountsPaise = params.fees.reduce((sum, f) => sum + f.discountPaise, 0);
  const refundsPaise = params.refunds
    .filter((r) => r.status === 'Approved' || r.status === 'Processed')
    .reduce((sum, r) => sum + r.approvedPaise, 0);
  const netContractedPaise = Math.max(0, billedFeesPaise - discountsPaise - refundsPaise);
  const collectionsPaise = params.payments.reduce((sum, p) => sum + p.amountPaise, 0);
  const outstandingPaise = params.fees.reduce((sum, f) => sum + Math.max(0, f.outstandingPaise), 0);
  const expensesPaise = params.expenses.reduce((sum, e) => sum + e.amountPaise, 0);
  const operatingCashResultPaise = collectionsPaise - refundsPaise - expensesPaise;

  return {
    billedFeesPaise,
    discountsPaise,
    refundsPaise,
    netContractedPaise,
    collectionsPaise,
    outstandingPaise,
    expensesPaise,
    operatingCashResultPaise,
  };
}
