import type { RoleId, Permission } from '@/config/roles';

export type VehicleCategory =
  | 'Manual Car'
  | 'Automatic Car'
  | 'Two-Wheeler'
  | 'Electric Car'
  | 'Commercial Vehicle';

export type TransmissionType = 'Manual' | 'Automatic' | 'Gearless' | 'Geared' | 'Dual-Control Manual' | 'Any';

export type LessonStatus =
  | 'Draft'
  | 'Scheduled'
  | 'Confirmed'
  | 'Checked In'
  | 'In Progress'
  | 'Completed'
  | 'Absent'
  | 'Rescheduled'
  | 'Cancelled';

export type TheoryClassStatus =
  | 'Planned'
  | 'Scheduled'
  | 'In Progress'
  | 'Completed'
  | 'Rescheduled'
  | 'Cancelled';

export type StudentStatus =
  | 'Admission Pending'
  | 'Active'
  | 'Training Scheduled'
  | 'Training In Progress'
  | 'Temporarily On Hold'
  | 'Course Completed'
  | 'Withdrawn'
  | 'Archived';

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Course Explained'
  | 'Follow-up Scheduled'
  | 'Admission Pending'
  | 'Converted'
  | 'Not Interested'
  | 'Closed';

export type EnquirySource =
  | 'Walk-in'
  | 'Telephone Enquiry'
  | 'Website Enquiry'
  | 'Student Referral'
  | 'Social Media Campaign'
  | 'Corporate Enquiry';

export type VehicleStatus =
  | 'Available'
  | 'Scheduled'
  | 'In Training'
  | 'Under Maintenance'
  | 'Temporarily Unavailable'
  | 'In Transit'
  | 'Inactive'
  | 'Retired';

export type AttendanceStatus =
  | 'Present'
  | 'Absent'
  | 'Late'
  | 'Excused Absence'
  | 'Cancelled'
  | 'Rescheduled';

export type AssessmentLevel =
  | 'Not Assessed'
  | 'Requires Further Practice'
  | 'Developing'
  | 'Satisfactory Internal Observation'
  | 'Completed Internal Milestone';

export type MockTestStatus =
  | 'Scheduled'
  | 'Completed'
  | 'Further Practice Recommended'
  | 'Internal Assessment Completed'
  | 'Rescheduled'
  | 'Cancelled';

export type RescheduleStatus =
  | 'Requested'
  | 'Under Review'
  | 'Alternative Slot Proposed'
  | 'Approved'
  | 'Rescheduled'
  | 'Rejected'
  | 'Cancelled';

export type MaintenanceCategory =
  | 'Scheduled Service'
  | 'Reported Equipment Concern'
  | 'General Inspection'
  | 'Preventive Maintenance'
  | 'Vehicle Cleaning'
  | 'Repair'
  | 'Tyre Service'
  | 'Battery Service';

export type MaintenanceStatus =
  | 'Scheduled'
  | 'Vehicle Unavailable'
  | 'In Service'
  | 'Awaiting Parts'
  | 'Review Pending'
  | 'Completed'
  | 'Cancelled';

export type PaymentMethod =
  | 'Cash'
  | 'UPI'
  | 'Debit Card'
  | 'Credit Card'
  | 'Bank Transfer'
  | 'Cheque';

export type FeeStatus =
  | 'Unpaid'
  | 'Partially Paid'
  | 'Paid'
  | 'Overdue'
  | 'Refund Pending'
  | 'Closed';

export type LearnerLicenceStatus =
  | 'Not Started'
  | 'Documentation Pending'
  | 'Checklist Completed'
  | 'Appointment Recorded'
  | 'Application Recorded — Demo'
  | 'Issued — Demo'
  | 'Expired — Demo'
  | 'On Hold';

export type DrivingLicenceStatus =
  | 'Documentation Pending'
  | 'Training In Progress'
  | 'Internal Review Pending'
  | 'Test Appointment Recorded'
  | 'Test Completed — Demo'
  | 'Further Process Pending'
  | 'Licence Issued — Demo'
  | 'Closed';

