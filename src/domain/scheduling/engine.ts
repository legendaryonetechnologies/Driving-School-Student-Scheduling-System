import type {
  AvailabilityException,
  Branch,
  DrivingTestAppointment,
  Instructor,
  MockTest,
  PracticalLesson,
  TheoryClass,
  TrainingVehicle,
  TransmissionType,
  VehicleCategory,
  VehicleMaintenance,
} from '@/types/models';
import { minutesToTime, timeToMinutes } from '@/lib/utils';

export interface Interval {
  startMin: number;
  endMin: number;
}

/**
 * Centralised interval overlap check.
 * Two appointments conflict when the first starts before the second ends
 * AND the second starts before the first ends (accounting for turnaround buffer).
 */
export function intervalsOverlap(a: Interval, b: Interval, bufferMin = 0): boolean {
  return a.startMin < b.endMin + bufferMin && b.startMin < a.endMin + bufferMin;
}

export function isActiveLessonStatus(status: PracticalLesson['status']): boolean {
  return status !== 'Cancelled' && status !== 'Rescheduled' && status !== 'Draft';
}

export function isActiveTheoryStatus(status: TheoryClass['status']): boolean {
  return status !== 'Cancelled' && status !== 'Rescheduled';
}

export function isActiveMockStatus(status: MockTest['status']): boolean {
  return status !== 'Cancelled' && status !== 'Rescheduled';
}

export function isActiveTestAppointment(status: DrivingTestAppointment['status']): boolean {
  return status !== 'Cancelled' && status !== 'Rescheduled';
}

export interface ConflictItem {
  code:
    | 'STUDENT_OVERLAP'
    | 'INSTRUCTOR_OVERLAP'
    | 'VEHICLE_OVERLAP'
    | 'INSTRUCTOR_UNAVAILABLE'
    | 'INSTRUCTOR_BREAK'
    | 'INSTRUCTOR_HOURS'
    | 'INSTRUCTOR_CATEGORY'
    | 'VEHICLE_MAINTENANCE'
    | 'VEHICLE_STATUS'
    | 'VEHICLE_CATEGORY'
    | 'VEHICLE_TRANSMISSION'
    | 'BRANCH_HOURS'
    | 'INSUFFICIENT_CREDITS'
    | 'BRANCH_HOLIDAY';
  severity: 'error' | 'warning';
  message: string;
}

export interface SchedulingValidationInput {
  lessonIdToIgnore?: string;
  studentId: string;
  instructor: Instructor;
  vehicle: TrainingVehicle;
  branch: Branch;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMin: number;
  vehicleCategory: VehicleCategory;
  transmission: TransmissionType;
  availablePracticalCredits?: number;
  turnaroundBufferMin?: number;
  existingLessons: PracticalLesson[];
  existingTheoryClasses: TheoryClass[];
  existingMockTests: MockTest[];
  existingTestAppointments?: DrivingTestAppointment[];
  instructorExceptions: AvailabilityException[];
  vehicleMaintenance: VehicleMaintenance[];
}

