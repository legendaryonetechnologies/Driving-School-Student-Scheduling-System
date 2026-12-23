import Dexie, { type Table } from 'dexie';
import type {
  ActivityLog,
  AppNotification,
  AppSettings,
  AttendanceRecord,
  AvailabilityException,
  Batch,
  BatchMembership,
  Branch,
  CashCounterSession,
  Course,
  CourseCompletion,
  CourseEnrolment,
  CoursePackage,
  CurriculumModule,
  DrivingLicenceCoordination,
  DrivingTestAppointment,
  Expense,
  FeeComponent,
  FuelRecord,
  Instalment,
  Instructor,
  InstructorAttendance,
  InstructorPayment,
  LearnerLicenceRecord,
  LessonCreditTransaction,
  MockTest,
  Payment,
  PracticalLesson,
  Refund,
  RescheduleRequest,
  SkillAssessment,
  Staff,
  Student,
  StudentDocumentRecord,
  StudentEnquiry,
  StudentFee,
  StudentFollowUp,
  TheoryClass,
  TrainingVehicle,
  VehicleDocumentRecord,
  VehicleMaintenance,
  VehicleUsage,
  WaitingListEntry,
} from '@/types/models';

export const DB_NAME = 'LeoDriveAcademyDB';
export const DB_VERSION = 1;

export class LeoDriveAcademyDatabase extends Dexie {
  settings!: Table<AppSettings, string>;
  branches!: Table<Branch, string>;
  staff!: Table<Staff, string>;
  instructors!: Table<Instructor, string>;
  availabilityExceptions!: Table<AvailabilityException, string>;
  vehicles!: Table<TrainingVehicle, string>;
  vehicleDocuments!: Table<VehicleDocumentRecord, string>;
  vehicleMaintenance!: Table<VehicleMaintenance, string>;
  vehicleUsage!: Table<VehicleUsage, string>;
  fuelRecords!: Table<FuelRecord, string>;
  courses!: Table<Course, string>;
  packages!: Table<CoursePackage, string>;
  curriculum!: Table<CurriculumModule, string>;
  enquiries!: Table<StudentEnquiry, string>;
  followUps!: Table<StudentFollowUp, string>;
  students!: Table<Student, string>;
  studentDocuments!: Table<StudentDocumentRecord, string>;
  batches!: Table<Batch, string>;
  batchMemberships!: Table<BatchMembership, string>;
  enrolments!: Table<CourseEnrolment, string>;
  lessonCredits!: Table<LessonCreditTransaction, string>;
  practicalLessons!: Table<PracticalLesson, string>;
  theoryClasses!: Table<TheoryClass, string>;
  attendance!: Table<AttendanceRecord, string>;
  rescheduleRequests!: Table<RescheduleRequest, string>;
  waitingList!: Table<WaitingListEntry, string>;
  assessments!: Table<SkillAssessment, string>;
  mockTests!: Table<MockTest, string>;
  completions!: Table<CourseCompletion, string>;
  instructorAttendance!: Table<InstructorAttendance, string>;
  instructorPayments!: Table<InstructorPayment, string>;
  learnerLicences!: Table<LearnerLicenceRecord, string>;
  drivingLicences!: Table<DrivingLicenceCoordination, string>;
  testAppointments!: Table<DrivingTestAppointment, string>;
  feeComponents!: Table<FeeComponent, string>;
  studentFees!: Table<StudentFee, string>;
  instalments!: Table<Instalment, string>;
  payments!: Table<Payment, string>;
  refunds!: Table<Refund, string>;
  expenses!: Table<Expense, string>;
  cashCounterSessions!: Table<CashCounterSession, string>;
  notifications!: Table<AppNotification, string>;
  activityLogs!: Table<ActivityLog, string>;