export type TestAppointmentStatus =
  | 'Awaiting Appointment'
  | 'Appointment Recorded'
  | 'Scheduled'
  | 'Attended'
  | 'Result Pending — Demo'
  | 'Result Recorded — Demo'
  | 'Rescheduled'
  | 'Cancelled';

export type CreditType = 'practical' | 'theory' | 'assessment';

export type CreditTransactionKind =
  | 'opening'
  | 'purchased'
  | 'reserved'
  | 'consumed'
  | 'released'
  | 'no_show_charge'
  | 'refunded'
  | 'expired'
  | 'adjustment';

export interface Branch {
  id: string;
  code: string;
  name: string;
  city: string;
  address: string;
  managerName: string;
  contactPhone: string;
  contactEmail: string;
  openTime: string; // HH:mm
  closeTime: string; // HH:mm
  weeklyHolidays: number[]; // 0 = Sun
  classrooms: string[];
  receiptPrefix: string;
  active: boolean;
}

export interface Staff {
  id: string;
  employeeId: string;
  name: string;
  role: RoleId;
  designation: string;
  branchId: string;
  department: string;
  contactPhone: string;
  contactEmail: string;
  joiningDate: string;
  active: boolean;
}

export interface Instructor {
  id: string;
  instructorCode: string;
  name: string;
  branchId: string;
  contactPhone: string;
  contactEmail: string;
  specialisation: string;
  supportedCategories: VehicleCategory[];
  transmissionSpecialisation: TransmissionType[];
  experienceYears: number;
  qualificationStatus: 'Verified — Demo' | 'Review Pending — Demo' | 'In Training — Demo';
  workingDays: number[]; // 0..6
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  breakStart: string;
  breakEnd: string;
  maxDailyHours: number;
  paymentMethod: 'Fixed Monthly' | 'Per Completed Lesson' | 'Per Training Hour' | 'Fixed + Incentive';
  baseMonthlyPaise: number;
  perLessonPaise: number;
  perHourPaise: number;
  availabilityStatus: 'Available' | 'On Leave' | 'Training' | 'Busy';
  active: boolean;
  notes?: string;
}

export interface AvailabilityException {
  id: string;
  instructorId: string;
  branchId: string;
  date: string; // YYYY-MM-DD
  endDate?: string;
  startTime?: string; // undefined = full day
  endTime?: string;
  type: 'Leave' | 'Holiday' | 'Training' | 'Administrative Work' | 'Appointment Block' | 'Temporary Unavailability';
  reason: string;
  status: 'Active' | 'Cancelled';
  createdAt: string;
}

export interface TrainingVehicle {
  id: string;
  vehicleCode: string;
  nickname: string;
  brand: string;
  model: string;
  year: number;
  category: VehicleCategory;
  transmission: 'Manual' | 'Automatic' | 'Gearless' | 'Geared';
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'CNG';
  registrationRef: string;
  branchId: string;
  ownership: 'Owned' | 'Leased';
  dualControlFitted: boolean;
  odometerKm: number;
  acquisitionDate: string;
  acquisitionCostPaise: number;
  insuranceExpiry: string;
  nextServiceKm: number;
  nextServiceDate: string;
  status: VehicleStatus;
  imageUrl?: string;
  notes?: string;
}

export interface VehicleDocumentRecord {
  id: string;
  vehicleId: string;
  branchId: string;
  category:
    | 'Registration Record — Demo'
    | 'Insurance Record — Demo'
    | 'Maintenance Record'
    | 'Training Equipment Checklist'
    | 'Inspection Record — Demo';
  referenceNo: string;
  issueDate: string;
  expiryDate: string;
  reviewStatus: 'Reviewed' | 'Pending Review' | 'Action Required';
  notes?: string;
}

export interface VehicleMaintenance {
  id: string;
  maintenanceRef: string;
  vehicleId: string;
  branchId: string;
  category: MaintenanceCategory;
  description: string;
  scheduledDate: string;
  estimatedCompletionDate: string;
  workshop: string;
  estimatedCostPaise: number;
  actualCostPaise: number;
  reportedOdometerKm: number;
  status: MaintenanceStatus;
  blocksScheduling: boolean;
  notes?: string;
  createdAt: string;
}

