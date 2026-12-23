import type {
  AttendanceRecord,
  CourseEnrolment,
  Instructor,
  PracticalLesson,
  TrainingVehicle,
  VehicleUsage,
} from '@/types/models';
import { safePercent } from '@/lib/utils';

export function computeAttendanceRate(records: AttendanceRecord[]): number {
  const eligible = records.filter((r) => r.status !== 'Cancelled' && r.status !== 'Rescheduled');
  if (eligible.length === 0) return 0;
  const present = eligible.filter((r) => r.status === 'Present' || r.status === 'Late').length;
  return safePercent(present, eligible.length);
}

export function computeStudentProgress(params: {
  enrolment: CourseEnrolment;
  lessons: PracticalLesson[];
  attendance: AttendanceRecord[];
}) {
  const studentLessons = params.lessons.filter((l) => l.enrolmentId === params.enrolment.id);
  const completedPractical = studentLessons.filter((l) => l.status === 'Completed').length;
  const scheduledPractical = studentLessons.filter(
    (l) => l.status === 'Scheduled' || l.status === 'Confirmed' || l.status === 'Checked In' || l.status === 'In Progress'
  ).length;
  const totalPractical = params.enrolment.includedPracticalCredits + params.enrolment.additionalPracticalCredits;
  const completedMinutes = studentLessons
    .filter((l) => l.status === 'Completed')
    .reduce((sum, l) => sum + (l.actualDurationMin ?? l.durationMin), 0);
  const theoryAttendance = params.attendance.filter(
    (a) => a.enrolmentId === params.enrolment.id && a.sessionType === 'theory' && (a.status === 'Present' || a.status === 'Late')
  ).length;
  const totalTheory = params.enrolment.includedTheoryCredits + params.enrolment.additionalTheoryCredits;

  const pct = safePercent(completedPractical + theoryAttendance, totalPractical + totalTheory);

  return {
    completedPractical,
    scheduledPractical,
    totalPractical,
    remainingPractical: Math.max(0, totalPractical - completedPractical),
    completedHours: Number((completedMinutes / 60).toFixed(1)),
    theoryAttendance,
    totalTheory,
    completionPct: Math.min(100, pct),
  };
}

export function computeInstructorUtilisation(
  instructor: Instructor,
  lessons: PracticalLesson[],
  workingDaysCount = 1
): { scheduledHours: number; completedHours: number; capacityHours: number; utilisationPct: number } {
  const mine = lessons.filter((l) => l.instructorId === instructor.id && l.status !== 'Cancelled' && l.status !== 'Rescheduled');
  const scheduledMin = mine.reduce((s, l) => s + l.durationMin, 0);
  const completedMin = mine
    .filter((l) => l.status === 'Completed')
    .reduce((s, l) => s + (l.actualDurationMin ?? l.durationMin), 0);
  const capacityHours = Math.max(1, instructor.maxDailyHours * workingDaysCount);
  const scheduledHours = Number((scheduledMin / 60).toFixed(1));
  const completedHours = Number((completedMin / 60).toFixed(1));
  return {
    scheduledHours,
    completedHours,
    capacityHours,
    utilisationPct: Math.min(100, safePercent(scheduledHours, capacityHours)),
  };
}

export function computeVehicleMetrics(
  vehicle: TrainingVehicle,
  lessons: PracticalLesson[],
  usage: VehicleUsage[]
) {
  const mineLessons = lessons.filter((l) => l.vehicleId === vehicle.id && l.status !== 'Cancelled' && l.status !== 'Rescheduled');
  const completedMin = mineLessons
    .filter((l) => l.status === 'Completed')
    .reduce((s, l) => s + (l.actualDurationMin ?? l.durationMin), 0);
  const scheduledMin = mineLessons.reduce((s, l) => s + l.durationMin, 0);
  const totalDistanceKm = usage
    .filter((u) => u.vehicleId === vehicle.id)
    .reduce((s, u) => s + Math.max(0, u.distanceKm), 0);
  return {
    completedHours: Number((completedMin / 60).toFixed(1)),
    scheduledHours: Number((scheduledMin / 60).toFixed(1)),
    totalDistanceKm: Math.round(totalDistanceKm),
    lessonCount: mineLessons.length,
  };
}