  constructor() {
    super(DB_NAME);
    this.version(DB_VERSION).stores({
      settings: 'id',
      branches: 'id, code, active',
      staff: 'id, employeeId, branchId, role, active',
      instructors: 'id, instructorCode, branchId, availabilityStatus, active',
      availabilityExceptions: 'id, instructorId, branchId, date, status',
      vehicles: 'id, vehicleCode, branchId, category, transmission, status',
      vehicleDocuments: 'id, vehicleId, branchId, expiryDate, reviewStatus',
      vehicleMaintenance: 'id, maintenanceRef, vehicleId, branchId, scheduledDate, status',
      vehicleUsage: 'id, vehicleId, instructorId, lessonId, branchId, date',
      fuelRecords: 'id, vehicleId, branchId, date, fuelType',
      courses: 'id, code, category, vehicleCategory, active',
      packages: 'id, courseId, active',
      curriculum: 'id, courseId, sequence',
      enquiries: 'id, enquiryRef, branchId, status, source, followUpDate',
      followUps: 'id, enquiryId, studentId, branchId, date',
      students: 'id, studentId, admissionNo, branchId, assignedInstructorId, status, enrolmentDate',
      studentDocuments: 'id, studentId, branchId, status',
      batches: 'id, code, courseId, branchId, instructorId, status',
      batchMemberships: 'id, batchId, studentId, enrolmentId, status',
      enrolments: 'id, enrolmentNo, studentId, courseId, packageId, branchId, status',
      lessonCredits: 'id, enrolmentId, studentId, branchId, creditType, kind, lessonId',
      practicalLessons: 'id, lessonRef, studentId, enrolmentId, branchId, instructorId, vehicleId, date, status',
      theoryClasses: 'id, classRef, courseId, batchId, instructorId, branchId, date, status',
      attendance: 'id, studentId, enrolmentId, branchId, sessionId, sessionType, instructorId, date, status',
      rescheduleRequests: 'id, requestRef, studentId, lessonId, branchId, status, requestedDate',
      waitingList: 'id, studentId, enrolmentId, branchId, status, priority',
      assessments: 'id, studentId, enrolmentId, courseId, instructorId, branchId, date, level',
      mockTests: 'id, mockRef, studentId, enrolmentId, evaluatorId, vehicleId, branchId, date, status',
      completions: 'id, completionRef, studentId, enrolmentId, courseId, branchId, completionDate',
      instructorAttendance: 'id, instructorId, branchId, date, status',
      instructorPayments: 'id, paymentRef, instructorId, branchId, period, status',
      learnerLicences: 'id, studentId, enrolmentId, branchId, applicationRef, status',
      drivingLicences: 'id, studentId, enrolmentId, branchId, applicationRef, status',
      testAppointments: 'id, appointmentRef, studentId, enrolmentId, branchId, date, status',
      feeComponents: 'id, category, courseId, branchId, active',
      studentFees: 'id, feeRef, studentId, enrolmentId, branchId, status, dueDate',
      instalments: 'id, feeId, studentId, branchId, dueDate, status',
      payments: 'id, receiptNo, studentId, feeId, instalmentId, branchId, date, method',
      refunds: 'id, refundRef, paymentId, studentId, branchId, status, date',
      expenses: 'id, expenseRef, branchId, date, category, linkedId, vehicleId, instructorId',
      cashCounterSessions: 'id, branchId, date, status',
      notifications: 'id, dedupeKey, category, priority, branchId, read, dismissed, createdAt',
      activityLogs: 'id, timestamp, module, action, branchId, recordRef',
    });
  }
}

export const db = new LeoDriveAcademyDatabase();

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'default',
  schoolName: 'LEO Driving School & Student Scheduling System',
  shortName: 'LEO DriveAcademy',
  tagline: 'Smarter Scheduling. Confident Learning. Better Driving.',
  standardSlotMin: 60,
  turnaroundBufferMin: 10,
  defaultOpenTime: '06:30',
  defaultCloseTime: '20:30',
  maxDailyInstructorHours: 8,
  bookingLeadTimeHours: 1,
  noShowConsumesCredit: false,
  discountApprovalThresholdPct: 10,
  demoTaxRatePct: 0,
  receiptPrefix: 'LEO-RCP',
  dateFormat: 'dd MMM yyyy',
  use24hTime: false,
  enabledNotificationCategories: [
    'admissions',
    'scheduling',
    'attendance',
    'credits',
    'assessments',
    'licence',
    'vehicles',
    'finance',
    'system',
  ],
};

export async function logActivity(entry: Omit<ActivityLog, 'id' | 'timestamp'>): Promise<void> {
  await db.activityLogs.add({
    ...entry,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
  });
}