export interface VehicleUsage {
  id: string;
  vehicleId: string;
  instructorId: string;
  lessonId?: string;
  branchId: string;
  date: string;
  startOdometerKm: number;
  endOdometerKm: number;
  distanceKm: number;
  startTime: string;
  endTime: string;
  purpose: 'Practical Lesson' | 'Mock Test' | 'Test Appointment' | 'Branch Transfer' | 'Maintenance Trip';
  notes?: string;
}

export interface FuelRecord {
  id: string;
  vehicleId: string;
  branchId: string;
  date: string;
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'CNG';
  quantity: number; // litres or kWh
  unit: 'L' | 'kWh' | 'kg';
  unitCostPaise: number;
  totalAmountPaise: number;
  odometerKm: number;
  stationName: string;
  paymentMethod: PaymentMethod;
  receiptRef: string;
  notes?: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  category: 'Car' | 'Two-Wheeler' | 'Refresher' | 'Commercial' | 'Electric';
  vehicleCategory: VehicleCategory;
  transmission: TransmissionType;
  description: string;
  intendedLearner: string;
  practicalSessions: number;
  theorySessions: number;
  standardDurationMin: number;
  estimatedDays: number;
  assessmentCount: number;
  baseFeePaise: number;
  active: boolean;
}

export interface CoursePackage {
  id: string;
  name: string;
  courseId: string;
  practicalCredits: number;
  lessonDurationMin: number;
  theoryCredits: number;
  assessmentCredits: number;
  validityDays: number;
  extraLessonPricePaise: number;
  baseFeePaise: number;
  instalmentEligible: boolean;
  applicableBranchIds: string[];
  active: boolean;
  description?: string;
}

export interface CurriculumModule {
  id: string;
  courseId: string;
  name: string;
  sequence: number;
  expectedSessions: number;
  supervisionCategory: string;
  assessmentCriteria: string;
  completionRequirement: string;
}

export interface StudentEnquiry {
  id: string;
  enquiryRef: string;
  studentName: string;
  phone: string;
  email: string;
  city: string;
  enquiryDate: string;
  branchId: string;
  interestedCourseId: string;
  preferredVehicleCategory: VehicleCategory;
  preferredTransmission: TransmissionType;
  previousExperience: 'None' | 'Beginner' | 'Some Practice' | 'Licensed Refresher';
  preferredPeriod: 'Morning' | 'Afternoon' | 'Evening' | 'Weekend' | 'Flexible';
  preferredTime: string;
  budgetRange: string;
  source: EnquirySource;
  assignedExecutive: string;
  followUpDate: string;
  status: EnquiryStatus;
  notes?: string;
  convertedStudentId?: string;
  createdAt: string;
}

export interface StudentFollowUp {
  id: string;
  enquiryId?: string;
  studentId?: string;
  branchId: string;
  date: string;
  method: 'Phone Call' | 'Walk-in' | 'Internal Reminder' | 'Email — Demo';
  outcome: string;
  nextFollowUpDate?: string;
  executive: string;
}

export interface Student {
  id: string;
  studentId: string; // e.g., LEO-STD-0042
  admissionNo: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  emergencyContact?: string;
  previousExperience: string;
  preferredLanguage: string;
  branchId: string;
  assignedInstructorId?: string;
  enrolmentDate: string;
  status: StudentStatus;
  notes?: string;
  createdAt: string;
}

export interface StudentDocumentRecord {
  id: string;
  studentId: string;
  branchId: string;
  category:
    | 'Admission Acknowledgement — Demo'
    | 'Eligibility Checklist — Demo'
    | 'Learner Licence Copy Placeholder'
    | 'Course Syllabus Acknowledgement'
    | 'Medical Declaration Placeholder';
  referenceNo: string;
  status: 'Pending' | 'Recorded — Demo' | 'Reviewed — Demo' | 'Action Required';
  recordedDate: string;
  notes?: string;
}

