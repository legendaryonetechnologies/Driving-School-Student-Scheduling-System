import { describe, expect, it } from 'vitest';
import { intervalsOverlap, validatePracticalLessonSlot } from '@/domain/scheduling/engine';
import { computeCreditBalance } from '@/domain/lesson-credits/ledger';
import { calculateFeeTotals, generateEqualInstalments, computeFinancialSummary, getAgeingBucket } from '@/domain/finance/calculations';
import { computeAttendanceRate } from '@/domain/progress/metrics';
import { sanitizeSpreadsheetCell } from '@/lib/utils';
import type { Branch, CourseEnrolment, Instructor, LessonCreditTransaction, TrainingVehicle } from '@/types/models';

const branch: Branch = {
  id: 'br-1',
  code: 'LEO-ERD',
  name: 'Erode Main',
  city: 'Erode',
  address: 'Demo',
  managerName: 'Manager',
  contactPhone: '+91 90000 00000',
  contactEmail: 'demo@example.com',
  openTime: '06:30',
  closeTime: '20:30',
  weeklyHolidays: [0],
  classrooms: ['Hall A'],
  receiptPrefix: 'LEO-ERD',
  active: true,
};

const instructor: Instructor = {
  id: 'ins-1',
  instructorCode: 'LEO-INS-001',
  name: 'Arun Kumar',
  branchId: 'br-1',
  contactPhone: '9000000000',
  contactEmail: 'arun@example.com',
  specialisation: 'Manual Car Training',
  supportedCategories: ['Manual Car'],
  transmissionSpecialisation: ['Manual'],
  experienceYears: 9,
  qualificationStatus: 'Verified — Demo',
  workingDays: [1, 2, 3, 4, 5, 6],
  startTime: '06:30',
  endTime: '19:30',
  breakStart: '13:00',
  breakEnd: '14:00',
  maxDailyHours: 8,
  paymentMethod: 'Fixed Monthly',
  baseMonthlyPaise: 2400000,
  perLessonPaise: 0,
  perHourPaise: 0,
  availabilityStatus: 'Available',
  active: true,
};

const vehicle: TrainingVehicle = {
  id: 'veh-3',
  vehicleCode: 'LEO-VEH-003',
  nickname: 'Baleno',
  brand: 'Maruti',
  model: 'Baleno',
  year: 2023,
  category: 'Manual Car',
  transmission: 'Manual',
  fuelType: 'Petrol',
  registrationRef: 'TN-DEMO-0103',
  branchId: 'br-1',
  ownership: 'Owned',
  dualControlFitted: true,
  odometerKm: 34210,
  acquisitionDate: '2024-01-01',
  acquisitionCostPaise: 82000000,
  insuranceExpiry: '2027-01-01',
  nextServiceKm: 40000,
  nextServiceDate: '2027-02-01',
  status: 'Available',
};

describe('Scheduling Engine', () => {
  it('detects overlapping intervals and respects turnaround buffer', () => {
    expect(intervalsOverlap({ startMin: 540, endMin: 600 }, { startMin: 570, endMin: 630 }, 0)).toBe(true);
    expect(intervalsOverlap({ startMin: 540, endMin: 600 }, { startMin: 600, endMin: 660 }, 0)).toBe(false);
    expect(intervalsOverlap({ startMin: 540, endMin: 600 }, { startMin: 600, endMin: 660 }, 10)).toBe(true);
    expect(intervalsOverlap({ startMin: 540, endMin: 600 }, { startMin: 610, endMin: 670 }, 10)).toBe(false);
  });

  it('rejects lesson conflicting with instructor break', () => {
    const conflicts = validatePracticalLessonSlot({
      studentId: 'stu-1',
      instructor,
      vehicle,
      branch,
      date: '2026-12-24', // Thursday
      startTime: '13:00',
      durationMin: 60,
      vehicleCategory: 'Manual Car',
      transmission: 'Manual',
      availablePracticalCredits: 5,
      existingLessons: [],
      existingTheoryClasses: [],
      existingMockTests: [],
      instructorExceptions: [],
      vehicleMaintenance: [],
    });
    expect(conflicts.some((c) => c.code === 'INSTRUCTOR_BREAK')).toBe(true);
  });

  it('rejects lesson when vehicle has blocking maintenance', () => {
    const conflicts = validatePracticalLessonSlot({
      studentId: 'stu-1',
      instructor,
      vehicle,
      branch,
      date: '2026-12-24',
      startTime: '09:00',
      durationMin: 60,
      vehicleCategory: 'Manual Car',
      transmission: 'Manual',
      availablePracticalCredits: 5,
      existingLessons: [],
      existingTheoryClasses: [],
      existingMockTests: [],
      instructorExceptions: [],
      vehicleMaintenance: [
        {
          id: 'm1',
          maintenanceRef: 'LEO-MNT-1',
          vehicleId: vehicle.id,
          branchId: branch.id,
          category: 'Scheduled Service',
          description: 'Service',
          scheduledDate: '2026-12-23',
          estimatedCompletionDate: '2026-12-25',
          workshop: 'Workshop',
          estimatedCostPaise: 500000,
          actualCostPaise: 0,
          reportedOdometerKm: 34210,
          status: 'In Service',
          blocksScheduling: true,
          createdAt: '',
        },
      ],
    });
    expect(conflicts.some((c) => c.code === 'VEHICLE_MAINTENANCE')).toBe(true);
  });

  it('rejects lesson when student has insufficient credits', () => {
    const conflicts = validatePracticalLessonSlot({
      studentId: 'stu-1',
      instructor,
      vehicle,
      branch,
      date: '2026-12-24',
      startTime: '09:00',
      durationMin: 60,
      vehicleCategory: 'Manual Car',
      transmission: 'Manual',
      availablePracticalCredits: 0,
      existingLessons: [],
      existingTheoryClasses: [],
      existingMockTests: [],
      instructorExceptions: [],
      vehicleMaintenance: [],
    });
    expect(conflicts.some((c) => c.code === 'INSUFFICIENT_CREDITS')).toBe(true);
  });
});

