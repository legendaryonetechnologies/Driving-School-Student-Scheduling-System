import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { calculateFeeTotals, generateEqualInstalments } from '@/domain/finance/calculations';
import { cn, formatINR, rupeesToPaise, todayISO, uid } from '@/lib/utils';
import { addDays, format } from 'date-fns';
import type { PaymentMethod } from '@/types/models';

const STEPS = [
  'Student Info',
  'Course Selection',
  'Training Allocation',
  'Fee Details',
  'Confirm Checklist',
];

export function AdmissionsPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const enquiryId = params.get('enquiryId');

  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const courses = useLiveQuery(() => db.courses.toArray(), []) ?? [];
  const packages = useLiveQuery(() => db.packages.toArray(), []) ?? [];
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91 90000 00000');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Erode');
  const [experience, setExperience] = useState('Beginner');
  const [branchId, setBranchId] = useState('br-erode');
  const [courseId, setCourseId] = useState('crs-1');
  const [packageId, setPackageId] = useState('pkg-2');
  const [instructorId, setInstructorId] = useState('ins-1');
  const [startDate, setStartDate] = useState(todayISO());
  const [discountRupees, setDiscountRupees] = useState(0);
  const [initialPaymentRupees, setInitialPaymentRupees] = useState(4000);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [instalmentCount, setInstalmentCount] = useState(2);
  const [ackChecked, setAckChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!enquiryId) return;
    db.enquiries.get(enquiryId).then((enq) => {
      if (!enq) return;
      setName(enq.studentName);
      setPhone(enq.phone);
      setEmail(enq.email);
      setCity(enq.city);
      setBranchId(enq.branchId);
      setCourseId(enq.interestedCourseId);
    });
  }, [enquiryId]);

  const coursePackages = packages.filter((p) => p.courseId === courseId);
  const selectedPkg = packages.find((p) => p.id === packageId) ?? coursePackages[0] ?? packages[0];
  const selectedCourse = courses.find((c) => c.id === courseId) ?? courses[0];
  const branchInstructors = instructors.filter((i) => i.branchId === branchId && i.active);

  const feeTotals = calculateFeeTotals({
    tuitionFeePaise: selectedPkg?.baseFeePaise ?? 0,
    discountPaise: rupeesToPaise(discountRupees),
  });
  const initPaise = Math.min(feeTotals.totalPayablePaise, rupeesToPaise(initialPaymentRupees));
  const balancePaise = Math.max(0, feeTotals.totalPayablePaise - initPaise);

  const handleConfirm = async () => {
    if (!name.trim() || !selectedCourse || !selectedPkg) {
      toast.error('Please enter student name and select a valid course package.');
      return;
    }
    setSubmitting(true);
    try {
      const count = await db.students.count();
      const sUid = uid();
      const enrUid = uid();
      const feeUid = uid();
      const studentCode = `LEO-STD-${String(count + 101).padStart(4, '0')}`;
      const branch = branches.find((b) => b.id === branchId);
      const admNo = `ADM-${branch?.code.slice(4) ?? 'ERD'}-${String(1100 + count)}`;
      const enrNo = `LEO-ENR-${String(2100 + count)}`;
      const today = todayISO();

      await db.transaction(
        'rw',
        [db.students, db.enrolments, db.lessonCredits, db.studentFees, db.payments, db.instalments, db.enquiries, db.activityLogs],
        async () => {
          await db.students.add({
            id: sUid,
            studentId: studentCode,
            admissionNo: admNo,
            name: name.trim(),
            phone,
            email: email || `${studentCode.toLowerCase()}@demo.example`,
            city,
            address: `${city} (Demo Address Placeholder)`,
            previousExperience: experience,
            preferredLanguage: 'Tamil & English',
            branchId,
            assignedInstructorId: instructorId || branchInstructors[0]?.id,
            enrolmentDate: today,
            status: 'Active',
            createdAt: new Date().toISOString(),
          });

          await db.enrolments.add({
            id: enrUid,
            enrolmentNo: enrNo,
            studentId: sUid,
            courseId: selectedCourse.id,
            packageId: selectedPkg.id,
            packageNameSnapshot: selectedPkg.name,
            courseNameSnapshot: selectedCourse.name,
            packageFeeSnapshotPaise: selectedPkg.baseFeePaise,
            enrolmentDate: today,
            startDate,
            expiryDate: format(addDays(new Date(), selectedPkg.validityDays), 'yyyy-MM-dd'),
            includedPracticalCredits: selectedPkg.practicalCredits,
            includedTheoryCredits: selectedPkg.theoryCredits,
            includedAssessmentCredits: selectedPkg.assessmentCredits,
            additionalPracticalCredits: 0,
            additionalTheoryCredits: 0,
            lessonDurationMin: selectedPkg.lessonDurationMin,
            assignedInstructorId: instructorId || branchInstructors[0]?.id,
            preferredVehicleCategory: selectedCourse.vehicleCategory,
            preferredTransmission: selectedCourse.transmission,
            branchId,
            status: 'Active',
          });

          await db.lessonCredits.add({
            id: uid(),
            enrolmentId: enrUid,
            studentId: sUid,
            branchId,
            creditType: 'practical',
            kind: 'opening',
            quantity: selectedPkg.practicalCredits,
            reference: enrNo,
            reason: `Opening credits for ${selectedPkg.name} package`,
            createdAt: new Date().toISOString(),
          });

          await db.studentFees.add({
            id: feeUid,
            feeRef: `LEO-FEE-${String(4100 + count)}`,
            studentId: sUid,
            enrolmentId: enrUid,
            branchId,
            tuitionFeePaise: feeTotals.tuitionPaise,
            additionalChargesPaise: 0,
            discountPaise: feeTotals.discountPaise,
            taxPaise: 0,
            totalPayablePaise: feeTotals.totalPayablePaise,
            amountPaidPaise: initPaise,
            outstandingPaise: balancePaise,
            dueDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
            status: balancePaise === 0 ? 'Paid' : 'Partially Paid',
            createdAt: new Date().toISOString(),
          });

          if (initPaise > 0) {
            const payCount = await db.payments.count();
            await db.payments.add({
              id: uid(),
              receiptNo: `${branch?.receiptPrefix ?? 'LEO-RCP'}-${String(payCount + 2001)}`,
              studentId: sUid,
              feeId: feeUid,
              branchId,
              date: today,
              amountPaise: initPaise,
              method: paymentMethod,
              transactionRef: `DEMO-ADM-${studentCode}`,
              receivedBy: 'Simulated Admission Executive',
              createdAt: new Date().toISOString(),
            });
          }

          if (balancePaise > 0 && instalmentCount > 0) {
            const insts = generateEqualInstalments({
              feeId: feeUid,
              studentId: sUid,
              branchId,
              balancePaise,
              count: instalmentCount,
              firstDueDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
            });
            await db.instalments.bulkAdd(insts);
          }

          if (enquiryId) {
            await db.enquiries.update(enquiryId, { status: 'Converted', convertedStudentId: sUid });
          }

          await logActivity({
            user: 'Simulated Admin',
            role: 'Admission Executive',
            module: 'Admissions',
            action: 'Admission Confirmed',
            recordRef: studentCode,
            branchId,
            summary: `Admitted ${name} (${studentCode}) into ${selectedCourse.name} — ${selectedPkg.name}.`,
          });
        }
      );

      toast.success(`Admission confirmed! Student ID: ${studentCode}`);
      navigate(`/students/${sUid}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="New Student Admission"
        description="Complete the 5-step demonstration enrolment workflow. Generates student ID, lesson credits, fee ledger and instalment plan atomically."
      />

      {/* Stepper */}
      <div className="card-surface p-3.5 mb-5 overflow-x-auto">
        <div className="flex items-center justify-between gap-2 min-w-[540px]">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              onClick={() => setStep(idx)}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer',
                step === idx
                  ? 'bg-[#087F8C] text-white'
                  : step > idx
                    ? 'bg-[#23834F]/12 text-[#1b693e] dark:text-[#86e3b0]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface)]'
              )}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[11px] font-bold">
                {step > idx ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="card-surface p-5 max-w-3xl">
        {step === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-medium mb-1">Student Name (Fictional Demo) *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Meena S." className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Demo Contact Number</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Demo Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="student@demo.example" className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">City</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Previous Experience</label>
              <select value={experience} onChange={(e) => setExperience(e.target.value)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                <option>None</option>
                <option>Beginner</option>
                <option>Some Practice</option>
                <option>Licensed Refresher</option>
              </select>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-medium mb-1">Driving Course</label>
              <select value={courseId} onChange={(e) => { setCourseId(e.target.value); const p = packages.find((x) => x.courseId === e.target.value); if (p) setPackageId(p.id); }} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                {courses.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.vehicleCategory})</option>)}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {coursePackages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPackageId(p.id)}
                  className={cn(
                    'rounded-xl border p-3.5 text-left transition-all cursor-pointer',
                    selectedPkg?.id === p.id ? 'border-[#087F8C] bg-[#087F8C]/8 ring-1 ring-[#087F8C]' : 'border-[var(--border-color)] hover:border-[#087F8C]/50'
                  )}
                >
                  <div className="font-display font-bold text-[15px]">{p.name}</div>
                  <div className="mt-1 font-display text-[20px] font-bold text-[#087F8C] dark:text-[#70D6DC] tabular-nums">{formatINR(p.baseFeePaise)}</div>
                  <div className="mt-2 text-[11.5px] text-[var(--text-secondary)] space-y-0.5">
                    <div>{p.practicalCredits} practical lessons</div>
                    <div>{p.theoryCredits} theory sessions</div>
                    <div>{p.assessmentCredits} mock assessments</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium mb-1">Assigned Branch</label>
              <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Preferred Instructor</label>
              <select value={instructorId} onChange={(e) => setInstructorId(e.target.value)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                {branchInstructors.map((i) => <option key={i.id} value={i.id}>{i.name} — {i.specialisation}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Training Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium mb-1">Eligible Discount (₹)</label>
                <input type="number" min={0} value={discountRupees} onChange={(e) => setDiscountRupees(Number(e.target.value) || 0)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Initial Payment (₹)</label>
                <input type="number" min={0} value={initialPaymentRupees} onChange={(e) => setInitialPaymentRupees(Number(e.target.value) || 0)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Payment Method (Simulated)</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                  <option>UPI</option><option>Cash</option><option>Debit Card</option><option>Credit Card</option><option>Bank Transfer</option><option>Cheque</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium mb-1">Balance Instalments</label>
                <select value={instalmentCount} onChange={(e) => setInstalmentCount(Number(e.target.value))} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                  <option value={1}>1 Instalment</option><option value={2}>2 Equal Instalments</option><option value={3}>3 Equal Instalments</option>
                </select>
              </div>
            </div>
            <div className="rounded-lg bg-[var(--bg-surface)] p-4 flex flex-wrap gap-6 text-[13px]">
              <div><div className="text-[11px] text-[var(--text-muted)]">Course Fee</div><div className="font-bold tabular-nums">{formatINR(feeTotals.tuitionPaise)}</div></div>
              <div><div className="text-[11px] text-[var(--text-muted)]">Net Payable</div><div className="font-bold tabular-nums">{formatINR(feeTotals.totalPayablePaise)}</div></div>
              <div><div className="text-[11px] text-[var(--text-muted)]">Initial Receipt</div><div className="font-bold text-[#23834F] tabular-nums">{formatINR(initPaise)}</div></div>
              <div><div className="text-[11px] text-[var(--text-muted)]">Remaining Balance</div><div className="font-bold text-[#C84A4A] tabular-nums">{formatINR(balancePaise)}</div></div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="rounded-lg border border-[var(--border-color)] p-4 space-y-2 text-[13px]">
              <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Student</span><strong>{name || '—'}</strong></div>
              <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Course</span><strong>{selectedCourse?.name}</strong></div>
              <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Package</span><strong>{selectedPkg?.name} ({selectedPkg?.practicalCredits} practical credits)</strong></div>
              <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Net Payable</span><strong>{formatINR(feeTotals.totalPayablePaise)}</strong></div>
              <div className="flex justify-between"><span className="text-[var(--text-secondary)]">Initial Payment</span><strong>{formatINR(initPaise)}</strong></div>
            </div>
            <label className="flex items-start gap-2.5 text-[12.5px] text-[var(--text-secondary)] cursor-pointer">
              <input type="checkbox" checked={ackChecked} onChange={(e) => setAckChecked(e.target.checked)} className="mt-1" />
              <span>I acknowledge this is a fictional demonstration admission record. No real Aadhaar, PAN, government filing or payment transaction is performed.</span>
            </label>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-[var(--border-color)] flex items-center justify-between">
          <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            <ChevronLeft className="h-4 w-4" /> Previous
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleConfirm} disabled={!ackChecked || submitting}>
              {submitting ? 'Saving Admission...' : 'Confirm Admission'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
