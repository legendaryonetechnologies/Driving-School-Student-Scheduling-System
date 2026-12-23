export type RoleId =
  | 'admin'
  | 'owner'
  | 'branch_manager'
  | 'admission_executive'
  | 'scheduling_coordinator'
  | 'instructor'
  | 'fleet_manager'
  | 'licence_coordinator'
  | 'accountant'
  | 'student_demo';

export type Permission =
  | 'student_admission'
  | 'course_config'
  | 'lesson_scheduling'
  | 'schedule_override'
  | 'instructor_allocation'
  | 'vehicle_allocation'
  | 'attendance_correction'
  | 'assessment_records'
  | 'fee_collection'
  | 'refund_approval'
  | 'vehicle_maintenance'
  | 'licence_coordination'
  | 'financial_reports'
  | 'settings_manage'
  | 'backup_restore'
  | 'staff_manage'
  | 'view_student_portal';

export interface RoleDefinition {
  id: RoleId;
  name: string;
  shortLabel: string;
  description: string;
  permissions: Permission[];
}

export const ALL_PERMISSIONS: { key: Permission; label: string; group: string }[] = [
  { key: 'student_admission', label: 'Student Enquiries & Admissions', group: 'Admissions' },
  { key: 'course_config', label: 'Course & Package Configuration', group: 'Training' },
  { key: 'lesson_scheduling', label: 'Lesson & Theory Scheduling', group: 'Scheduling' },
  { key: 'schedule_override', label: 'Schedule Overrides & Force Reassign', group: 'Scheduling' },
  { key: 'instructor_allocation', label: 'Instructor Allocation & Availability', group: 'Resources' },
  { key: 'vehicle_allocation', label: 'Vehicle Allocation & Usage', group: 'Resources' },
  { key: 'attendance_correction', label: 'Attendance Corrections', group: 'Training' },
  { key: 'assessment_records', label: 'Skill Assessments & Mock Tests', group: 'Training' },
  { key: 'fee_collection', label: 'Fee Collection & Receipts', group: 'Finance' },
  { key: 'refund_approval', label: 'Discounts & Refund Approval', group: 'Finance' },
  { key: 'vehicle_maintenance', label: 'Vehicle Maintenance & Fuel', group: 'Fleet' },
  { key: 'licence_coordination', label: 'Licence & Test Coordination', group: 'Licence' },
  { key: 'financial_reports', label: 'Financial Reports & Daybook', group: 'Finance' },
  { key: 'staff_manage', label: 'Branch & Staff Management', group: 'Administration' },
  { key: 'settings_manage', label: 'System Settings', group: 'Administration' },
  { key: 'backup_restore', label: 'Backup, Restore & Reset', group: 'Administration' },
  { key: 'view_student_portal', label: 'Student Demonstration View', group: 'Demo' },
];

export const ROLE_DEFINITIONS: Record<RoleId, RoleDefinition> = {
  admin: {
    id: 'admin',
    name: 'Administrator',
    shortLabel: 'Admin',
    description: 'Full simulated access to configuration, scheduling, finance, backup and staff.',
    permissions: ALL_PERMISSIONS.map((p) => p.key),
  },
  owner: {
    id: 'owner',
    name: 'Driving School Owner',
    shortLabel: 'Owner',
    description: 'Business profitability, branch performance, enrolment and utilisation analytics.',
    permissions: [
      'student_admission',
      'course_config',
      'lesson_scheduling',
      'instructor_allocation',
      'vehicle_allocation',
      'assessment_records',
      'fee_collection',
      'refund_approval',
      'vehicle_maintenance',
      'licence_coordination',
      'financial_reports',
      'staff_manage',
      'settings_manage',
    ],
  },
  branch_manager: {
    id: 'branch_manager',
    name: 'Branch Manager',
    shortLabel: 'Branch Mgr',
    description: 'Daily school operations, resource assignments, conflict resolution and completions.',
    permissions: [
      'student_admission',
      'lesson_scheduling',
      'schedule_override',
      'instructor_allocation',
      'vehicle_allocation',
      'attendance_correction',
      'assessment_records',
      'fee_collection',
      'vehicle_maintenance',
      'licence_coordination',
      'financial_reports',
    ],
  },
  admission_executive: {
    id: 'admission_executive',
    name: 'Admission Executive',
    shortLabel: 'Admissions',
    description: 'Student enquiries, follow-ups, course packages, admissions and initial receipts.',
    permissions: ['student_admission', 'fee_collection', 'licence_coordination'],
  },
  scheduling_coordinator: {
    id: 'scheduling_coordinator',
    name: 'Scheduling Coordinator',
    shortLabel: 'Scheduler',
    description: 'Practical lessons, theory classes, instructor/vehicle allocation, rescheduling & waitlist.',
    permissions: [
      'lesson_scheduling',
      'schedule_override',
      'instructor_allocation',
      'vehicle_allocation',
      'attendance_correction',
    ],
  },
  instructor: {
    id: 'instructor',
    name: 'Driving Instructor',
    shortLabel: 'Instructor',
    description: 'Assigned students, daily schedule, lesson attendance, progress and skill assessments.',
    permissions: ['assessment_records'],
  },
  fleet_manager: {
    id: 'fleet_manager',
    name: 'Vehicle Fleet Manager',
    shortLabel: 'Fleet Mgr',
    description: 'Vehicle availability, maintenance blocks, service schedules, fuel and expenses.',
    permissions: ['vehicle_allocation', 'vehicle_maintenance'],
  },
  licence_coordinator: {
    id: 'licence_coordinator',
    name: 'Licence Coordination Executive',
    shortLabel: 'Licence Coord',
    description: 'Learner licence tracking, documentation checklists and test appointment records.',
    permissions: ['licence_coordination'],
  },
  accountant: {
    id: 'accountant',
    name: 'Accountant',
    shortLabel: 'Accountant',
    description: 'Student fees, instalments, collections, refunds, expenses, cash counter and reports.',
    permissions: ['fee_collection', 'refund_approval', 'financial_reports'],
  },
  student_demo: {
    id: 'student_demo',
    name: 'Student Demonstration View',
    shortLabel: 'Student View',
    description: 'Personal training schedule, completed lessons, credits, assessments and fee balance.',
    permissions: ['view_student_portal'],
  },
};

export function hasPermission(roleId: RoleId, permission: Permission, overrides?: Partial<Record<RoleId, Permission[]>>): boolean {
  if (roleId === 'admin') return true;
  const list = overrides?.[roleId] ?? ROLE_DEFINITIONS[roleId]?.permissions ?? [];
  return list.includes(permission);
}