export function validatePracticalLessonSlot(input: SchedulingValidationInput): ConflictItem[] {
  const conflicts: ConflictItem[] = [];
  const buffer = input.turnaroundBufferMin ?? 0;
  const startMin = timeToMinutes(input.startTime);
  const endMin = startMin + input.durationMin;
  const candidate: Interval = { startMin, endMin };

  const dayOfWeek = new Date(`${input.date}T00:00:00`).getDay();

  // 1. Branch holiday & hours
  if (input.branch.weeklyHolidays.includes(dayOfWeek)) {
    conflicts.push({
      code: 'BRANCH_HOLIDAY',
      severity: 'error',
      message: `${input.branch.name} is closed on this day.`,
    });
  }
  const openMin = timeToMinutes(input.branch.openTime);
  const closeMin = timeToMinutes(input.branch.closeTime);
  if (startMin < openMin || endMin > closeMin) {
    conflicts.push({
      code: 'BRANCH_HOURS',
      severity: 'error',
      message: `Selected time is outside branch operating hours (${input.branch.openTime}–${input.branch.closeTime}).`,
    });
  }

  // 2. Lesson credits
  if (input.availablePracticalCredits !== undefined && input.availablePracticalCredits <= 0) {
    conflicts.push({
      code: 'INSUFFICIENT_CREDITS',
      severity: 'error',
      message: 'Student has no unreserved practical lesson credits remaining.',
    });
  }

  // 3. Instructor working hours, working days, break, leave exceptions
  if (!input.instructor.active || !input.instructor.workingDays.includes(dayOfWeek)) {
    conflicts.push({
      code: 'INSTRUCTOR_UNAVAILABLE',
      severity: 'error',
      message: `${input.instructor.name} is not scheduled to work on this day.`,
    });
  } else {
    const instStart = timeToMinutes(input.instructor.startTime);
    const instEnd = timeToMinutes(input.instructor.endTime);
    if (startMin < instStart || endMin > instEnd) {
      conflicts.push({
        code: 'INSTRUCTOR_HOURS',
        severity: 'error',
        message: `Outside ${input.instructor.name}'s working hours (${input.instructor.startTime}–${input.instructor.endTime}).`,
      });
    }
    const brStart = timeToMinutes(input.instructor.breakStart);
    const brEnd = timeToMinutes(input.instructor.breakEnd);
    if (brEnd > brStart && intervalsOverlap(candidate, { startMin: brStart, endMin: brEnd }, 0)) {
      conflicts.push({
        code: 'INSTRUCTOR_BREAK',
        severity: 'error',
        message: `Conflicts with ${input.instructor.name}'s break (${input.instructor.breakStart}–${input.instructor.breakEnd}).`,
      });
    }
  }

  if (!input.instructor.supportedCategories.includes(input.vehicleCategory)) {
    conflicts.push({
      code: 'INSTRUCTOR_CATEGORY',
      severity: 'error',
      message: `${input.instructor.name} is not assigned to ${input.vehicleCategory} instruction.`,
    });
  }

  for (const ex of input.instructorExceptions) {
    if (ex.status !== 'Active' || ex.instructorId !== input.instructor.id) continue;
    const endD = ex.endDate ?? ex.date;
    if (input.date < ex.date || input.date > endD) continue;
    if (!ex.startTime || !ex.endTime) {
      conflicts.push({
        code: 'INSTRUCTOR_UNAVAILABLE',
        severity: 'error',
        message: `${input.instructor.name} is unavailable (${ex.type}: ${ex.reason}).`,
      });
      break;
    } else if (intervalsOverlap(candidate, { startMin: timeToMinutes(ex.startTime), endMin: timeToMinutes(ex.endTime) }, 0)) {
      conflicts.push({
        code: 'INSTRUCTOR_UNAVAILABLE',
        severity: 'error',
        message: `${input.instructor.name} has a ${ex.type} block from ${ex.startTime}–${ex.endTime}.`,
      });
      break;
    }
  }

  // 4. Vehicle status, category, transmission & maintenance blocks
  if (input.vehicle.status === 'Under Maintenance' || input.vehicle.status === 'Inactive' || input.vehicle.status === 'Retired') {
    conflicts.push({
      code: 'VEHICLE_STATUS',
      severity: 'error',
      message: `${input.vehicle.vehicleCode} (${input.vehicle.nickname}) is currently ${input.vehicle.status}.`,
    });
  }
  if (input.vehicle.category !== input.vehicleCategory) {
    conflicts.push({
      code: 'VEHICLE_CATEGORY',
      severity: 'error',
      message: `Vehicle category (${input.vehicle.category}) does not match required (${input.vehicleCategory}).`,
    });
  }
  if (
    input.transmission !== 'Any' &&
    input.transmission !== 'Dual-Control Manual' &&
    input.vehicle.transmission !== input.transmission
  ) {
    conflicts.push({
      code: 'VEHICLE_TRANSMISSION',
      severity: 'warning',
      message: `Vehicle transmission (${input.vehicle.transmission}) differs from preferred (${input.transmission}).`,
    });
  }

  for (const m of input.vehicleMaintenance) {
    if (!m.blocksScheduling || m.vehicleId !== input.vehicle.id) continue;
    if (m.status === 'Completed' || m.status === 'Cancelled') continue;
    if (input.date >= m.scheduledDate && input.date <= m.estimatedCompletionDate) {
      conflicts.push({
        code: 'VEHICLE_MAINTENANCE',
        severity: 'error',
        message: `${input.vehicle.vehicleCode} has scheduled maintenance (${m.category}: ${m.maintenanceRef}).`,
      });
      break;
    }
  }

  // 5. Overlap against practical lessons on same date
  for (const lesson of input.existingLessons) {
    if (lesson.id === input.lessonIdToIgnore) continue;
    if (lesson.date !== input.date || !isActiveLessonStatus(lesson.status)) continue;
    const other: Interval = {
      startMin: timeToMinutes(lesson.startTime),
      endMin: timeToMinutes(lesson.endTime),
    };
    if (lesson.studentId === input.studentId && intervalsOverlap(candidate, other, 0)) {
      conflicts.push({
        code: 'STUDENT_OVERLAP',
        severity: 'error',
        message: `Student already has lesson ${lesson.lessonRef} (${lesson.startTime}–${lesson.endTime}).`,
      });
    }
    if (lesson.instructorId === input.instructor.id && intervalsOverlap(candidate, other, buffer)) {
      conflicts.push({
        code: 'INSTRUCTOR_OVERLAP',
        severity: 'error',
        message: `${input.instructor.name} is assigned to ${lesson.lessonRef} (${lesson.startTime}–${lesson.endTime}${buffer ? `, +${buffer}m buffer` : ''}).`,
      });
    }
    if (lesson.vehicleId === input.vehicle.id && intervalsOverlap(candidate, other, buffer)) {
      conflicts.push({
        code: 'VEHICLE_OVERLAP',
        severity: 'error',
        message: `${input.vehicle.vehicleCode} is booked for ${lesson.lessonRef} (${lesson.startTime}–${lesson.endTime}${buffer ? `, +${buffer}m buffer` : ''}).`,
      });
    }
  }

  // 6. Overlap against theory classes (instructor & student cannot double-book)
  for (const tc of input.existingTheoryClasses) {
    if (tc.date !== input.date || !isActiveTheoryStatus(tc.status)) continue;
    const other: Interval = {
      startMin: timeToMinutes(tc.startTime),
      endMin: timeToMinutes(tc.endTime),
    };
    if (tc.instructorId === input.instructor.id && intervalsOverlap(candidate, other, buffer)) {
      conflicts.push({
        code: 'INSTRUCTOR_OVERLAP',
        severity: 'error',
        message: `${input.instructor.name} is teaching theory class ${tc.classRef} (${tc.startTime}–${tc.endTime}).`,
      });
    }
    if (tc.participantStudentIds.includes(input.studentId) && intervalsOverlap(candidate, other, 0)) {
      conflicts.push({
        code: 'STUDENT_OVERLAP',
        severity: 'error',
        message: `Student is enrolled in theory class ${tc.classRef} (${tc.startTime}–${tc.endTime}).`,
      });
    }
  }

  // 7. Overlap against mock tests
  for (const mt of input.existingMockTests) {
    if (mt.date !== input.date || !isActiveMockStatus(mt.status)) continue;
    const other: Interval = {
      startMin: timeToMinutes(mt.startTime),
      endMin: timeToMinutes(mt.endTime),
    };
    if (mt.studentId === input.studentId && intervalsOverlap(candidate, other, 0)) {
      conflicts.push({
        code: 'STUDENT_OVERLAP',
        severity: 'error',
        message: `Student has mock test ${mt.mockRef} (${mt.startTime}–${mt.endTime}).`,
      });
    }
    if (mt.evaluatorId === input.instructor.id && intervalsOverlap(candidate, other, buffer)) {
      conflicts.push({
        code: 'INSTRUCTOR_OVERLAP',
        severity: 'error',
        message: `${input.instructor.name} is evaluating mock test ${mt.mockRef} (${mt.startTime}–${mt.endTime}).`,
      });
    }
    if (mt.vehicleId === input.vehicle.id && intervalsOverlap(candidate, other, buffer)) {
      conflicts.push({
        code: 'VEHICLE_OVERLAP',
        severity: 'error',
        message: `${input.vehicle.vehicleCode} is booked for mock test ${mt.mockRef} (${mt.startTime}–${mt.endTime}).`,
      });
    }
  }

  // 8. Driving test appointments reserving instructor/vehicle
  if (input.existingTestAppointments) {
    for (const ta of input.existingTestAppointments) {
      if (ta.date !== input.date || !isActiveTestAppointment(ta.status)) continue;
      const other: Interval = {
        startMin: timeToMinutes(ta.startTime),
        endMin: timeToMinutes(ta.endTime),
      };
      if (ta.supportingInstructorId === input.instructor.id && intervalsOverlap(candidate, other, buffer)) {
        conflicts.push({
          code: 'INSTRUCTOR_OVERLAP',
          severity: 'error',
          message: `${input.instructor.name} is supporting test appointment ${ta.appointmentRef}.`,
        });
      }
      if (ta.allocatedVehicleId === input.vehicle.id && intervalsOverlap(candidate, other, buffer)) {
        conflicts.push({
          code: 'VEHICLE_OVERLAP',
          severity: 'error',
          message: `${input.vehicle.vehicleCode} is reserved for test appointment ${ta.appointmentRef}.`,
        });
      }
    }
  }

  return conflicts;
}