export interface Batch {
  id: string;
  code: string;
  name: string;
  courseId: string;
  branchId: string;
  instructorId: string;
  startDate: string;
  endDate: string;
  trainingDays: number[];
  timeSlot: string;
  maxCapacity: number;
  room: string;
  status: 'Planned' | 'Open for Admission' | 'Active' | 'Completed' | 'Cancelled';
  notes?: string;
}

export interface BatchMembership {
  id: string;
  batchId: string;
  studentId: string;
  enrolmentId: string;
  joinedDate: string;
  status: 'Active' | 'Moved' | 'Completed' | 'Removed';
}

export interface CourseEnrolment {
  id: string;
  enrolmentNo: string;
  studentId: string;
  courseId: string;
  packageId: string;
  packageNameSnapshot: string;
  courseNameSnapshot: string;
  packageFeeSnapshotPaise: number;
  enrolmentDate: string;
  startDate: string;
  expiryDate: string;
  includedPracticalCredits: number;
  includedTheoryCredits: number;
  includedAssessmentCredits: number;
  additionalPracticalCredits: number;
  additionalTheoryCredits: number;
  lessonDurationMin: number;
  assignedInstructorId?: string;
  preferredVehicleCategory: VehicleCategory;
  preferredTransmission: TransmissionType;
  batchId?: string;
  branchId: string;
  status: 'Active' | 'On Hold' | 'Completed' | 'Withdrawn' | 'Expired';
}

export interface LessonCreditTransaction {
  id: string;
  enrolmentId: string;
  studentId: string;
  branchId: string;
  creditType: CreditType;
  kind: CreditTransactionKind;
  quantity: number; // positive adds/releases, negative reserves/consumes depending on ledger view
  lessonId?: string;
  reference: string;
  reason: string;
  createdAt: string;
}

