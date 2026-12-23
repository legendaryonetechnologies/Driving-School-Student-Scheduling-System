import { db, DEFAULT_SETTINGS } from '@/database/db';
import { addDays, format, subDays } from 'date-fns';
import type {
  ActivityLog,
  AppNotification,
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
  PaymentMethod,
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
  VehicleCategory,
  VehicleDocumentRecord,
  VehicleMaintenance,
  VehicleUsage,
  WaitingListEntry,
} from '@/types/models';
import { minutesToTime, timeToMinutes } from '@/lib/utils';

const dOffset = (offsetDays: number) =>
  format(offsetDays >= 0 ? addDays(new Date(), offsetDays) : subDays(new Date(), Math.abs(offsetDays)), 'yyyy-MM-dd');

/** Deterministic pseudo-random helper for consistent, clean demo seeding */
function makeRng(seed = 202612) {
  let s = seed % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const FIRST_NAMES = [
  'Kavitha', 'Arun', 'Priya', 'Karthik', 'Divya', 'Senthil', 'Anitha', 'Vignesh',
  'Lakshmi', 'Saravanan', 'Meena', 'Rajesh', 'Deepa', 'Prakash', 'Nandhini', 'Suresh',
  'Keerthana', 'Balaji', 'Harini', 'Dinesh', 'Sharmila', 'Manikandan', 'Revathi', 'Naveen',
  'Swathi', 'Gopal', 'Janani', 'Mohan', 'Ramya', 'Kishore', 'Pavithra', 'Santhosh',
  'Abirami', 'Murugan', 'Gayathri', 'Ashok', 'Vidhya', 'Ramesh', 'Soundarya', 'Elango',
];
const LAST_INITIALS = ['R.', 'K.', 'S.', 'M.', 'V.', 'P.', 'N.', 'T.', 'B.', 'G.'];
const CITIES = ['Erode', 'Perundurai', 'Gobichettipalayam', 'Bhavani', 'Salem', 'Sankari', 'Tiruchengode', 'Omalur'];
const LANGUAGES = ['Tamil', 'English', 'Tamil & English'];

const VEHICLE_IMAGES: Record<string, string> = {
  'Manual Car': 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=70',
  'Automatic Car': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=70',
  'Electric Car': 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=800&q=70',
  'Two-Wheeler': 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=70',
  'Commercial Vehicle': 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=70',
};

export async function ensureSeeded(forceReset = false): Promise<void> {
  if (!forceReset) {
    const existingBranches = await db.branches.count();
    if (existingBranches > 0) return;
  }

  const rng = makeRng(42077);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];
  const randInt = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1));

  const branches: Branch[] = [
    {
      id: 'br-erode',
      code: 'LEO-ERD',
      name: 'LEO DriveAcademy — Erode Main Training Centre',
      city: 'Erode',
      address: '42, Perundurai Road, Demo Block A, Erode - 638011',
      managerName: 'Senthil Nathan K.',
      contactPhone: '+91 90000 10001',
      contactEmail: 'erode.demo@leodriveacademy.example',
      openTime: '06:30',
      closeTime: '20:30',
      weeklyHolidays: [0],
      classrooms: ['Theory Hall A', 'Simulation Desk B'],
      receiptPrefix: 'LEO-ERD',
      active: true,
    },
    {
      id: 'br-gobi',
      code: 'LEO-GOB',
      name: 'LEO DriveAcademy — Gobichettipalayam Training Centre',
      city: 'Gobichettipalayam',
      address: '18, Modachur Main Road, Demo Plaza, Gobichettipalayam - 638452',
      managerName: 'Meenakshi S.',
      contactPhone: '+91 90000 10002',
      contactEmail: 'gobi.demo@leodriveacademy.example',
      openTime: '06:30',
      closeTime: '20:00',
      weeklyHolidays: [0],
      classrooms: ['Theory Room 1'],
      receiptPrefix: 'LEO-GOB',
      active: true,
    },
    {
      id: 'br-salem',
      code: 'LEO-SLM',
      name: 'LEO DriveAcademy — Salem Driving Academy',
      city: 'Salem',
      address: '105, Five Roads Avenue, Demo Tower, Salem - 636004',
      managerName: 'Prakash V.',
      contactPhone: '+91 90000 10003',
      contactEmail: 'salem.demo@leodriveacademy.example',
      openTime: '06:30',
      closeTime: '20:30',
      weeklyHolidays: [0],
      classrooms: ['Theory Hall 1', 'Refresher Studio'],
      receiptPrefix: 'LEO-SLM',
      active: true,
    },
  ];

  const staff: Staff[] = [
    { id: 'stf-1', employeeId: 'LEO-EMP-001', name: 'Senthil Nathan K.', role: 'branch_manager', designation: 'Branch Manager', branchId: 'br-erode', department: 'Operations', contactPhone: '+91 90000 20001', contactEmail: 'senthil.demo@leo.example', joiningDate: dOffset(-620), active: true },
    { id: 'stf-2', employeeId: 'LEO-EMP-002', name: 'Meenakshi S.', role: 'branch_manager', designation: 'Branch Manager', branchId: 'br-gobi', department: 'Operations', contactPhone: '+91 90000 20002', contactEmail: 'meenakshi.demo@leo.example', joiningDate: dOffset(-540), active: true },
    { id: 'stf-3', employeeId: 'LEO-EMP-003', name: 'Prakash V.', role: 'branch_manager', designation: 'Branch Manager', branchId: 'br-salem', department: 'Operations', contactPhone: '+91 90000 20003', contactEmail: 'prakash.demo@leo.example', joiningDate: dOffset(-480), active: true },
    { id: 'stf-4', employeeId: 'LEO-EMP-004', name: 'Anitha R.', role: 'admission_executive', designation: 'Senior Admission Executive', branchId: 'br-erode', department: 'Admissions', contactPhone: '+91 90000 20004', contactEmail: 'anitha.demo@leo.example', joiningDate: dOffset(-420), active: true },
    { id: 'stf-5', employeeId: 'LEO-EMP-005', name: 'Deepa M.', role: 'scheduling_coordinator', designation: 'Scheduling Coordinator', branchId: 'br-erode', department: 'Scheduling', contactPhone: '+91 90000 20005', contactEmail: 'deepa.demo@leo.example', joiningDate: dOffset(-390), active: true },
    { id: 'stf-6', employeeId: 'LEO-EMP-006', name: 'Vignesh B.', role: 'fleet_manager', designation: 'Vehicle Fleet Manager', branchId: 'br-erode', department: 'Fleet', contactPhone: '+91 90000 20006', contactEmail: 'vignesh.demo@leo.example', joiningDate: dOffset(-510), active: true },
    { id: 'stf-7', employeeId: 'LEO-EMP-007', name: 'Nandhini P.', role: 'licence_coordinator', designation: 'Licence Coordination Executive', branchId: 'br-erode', department: 'Coordination', contactPhone: '+91 90000 20007', contactEmail: 'nandhini.demo@leo.example', joiningDate: dOffset(-310), active: true },
    { id: 'stf-8', employeeId: 'LEO-EMP-008', name: 'Gopal Krishnan', role: 'accountant', designation: 'Senior Accountant', branchId: 'br-erode', department: 'Finance', contactPhone: '+91 90000 20008', contactEmail: 'gopal.demo@leo.example', joiningDate: dOffset(-600), active: true },
    { id: 'stf-9', employeeId: 'LEO-EMP-009', name: 'Swathi T.', role: 'admission_executive', designation: 'Admission Executive', branchId: 'br-gobi', department: 'Admissions', contactPhone: '+91 90000 20009', contactEmail: 'swathi.demo@leo.example', joiningDate: dOffset(-220), active: true },
    { id: 'stf-10', employeeId: 'LEO-EMP-010', name: 'Balaji N.', role: 'scheduling_coordinator', designation: 'Scheduling Coordinator', branchId: 'br-salem', department: 'Scheduling', contactPhone: '+91 90000 20010', contactEmail: 'balaji.demo@leo.example', joiningDate: dOffset(-280), active: true },
    { id: 'stf-11', employeeId: 'LEO-EMP-011', name: 'Revathi K.', role: 'licence_coordinator', designation: 'Licence Coordinator', branchId: 'br-salem', department: 'Coordination', contactPhone: '+91 90000 20011', contactEmail: 'revathi.demo@leo.example', joiningDate: dOffset(-190), active: true },
    { id: 'stf-12', employeeId: 'LEO-EMP-012', name: 'Rajeshwari M.', role: 'accountant', designation: 'Accounts Executive', branchId: 'br-gobi', department: 'Finance', contactPhone: '+91 90000 20012', contactEmail: 'rajeshwari.demo@leo.example', joiningDate: dOffset(-260), active: true },
    { id: 'stf-13', employeeId: 'LEO-EMP-013', name: 'Karthikeyan S.', role: 'owner', designation: 'Managing Director', branchId: 'br-erode', department: 'Leadership', contactPhone: '+91 90000 20013', contactEmail: 'director.demo@leo.example', joiningDate: dOffset(-1000), active: true },
    { id: 'stf-14', employeeId: 'LEO-EMP-014', name: 'Harini G.', role: 'admission_executive', designation: 'Admission Executive', branchId: 'br-salem', department: 'Admissions', contactPhone: '+91 90000 20014', contactEmail: 'harini.demo@leo.example', joiningDate: dOffset(-175), active: true },
    { id: 'stf-15', employeeId: 'LEO-EMP-015', name: 'Dinesh Kumar', role: 'fleet_manager', designation: 'Fleet Supervisor', branchId: 'br-salem', department: 'Fleet', contactPhone: '+91 90000 20015', contactEmail: 'dinesh.demo@leo.example', joiningDate: dOffset(-245), active: true },
    { id: 'stf-16', employeeId: 'LEO-EMP-016', name: 'Pavithra R.', role: 'admin', designation: 'Operations Administrator', branchId: 'br-erode', department: 'Administration', contactPhone: '+91 90000 20016', contactEmail: 'admin.demo@leo.example', joiningDate: dOffset(-700), active: true },
    { id: 'stf-17', employeeId: 'LEO-EMP-017', name: 'Manikandan P.', role: 'scheduling_coordinator', designation: 'Assistant Scheduler', branchId: 'br-gobi', department: 'Scheduling', contactPhone: '+91 90000 20017', contactEmail: 'mani.demo@leo.example', joiningDate: dOffset(-130), active: true },
    { id: 'stf-18', employeeId: 'LEO-EMP-018', name: 'Ramya V.', role: 'licence_coordinator', designation: 'Documentation Executive', branchId: 'br-gobi', department: 'Coordination', contactPhone: '+91 90000 20018', contactEmail: 'ramya.demo@leo.example', joiningDate: dOffset(-155), active: true },
  ];

  const instructors: Instructor[] = [
    { id: 'ins-1', instructorCode: 'LEO-INS-001', name: 'Arun Kumar', branchId: 'br-erode', contactPhone: '+91 90000 30001', contactEmail: 'arun.demo@leo.example', specialisation: 'Manual Car Training', supportedCategories: ['Manual Car', 'Automatic Car'], transmissionSpecialisation: ['Manual', 'Automatic'], experienceYears: 9, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '06:30', endTime: '19:30', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 8, paymentMethod: 'Fixed + Incentive', baseMonthlyPaise: 2400000, perLessonPaise: 12000, perHourPaise: 0, availabilityStatus: 'Available', active: true, notes: 'Fictional demonstration instructor profile.' },
    { id: 'ins-2', instructorCode: 'LEO-INS-002', name: 'Selvi Murugan', branchId: 'br-erode', contactPhone: '+91 90000 30002', contactEmail: 'selvi.demo@leo.example', specialisation: 'Automatic Car Training', supportedCategories: ['Automatic Car', 'Electric Car'], transmissionSpecialisation: ['Automatic'], experienceYears: 6, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '07:00', endTime: '19:00', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 8, paymentMethod: 'Fixed Monthly', baseMonthlyPaise: 2600000, perLessonPaise: 0, perHourPaise: 0, availabilityStatus: 'Available', active: true },
    { id: 'ins-3', instructorCode: 'LEO-INS-003', name: 'Suresh Babu', branchId: 'br-erode', contactPhone: '+91 90000 30003', contactEmail: 'suresh.demo@leo.example', specialisation: 'Beginner Training', supportedCategories: ['Manual Car', 'Two-Wheeler'], transmissionSpecialisation: ['Manual', 'Geared', 'Gearless'], experienceYears: 11, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '06:30', endTime: '20:00', breakStart: '12:30', breakEnd: '13:30', maxDailyHours: 8, paymentMethod: 'Per Completed Lesson', baseMonthlyPaise: 0, perLessonPaise: 22000, perHourPaise: 0, availabilityStatus: 'Available', active: true },
    { id: 'ins-4', instructorCode: 'LEO-INS-004', name: 'Kishore P.', branchId: 'br-erode', contactPhone: '+91 90000 30004', contactEmail: 'kishore.demo@leo.example', specialisation: 'Theory Instruction', supportedCategories: ['Manual Car', 'Commercial Vehicle'], transmissionSpecialisation: ['Manual'], experienceYears: 12, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '07:30', endTime: '19:30', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 7, paymentMethod: 'Fixed Monthly', baseMonthlyPaise: 2800000, perLessonPaise: 0, perHourPaise: 0, availabilityStatus: 'Available', active: true },
    { id: 'ins-5', instructorCode: 'LEO-INS-005', name: 'Mohan Raj', branchId: 'br-erode', contactPhone: '+91 90000 30005', contactEmail: 'mohan.demo@leo.example', specialisation: 'Refresher Training', supportedCategories: ['Manual Car', 'Automatic Car', 'Electric Car'], transmissionSpecialisation: ['Manual', 'Automatic'], experienceYears: 8, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '07:00', endTime: '20:00', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 8, paymentMethod: 'Per Training Hour', baseMonthlyPaise: 0, perLessonPaise: 0, perHourPaise: 25000, availabilityStatus: 'Available', active: true },
    { id: 'ins-6', instructorCode: 'LEO-INS-006', name: 'Janani S.', branchId: 'br-gobi', contactPhone: '+91 90000 30006', contactEmail: 'janani.demo@leo.example', specialisation: 'Automatic Car Training', supportedCategories: ['Automatic Car', 'Manual Car'], transmissionSpecialisation: ['Automatic', 'Manual'], experienceYears: 5, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '07:00', endTime: '19:00', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 8, paymentMethod: 'Fixed Monthly', baseMonthlyPaise: 2300000, perLessonPaise: 0, perHourPaise: 0, availabilityStatus: 'Available', active: true },
    { id: 'ins-7', instructorCode: 'LEO-INS-007', name: 'Ramesh Kannan', branchId: 'br-gobi', contactPhone: '+91 90000 30007', contactEmail: 'ramesh.demo@leo.example', specialisation: 'Manual Car Training', supportedCategories: ['Manual Car'], transmissionSpecialisation: ['Manual'], experienceYears: 10, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '06:30', endTime: '19:30', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 8, paymentMethod: 'Fixed + Incentive', baseMonthlyPaise: 2200000, perLessonPaise: 10000, perHourPaise: 0, availabilityStatus: 'Available', active: true },
    { id: 'ins-8', instructorCode: 'LEO-INS-008', name: 'Ashok Kumar', branchId: 'br-gobi', contactPhone: '+91 90000 30008', contactEmail: 'ashok.demo@leo.example', specialisation: 'Two-Wheeler Training', supportedCategories: ['Two-Wheeler'], transmissionSpecialisation: ['Gearless', 'Geared'], experienceYears: 4, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '07:00', endTime: '19:00', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 7, paymentMethod: 'Per Completed Lesson', baseMonthlyPaise: 0, perLessonPaise: 18000, perHourPaise: 0, availabilityStatus: 'Available', active: true },
    { id: 'ins-9', instructorCode: 'LEO-INS-009', name: 'Saravanan T.', branchId: 'br-salem', contactPhone: '+91 90000 30009', contactEmail: 'saravanan.demo@leo.example', specialisation: 'Manual Car Training', supportedCategories: ['Manual Car', 'Commercial Vehicle'], transmissionSpecialisation: ['Manual'], experienceYears: 14, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '06:30', endTime: '20:00', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 8, paymentMethod: 'Fixed + Incentive', baseMonthlyPaise: 2500000, perLessonPaise: 13000, perHourPaise: 0, availabilityStatus: 'Available', active: true },
    { id: 'ins-10', instructorCode: 'LEO-INS-010', name: 'Keerthana D.', branchId: 'br-salem', contactPhone: '+91 90000 30010', contactEmail: 'keerthana.demo@leo.example', specialisation: 'Electric Car Training', supportedCategories: ['Automatic Car', 'Electric Car'], transmissionSpecialisation: ['Automatic'], experienceYears: 5, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '07:00', endTime: '19:30', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 8, paymentMethod: 'Fixed Monthly', baseMonthlyPaise: 2550000, perLessonPaise: 0, perHourPaise: 0, availabilityStatus: 'Available', active: true },
    { id: 'ins-11', instructorCode: 'LEO-INS-011', name: 'Santhosh M.', branchId: 'br-salem', contactPhone: '+91 90000 30011', contactEmail: 'santhosh.demo@leo.example', specialisation: 'Two-Wheeler Training', supportedCategories: ['Two-Wheeler', 'Manual Car'], transmissionSpecialisation: ['Gearless', 'Geared', 'Manual'], experienceYears: 6, qualificationStatus: 'Review Pending — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '07:00', endTime: '19:00', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 7, paymentMethod: 'Per Completed Lesson', baseMonthlyPaise: 0, perLessonPaise: 20000, perHourPaise: 0, availabilityStatus: 'Available', active: true },
    { id: 'ins-12', instructorCode: 'LEO-INS-012', name: 'Elango V.', branchId: 'br-salem', contactPhone: '+91 90000 30012', contactEmail: 'elango.demo@leo.example', specialisation: 'Refresher Training', supportedCategories: ['Manual Car', 'Automatic Car'], transmissionSpecialisation: ['Manual', 'Automatic'], experienceYears: 9, qualificationStatus: 'Verified — Demo', workingDays: [1, 2, 3, 4, 5, 6], startTime: '07:30', endTime: '20:00', breakStart: '13:00', breakEnd: '14:00', maxDailyHours: 8, paymentMethod: 'Per Training Hour', baseMonthlyPaise: 0, perLessonPaise: 0, perHourPaise: 24000, availabilityStatus: 'On Leave', active: true },
  ];

  const vehicleSpecs: Array<Omit<TrainingVehicle, 'id' | 'imageUrl'>> = [
    { vehicleCode: 'LEO-VEH-001', nickname: 'Swift Manual #1', brand: 'Maruti Suzuki', model: 'Swift VXi', year: 2024, category: 'Manual Car', transmission: 'Manual', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0101', branchId: 'br-erode', ownership: 'Owned', dualControlFitted: true, odometerKm: 28420, acquisitionDate: dOffset(-500), acquisitionCostPaise: 78000000, insuranceExpiry: dOffset(120), nextServiceKm: 30000, nextServiceDate: dOffset(25), status: 'Available' },
    { vehicleCode: 'LEO-VEH-002', nickname: 'i20 Automatic #1', brand: 'Hyundai', model: 'i20 Sportz IVT', year: 2024, category: 'Automatic Car', transmission: 'Automatic', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0102', branchId: 'br-erode', ownership: 'Owned', dualControlFitted: true, odometerKm: 19650, acquisitionDate: dOffset(-410), acquisitionCostPaise: 96000000, insuranceExpiry: dOffset(160), nextServiceKm: 25000, nextServiceDate: dOffset(42), status: 'In Training' },
    { vehicleCode: 'LEO-VEH-003', nickname: 'Baleno Dual-Control', brand: 'Maruti Suzuki', model: 'Baleno Delta', year: 2023, category: 'Manual Car', transmission: 'Manual', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0103', branchId: 'br-erode', ownership: 'Owned', dualControlFitted: true, odometerKm: 34210, acquisitionDate: dOffset(-710), acquisitionCostPaise: 82000000, insuranceExpiry: dOffset(65), nextServiceKm: 35000, nextServiceDate: dOffset(14), status: 'Available' },
    { vehicleCode: 'LEO-VEH-004', nickname: 'Nexon EV Trainer', brand: 'Tata', model: 'Nexon EV Medium Range', year: 2025, category: 'Electric Car', transmission: 'Automatic', fuelType: 'Electric', registrationRef: 'TN-DEMO-0104', branchId: 'br-erode', ownership: 'Leased', dualControlFitted: true, odometerKm: 8420, acquisitionDate: dOffset(-180), acquisitionCostPaise: 145000000, insuranceExpiry: dOffset(210), nextServiceKm: 15000, nextServiceDate: dOffset(80), status: 'Available' },
    { vehicleCode: 'LEO-VEH-005', nickname: 'Activa Gearless #1', brand: 'Honda', model: 'Activa 6G', year: 2024, category: 'Two-Wheeler', transmission: 'Gearless', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0105', branchId: 'br-erode', ownership: 'Owned', dualControlFitted: false, odometerKm: 11200, acquisitionDate: dOffset(-390), acquisitionCostPaise: 9200000, insuranceExpiry: dOffset(95), nextServiceKm: 12000, nextServiceDate: dOffset(18), status: 'Available' },
    { vehicleCode: 'LEO-VEH-006', nickname: 'Bolero Pickup Demo', brand: 'Mahindra', model: 'Bolero Pik-Up', year: 2022, category: 'Commercial Vehicle', transmission: 'Manual', fuelType: 'Diesel', registrationRef: 'TN-DEMO-0106', branchId: 'br-erode', ownership: 'Owned', dualControlFitted: true, odometerKm: 52300, acquisitionDate: dOffset(-900), acquisitionCostPaise: 105000000, insuranceExpiry: dOffset(18), nextServiceKm: 55000, nextServiceDate: dOffset(5), status: 'Under Maintenance' },
    { vehicleCode: 'LEO-VEH-007', nickname: 'Dzire Manual #1', brand: 'Maruti Suzuki', model: 'Dzire VXi', year: 2023, category: 'Manual Car', transmission: 'Manual', fuelType: 'CNG', registrationRef: 'TN-DEMO-0201', branchId: 'br-gobi', ownership: 'Owned', dualControlFitted: true, odometerKm: 31800, acquisitionDate: dOffset(-620), acquisitionCostPaise: 85000000, insuranceExpiry: dOffset(110), nextServiceKm: 35000, nextServiceDate: dOffset(30), status: 'Available' },
    { vehicleCode: 'LEO-VEH-008', nickname: 'Grand i10 Auto', brand: 'Hyundai', model: 'Grand i10 Nios AMT', year: 2024, category: 'Automatic Car', transmission: 'Automatic', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0202', branchId: 'br-gobi', ownership: 'Owned', dualControlFitted: true, odometerKm: 14900, acquisitionDate: dOffset(-320), acquisitionCostPaise: 79000000, insuranceExpiry: dOffset(195), nextServiceKm: 20000, nextServiceDate: dOffset(55), status: 'Available' },
    { vehicleCode: 'LEO-VEH-009', nickname: 'Splendor Geared #1', brand: 'Hero', model: 'Splendor Plus', year: 2024, category: 'Two-Wheeler', transmission: 'Geared', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0203', branchId: 'br-gobi', ownership: 'Owned', dualControlFitted: false, odometerKm: 9800, acquisitionDate: dOffset(-350), acquisitionCostPaise: 8600000, insuranceExpiry: dOffset(140), nextServiceKm: 12000, nextServiceDate: dOffset(38), status: 'Available' },
    { vehicleCode: 'LEO-VEH-010', nickname: 'WagonR Dual-Control', brand: 'Maruti Suzuki', model: 'WagonR LXi', year: 2023, category: 'Manual Car', transmission: 'Manual', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0204', branchId: 'br-gobi', ownership: 'Owned', dualControlFitted: true, odometerKm: 39100, acquisitionDate: dOffset(-740), acquisitionCostPaise: 68000000, insuranceExpiry: dOffset(45), nextServiceKm: 40000, nextServiceDate: dOffset(11), status: 'Scheduled' },
    { vehicleCode: 'LEO-VEH-011', nickname: 'Altroz Manual #1', brand: 'Tata', model: 'Altroz XM', year: 2024, category: 'Manual Car', transmission: 'Manual', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0301', branchId: 'br-salem', ownership: 'Owned', dualControlFitted: true, odometerKm: 22400, acquisitionDate: dOffset(-430), acquisitionCostPaise: 84000000, insuranceExpiry: dOffset(150), nextServiceKm: 25000, nextServiceDate: dOffset(28), status: 'Available' },
    { vehicleCode: 'LEO-VEH-012', nickname: 'Amaze CVT Auto', brand: 'Honda', model: 'Amaze VX CVT', year: 2024, category: 'Automatic Car', transmission: 'Automatic', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0302', branchId: 'br-salem', ownership: 'Owned', dualControlFitted: true, odometerKm: 17300, acquisitionDate: dOffset(-380), acquisitionCostPaise: 98000000, insuranceExpiry: dOffset(130), nextServiceKm: 20000, nextServiceDate: dOffset(35), status: 'In Training' },
    { vehicleCode: 'LEO-VEH-013', nickname: 'Tiago EV Trainer', brand: 'Tata', model: 'Tiago EV XZ+', year: 2025, category: 'Electric Car', transmission: 'Automatic', fuelType: 'Electric', registrationRef: 'TN-DEMO-0303', branchId: 'br-salem', ownership: 'Leased', dualControlFitted: true, odometerKm: 6200, acquisitionDate: dOffset(-140), acquisitionCostPaise: 118000000, insuranceExpiry: dOffset(260), nextServiceKm: 15000, nextServiceDate: dOffset(90), status: 'Available' },
    { vehicleCode: 'LEO-VEH-014', nickname: 'Jupiter Gearless #2', brand: 'TVS', model: 'Jupiter 110', year: 2024, category: 'Two-Wheeler', transmission: 'Gearless', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0304', branchId: 'br-salem', ownership: 'Owned', dualControlFitted: false, odometerKm: 8100, acquisitionDate: dOffset(-290), acquisitionCostPaise: 8900000, insuranceExpiry: dOffset(175), nextServiceKm: 10000, nextServiceDate: dOffset(44), status: 'Available' },
    { vehicleCode: 'LEO-VEH-015', nickname: 'Eeco Commercial Demo', brand: 'Maruti Suzuki', model: 'Eeco Cargo', year: 2023, category: 'Commercial Vehicle', transmission: 'Manual', fuelType: 'CNG', registrationRef: 'TN-DEMO-0305', branchId: 'br-salem', ownership: 'Owned', dualControlFitted: true, odometerKm: 41600, acquisitionDate: dOffset(-680), acquisitionCostPaise: 74000000, insuranceExpiry: dOffset(28), nextServiceKm: 45000, nextServiceDate: dOffset(19), status: 'Available' },
    { vehicleCode: 'LEO-VEH-016', nickname: 'Swift Backup #2', brand: 'Maruti Suzuki', model: 'Swift LXi', year: 2022, category: 'Manual Car', transmission: 'Manual', fuelType: 'Petrol', registrationRef: 'TN-DEMO-0306', branchId: 'br-salem', ownership: 'Owned', dualControlFitted: true, odometerKm: 48900, acquisitionDate: dOffset(-950), acquisitionCostPaise: 71000000, insuranceExpiry: dOffset(52), nextServiceKm: 50000, nextServiceDate: dOffset(7), status: 'Temporarily Unavailable' },
  ];

  const vehicles: TrainingVehicle[] = vehicleSpecs.map((v, i) => ({
    ...v,
    id: `veh-${i + 1}`,
    imageUrl: VEHICLE_IMAGES[v.category],
  }));

  const courses: Course[] = [
    { id: 'crs-1', code: 'CRS-CAR-MAN', name: 'Beginner Manual Car Driving Course', category: 'Car', vehicleCategory: 'Manual Car', transmission: 'Manual', description: 'Structured foundational program covering vehicle controls, manoeuvring, parking and supervised road awareness.', intendedLearner: 'First-time learners', practicalSessions: 15, theorySessions: 4, standardDurationMin: 60, estimatedDays: 30, assessmentCount: 2, baseFeePaise: 850000, active: true },
    { id: 'crs-2', code: 'CRS-CAR-AUT', name: 'Automatic Transmission Car Driving Course', category: 'Car', vehicleCategory: 'Automatic Car', transmission: 'Automatic', description: 'Simplified automatic car familiarisation focused on braking smoothness, observation and urban navigation.', intendedLearner: 'Urban commuters & beginners', practicalSessions: 12, theorySessions: 3, standardDurationMin: 60, estimatedDays: 24, assessmentCount: 2, baseFeePaise: 900000, active: true },
    { id: 'crs-3', code: 'CRS-2W-GEN', name: 'Two-Wheeler Riding Course', category: 'Two-Wheeler', vehicleCategory: 'Two-Wheeler', transmission: 'Gearless', description: 'Balance, turning radius, hazard awareness and defensive riding demonstration sessions.', intendedLearner: 'New riders', practicalSessions: 10, theorySessions: 2, standardDurationMin: 45, estimatedDays: 18, assessmentCount: 1, baseFeePaise: 420000, active: true },
    { id: 'crs-4', code: 'CRS-REF-ADV', name: 'Advanced Driving Refresher Course', category: 'Refresher', vehicleCategory: 'Manual Car', transmission: 'Manual', description: 'Confidence-building refresher modules for licensed drivers returning to regular driving.', intendedLearner: 'Licensed drivers', practicalSessions: 8, theorySessions: 2, standardDurationMin: 60, estimatedDays: 14, assessmentCount: 1, baseFeePaise: 620000, active: true },
    { id: 'crs-5', code: 'CRS-PRK-FOC', name: 'Parking Practice Course', category: 'Refresher', vehicleCategory: 'Manual Car', transmission: 'Any', description: 'Focused reverse, parallel and tight-bay parking practice with structured instructor feedback.', intendedLearner: 'Intermediate learners', practicalSessions: 6, theorySessions: 1, standardDurationMin: 60, estimatedDays: 10, assessmentCount: 1, baseFeePaise: 480000, active: true },
    { id: 'crs-6', code: 'CRS-EV-FAM', name: 'Electric Vehicle Familiarisation Programme', category: 'Electric', vehicleCategory: 'Electric Car', transmission: 'Automatic', description: 'Regenerative braking, charging safety awareness and quiet-vehicle pedestrian vigilance.', intendedLearner: 'EV adopters', practicalSessions: 8, theorySessions: 2, standardDurationMin: 60, estimatedDays: 15, assessmentCount: 1, baseFeePaise: 980000, active: true },
    { id: 'crs-7', code: 'CRS-COM-DEM', name: 'Commercial Driver Training Demonstration', category: 'Commercial', vehicleCategory: 'Commercial Vehicle', transmission: 'Manual', description: 'Demonstration curriculum covering larger turning arcs, load awareness and inspection routines.', intendedLearner: 'Commercial trainees', practicalSessions: 20, theorySessions: 6, standardDurationMin: 60, estimatedDays: 40, assessmentCount: 2, baseFeePaise: 1450000, active: true },
    { id: 'crs-8', code: 'CRS-CAR-CNF', name: 'Confidence-Building Training Package', category: 'Refresher', vehicleCategory: 'Automatic Car', transmission: 'Automatic', description: 'Supportive coaching sessions designed for hesitant drivers building calm traffic awareness.', intendedLearner: 'Returning drivers', practicalSessions: 10, theorySessions: 2, standardDurationMin: 60, estimatedDays: 20, assessmentCount: 1, baseFeePaise: 760000, active: true },
    { id: 'crs-9', code: 'CRS-CAR-COM', name: 'Comprehensive Manual & City Course', category: 'Car', vehicleCategory: 'Manual Car', transmission: 'Manual', description: 'Extended 20-session manual programme including highway orientation and two mock assessments.', intendedLearner: 'Comprehensive learners', practicalSessions: 20, theorySessions: 5, standardDurationMin: 60, estimatedDays: 40, assessmentCount: 2, baseFeePaise: 1150000, active: true },
    { id: 'crs-10', code: 'CRS-2W-GRD', name: 'Geared Motorcycle Training Course', category: 'Two-Wheeler', vehicleCategory: 'Two-Wheeler', transmission: 'Geared', description: 'Clutch-throttle coordination, gear progression and controlled braking milestones.', intendedLearner: 'New motorcycle riders', practicalSessions: 10, theorySessions: 2, standardDurationMin: 45, estimatedDays: 18, assessmentCount: 1, baseFeePaise: 460000, active: true },
  ];

  const allBranchIds = branches.map((b) => b.id);
  const packages: CoursePackage[] = [
    { id: 'pkg-1', name: 'Foundation', courseId: 'crs-1', practicalCredits: 10, lessonDurationMin: 60, theoryCredits: 2, assessmentCredits: 1, validityDays: 60, extraLessonPricePaise: 60000, baseFeePaise: 550000, instalmentEligible: true, applicableBranchIds: allBranchIds, active: true },
    { id: 'pkg-2', name: 'Professional', courseId: 'crs-1', practicalCredits: 15, lessonDurationMin: 60, theoryCredits: 4, assessmentCredits: 2, validityDays: 90, extraLessonPricePaise: 55000, baseFeePaise: 850000, instalmentEligible: true, applicableBranchIds: allBranchIds, active: true },
    { id: 'pkg-3', name: 'Comprehensive', courseId: 'crs-1', practicalCredits: 20, lessonDurationMin: 60, theoryCredits: 5, assessmentCredits: 2, validityDays: 120, extraLessonPricePaise: 50000, baseFeePaise: 1150000, instalmentEligible: true, applicableBranchIds: allBranchIds, active: true },
    { id: 'pkg-4', name: 'Auto Starter', courseId: 'crs-2', practicalCredits: 10, lessonDurationMin: 60, theoryCredits: 2, assessmentCredits: 1, validityDays: 60, extraLessonPricePaise: 65000, baseFeePaise: 680000, instalmentEligible: true, applicableBranchIds: allBranchIds, active: true },
    { id: 'pkg-5', name: 'Auto Professional', courseId: 'crs-2', practicalCredits: 15, lessonDurationMin: 60, theoryCredits: 3, assessmentCredits: 2, validityDays: 90, extraLessonPricePaise: 60000, baseFeePaise: 960000, instalmentEligible: true, applicableBranchIds: allBranchIds, active: true },
    { id: 'pkg-6', name: 'Two-Wheeler Basic', courseId: 'crs-3', practicalCredits: 10, lessonDurationMin: 45, theoryCredits: 2, assessmentCredits: 1, validityDays: 45, extraLessonPricePaise: 35000, baseFeePaise: 420000, instalmentEligible: false, applicableBranchIds: allBranchIds, active: true },
    { id: 'pkg-7', name: 'Refresher 8-Pack', courseId: 'crs-4', practicalCredits: 8, lessonDurationMin: 60, theoryCredits: 2, assessmentCredits: 1, validityDays: 45, extraLessonPricePaise: 65000, baseFeePaise: 620000, instalmentEligible: true, applicableBranchIds: allBranchIds, active: true },
    { id: 'pkg-8', name: 'Parking Intensive', courseId: 'crs-5', practicalCredits: 6, lessonDurationMin: 60, theoryCredits: 1, assessmentCredits: 1, validityDays: 30, extraLessonPricePaise: 65000, baseFeePaise: 480000, instalmentEligible: false, applicableBranchIds: allBranchIds, active: true },
    { id: 'pkg-9', name: 'EV Familiarisation', courseId: 'crs-6', practicalCredits: 8, lessonDurationMin: 60, theoryCredits: 2, assessmentCredits: 1, validityDays: 60, extraLessonPricePaise: 80000, baseFeePaise: 980000, instalmentEligible: true, applicableBranchIds: ['br-erode', 'br-salem'], active: true },
    { id: 'pkg-10', name: 'Commercial Demo Pack', courseId: 'crs-7', practicalCredits: 20, lessonDurationMin: 60, theoryCredits: 6, assessmentCredits: 2, validityDays: 120, extraLessonPricePaise: 75000, baseFeePaise: 1450000, instalmentEligible: true, applicableBranchIds: ['br-erode', 'br-salem'], active: true },
    { id: 'pkg-11', name: 'Confidence Builder', courseId: 'crs-8', practicalCredits: 10, lessonDurationMin: 60, theoryCredits: 2, assessmentCredits: 1, validityDays: 60, extraLessonPricePaise: 60000, baseFeePaise: 760000, instalmentEligible: true, applicableBranchIds: allBranchIds, active: true },
    { id: 'pkg-12', name: 'Motorcycle Starter', courseId: 'crs-10', practicalCredits: 10, lessonDurationMin: 45, theoryCredits: 2, assessmentCredits: 1, validityDays: 45, extraLessonPricePaise: 38000, baseFeePaise: 460000, instalmentEligible: false, applicableBranchIds: allBranchIds, active: true },
  ];

  const moduleTemplates = [
    'Vehicle Familiarisation',
    'Basic Control Familiarisation',
    'Observation & Awareness Assessment',
    'Controlled Practice Milestone',
    'Manoeuvring Assessment',
    'Parking Practice Assessment',
    'Traffic Awareness Discussion',
    'Instructor-Supervised Route Practice',
    'Theory Knowledge Assessment',
    'Final Internal Review',
  ];
  const curriculum: CurriculumModule[] = [];
  for (let c = 0; c < 3; c++) {
    moduleTemplates.forEach((name, idx) => {
      curriculum.push({
        id: `cur-${c + 1}-${idx + 1}`,
        courseId: courses[c].id,
        name,
        sequence: idx + 1,
        expectedSessions: idx < 2 ? 1 : 2,
        supervisionCategory: 'Instructor Supervised',
        assessmentCriteria: 'Recorded instructor observation checklist',
        completionRequirement: 'Internal milestone marked satisfactory',
      });
    });
  }

  // Batches
  const batches: Batch[] = [
    { id: 'bat-1', code: 'BAT-ERD-M1', name: 'Morning Foundation Batch', courseId: 'crs-1', branchId: 'br-erode', instructorId: 'ins-4', startDate: dOffset(-25), endDate: dOffset(15), trainingDays: [1, 3, 5], timeSlot: '08:00', maxCapacity: 16, room: 'Theory Hall A', status: 'Active' },
    { id: 'bat-2', code: 'BAT-ERD-W1', name: 'Weekend Car Driving Batch', courseId: 'crs-1', branchId: 'br-erode', instructorId: 'ins-1', startDate: dOffset(-14), endDate: dOffset(35), trainingDays: [6], timeSlot: '10:00', maxCapacity: 14, room: 'Theory Hall A', status: 'Active' },
    { id: 'bat-3', code: 'BAT-ERD-E1', name: 'Evening Theory Batch', courseId: 'crs-2', branchId: 'br-erode', instructorId: 'ins-2', startDate: dOffset(-10), endDate: dOffset(20), trainingDays: [2, 4], timeSlot: '18:00', maxCapacity: 18, room: 'Simulation Desk B', status: 'Active' },
    { id: 'bat-4', code: 'BAT-GOB-M1', name: 'Gobi Morning Car Batch', courseId: 'crs-1', branchId: 'br-gobi', instructorId: 'ins-7', startDate: dOffset(-20), endDate: dOffset(18), trainingDays: [1, 3, 5], timeSlot: '09:00', maxCapacity: 12, room: 'Theory Room 1', status: 'Active' },
    { id: 'bat-5', code: 'BAT-SLM-M1', name: 'Salem Automatic Training Group', courseId: 'crs-2', branchId: 'br-salem', instructorId: 'ins-10', startDate: dOffset(-12), endDate: dOffset(25), trainingDays: [2, 4, 6], timeSlot: '09:30', maxCapacity: 15, room: 'Theory Hall 1', status: 'Active' },
    { id: 'bat-6', code: 'BAT-SLM-R1', name: 'Refresher Training Batch', courseId: 'crs-4', branchId: 'br-salem', instructorId: 'ins-9', startDate: dOffset(5), endDate: dOffset(30), trainingDays: [1, 4], timeSlot: '17:00', maxCapacity: 10, room: 'Refresher Studio', status: 'Open for Admission' },
  ];

  // Students (80 coherent students including exact deterministic Kavitha R. LEO-STD-0042)
  const students: Student[] = [];
  const enrolments: CourseEnrolment[] = [];
  const lessonCredits: LessonCreditTransaction[] = [];
  const batchMemberships: BatchMembership[] = [];
  const studentDocuments: StudentDocumentRecord[] = [];
  const studentFees: StudentFee[] = [];
  const instalments: Instalment[] = [];
  const payments: Payment[] = [];
  const learnerLicences: LearnerLicenceRecord[] = [];
  const drivingLicences: DrivingLicenceCoordination[] = [];

  const totalStudents = 80;
  for (let i = 1; i <= totalStudents; i++) {
    const isKavitha = i === 42;
    const branch = isKavitha ? branches[0] : branches[i % branches.length];
    const branchInstructors = instructors.filter((ins) => ins.branchId === branch.id);
    const assignedInstructor = isKavitha
      ? instructors[0] // Arun Kumar
      : branchInstructors[i % branchInstructors.length];
    const course = isKavitha ? courses[0] : courses[i % 6];
    const pkg = isKavitha
      ? packages[1] // Professional ₹8,500
      : packages.find((p) => p.courseId === course.id) ?? packages[0];

    const sId = isKavitha ? 'stu-kavitha-42' : `stu-${i}`;
    const enrId = isKavitha ? 'enr-kavitha-42' : `enr-${i}`;
    const studentName = isKavitha ? 'Kavitha R.' : `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_INITIALS[(i * 3) % LAST_INITIALS.length]}`;
    const enrolDate = dOffset(isKavitha ? -21 : -randInt(5, 85));
    const status: Student['status'] = isKavitha
      ? 'Training In Progress'
      : i % 11 === 0
        ? 'Course Completed'
        : i % 7 === 0
          ? 'Training Scheduled'
          : i % 13 === 0
            ? 'Active'
            : 'Training In Progress';

    students.push({
      id: sId,
      studentId: `LEO-STD-${String(i).padStart(4, '0')}`,
      admissionNo: `ADM-${branch.code.slice(4)}-${String(1000 + i)}`,
      name: studentName,
      phone: `+91 98400 ${String(10000 + i * 7).slice(0, 5)}`,
      email: `${studentName.toLowerCase().replace(/[^a-z]/g, '')}.${i}@demo.example`,
      city: isKavitha ? 'Erode' : pick(CITIES),
      address: `${randInt(10, 99)}, Sample Street, ${branch.city} (Demo Address)`,
      emergencyContact: `+91 90000 ${String(50000 + i).slice(0, 5)}`,
      previousExperience: isKavitha ? 'Beginner' : pick(['None', 'Beginner', 'Some Practice', 'Licensed Refresher']),
      preferredLanguage: isKavitha ? 'Tamil & English' : pick(LANGUAGES),
      branchId: branch.id,
      assignedInstructorId: assignedInstructor.id,
      enrolmentDate: enrolDate,
      status,
      notes: isKavitha ? 'Deterministic demonstration fixture student record.' : undefined,
      createdAt: `${enrolDate}T09:00:00.000Z`,
    });

    enrolments.push({
      id: enrId,
      enrolmentNo: `LEO-ENR-${String(2000 + i)}`,
      studentId: sId,
      courseId: course.id,
      packageId: pkg.id,
      packageNameSnapshot: pkg.name,
      courseNameSnapshot: course.name,
      packageFeeSnapshotPaise: pkg.baseFeePaise,
      enrolmentDate: enrolDate,
      startDate: enrolDate,
      expiryDate: dOffset(pkg.validityDays - 20),
      includedPracticalCredits: isKavitha ? 15 : pkg.practicalCredits,
      includedTheoryCredits: isKavitha ? 4 : pkg.theoryCredits,
      includedAssessmentCredits: isKavitha ? 2 : pkg.assessmentCredits,
      additionalPracticalCredits: 0,
      additionalTheoryCredits: 0,
      lessonDurationMin: pkg.lessonDurationMin,
      assignedInstructorId: assignedInstructor.id,
      preferredVehicleCategory: isKavitha ? 'Manual Car' : course.vehicleCategory,
      preferredTransmission: isKavitha ? 'Manual' : course.transmission,
      batchId: batches.find((b) => b.branchId === branch.id)?.id,
      branchId: branch.id,
      status: status === 'Course Completed' ? 'Completed' : 'Active',
    });

    // Opening credit transaction
    lessonCredits.push({
      id: `lc-open-${i}`,
      enrolmentId: enrId,
      studentId: sId,
      branchId: branch.id,
      creditType: 'practical',
      kind: 'opening',
      quantity: isKavitha ? 15 : pkg.practicalCredits,
      reference: `LEO-ENR-${String(2000 + i)}`,
      reason: `Opening credits for ${pkg.name} package`,
      createdAt: `${enrolDate}T09:05:00.000Z`,
    });

    const batchForBranch = batches.find((b) => b.branchId === branch.id);
    if (batchForBranch && i <= 45) {
      batchMemberships.push({
        id: `bm-${i}`,
        batchId: batchForBranch.id,
        studentId: sId,
        enrolmentId: enrId,
        joinedDate: enrolDate,
        status: status === 'Course Completed' ? 'Completed' : 'Active',
      });
    }

    studentDocuments.push({
      id: `sdoc-${i}`,
      studentId: sId,
      branchId: branch.id,
      category: 'Admission Acknowledgement — Demo',
      referenceNo: `DOC-ACK-${String(3000 + i)}`,
      status: i % 5 === 0 ? 'Pending' : 'Recorded — Demo',
      recordedDate: enrolDate,
    });

    // Fees & Payments
    const totalFee = isKavitha ? 850000 : pkg.baseFeePaise;
    const discount = isKavitha ? 0 : i % 6 === 0 ? 50000 : 0;
    const payable = totalFee - discount;
    const paid = isKavitha
      ? 500000
      : status === 'Course Completed'
        ? payable
        : i % 4 === 0
          ? Math.round(payable * 0.4)
          : i % 3 === 0
            ? payable
            : Math.round(payable * 0.6);
    const outstanding = Math.max(0, payable - paid);
    const feeId = isKavitha ? 'fee-kavitha-42' : `fee-${i}`;
    const dueDate = dOffset(i % 5 === 0 ? -12 : i % 3 === 0 ? 15 : 30);
    const feeStatus: StudentFee['status'] =
      outstanding === 0 ? 'Paid' : dueDate < dOffset(0) ? 'Overdue' : 'Partially Paid';

    studentFees.push({
      id: feeId,
      feeRef: `LEO-FEE-${String(4000 + i)}`,
      studentId: sId,
      enrolmentId: enrId,
      branchId: branch.id,
      tuitionFeePaise: totalFee,
      additionalChargesPaise: 0,
      discountPaise: discount,
      taxPaise: 0,
      totalPayablePaise: payable,
      amountPaidPaise: paid,
      outstandingPaise: outstanding,
      dueDate,
      status: feeStatus,
      discountReason: discount > 0 ? 'Referral demonstration adjustment' : undefined,
      createdAt: `${enrolDate}T09:10:00.000Z`,
    });

    const method: PaymentMethod = pick(['Cash', 'UPI', 'Debit Card', 'Bank Transfer', 'Credit Card']);
    if (paid > 0) {
      payments.push({
        id: `pay-${i}-1`,
        receiptNo: `${branch.receiptPrefix}-${String(1000 + i)}`,
        studentId: sId,
        feeId,
        branchId: branch.id,
        date: enrolDate,
        amountPaise: paid,
        method,
        transactionRef: `DEMO-TXN-${String(7000 + i)}`,
        receivedBy: staff[7].name,
        notes: isKavitha ? 'Initial instalment payment — Demo fixture' : undefined,
        createdAt: `${enrolDate}T10:00:00.000Z`,
      });
    }

    if (outstanding > 0) {
      instalments.push({
        id: `inst-${i}-1`,
        feeId,
        studentId: sId,
        branchId: branch.id,
        sequence: 1,
        label: 'Instalment 1 of 2',
        amountPaise: paid,
        paidPaise: paid,
        dueDate: enrolDate,
        status: 'Paid',
      });
      instalments.push({
        id: `inst-${i}-2`,
        feeId,
        studentId: sId,
        branchId: branch.id,
        sequence: 2,
        label: 'Instalment 2 of 2',
        amountPaise: outstanding,
        paidPaise: 0,
        dueDate,
        status: dueDate < dOffset(0) ? 'Overdue' : 'Upcoming',
      });
    }

    // Learner licence & driving licence coordination
    if (i <= 55) {
      const llId = `ll-${i}`;
      learnerLicences.push({
        id: llId,
        studentId: sId,
        enrolmentId: enrId,
        branchId: branch.id,
        applicationRef: `LL-DEMO-${String(5000 + i)}`,
        vehicleCategory: course.vehicleCategory,
        checklistCompleted: i % 3 !== 0,
        applicationDate: dOffset(-randInt(5, 45)),
        appointmentDate: dOffset(randInt(-10, 20)),
        issueDate: i % 2 === 0 ? dOffset(-randInt(2, 20)) : undefined,
        expiryDate: i % 2 === 0 ? dOffset(160) : undefined,
        coordinator: staff[6].name,
        status: i % 2 === 0 ? 'Issued — Demo' : i % 3 === 0 ? 'Documentation Pending' : 'Application Recorded — Demo',
      });
      if (i <= 35) {
        drivingLicences.push({
          id: `dl-${i}`,
          studentId: sId,
          learnerLicenceId: llId,
          enrolmentId: enrId,
          branchId: branch.id,
          applicationRef: `DL-DEMO-${String(6000 + i)}`,
          courseCompleted: status === 'Course Completed',
          internalAssessmentDone: i % 2 === 0,
          checklistCompleted: i % 3 !== 0,
          appointmentDate: dOffset(randInt(2, 25)),
          recordedResult: status === 'Course Completed' ? 'Passed — Demo' : undefined,
          executive: staff[6].name,
          expectedCompletionDate: dOffset(randInt(10, 40)),
          status: status === 'Course Completed' ? 'Licence Issued — Demo' : 'Training In Progress',
        });
      }
    }
  }

  // Practical Lessons: build conflict-free slots per instructor & vehicle!
  const practicalLessons: PracticalLesson[] = [];
  const attendance: AttendanceRecord[] = [];
  const vehicleUsage: VehicleUsage[] = [];
  let lessonSeq = 1;

  // Deterministic Kavitha R. fixture: 8 completed + 3 future reserved = 11 (4 unreserved remaining of 15)
  const kavithaVehicle = vehicles[2]; // LEO-VEH-003
  for (let k = 0; k < 8; k++) {
    const lessonId = `lsn-kav-c-${k + 1}`;
    const lessonDate = dOffset(-(18 - k * 2));
    const startTime = '07:00';
    const endTime = '08:00';
    const ref = `LEO-LSN-${String(lessonSeq++).padStart(4, '0')}`;
    practicalLessons.push({
      id: lessonId,
      lessonRef: ref,
      studentId: 'stu-kavitha-42',
      enrolmentId: 'enr-kavitha-42',
      branchId: 'br-erode',
      lessonNumber: k + 1,
      curriculumModuleId: curriculum[k % curriculum.length].id,
      vehicleCategory: 'Manual Car',
      transmission: 'Manual',
      instructorId: 'ins-1',
      vehicleId: kavithaVehicle.id,
      date: lessonDate,
      startTime,
      endTime,
      durationMin: 60,
      actualDurationMin: 60,
      locationPlaceholder: 'Erode Training Zone A',
      status: 'Completed',
      creditReserved: false,
      creditConsumed: true,
      instructorNotes: 'Steady progress on assigned internal milestone.',
      createdAt: `${lessonDate}T06:00:00.000Z`,
      updatedAt: `${lessonDate}T08:05:00.000Z`,
    });
    lessonCredits.push({
      id: `lc-kav-c-${k + 1}`,
      enrolmentId: 'enr-kavitha-42',
      studentId: 'stu-kavitha-42',
      branchId: 'br-erode',
      creditType: 'practical',
      kind: 'consumed',
      quantity: 1,
      lessonId,
      reference: ref,
      reason: `Completed practical lesson #${k + 1}`,
      createdAt: `${lessonDate}T08:05:00.000Z`,
    });
    attendance.push({
      id: `att-kav-${k + 1}`,
      studentId: 'stu-kavitha-42',
      enrolmentId: 'enr-kavitha-42',
      branchId: 'br-erode',
      sessionId: lessonId,
      sessionType: 'practical',
      instructorId: 'ins-1',
      date: lessonDate,
      checkInTime: startTime,
      checkOutTime: endTime,
      actualDurationMin: 60,
      status: 'Present',
    });
    vehicleUsage.push({
      id: `vu-kav-${k + 1}`,
      vehicleId: kavithaVehicle.id,
      instructorId: 'ins-1',
      lessonId,
      branchId: 'br-erode',
      date: lessonDate,
      startOdometerKm: 34000 + k * 15,
      endOdometerKm: 34015 + k * 15,
      distanceKm: 15,
      startTime,
      endTime,
      purpose: 'Practical Lesson',
    });
  }

  for (let k = 0; k < 3; k++) {
    const lessonId = `lsn-kav-f-${k + 1}`;
    const lessonDate = dOffset(k + 1); // Tomorrow, +2, +3
    const startTime = '07:00';
    const endTime = '08:00';
    const ref = `LEO-LSN-${String(lessonSeq++).padStart(4, '0')}`;
    practicalLessons.push({
      id: lessonId,
      lessonRef: ref,
      studentId: 'stu-kavitha-42',
      enrolmentId: 'enr-kavitha-42',
      branchId: 'br-erode',
      lessonNumber: 9 + k,
      curriculumModuleId: curriculum[(8 + k) % curriculum.length].id,
      vehicleCategory: 'Manual Car',
      transmission: 'Manual',
      instructorId: 'ins-1',
      vehicleId: kavithaVehicle.id,
      date: lessonDate,
      startTime,
      endTime,
      durationMin: 60,
      locationPlaceholder: 'Erode Training Zone A',
      status: k === 0 ? 'Confirmed' : 'Scheduled',
      creditReserved: true,
      creditConsumed: false,
      createdAt: `${dOffset(0)}T08:00:00.000Z`,
      updatedAt: `${dOffset(0)}T08:00:00.000Z`,
    });
    lessonCredits.push({
      id: `lc-kav-f-${k + 1}`,
      enrolmentId: 'enr-kavitha-42',
      studentId: 'stu-kavitha-42',
      branchId: 'br-erode',
      creditType: 'practical',
      kind: 'reserved',
      quantity: 1,
      lessonId,
      reference: ref,
      reason: `Reserved for upcoming lesson on ${lessonDate}`,
      createdAt: `${dOffset(0)}T08:00:00.000Z`,
    });
  }

  // Generate today's & surrounding week conflict-free practical lessons across all branches
  const slotHours = ['08:30', '10:00', '11:30', '14:30', '16:00', '17:30'];
  for (let dayOff = -6; dayOff <= 4; dayOff++) {
    const date = dOffset(dayOff);
    const dow = new Date(`${date}T00:00:00`).getDay();
    if (dow === 0) continue; // skip Sunday holiday

    instructors.forEach((inst, instIdx) => {
      if (inst.availabilityStatus === 'On Leave') return;
      const brVehicles = vehicles.filter(
        (v) => v.branchId === inst.branchId && v.status !== 'Under Maintenance' && v.status !== 'Temporarily Unavailable'
      );
      if (brVehicles.length === 0) return;
      const veh = brVehicles[instIdx % brVehicles.length];
      const brStudents = students.filter((s) => s.branchId === inst.branchId && s.id !== 'stu-kavitha-42');
      if (brStudents.length === 0) return;

      const dailySlots = dayOff === 0 ? slotHours.slice(0, 4) : slotHours.slice(0, 3);
      dailySlots.forEach((startTime, slotIdx) => {
        const stu = brStudents[(instIdx * 5 + Math.abs(dayOff) * 3 + slotIdx) % brStudents.length];
        const enr = enrolments.find((e) => e.studentId === stu.id);
        if (!enr) return;
        const lessonId = `lsn-g-${dayOff}-${instIdx}-${slotIdx}`;
        const ref = `LEO-LSN-${String(lessonSeq++).padStart(4, '0')}`;
        const durationMin = 60;
        const endTime = minutesToTime(timeToMinutes(startTime) + durationMin);
        const isPast = dayOff < 0 || (dayOff === 0 && slotIdx === 0);
        const isAbsent = isPast && slotIdx === 2 && instIdx % 4 === 0;
        const status: PracticalLesson['status'] = isPast
          ? isAbsent
            ? 'Absent'
            : 'Completed'
          : dayOff === 0 && slotIdx === 1
            ? 'In Progress'
            : 'Scheduled';

        practicalLessons.push({
          id: lessonId,
          lessonRef: ref,
          studentId: stu.id,
          enrolmentId: enr.id,
          branchId: inst.branchId,
          lessonNumber: randInt(1, 10),
          vehicleCategory: veh.category,
          transmission: veh.transmission,
          instructorId: inst.id,
          vehicleId: veh.id,
          date,
          startTime,
          endTime,
          durationMin,
          actualDurationMin: status === 'Completed' ? durationMin : undefined,
          locationPlaceholder: `${branches.find((b) => b.id === inst.branchId)?.city ?? 'Main'} Training Zone`,
          status,
          creditReserved: status === 'Scheduled' || status === 'In Progress',
          creditConsumed: status === 'Completed',
          createdAt: `${date}T06:00:00.000Z`,
          updatedAt: `${date}T08:00:00.000Z`,
        });

        if (status === 'Completed') {
          attendance.push({
            id: `att-${lessonId}`,
            studentId: stu.id,
            enrolmentId: enr.id,
            branchId: inst.branchId,
            sessionId: lessonId,
            sessionType: 'practical',
            instructorId: inst.id,
            date,
            checkInTime: startTime,
            checkOutTime: endTime,
            actualDurationMin: durationMin,
            status: 'Present',
          });
          vehicleUsage.push({
            id: `vu-${lessonId}`,
            vehicleId: veh.id,
            instructorId: inst.id,
            lessonId,
            branchId: inst.branchId,
            date,
            startOdometerKm: veh.odometerKm - randInt(80, 400),
            endOdometerKm: veh.odometerKm - randInt(60, 380),
            distanceKm: randInt(12, 22),
            startTime,
            endTime,
            purpose: 'Practical Lesson',
          });
        } else if (status === 'Absent') {
          attendance.push({
            id: `att-${lessonId}`,
            studentId: stu.id,
            enrolmentId: enr.id,
            branchId: inst.branchId,
            sessionId: lessonId,
            sessionType: 'practical',
            instructorId: inst.id,
            date,
            status: 'Absent',
            reason: 'Student did not arrive for scheduled slot',
          });
        }
      });
    });
  }

  // Theory Classes
  const theoryClasses: TheoryClass[] = [];
  const theoryTopics = [
    'Road Signs & Markings Awareness',
    'Defensive Observation Habits',
    'Lane Discipline & Signals',
    'Junction Priority Rules',
    'Emergency Awareness & Safety',
    'Eco-Driving & EV Fundamentals',
  ];
  for (let t = 0; t < 18; t++) {
    const batch = batches[t % batches.length];
    const date = dOffset(t - 8);
    const startTime = t % 2 === 0 ? '18:00' : '12:00';
    theoryClasses.push({
      id: `th-${t + 1}`,
      classRef: `LEO-THY-${String(501 + t)}`,
      courseId: batch.courseId,
      topic: theoryTopics[t % theoryTopics.length],
      batchId: batch.id,
      instructorId: batch.instructorId,
      classroom: batch.room,
      branchId: batch.branchId,
      date,
      startTime,
      endTime: minutesToTime(timeToMinutes(startTime) + 60),
      durationMin: 60,
      maxCapacity: batch.maxCapacity,
      participantStudentIds: batchMemberships.filter((bm) => bm.batchId === batch.id).slice(0, 10).map((bm) => bm.studentId),
      status: t < 8 ? 'Completed' : 'Scheduled',
      createdAt: `${date}T08:00:00.000Z`,
    });
  }

  // Enquiries & Follow-ups
  const enquiries: StudentEnquiry[] = [];
  const followUps: StudentFollowUp[] = [];
  const sources: StudentEnquiry['source'][] = ['Walk-in', 'Telephone Enquiry', 'Website Enquiry', 'Student Referral', 'Social Media Campaign', 'Corporate Enquiry'];
  const enqStatuses: StudentEnquiry['status'][] = ['New', 'Contacted', 'Course Explained', 'Follow-up Scheduled', 'Admission Pending', 'Converted', 'Not Interested'];
  for (let e = 1; e <= 60; e++) {
    const br = branches[e % branches.length];
    const cr = courses[e % 6];
    const enqDate = dOffset(-randInt(0, 45));
    const st = enqStatuses[e % enqStatuses.length];
    enquiries.push({
      id: `enq-${e}`,
      enquiryRef: `LEO-ENQ-${String(1000 + e)}`,
      studentName: `${FIRST_NAMES[(e + 3) % FIRST_NAMES.length]} ${LAST_INITIALS[(e + 1) % LAST_INITIALS.length]}`,
      phone: `+91 97890 ${String(20000 + e * 11).slice(0, 5)}`,
      email: `enquiry.${e}@demo.example`,
      city: pick(CITIES),
      enquiryDate: enqDate,
      branchId: br.id,
      interestedCourseId: cr.id,
      preferredVehicleCategory: cr.vehicleCategory,
      preferredTransmission: cr.transmission,
      previousExperience: pick(['None', 'Beginner', 'Some Practice', 'Licensed Refresher']),
      preferredPeriod: pick(['Morning', 'Afternoon', 'Evening', 'Weekend', 'Flexible']),
      preferredTime: pick(['07:00', '08:30', '10:00', '16:30', '18:00']),
      budgetRange: '₹5,000 – ₹10,000',
      source: sources[e % sources.length],
      assignedExecutive: staff[3].name,
      followUpDate: dOffset(randInt(-3, 7)),
      status: st,
      notes: 'Demonstration CRM enquiry record.',
      createdAt: `${enqDate}T11:00:00.000Z`,
    });
    if (e <= 25) {
      followUps.push({
        id: `fu-${e}`,
        enquiryId: `enq-${e}`,
        branchId: br.id,
        date: dOffset(-randInt(0, 10)),
        method: pick(['Phone Call', 'Walk-in', 'Internal Reminder']),
        outcome: pick(['Requested weekend schedule details', 'Explained Professional package', 'Will visit branch this week', 'Comparing manual vs automatic']),
        nextFollowUpDate: dOffset(randInt(1, 5)),
        executive: staff[3].name,
      });
    }
  }

  // Availability exceptions
  const availabilityExceptions: AvailabilityException[] = [
    { id: 'ex-1', instructorId: 'ins-12', branchId: 'br-salem', date: dOffset(-2), endDate: dOffset(3), type: 'Leave', reason: 'Planned family leave', status: 'Active', createdAt: new Date().toISOString() },
    { id: 'ex-2', instructorId: 'ins-2', branchId: 'br-erode', date: dOffset(5), startTime: '14:00', endTime: '18:00', type: 'Training', reason: 'Internal EV orientation workshop', status: 'Active', createdAt: new Date().toISOString() },
    { id: 'ex-3', instructorId: 'ins-7', branchId: 'br-gobi', date: dOffset(7), type: 'Administrative Work', reason: 'Branch documentation review', status: 'Active', createdAt: new Date().toISOString() },
  ];

  // Vehicle Maintenance & Documents & Fuel
  const vehicleMaintenance: VehicleMaintenance[] = [
    { id: 'mnt-1', maintenanceRef: 'LEO-MNT-001', vehicleId: 'veh-6', branchId: 'br-erode', category: 'Scheduled Service', description: '55,000 km periodic service & brake check', scheduledDate: dOffset(-1), estimatedCompletionDate: dOffset(2), workshop: 'Demo Auto Care Erode', estimatedCostPaise: 950000, actualCostPaise: 0, reportedOdometerKm: 52300, status: 'In Service', blocksScheduling: true, createdAt: new Date().toISOString() },
    { id: 'mnt-2', maintenanceRef: 'LEO-MNT-002', vehicleId: 'veh-16', branchId: 'br-salem', category: 'Tyre Service', description: 'Front tyre replacement & wheel alignment', scheduledDate: dOffset(0), estimatedCompletionDate: dOffset(1), workshop: 'Demo Tyre Hub Salem', estimatedCostPaise: 820000, actualCostPaise: 0, reportedOdometerKm: 48900, status: 'Awaiting Parts', blocksScheduling: true, createdAt: new Date().toISOString() },
    { id: 'mnt-3', maintenanceRef: 'LEO-MNT-003', vehicleId: 'veh-3', branchId: 'br-erode', category: 'General Inspection', description: 'Dual-control pedal inspection completed', scheduledDate: dOffset(-14), estimatedCompletionDate: dOffset(-14), workshop: 'In-House Bay', estimatedCostPaise: 150000, actualCostPaise: 145000, reportedOdometerKm: 33900, status: 'Completed', blocksScheduling: false, createdAt: new Date().toISOString() },
    { id: 'mnt-4', maintenanceRef: 'LEO-MNT-004', vehicleId: 'veh-1', branchId: 'br-erode', category: 'Vehicle Cleaning', description: 'Full interior sanitisation & wash', scheduledDate: dOffset(-6), estimatedCompletionDate: dOffset(-6), workshop: 'In-House Bay', estimatedCostPaise: 80000, actualCostPaise: 80000, reportedOdometerKm: 28200, status: 'Completed', blocksScheduling: false, createdAt: new Date().toISOString() },
    { id: 'mnt-5', maintenanceRef: 'LEO-MNT-005', vehicleId: 'veh-10', branchId: 'br-gobi', category: 'Preventive Maintenance', description: 'Upcoming 40,000 km inspection scheduled', scheduledDate: dOffset(10), estimatedCompletionDate: dOffset(11), workshop: 'Demo Service Gobi', estimatedCostPaise: 650000, actualCostPaise: 0, reportedOdometerKm: 39100, status: 'Scheduled', blocksScheduling: true, createdAt: new Date().toISOString() },
  ];

  const vehicleDocuments: VehicleDocumentRecord[] = vehicles.flatMap((v, idx) => [
    { id: `vd-ins-${idx}`, vehicleId: v.id, branchId: v.branchId, category: 'Insurance Record — Demo', referenceNo: `INS-DEMO-${100 + idx}`, issueDate: dOffset(-200), expiryDate: v.insuranceExpiry, reviewStatus: idx === 5 ? 'Action Required' : 'Reviewed' },
    { id: `vd-reg-${idx}`, vehicleId: v.id, branchId: v.branchId, category: 'Registration Record — Demo', referenceNo: v.registrationRef, issueDate: v.acquisitionDate, expiryDate: dOffset(1800), reviewStatus: 'Reviewed' },
  ]);

  const fuelRecords: FuelRecord[] = [];
  for (let f = 0; f < 40; f++) {
    const v = vehicles[f % vehicles.length];
    const isEV = v.fuelType === 'Electric';
    const qty = isEV ? randInt(25, 40) : randInt(15, 35);
    const unitCost = isEV ? 1100 : v.fuelType === 'Diesel' ? 9300 : v.fuelType === 'CNG' ? 8800 : 10200;
    fuelRecords.push({
      id: `fl-${f + 1}`,
      vehicleId: v.id,
      branchId: v.branchId,
      date: dOffset(-randInt(0, 40)),
      fuelType: v.fuelType,
      quantity: qty,
      unit: isEV ? 'kWh' : v.fuelType === 'CNG' ? 'kg' : 'L',
      unitCostPaise: unitCost,
      totalAmountPaise: qty * unitCost,
      odometerKm: v.odometerKm - randInt(10, 600),
      stationName: isEV ? 'LEO Depot Fast Charger (Demo)' : 'Highway Demo Station',
      paymentMethod: pick(['Cash', 'UPI', 'Credit Card']),
      receiptRef: `FL-RCP-${2000 + f}`,
    });
  }

  // Assessments, Mock Tests, Completions, Test Appointments
  const assessments: SkillAssessment[] = [];
  const assessCats: SkillAssessment['category'][] = [
    'Vehicle Familiarisation', 'Observation Habits', 'Steering Control Assessment',
    'Manoeuvring Assessment', 'Parking Assessment', 'Instructor-Supervised Traffic Awareness',
  ];
  for (let a = 0; a < 30; a++) {
    const stu = students[a === 0 ? 41 : a % 40];
    const enr = enrolments.find((e) => e.studentId === stu.id)!;
    assessments.push({
      id: `asm-${a + 1}`,
      studentId: stu.id,
      enrolmentId: enr.id,
      courseId: enr.courseId,
      instructorId: stu.assignedInstructorId ?? 'ins-1',
      branchId: stu.branchId,
      date: dOffset(-randInt(1, 25)),
      category: assessCats[a % assessCats.length],
      level: pick(['Developing', 'Satisfactory Internal Observation', 'Completed Internal Milestone', 'Requires Further Practice']),
      score: randInt(62, 94),
      improvementRequired: 'Continue calm mirror checks before lane transitions.',
      observation: 'Consistent progress observed during supervised session.',
      recommendedExtraSessions: a % 5 === 0 ? 2 : 0,
    });
  }

  const mockTests: MockTest[] = [];
  for (let m = 0; m < 16; m++) {
    const stu = students[m];
    const enr = enrolments.find((e) => e.studentId === stu.id)!;
    const veh = vehicles.find((v) => v.branchId === stu.branchId && v.category === enr.preferredVehicleCategory) ?? vehicles[0];
    mockTests.push({
      id: `mt-${m + 1}`,
      mockRef: `LEO-MCK-${300 + m}`,
      studentId: stu.id,
      enrolmentId: enr.id,
      evaluatorId: stu.assignedInstructorId ?? 'ins-1',
      vehicleId: veh.id,
      branchId: stu.branchId,
      date: dOffset(m - 6),
      startTime: '15:00',
      endTime: '15:45',
      durationMin: 45,
      templateName: 'Internal Road & Parking Evaluation',
      score: m < 6 ? randInt(72, 92) : undefined,
      status: m < 6 ? 'Internal Assessment Completed' : 'Scheduled',
      improvementAreas: m < 6 ? 'Smoother hill-hold transition.' : undefined,
    });
  }

  const testAppointments: DrivingTestAppointment[] = [];
  for (let ta = 0; ta < 18; ta++) {
    const stu = students[ta];
    const enr = enrolments.find((e) => e.studentId === stu.id)!;
    testAppointments.push({
      id: `dta-${ta + 1}`,
      appointmentRef: `TEST-DEMO-${700 + ta}`,
      studentId: stu.id,
      enrolmentId: enr.id,
      branchId: stu.branchId,
      vehicleCategory: enr.preferredVehicleCategory,
      date: dOffset(ta - 4),
      startTime: '10:30',
      endTime: '11:30',
      testCentre: `${branches.find((b) => b.id === stu.branchId)?.city ?? 'Erode'} Test Ground (Demo)`,
      coordinator: staff[6].name,
      supportingInstructorId: stu.assignedInstructorId,
      result: ta < 4 ? 'Passed — Demo' : 'Result Pending — Demo',
      status: ta < 4 ? 'Result Recorded — Demo' : 'Scheduled',
    });
  }

  const completions: CourseCompletion[] = students
    .filter((s) => s.status === 'Course Completed')
    .map((s, idx) => {
      const enr = enrolments.find((e) => e.studentId === s.id)!;
      return {
        id: `cmp-${idx + 1}`,
        completionRef: `LEO-CMP-${800 + idx}`,
        studentId: s.id,
        enrolmentId: enr.id,
        courseId: enr.courseId,
        branchId: s.branchId,
        instructorId: s.assignedInstructorId ?? 'ins-1',
        completedPractical: enr.includedPracticalCredits,
        completedTheory: enr.includedTheoryCredits,
        completedHours: enr.includedPracticalCredits,
        completionDate: dOffset(-randInt(2, 20)),
        reviewedBy: staff[0].name,
        notes: 'DEMONSTRATION COURSE COMPLETION RECORD — NOT AN OFFICIAL DRIVING CERTIFICATE',
      };
    });

  // Rescheduling Requests & Waiting List
  const rescheduleRequests: RescheduleRequest[] = [
    { id: 'rr-1', requestRef: 'LEO-RSC-001', studentId: students[2].id, lessonId: practicalLessons[15]?.id ?? '', branchId: 'br-erode', originalDate: dOffset(1), originalStartTime: '08:30', requestedDate: dOffset(2), requestedStartTime: '10:00', reason: 'Student Unavailable', requestedBy: students[2].name, status: 'Requested', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rr-2', requestRef: 'LEO-RSC-002', studentId: students[5].id, lessonId: practicalLessons[18]?.id ?? '', branchId: 'br-gobi', originalDate: dOffset(1), originalStartTime: '10:00', requestedDate: dOffset(3), requestedStartTime: '16:00', reason: 'Weather-Related Operational Change', requestedBy: 'Branch Manager', status: 'Under Review', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 'rr-3', requestRef: 'LEO-RSC-003', studentId: students[9].id, lessonId: practicalLessons[20]?.id ?? '', branchId: 'br-salem', originalDate: dOffset(2), originalStartTime: '14:30', requestedDate: dOffset(4), requestedStartTime: '11:30', reason: 'Vehicle Maintenance', requestedBy: 'Fleet Manager', status: 'Alternative Slot Proposed', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const waitingList: WaitingListEntry[] = [
    { id: 'wl-1', studentId: students[12].id, enrolmentId: enrolments[12].id, branchId: 'br-erode', preferredInstructorId: 'ins-1', preferredVehicleCategory: 'Manual Car', preferredDateFrom: dOffset(1), preferredDateTo: dOffset(7), preferredTimeFrom: '07:00', preferredTimeTo: '09:00', requestDate: dOffset(-2), priority: 'High', status: 'Waiting', notes: 'Prefers early morning slots before office.' },
    { id: 'wl-2', studentId: students[17].id, enrolmentId: enrolments[17].id, branchId: 'br-salem', preferredVehicleCategory: 'Automatic Car', preferredDateFrom: dOffset(2), preferredDateTo: dOffset(10), preferredTimeFrom: '17:00', preferredTimeTo: '19:30', requestDate: dOffset(-1), priority: 'Normal', status: 'Slot Suggested' },
    { id: 'wl-3', studentId: students[21].id, enrolmentId: enrolments[21].id, branchId: 'br-gobi', preferredVehicleCategory: 'Two-Wheeler', preferredDateFrom: dOffset(1), preferredDateTo: dOffset(5), preferredTimeFrom: '08:00', preferredTimeTo: '10:00', requestDate: dOffset(-3), priority: 'Urgent', status: 'Waiting' },
  ];

  // Fee Components, Refunds, Expenses, Cash Counter, Instructor Payments & Attendance
  const feeComponents: FeeComponent[] = [
    { id: 'fc-1', name: 'Course Tuition Fee', category: 'School Revenue', amountPaise: 850000, effectiveDate: dOffset(-180), active: true },
    { id: 'fc-2', name: 'Additional Practical Lesson', category: 'School Revenue', amountPaise: 55000, effectiveDate: dOffset(-180), active: true },
    { id: 'fc-3', name: 'Additional Theory Session', category: 'School Revenue', amountPaise: 25000, effectiveDate: dOffset(-180), active: true },
    { id: 'fc-4', name: 'Internal Assessment Fee', category: 'School Revenue', amountPaise: 35000, effectiveDate: dOffset(-180), active: true },
    { id: 'fc-5', name: 'Administrative Coordination Charge (Demo)', category: 'Administrative Pass-through', amountPaise: 60000, effectiveDate: dOffset(-180), active: true },
  ];

  const refunds: Refund[] = [
    { id: 'ref-1', refundRef: 'LEO-RFD-001', paymentId: payments[8].id, studentId: students[8].id, branchId: students[8].branchId, date: dOffset(-5), reason: 'Student relocated to another city', requestedPaise: 200000, deductionPaise: 0, approvedPaise: 200000, method: 'Bank Transfer', approvedBy: staff[7].name, status: 'Processed' },
    { id: 'ref-2', refundRef: 'LEO-RFD-002', paymentId: payments[14].id, studentId: students[14].id, branchId: students[14].branchId, date: dOffset(-1), reason: 'Course downgrade adjustment', requestedPaise: 150000, deductionPaise: 0, approvedPaise: 150000, method: 'UPI', approvedBy: staff[7].name, status: 'Pending' },
  ];

  const expenses: Expense[] = [
    { id: 'exp-1', expenseRef: 'LEO-EXP-001', branchId: 'br-erode', date: dOffset(-10), category: 'Office Rent', description: 'Erode Main Centre monthly lease', amountPaise: 4500000, paymentMethod: 'Bank Transfer', payee: 'Demo Property Holdings', status: 'Approved' },
    { id: 'exp-2', expenseRef: 'LEO-EXP-002', branchId: 'br-gobi', date: dOffset(-10), category: 'Office Rent', description: 'Gobichettipalayam Centre rent', amountPaise: 2800000, paymentMethod: 'Bank Transfer', payee: 'Demo Estates Gobi', status: 'Approved' },
    { id: 'exp-3', expenseRef: 'LEO-EXP-003', branchId: 'br-salem', date: dOffset(-10), category: 'Office Rent', description: 'Salem Academy monthly rent', amountPaise: 4000000, paymentMethod: 'Bank Transfer', payee: 'Demo Tower Salem', status: 'Approved' },
    { id: 'exp-4', expenseRef: 'LEO-EXP-004', branchId: 'br-erode', date: dOffset(-6), category: 'Electricity', description: 'Monthly power & EV charging bay bill', amountPaise: 1250000, paymentMethod: 'UPI', payee: 'Demo Utility Board', status: 'Approved' },
    { id: 'exp-5', expenseRef: 'LEO-EXP-005', branchId: 'br-erode', date: dOffset(-4), category: 'Training Materials', description: 'Printed theory workbooks & cones', amountPaise: 620000, paymentMethod: 'UPI', payee: 'Demo Print Works', status: 'Approved' },
    { id: 'exp-6', expenseRef: 'LEO-EXP-006', branchId: 'br-salem', date: dOffset(-3), category: 'Marketing', description: 'Local print leaflet campaign (Demo)', amountPaise: 850000, paymentMethod: 'Bank Transfer', payee: 'Demo Media', status: 'Recorded' },
    { id: 'exp-7', expenseRef: 'LEO-EXP-007', branchId: 'br-gobi', date: dOffset(-2), category: 'Internet', description: 'Branch broadband subscription', amountPaise: 180000, paymentMethod: 'UPI', payee: 'Demo Fiber', status: 'Approved' },
  ];

  const cashCounterSessions: CashCounterSession[] = branches.map((b, i) => ({
    id: `cc-${b.id}-${dOffset(0)}`,
    branchId: b.id,
    date: dOffset(0),
    cashier: staff[7 + i].name,
    openingCashPaise: 500000,
    cashCollectionsPaise: i === 0 ? 850000 : 420000,
    cashRefundsPaise: 0,
    cashExpensesPaise: i === 0 ? 120000 : 50000,
    expectedClosingPaise: i === 0 ? 1230000 : 870000,
    status: 'Open',
  }));

  const currentPeriod = format(new Date(), 'yyyy-MM');
  const instructorPayments: InstructorPayment[] = instructors.map((ins, i) => {
    const eligibleLessons = randInt(32, 68);
    const base = ins.baseMonthlyPaise || eligibleLessons * ins.perLessonPaise || eligibleLessons * ins.perHourPaise;
    const incentive = ins.paymentMethod === 'Fixed + Incentive' ? eligibleLessons * ins.perLessonPaise : 0;
    const total = base + incentive;
    const paid = i % 3 === 0 ? 0 : total;
    return {
      id: `ip-${i + 1}`,
      paymentRef: `LEO-PAY-${currentPeriod.replace('-', '')}-${String(i + 1).padStart(2, '0')}`,
      instructorId: ins.id,
      branchId: ins.branchId,
      period: currentPeriod,
      eligibleLessons,
      eligibleHours: eligibleLessons,
      baseAmountPaise: base,
      additionalPaise: incentive,
      adjustmentPaise: 0,
      totalPayablePaise: total,
      amountPaidPaise: paid,
      outstandingPaise: total - paid,
      status: paid === total ? 'Paid' : 'Pending',
      paidDate: paid === total ? dOffset(-2) : undefined,
    };
  });

  const instructorAttendance: InstructorAttendance[] = instructors.map((ins) => ({
    id: `ia-${ins.id}-${dOffset(0)}`,
    instructorId: ins.id,
    branchId: ins.branchId,
    date: dOffset(0),
    arrivalTime: ins.availabilityStatus === 'On Leave' ? undefined : ins.startTime,
    departureTime: undefined,
    status: ins.availabilityStatus === 'On Leave' ? 'On Leave' : 'Present',
    completedLessons: randInt(0, 3),
  }));

  const notifications: AppNotification[] = [
    { id: 'not-1', dedupeKey: 'mnt-veh-6', title: 'Vehicle Maintenance Active', message: 'LEO-VEH-006 (Bolero Pickup Demo) is currently In Service and blocked from scheduling.', category: 'vehicles', priority: 'high', branchId: 'br-erode', linkTo: '/vehicles/maintenance', read: false, dismissed: false, createdAt: new Date().toISOString() },
    { id: 'not-2', dedupeKey: 'rsc-pending', title: '3 Rescheduling Requests Pending', message: 'Review student and maintenance rescheduling requests awaiting slot approval.', category: 'scheduling', priority: 'medium', linkTo: '/rescheduling', read: false, dismissed: false, createdAt: new Date().toISOString() },
    { id: 'not-3', dedupeKey: 'overdue-fees', title: 'Overdue Student Instalments', message: 'Several student accounts have instalments past due date. Open Outstanding Fees to review ageing.', category: 'finance', priority: 'high', linkTo: '/finance/outstanding', read: false, dismissed: false, createdAt: new Date().toISOString() },
    { id: 'not-4', dedupeKey: 'leave-ins-12', title: 'Instructor Leave Active', message: 'Elango V. (Salem Academy) is marked On Leave until ' + dOffset(3) + '.', category: 'scheduling', priority: 'medium', branchId: 'br-salem', linkTo: '/scheduling/instructor-availability', read: false, dismissed: false, createdAt: new Date().toISOString() },
    { id: 'not-5', dedupeKey: 'waitlist-high', title: 'Waiting List Opening Alert', message: '3 students are waiting for early morning or evening slots across branches.', category: 'scheduling', priority: 'low', linkTo: '/waiting-list', read: true, dismissed: false, createdAt: new Date().toISOString() },
  ];

  const activityLogs: ActivityLog[] = [
    { id: 'act-1', timestamp: new Date().toISOString(), user: 'Pavithra R.', role: 'Administrator', module: 'System', action: 'Dataset Initialised', recordRef: 'SEED-V1', summary: 'Initialised coherent fictional demonstration records for 3 Tamil Nadu branches.' },
    { id: 'act-2', timestamp: `${dOffset(0)}T08:15:00.000Z`, user: 'Deepa M.', role: 'Scheduling Coordinator', module: 'Smart Scheduling', action: 'Schedule Verified', recordRef: 'LEO-ERD', branchId: 'br-erode', summary: 'Validated conflict-free timetable across Erode Main Training Centre.' },
    { id: 'act-3', timestamp: `${dOffset(-1)}T16:40:00.000Z`, user: 'Gopal Krishnan', role: 'Accountant', module: 'Fees & Finance', action: 'Cash Counter Closed', recordRef: 'CC-ERD', branchId: 'br-erode', summary: 'Verified daily physical cash counter with zero variance.' },
    { id: 'act-4', timestamp: `${dOffset(-2)}T11:20:00.000Z`, user: 'Vignesh B.', role: 'Vehicle Fleet Manager', module: 'Vehicle Maintenance', action: 'Service Scheduled', recordRef: 'LEO-MNT-001', branchId: 'br-erode', summary: 'Blocked LEO-VEH-006 for 55,000 km periodic service.' },
    { id: 'act-5', timestamp: `${dOffset(-3)}T14:05:00.000Z`, user: 'Anitha R.', role: 'Admission Executive', module: 'Admissions', action: 'Admission Confirmed', recordRef: 'LEO-STD-0042', branchId: 'br-erode', summary: 'Enrolled Kavitha R. into Beginner Manual Car Driving Course (Professional).' },
  ];

  await db.transaction('rw', db.tables, async () => {
    if (forceReset) {
      await Promise.all(db.tables.map((t) => t.clear()));
    }
    await db.settings.put(DEFAULT_SETTINGS);
    await db.branches.bulkPut(branches);
    await db.staff.bulkPut(staff);
    await db.instructors.bulkPut(instructors);
    await db.vehicles.bulkPut(vehicles);
    await db.vehicleDocuments.bulkPut(vehicleDocuments);
    await db.vehicleMaintenance.bulkPut(vehicleMaintenance);
    await db.fuelRecords.bulkPut(fuelRecords);
    await db.courses.bulkPut(courses);
    await db.packages.bulkPut(packages);
    await db.curriculum.bulkPut(curriculum);
    await db.batches.bulkPut(batches);
    await db.students.bulkPut(students);
    await db.enrolments.bulkPut(enrolments);
    await db.lessonCredits.bulkPut(lessonCredits);
    await db.batchMemberships.bulkPut(batchMemberships);
    await db.studentDocuments.bulkPut(studentDocuments);
    await db.practicalLessons.bulkPut(practicalLessons);
    await db.theoryClasses.bulkPut(theoryClasses);
    await db.attendance.bulkPut(attendance);
    await db.vehicleUsage.bulkPut(vehicleUsage);
    await db.enquiries.bulkPut(enquiries);
    await db.followUps.bulkPut(followUps);
    await db.availabilityExceptions.bulkPut(availabilityExceptions);
    await db.assessments.bulkPut(assessments);
    await db.mockTests.bulkPut(mockTests);
    await db.testAppointments.bulkPut(testAppointments);
    await db.completions.bulkPut(completions);
    await db.rescheduleRequests.bulkPut(rescheduleRequests);
    await db.waitingList.bulkPut(waitingList);
    await db.learnerLicences.bulkPut(learnerLicences);
    await db.drivingLicences.bulkPut(drivingLicences);
    await db.feeComponents.bulkPut(feeComponents);
    await db.studentFees.bulkPut(studentFees);
    await db.instalments.bulkPut(instalments);
    await db.payments.bulkPut(payments);
    await db.refunds.bulkPut(refunds);
    await db.expenses.bulkPut(expenses);
    await db.cashCounterSessions.bulkPut(cashCounterSessions);
    await db.instructorPayments.bulkPut(instructorPayments);
    await db.instructorAttendance.bulkPut(instructorAttendance);
    await db.notifications.bulkPut(notifications);
    await db.activityLogs.bulkPut(activityLogs);
  });
}