export interface SlotRecommendation {
  date: string;
  startTime: string;
  endTime: string;
  instructor: Instructor;
  vehicle: TrainingVehicle;
  score: number;
  explanation: string;
}

export function recommendSlots(params: {
  studentId: string;
  branch: Branch;
  dates: string[];
  durationMin: number;
  vehicleCategory: VehicleCategory;
  transmission: TransmissionType;
  preferredInstructorId?: string;
  preferredWindow?: 'Morning' | 'Afternoon' | 'Evening' | 'Any';
  instructors: Instructor[];
  vehicles: TrainingVehicle[];
  existingLessons: PracticalLesson[];
  existingTheoryClasses: TheoryClass[];
  existingMockTests: MockTest[];
  instructorExceptions: AvailabilityException[];
  vehicleMaintenance: VehicleMaintenance[];
  turnaroundBufferMin?: number;
  limit?: number;
}): SlotRecommendation[] {
  const results: SlotRecommendation[] = [];
  const candidateStarts = ['07:00', '08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

  const eligibleInstructors = params.instructors.filter(
    (i) => i.active && i.branchId === params.branch.id && i.supportedCategories.includes(params.vehicleCategory)
  );
  const eligibleVehicles = params.vehicles.filter(
    (v) =>
      v.branchId === params.branch.id &&
      v.category === params.vehicleCategory &&
      v.status !== 'Under Maintenance' &&
      v.status !== 'Retired' &&
      v.status !== 'Inactive'
  );

  for (const date of params.dates) {
    for (const startTime of candidateStarts) {
      const startMin = timeToMinutes(startTime);
      const isMorning = startMin < 12 * 60;
      const isAfternoon = startMin >= 12 * 60 && startMin < 16 * 60;
      const isEvening = startMin >= 16 * 60;

      if (params.preferredWindow === 'Morning' && !isMorning) continue;
      if (params.preferredWindow === 'Afternoon' && !isAfternoon) continue;
      if (params.preferredWindow === 'Evening' && !isEvening) continue;

      for (const instructor of eligibleInstructors) {
        const instLoad = params.existingLessons.filter(
          (l) => l.date === date && l.instructorId === instructor.id && isActiveLessonStatus(l.status)
        ).length;
        if (instLoad >= instructor.maxDailyHours) continue;

        for (const vehicle of eligibleVehicles) {
          const conflicts = validatePracticalLessonSlot({
            studentId: params.studentId,
            instructor,
            vehicle,
            branch: params.branch,
            date,
            startTime,
            durationMin: params.durationMin,
            vehicleCategory: params.vehicleCategory,
            transmission: params.transmission,
            turnaroundBufferMin: params.turnaroundBufferMin ?? 10,
            existingLessons: params.existingLessons,
            existingTheoryClasses: params.existingTheoryClasses,
            existingMockTests: params.existingMockTests,
            instructorExceptions: params.instructorExceptions,
            vehicleMaintenance: params.vehicleMaintenance,
          });
          const errors = conflicts.filter((c) => c.severity === 'error');
          if (errors.length > 0) continue;

          let score = 100;
          const reasons: string[] = [];
          if (params.preferredInstructorId && instructor.id === params.preferredInstructorId) {
            score += 25;
            reasons.push('Preferred instructor continuity');
          }
          if (vehicle.transmission === params.transmission || params.transmission === 'Any') {
            score += 10;
            reasons.push(`${vehicle.transmission} match`);
          }
          score -= instLoad * 4;
          reasons.push(`${instLoad} lessons already assigned`);

          results.push({
            date,
            startTime,
            endTime: minutesToTime(startMin + params.durationMin),
            instructor,
            vehicle,
            score,
            explanation: reasons.join(' · '),
          });
          break; // one best vehicle per instructor/slot
        }
      }
    }
  }

  return results
    .sort((a, b) => b.score - a.score || a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
    .slice(0, params.limit ?? 12);
}

/** Detect active schedule conflicts across all stored practical lessons */
export function detectScheduleConflicts(params: {
  lessons: PracticalLesson[];
  theoryClasses: TheoryClass[];
  instructors: Instructor[];
  vehicles: TrainingVehicle[];
  exceptions: AvailabilityException[];
  maintenance: VehicleMaintenance[];
  bufferMin?: number;
}): { id: string; type: string; severity: 'error' | 'warning'; date: string; description: string; lessonRef: string; branchId: string }[] {
  const issues: { id: string; type: string; severity: 'error' | 'warning'; date: string; description: string; lessonRef: string; branchId: string }[] = [];
  const buffer = params.bufferMin ?? 10;
  const active = params.lessons.filter((l) => isActiveLessonStatus(l.status) && l.status !== 'Completed');

  const instMap = new Map(params.instructors.map((i) => [i.id, i]));
  const vehMap = new Map(params.vehicles.map((v) => [v.id, v]));

  for (let i = 0; i < active.length; i++) {
    const a = active[i];
    const intA = { startMin: timeToMinutes(a.startTime), endMin: timeToMinutes(a.endTime) };

    // Pairwise overlap check
    for (let j = i + 1; j < active.length; j++) {
      const b = active[j];
      if (a.date !== b.date) continue;
      const intB = { startMin: timeToMinutes(b.startTime), endMin: timeToMinutes(b.endTime) };
      if (!intervalsOverlap(intA, intB, buffer)) continue;

      if (a.instructorId === b.instructorId) {
        issues.push({
          id: `ov-inst-${a.id}-${b.id}`,
          type: 'Instructor Overlap',
          severity: 'error',
          date: a.date,
          lessonRef: `${a.lessonRef} / ${b.lessonRef}`,
          branchId: a.branchId,
          description: `${instMap.get(a.instructorId)?.name ?? 'Instructor'} overlapping between ${a.startTime}–${a.endTime} and ${b.startTime}–${b.endTime}.`,
        });
      }
      if (a.vehicleId === b.vehicleId) {
        issues.push({
          id: `ov-veh-${a.id}-${b.id}`,
          type: 'Vehicle Overlap',
          severity: 'error',
          date: a.date,
          lessonRef: `${a.lessonRef} / ${b.lessonRef}`,
          branchId: a.branchId,
          description: `${vehMap.get(a.vehicleId)?.vehicleCode ?? 'Vehicle'} double-booked between ${a.startTime}–${a.endTime} and ${b.startTime}–${b.endTime}.`,
        });
      }
      if (a.studentId === b.studentId && intervalsOverlap(intA, intB, 0)) {
        issues.push({
          id: `ov-stu-${a.id}-${b.id}`,
          type: 'Student Overlap',
          severity: 'error',
          date: a.date,
          lessonRef: `${a.lessonRef} / ${b.lessonRef}`,
          branchId: a.branchId,
          description: `Same student scheduled in overlapping lessons ${a.startTime}–${a.endTime} and ${b.startTime}–${b.endTime}.`,
        });
      }
    }

    // Check against active leave exceptions
    for (const ex of params.exceptions) {
      if (ex.status !== 'Active' || ex.instructorId !== a.instructorId) continue;
      if (a.date >= ex.date && a.date <= (ex.endDate ?? ex.date)) {
        issues.push({
          id: `ex-${a.id}-${ex.id}`,
          type: 'Instructor Leave Conflict',
          severity: 'warning',
          date: a.date,
          lessonRef: a.lessonRef,
          branchId: a.branchId,
          description: `${instMap.get(a.instructorId)?.name ?? 'Instructor'} has ${ex.type} (${ex.reason}) affecting ${a.lessonRef}.`,
        });
      }
    }

    // Check against active maintenance blocks
    for (const m of params.maintenance) {
      if (!m.blocksScheduling || m.vehicleId !== a.vehicleId) continue;
      if (m.status === 'Completed' || m.status === 'Cancelled') continue;
      if (a.date >= m.scheduledDate && a.date <= m.estimatedCompletionDate) {
        issues.push({
          id: `mnt-${a.id}-${m.id}`,
          type: 'Maintenance Conflict',
          severity: 'error',
          date: a.date,
          lessonRef: a.lessonRef,
          branchId: a.branchId,
          description: `${vehMap.get(a.vehicleId)?.vehicleCode ?? 'Vehicle'} blocked by ${m.maintenanceRef} (${m.category}).`,
        });
      }
    }
  }

  return issues;
}
