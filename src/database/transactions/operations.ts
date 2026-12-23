import { db, logActivity } from '@/database/db';
import { computeCreditBalance } from '@/domain/lesson-credits/ledger';
import { validatePracticalLessonSlot, type ConflictItem } from '@/domain/scheduling/engine';
import { minutesToTime, timeToMinutes, uid } from '@/lib/utils';
import type {
  AttendanceRecord,
  CourseEnrolment,
  Payment,
  PaymentMethod,
  PracticalLesson,
  StudentFee,
} from '@/types/models';

export interface ScheduleLessonResult {
  ok: boolean;
  lesson?: PracticalLesson;
  conflicts?: ConflictItem[];
  error?: string;
}

/**
 * Transactional practical lesson scheduling:
 * validates enrolment, lesson credits, branch hours, instructor/vehicle availability,
 * maintenance blocks and overlaps before atomically creating the lesson and reserving credit.
 */
export async function schedulePracticalLessonTx(params: {
  studentId: string;
  enrolmentId: string;
  instructorId: string;
  vehicleId: string;
  date: string;
  startTime: string;
  durationMin: number;
  curriculumModuleId?: string;
  locationPlaceholder?: string;
  notes?: string;
  userLabel?: string;
  roleLabel?: string;
}): Promise<ScheduleLessonResult> {
  return db.transaction(
    'rw',
    [
      db.students,
      db.enrolments,
      db.instructors,
      db.vehicles,
      db.branches,
      db.lessonCredits,
      db.practicalLessons,
      db.theoryClasses,
      db.mockTests,
      db.testAppointments,
      db.availabilityExceptions,
      db.vehicleMaintenance,
      db.settings,
      db.activityLogs,
    ],
    async () => {
      const [student, enrolment, instructor, vehicle, settings] = await Promise.all([
        db.students.get(params.studentId),
        db.enrolments.get(params.enrolmentId),
        db.instructors.get(params.instructorId),
        db.vehicles.get(params.vehicleId),
        db.settings.get('default'),
      ]);

      if (!student || !enrolment || !instructor || !vehicle) {
        return { ok: false, error: 'Missing required student, enrolment, instructor, or vehicle record.' };
      }
      if (enrolment.status !== 'Active') {
        return { ok: false, error: `Enrolment ${enrolment.enrolmentNo} is currently ${enrolment.status}.` };
      }

      const branch = await db.branches.get(enrolment.branchId);
      if (!branch) {
        return { ok: false, error: 'Assigned branch record not found.' };
      }

      const [
        creditTxs,
        existingLessons,
        existingTheory,
        existingMocks,
        existingTests,
        exceptions,
        maintenance,
      ] = await Promise.all([
        db.lessonCredits.where('enrolmentId').equals(enrolment.id).toArray(),
        db.practicalLessons.where('date').equals(params.date).toArray(),
        db.theoryClasses.where('date').equals(params.date).toArray(),
        db.mockTests.where('date').equals(params.date).toArray(),
        db.testAppointments.where('date').equals(params.date).toArray(),
        db.availabilityExceptions.where('instructorId').equals(instructor.id).toArray(),
        db.vehicleMaintenance.where('vehicleId').equals(vehicle.id).toArray(),
      ]);

      const balance = computeCreditBalance(enrolment, creditTxs, 'practical');

      const conflicts = validatePracticalLessonSlot({
        studentId: student.id,
        instructor,
        vehicle,
        branch,
        date: params.date,
        startTime: params.startTime,
        durationMin: params.durationMin,
        vehicleCategory: enrolment.preferredVehicleCategory,
        transmission: enrolment.preferredTransmission,
        availablePracticalCredits: balance.available,
        turnaroundBufferMin: settings?.turnaroundBufferMin ?? 10,
        existingLessons,
        existingTheoryClasses: existingTheory,
        existingMockTests: existingMocks,
        existingTestAppointments: existingTests,
        instructorExceptions: exceptions,
        vehicleMaintenance: maintenance,
      });

      const hardErrors = conflicts.filter((c) => c.severity === 'error');
      if (hardErrors.length > 0) {
        return { ok: false, conflicts, error: hardErrors[0].message };
      }

      const totalEnrolLessons = await db.practicalLessons.where('enrolmentId').equals(enrolment.id).count();
      const lessonCount = await db.practicalLessons.count();
      const nowIso = new Date().toISOString();
      const endTime = minutesToTime(timeToMinutes(params.startTime) + params.durationMin);

      const lesson: PracticalLesson = {
        id: uid(),
        lessonRef: `LEO-LSN-${String(lessonCount + 1001).padStart(4, '0')}`,
        studentId: student.id,
        enrolmentId: enrolment.id,
        branchId: branch.id,
        lessonNumber: totalEnrolLessons + 1,
        curriculumModuleId: params.curriculumModuleId,
        vehicleCategory: enrolment.preferredVehicleCategory,
        transmission: vehicle.transmission,
        instructorId: instructor.id,
        vehicleId: vehicle.id,
        date: params.date,
        startTime: params.startTime,
        endTime,
        durationMin: params.durationMin,
        locationPlaceholder: params.locationPlaceholder || `${branch.city} Training Zone`,
        status: 'Scheduled',
        creditReserved: true,
        creditConsumed: false,
        instructorNotes: params.notes,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      await db.practicalLessons.add(lesson);
      await db.lessonCredits.add({
        id: uid(),
        enrolmentId: enrolment.id,
        studentId: student.id,
        branchId: branch.id,
        creditType: 'practical',
        kind: 'reserved',
        quantity: 1,
        lessonId: lesson.id,
        reference: lesson.lessonRef,
        reason: `Reserved for practical lesson on ${params.date} at ${params.startTime}`,
        createdAt: nowIso,
      });

      await logActivity({
        user: params.userLabel ?? 'Simulated Admin',
        role: params.roleLabel ?? 'Administrator',
        module: 'Smart Scheduling',
        action: 'Schedule Created',
        recordRef: lesson.lessonRef,
        branchId: branch.id,
        summary: `Scheduled ${lesson.lessonRef} for ${student.name} with ${instructor.name} (${vehicle.vehicleCode}) on ${params.date} ${params.startTime}.`,
      });

      return { ok: true, lesson, conflicts };
    }
  );
}

/**
 * Transactional lesson completion: consumes reserved credit exactly once,
 * records attendance, updates vehicle usage, and logs activity.
 */
export async function completePracticalLessonTx(params: {
  lessonId: string;
  actualDurationMin?: number;
  startOdometerKm?: number;
  endOdometerKm?: number;
  notes?: string;
  userLabel?: string;
  roleLabel?: string;
}): Promise<{ ok: boolean; error?: string }> {
  return db.transaction(
    'rw',
    [
      db.practicalLessons,
      db.lessonCredits,
      db.attendance,
      db.vehicleUsage,
      db.vehicles,
      db.students,
      db.activityLogs,
    ],
    async () => {
      const lesson = await db.practicalLessons.get(params.lessonId);
      if (!lesson) return { ok: false, error: 'Lesson not found.' };
      if (lesson.status === 'Completed' || lesson.creditConsumed) {
        return { ok: false, error: 'This lesson is already completed and its credit has been consumed.' };
      }
      if (lesson.status === 'Cancelled' || lesson.status === 'Rescheduled') {
        return { ok: false, error: `Cannot complete a ${lesson.status} lesson.` };
      }

      const nowIso = new Date().toISOString();
      const duration = params.actualDurationMin ?? lesson.durationMin;

      await db.practicalLessons.update(lesson.id, {
        status: 'Completed',
        actualDurationMin: duration,
        creditConsumed: true,
        instructorNotes: params.notes ?? lesson.instructorNotes,
        updatedAt: nowIso,
      });

      if (lesson.creditReserved) {
        await db.lessonCredits.add({
          id: uid(),
          enrolmentId: lesson.enrolmentId,
          studentId: lesson.studentId,
          branchId: lesson.branchId,
          creditType: 'practical',
          kind: 'released',
          quantity: 1,
          lessonId: lesson.id,
          reference: lesson.lessonRef,
          reason: `Released reservation upon completion of ${lesson.lessonRef}`,
          createdAt: nowIso,
        });
      }

      await db.lessonCredits.add({
        id: uid(),
        enrolmentId: lesson.enrolmentId,
        studentId: lesson.studentId,
        branchId: lesson.branchId,
        creditType: 'practical',
        kind: 'consumed',
        quantity: 1,
        lessonId: lesson.id,
        reference: lesson.lessonRef,
        reason: `Consumed upon completing ${lesson.lessonRef}`,
        createdAt: nowIso,
      });

      const existingAtt = await db.attendance
        .where('sessionId')
        .equals(lesson.id)
        .first();
      const attRecord: AttendanceRecord = {
        id: existingAtt?.id ?? uid(),
        studentId: lesson.studentId,
        enrolmentId: lesson.enrolmentId,
        branchId: lesson.branchId,
        sessionId: lesson.id,
        sessionType: 'practical',
        instructorId: lesson.instructorId,
        date: lesson.date,
        checkInTime: lesson.startTime,
        checkOutTime: lesson.endTime,
        actualDurationMin: duration,
        status: 'Present',
        notes: params.notes,
      };
      await db.attendance.put(attRecord);

      const vehicle = await db.vehicles.get(lesson.vehicleId);
      if (vehicle) {
        const startKm = params.startOdometerKm ?? vehicle.odometerKm;
        const endKm = Math.max(startKm, params.endOdometerKm ?? startKm + Math.round((duration / 60) * 14));
        const existingUsage = await db.vehicleUsage.where('lessonId').equals(lesson.id).first();
        if (!existingUsage) {
          await db.vehicleUsage.add({
            id: uid(),
            vehicleId: vehicle.id,
            instructorId: lesson.instructorId,
            lessonId: lesson.id,
            branchId: lesson.branchId,
            date: lesson.date,
            startOdometerKm: startKm,
            endOdometerKm: endKm,
            distanceKm: endKm - startKm,
            startTime: lesson.startTime,
            endTime: lesson.endTime,
            purpose: 'Practical Lesson',
            notes: `Auto-logged from ${lesson.lessonRef}`,
          });
          await db.vehicles.update(vehicle.id, { odometerKm: endKm });
        }
      }

      const student = await db.students.get(lesson.studentId);
      if (student && (student.status === 'Active' || student.status === 'Training Scheduled')) {
        await db.students.update(student.id, { status: 'Training In Progress' });
      }

      await logActivity({
        user: params.userLabel ?? 'Simulated Admin',
        role: params.roleLabel ?? 'Administrator',
        module: 'Practical Lessons',
        action: 'Lesson Completed',
        recordRef: lesson.lessonRef,
        branchId: lesson.branchId,
        summary: `Completed ${lesson.lessonRef} (${duration} min). Credit consumed exactly once.`,
      });

      return { ok: true };
    }
  );
}

/**
 * Transactional lesson cancellation: releases reserved credit atomically.
 */
export async function cancelPracticalLessonTx(params: {
  lessonId: string;
  reason: string;
  userLabel?: string;
  roleLabel?: string;
}): Promise<{ ok: boolean; error?: string }> {
  return db.transaction(
    'rw',
    [db.practicalLessons, db.lessonCredits, db.activityLogs],
    async () => {
      const lesson = await db.practicalLessons.get(params.lessonId);
      if (!lesson) return { ok: false, error: 'Lesson not found.' };
      if (lesson.status === 'Completed' || lesson.creditConsumed) {
        return { ok: false, error: 'Completed lessons cannot be cancelled.' };
      }
      if (lesson.status === 'Cancelled') {
        return { ok: false, error: 'Lesson is already cancelled.' };
      }

      const nowIso = new Date().toISOString();
      await db.practicalLessons.update(lesson.id, {
        status: 'Cancelled',
        cancellationReason: params.reason,
        creditReserved: false,
        updatedAt: nowIso,
      });

      if (lesson.creditReserved) {
        await db.lessonCredits.add({
          id: uid(),
          enrolmentId: lesson.enrolmentId,
          studentId: lesson.studentId,
          branchId: lesson.branchId,
          creditType: 'practical',
          kind: 'released',
          quantity: 1,
          lessonId: lesson.id,
          reference: lesson.lessonRef,
          reason: `Released on cancellation: ${params.reason}`,
          createdAt: nowIso,
        });
      }

      await logActivity({
        user: params.userLabel ?? 'Simulated Admin',
        role: params.roleLabel ?? 'Administrator',
        module: 'Practical Lessons',
        action: 'Lesson Cancelled',
        recordRef: lesson.lessonRef,
        branchId: lesson.branchId,
        summary: `Cancelled ${lesson.lessonRef} and released reserved credit.`,
        reason: params.reason,
      });

      return { ok: true };
    }
  );
}

/**
 * Transactional fee payment recording: creates payment receipt, updates fee balance & status,
 * allocates to instalment if provided, and logs activity.
 */
export async function recordFeePaymentTx(params: {
  feeId: string;
  amountPaise: number;
  method: PaymentMethod;
  date: string;
  instalmentId?: string;
  transactionRef?: string;
  receivedBy?: string;
  notes?: string;
  userLabel?: string;
  roleLabel?: string;
}): Promise<{ ok: boolean; payment?: Payment; updatedFee?: StudentFee; error?: string }> {
  return db.transaction(
    'rw',
    [db.studentFees, db.payments, db.instalments, db.students, db.branches, db.activityLogs],
    async () => {
      const fee = await db.studentFees.get(params.feeId);
      if (!fee) return { ok: false, error: 'Student fee record not found.' };
      if (params.amountPaise <= 0) return { ok: false, error: 'Payment amount must be greater than zero.' };
      if (params.amountPaise > fee.outstandingPaise) {
        return { ok: false, error: 'Payment amount exceeds the outstanding balance.' };
      }

      const branch = await db.branches.get(fee.branchId);
      const count = await db.payments.count();
      const receiptNo = `${branch?.receiptPrefix ?? 'LEO-RCP'}-${String(count + 2001).padStart(5, '0')}`;
      const nowIso = new Date().toISOString();

      const payment: Payment = {
        id: uid(),
        receiptNo,
        studentId: fee.studentId,
        feeId: fee.id,
        instalmentId: params.instalmentId,
        branchId: fee.branchId,
        date: params.date,
        amountPaise: params.amountPaise,
        method: params.method,
        transactionRef: params.transactionRef || `DEMO-${receiptNo}`,
        receivedBy: params.receivedBy || params.userLabel || 'Simulated Cashier',
        notes: params.notes,
        createdAt: nowIso,
      };

      const newPaid = fee.amountPaidPaise + params.amountPaise;
      const newOutstanding = Math.max(0, fee.totalPayablePaise - newPaid);
      const newStatus: StudentFee['status'] =
        newOutstanding === 0 ? 'Paid' : 'Partially Paid';

      const updatedFee: StudentFee = {
        ...fee,
        amountPaidPaise: newPaid,
        outstandingPaise: newOutstanding,
        status: newStatus,
      };

      await db.payments.add(payment);
      await db.studentFees.put(updatedFee);

      if (params.instalmentId) {
        const inst = await db.instalments.get(params.instalmentId);
        if (inst) {
          const nextInstPaid = inst.paidPaise + params.amountPaise;
          await db.instalments.update(inst.id, {
            paidPaise: Math.min(inst.amountPaise, nextInstPaid),
            status: nextInstPaid >= inst.amountPaise ? 'Paid' : 'Partially Paid',
          });
        }
      }

      const student = await db.students.get(fee.studentId);
      await logActivity({
        user: params.userLabel ?? 'Simulated Admin',
        role: params.roleLabel ?? 'Administrator',
        module: 'Fees & Finance',
        action: 'Payment Recorded',
        recordRef: receiptNo,
        branchId: fee.branchId,
        summary: `Collected ₹${(params.amountPaise / 100).toLocaleString('en-IN')} from ${student?.name ?? 'Student'} via ${params.method} (${receiptNo}).`,
      });

      return { ok: true, payment, updatedFee };
    }
  );
}