describe('Lesson Credit Ledger (Kavitha R. fixture)', () => {
  it('reconciles 15 opening - 8 consumed - 3 reserved = 4 available', () => {
    const enrolment: CourseEnrolment = {
      id: 'enr-kav',
      enrolmentNo: 'LEO-ENR-2042',
      studentId: 'stu-kav',
      courseId: 'crs-1',
      packageId: 'pkg-2',
      packageNameSnapshot: 'Professional',
      courseNameSnapshot: 'Beginner Manual Car Driving Course',
      packageFeeSnapshotPaise: 850000,
      enrolmentDate: '2026-12-01',
      startDate: '2026-12-01',
      expiryDate: '2027-03-01',
      includedPracticalCredits: 15,
      includedTheoryCredits: 4,
      includedAssessmentCredits: 2,
      additionalPracticalCredits: 0,
      additionalTheoryCredits: 0,
      lessonDurationMin: 60,
      preferredVehicleCategory: 'Manual Car',
      preferredTransmission: 'Manual',
      branchId: 'br-1',
      status: 'Active',
    };
    const txs: LessonCreditTransaction[] = [
      { id: 't0', enrolmentId: 'enr-kav', studentId: 'stu-kav', branchId: 'br-1', creditType: 'practical', kind: 'opening', quantity: 15, reference: 'OPEN', reason: 'Opening', createdAt: '' },
      ...Array.from({ length: 8 }, (_, i) => ({
        id: `c-${i}`, enrolmentId: 'enr-kav', studentId: 'stu-kav', branchId: 'br-1', creditType: 'practical' as const, kind: 'consumed' as const, quantity: 1, reference: `L-${i}`, reason: 'Done', createdAt: '',
      })),
      ...Array.from({ length: 3 }, (_, i) => ({
        id: `r-${i}`, enrolmentId: 'enr-kav', studentId: 'stu-kav', branchId: 'br-1', creditType: 'practical' as const, kind: 'reserved' as const, quantity: 1, reference: `F-${i}`, reason: 'Future', createdAt: '',
      })),
    ];
    const bal = computeCreditBalance(enrolment, txs, 'practical');
    expect(bal.totalEntitled).toBe(15);
    expect(bal.consumed).toBe(8);
    expect(bal.reserved).toBe(3);
    expect(bal.available).toBe(4);
  });
});

describe('Finance & Progress Utilities', () => {
  it('computes integer paise fee totals and reconciles equal instalments', () => {
    const totals = calculateFeeTotals({ tuitionFeePaise: 850000, discountPaise: 50000 });
    expect(totals.totalPayablePaise).toBe(800000);
    const insts = generateEqualInstalments({
      feeId: 'f1',
      studentId: 's1',
      branchId: 'b1',
      balancePaise: 350000,
      count: 3,
      firstDueDate: '2026-12-30',
    });
    expect(insts.reduce((s, i) => s + i.amountPaise, 0)).toBe(350000);
  });

  it('does not double count billed fees and collections', () => {
    const summary = computeFinancialSummary({
      fees: [{ id: 'f1', feeRef: 'F1', studentId: 's1', enrolmentId: 'e1', branchId: 'b1', tuitionFeePaise: 850000, additionalChargesPaise: 0, discountPaise: 0, taxPaise: 0, totalPayablePaise: 850000, amountPaidPaise: 500000, outstandingPaise: 350000, dueDate: '2026-12-30', status: 'Partially Paid', createdAt: '' }],
      payments: [{ id: 'p1', receiptNo: 'R1', studentId: 's1', feeId: 'f1', branchId: 'b1', date: '2026-12-20', amountPaise: 500000, method: 'UPI', transactionRef: 'T1', receivedBy: 'Cashier', createdAt: '' }],
      refunds: [],
      expenses: [{ id: 'x1', expenseRef: 'E1', branchId: 'b1', date: '2026-12-20', category: 'Office Rent', description: 'Rent', amountPaise: 100000, paymentMethod: 'Bank Transfer', payee: 'Owner', status: 'Approved' }],
    });
    expect(summary.netContractedPaise).toBe(850000);
    expect(summary.collectionsPaise).toBe(500000);
    expect(summary.operatingCashResultPaise).toBe(400000);
  });

  it('excludes cancelled records from attendance rate denominator', () => {
    const rate = computeAttendanceRate([
      { id: '1', studentId: 's', branchId: 'b', sessionId: 'a', sessionType: 'practical', instructorId: 'i', date: '', status: 'Present' },
      { id: '2', studentId: 's', branchId: 'b', sessionId: 'b', sessionType: 'practical', instructorId: 'i', date: '', status: 'Cancelled' },
      { id: '3', studentId: 's', branchId: 'b', sessionId: 'c', sessionType: 'practical', instructorId: 'i', date: '', status: 'Absent' },
    ]);
    expect(rate).toBe(50);
  });

  it('categorises ageing buckets and escapes spreadsheet formulas', () => {
    expect(getAgeingBucket(0)).toBe('Current');
    expect(getAgeingBucket(10)).toBe('1–15 Days');
    expect(getAgeingBucket(25)).toBe('16–30 Days');
    expect(getAgeingBucket(45)).toBe('31–60 Days');
    expect(getAgeingBucket(75)).toBe('Over 60 Days');
    expect(sanitizeSpreadsheetCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
  });
});