export interface PracticalLesson {
  id: string;
  lessonRef: string;
  studentId: string;
  enrolmentId: string;
  branchId: string;
  lessonNumber: number;
  curriculumModuleId?: string;
  vehicleCategory: VehicleCategory;
  transmission: TransmissionType;
  instructorId: string;
  vehicleId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  durationMin: number;
  actualDurationMin?: number;
  locationPlaceholder: string;
  status: LessonStatus;
  creditReserved: boolean;
  creditConsumed: boolean;
  instructorNotes?: string;
  rescheduledFromId?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TheoryClass {
  id: string;
  classRef: string;
  courseId: string;
  curriculumModuleId?: string;
  topic: string;
  batchId: string;
  instructorId: string;
  classroom: string;
  branchId: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMin: number;
  maxCapacity: number;
  participantStudentIds: string[];
  status: TheoryClassStatus;
  instructorNotes?: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  enrolmentId?: string;
  branchId: string;
  sessionId: string; // PracticalLesson.id or TheoryClass.id
  sessionType: 'practical' | 'theory' | 'mock';
  instructorId: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  actualDurationMin?: number;
  status: AttendanceStatus;
  reason?: string;
  notes?: string;
}

export interface RescheduleRequest {
  id: string;
  requestRef: string;
  studentId: string;
  lessonId: string;
  branchId: string;
  originalDate: string;
  originalStartTime: string;
  requestedDate: string;
  requestedStartTime: string;
  reason:
    | 'Student Unavailable'
    | 'Instructor Unavailable'
    | 'Vehicle Maintenance'
    | 'Weather-Related Operational Change'
    | 'Branch Schedule Change'
    | 'Other Reason';
  requestedBy: string;
  preferredInstructorId?: string;
  preferredVehicleId?: string;
  status: RescheduleStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WaitingListEntry {
  id: string;
  studentId: string;
  enrolmentId: string;
  branchId: string;
  preferredInstructorId?: string;
  preferredVehicleCategory: VehicleCategory;
  preferredDateFrom: string;
  preferredDateTo: string;
  preferredTimeFrom: string;
  preferredTimeTo: string;
  requestDate: string;
  priority: 'Normal' | 'High' | 'Urgent';
  status: 'Waiting' | 'Slot Suggested' | 'Allocated' | 'Cancelled';
  notes?: string;
}

export interface SkillAssessment {
  id: string;
  studentId: string;
  enrolmentId: string;
  courseId: string;
  instructorId: string;
  branchId: string;
  date: string;
  lessonId?: string;
  category:
    | 'Vehicle Familiarisation'
    | 'Observation Habits'
    | 'Steering Control Assessment'
    | 'Positioning Assessment'
    | 'Manoeuvring Assessment'
    | 'Parking Assessment'
    | 'Instructor-Supervised Traffic Awareness'
    | 'Theory Knowledge'
    | 'Overall Instructor Observation';
  level: AssessmentLevel;
  score: number; // 0..100 illustrative internal score
  improvementRequired: string;
  observation: string;
  recommendedExtraSessions: number;
  reviewDate?: string;
}

export interface MockTest {
  id: string;
  mockRef: string;
  studentId: string;
  enrolmentId: string;
  evaluatorId: string;
  vehicleId: string;
  branchId: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMin: number;
  templateName: string;
  score?: number;
  criteriaNotes?: string;
  improvementAreas?: string;
  recommendedExtraSessions?: number;
  reassessmentDate?: string;
  status: MockTestStatus;
  notes?: string;
}

export interface CourseCompletion {
  id: string;
  completionRef: string;
  studentId: string;
  enrolmentId: string;
  courseId: string;
  branchId: string;
  instructorId: string;
  completedPractical: number;
  completedTheory: number;
  completedHours: number;
  completionDate: string;
  reviewedBy: string;
  notes?: string;
}

export interface InstructorAttendance {
  id: string;
  instructorId: string;
  branchId: string;
  date: string;
  arrivalTime?: string;
  departureTime?: string;
  status: 'Present' | 'Absent' | 'Half Day' | 'On Leave' | 'Holiday';
  completedLessons: number;
  notes?: string;
}

export interface InstructorPayment {
  id: string;
  paymentRef: string;
  instructorId: string;
  branchId: string;
  period: string; // e.g., "2026-12"
  eligibleLessons: number;
  eligibleHours: number;
  baseAmountPaise: number;
  additionalPaise: number;
  adjustmentPaise: number;
  totalPayablePaise: number;
  amountPaidPaise: number;
  outstandingPaise: number;
  status: 'Pending' | 'Partially Paid' | 'Paid';
  paidDate?: string;
  notes?: string;
}

export interface LearnerLicenceRecord {
  id: string;
  studentId: string;
  enrolmentId: string;
  branchId: string;
  applicationRef: string;
  vehicleCategory: VehicleCategory;
  checklistCompleted: boolean;
  applicationDate?: string;
  appointmentDate?: string;
  issueDate?: string;
  expiryDate?: string;
  coordinator: string;
  status: LearnerLicenceStatus;
  notes?: string;
}

export interface DrivingLicenceCoordination {
  id: string;
  studentId: string;
  learnerLicenceId?: string;
  enrolmentId: string;
  branchId: string;
  applicationRef: string;
  courseCompleted: boolean;
  internalAssessmentDone: boolean;
  checklistCompleted: boolean;
  appointmentDate?: string;
  recordedResult?: string;
  executive: string;
  expectedCompletionDate?: string;
  status: DrivingLicenceStatus;
  notes?: string;
}

export interface DrivingTestAppointment {
  id: string;
  appointmentRef: string;
  studentId: string;
  enrolmentId: string;
  branchId: string;
  vehicleCategory: VehicleCategory;
  date: string;
  startTime: string;
  endTime: string;
  testCentre: string;
  coordinator: string;
  supportingInstructorId?: string;
  allocatedVehicleId?: string;
  result?: 'Result Pending — Demo' | 'Passed — Demo' | 'Re-test Suggested — Demo' | 'Absent';
  status: TestAppointmentStatus;
  notes?: string;
}

export interface FeeComponent {
  id: string;
  name: string;
  category: 'School Revenue' | 'Administrative Pass-through';
  courseId?: string;
  amountPaise: number;
  branchId?: string;
  effectiveDate: string;
  active: boolean;
}

export interface StudentFee {
  id: string;
  feeRef: string;
  studentId: string;
  enrolmentId: string;
  branchId: string;
  tuitionFeePaise: number;
  additionalChargesPaise: number;
  discountPaise: number;
  taxPaise: number;
  totalPayablePaise: number;
  amountPaidPaise: number;
  outstandingPaise: number;
  dueDate: string;
  status: FeeStatus;
  discountReason?: string;
  createdAt: string;
}

export interface Instalment {
  id: string;
  feeId: string;
  studentId: string;
  branchId: string;
  sequence: number;
  label: string;
  amountPaise: number;
  paidPaise: number;
  dueDate: string;
  status: 'Upcoming' | 'Due' | 'Partially Paid' | 'Paid' | 'Overdue';
}

export interface Payment {
  id: string;
  receiptNo: string;
  studentId: string;
  feeId: string;
  instalmentId?: string;
  branchId: string;
  date: string;
  amountPaise: number;
  method: PaymentMethod;
  transactionRef: string;
  receivedBy: string;
  notes?: string;
  createdAt: string;
}

export interface Refund {
  id: string;
  refundRef: string;
  paymentId: string;
  studentId: string;
  branchId: string;
  date: string;
  reason: string;
  requestedPaise: number;
  deductionPaise: number;
  approvedPaise: number;
  method: PaymentMethod;
  approvedBy: string;
  status: 'Pending' | 'Approved' | 'Processed' | 'Rejected';
  notes?: string;
}

export interface Expense {
  id: string;
  expenseRef: string;
  branchId: string;
  date: string;
  category:
    | 'Instructor Payments'
    | 'Staff Expenses'
    | 'Vehicle Fuel'
    | 'Vehicle Maintenance'
    | 'Vehicle Lease'
    | 'Office Rent'
    | 'Electricity'
    | 'Internet'
    | 'Training Materials'
    | 'Marketing'
    | 'Administrative Expenses'
    | 'Equipment'
    | 'Miscellaneous';
  linkedType?: 'vehicle_fuel' | 'vehicle_maintenance' | 'instructor_payment';
  linkedId?: string;
  vehicleId?: string;
  instructorId?: string;
  description: string;
  amountPaise: number;
  paymentMethod: PaymentMethod;
  payee: string;
  status: 'Recorded' | 'Approved';
  notes?: string;
}

export interface CashCounterSession {
  id: string;
  branchId: string;
  date: string;
  cashier: string;
  openingCashPaise: number;
  cashCollectionsPaise: number;
  cashRefundsPaise: number;
  cashExpensesPaise: number;
  expectedClosingPaise: number;
  countedClosingPaise?: number;
  variancePaise?: number;
  status: 'Open' | 'Closed';
  notes?: string;
}

export interface AppNotification {
  id: string;
  dedupeKey: string;
  title: string;
  message: string;
  category:
    | 'admissions'
    | 'scheduling'
    | 'attendance'
    | 'credits'
    | 'assessments'
    | 'licence'
    | 'vehicles'
    | 'finance'
    | 'system';
  priority: 'low' | 'medium' | 'high' | 'critical';
  branchId?: string;
  linkTo?: string;
  read: boolean;
  dismissed: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  module: string;
  action: string;
  recordRef: string;
  branchId?: string;
  summary: string;
  reason?: string;
}

export interface AppSettings {
  id: 'default';
  schoolName: string;
  shortName: string;
  tagline: string;
  standardSlotMin: number;
  turnaroundBufferMin: number;
  defaultOpenTime: string;
  defaultCloseTime: string;
  maxDailyInstructorHours: number;
  bookingLeadTimeHours: number;
  noShowConsumesCredit: boolean;
  discountApprovalThresholdPct: number;
  demoTaxRatePct: number;
  receiptPrefix: string;
  dateFormat: string;
  use24hTime: boolean;
  enabledNotificationCategories: string[];
  rolePermissionOverrides?: Partial<Record<RoleId, Permission[]>>;
}
