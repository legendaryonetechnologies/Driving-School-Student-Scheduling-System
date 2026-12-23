import {
  LayoutDashboard,
  Activity,
  CalendarRange,
  Bell,
  UserPlus,
  ClipboardCheck,
  Users,
  BookOpenCheck,
  Layers,
  FolderOpen,
  PhoneCall,
  CarFront,
  Package,
  ListChecks,
  Gauge,
  Presentation,
  CalendarCheck2,
  Coins,
  TrendingUp,
  Award,
  ClipboardList,
  Cpu,
  CalendarDays,
  UserCog,
  Car,
  Table2,
  Clock,
  Wrench,
  RefreshCw,
  Hourglass,
  AlertTriangle,
  UserCheck,
  GitBranch,
  BarChart3,
  BadgeIndianRupee,
  Route,
  FileCheck2,
  Fuel,
  ReceiptIndianRupee,
  IdCard,
  ShieldCheck,
  CheckSquare,
  CalendarClock,
  GraduationCap,
  Wallet,
  CreditCard,
  Calendar,
  AlertCircle,
  Percent,
  RotateCcw,
  Banknote,
  BookText,
  FileBarChart,
  Building2,
  Settings,
  History,
  ArrowLeftRight,
  DatabaseBackup,
  type LucideIcon,
} from 'lucide-react';
import type { Permission } from './roles';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  requiredPermission?: Permission;
  badgeKey?: 'notifications' | 'conflicts' | 'reschedules' | 'waitlist' | 'overdue';
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Dashboard', to: '/', icon: LayoutDashboard },
      { label: 'Daily Operations', to: '/daily-operations', icon: Activity },
      { label: 'Master Training Calendar', to: '/calendar', icon: CalendarRange },
      { label: 'Notifications', to: '/notifications', icon: Bell, badgeKey: 'notifications' },
    ],
  },
  {
    title: 'ADMISSIONS & STUDENTS',
    items: [
      { label: 'Student Enquiries', to: '/enquiries', icon: UserPlus },
      { label: 'Admissions', to: '/admissions', icon: ClipboardCheck },
      { label: 'Student Directory', to: '/students', icon: Users },
      { label: 'Course Enrolments', to: '/enrolments', icon: BookOpenCheck },
      { label: 'Student Batches', to: '/batches', icon: Layers },
      { label: 'Student Documents', to: '/student-documents', icon: FolderOpen },
      { label: 'Student Follow-ups', to: '/follow-ups', icon: PhoneCall },
    ],
  },
  {
    title: 'COURSES & TRAINING',
    items: [
      { label: 'Driving Courses', to: '/courses', icon: CarFront },
      { label: 'Course Packages', to: '/packages', icon: Package },
      { label: 'Training Curriculum', to: '/curriculum', icon: ListChecks },
      { label: 'Practical Driving Lessons', to: '/practical-lessons', icon: Gauge },
      { label: 'Theory Classes', to: '/theory-classes', icon: Presentation },
      { label: 'Student Attendance', to: '/attendance', icon: CalendarCheck2 },
      { label: 'Lesson Credit Register', to: '/lesson-credits', icon: Coins },
      { label: 'Student Progress', to: '/student-progress', icon: TrendingUp },
      { label: 'Skill Assessments', to: '/assessments', icon: Award },
      { label: 'Mock Driving Tests', to: '/mock-tests', icon: ClipboardList },
    ],
  },
  {
    title: 'SMART SCHEDULING',
    items: [
      { label: 'Scheduling Command Centre', to: '/scheduling', icon: Cpu },
      { label: 'Practical Lesson Calendar', to: '/scheduling/practical-calendar', icon: CalendarDays },
      { label: 'Instructor Schedule', to: '/scheduling/instructors', icon: UserCog },
      { label: 'Vehicle Schedule', to: '/scheduling/vehicles', icon: Car },
      { label: 'Batch Timetable', to: '/scheduling/batches', icon: Table2 },
      { label: 'Instructor Availability', to: '/scheduling/instructor-availability', icon: Clock },
      { label: 'Vehicle Availability', to: '/scheduling/vehicle-availability', icon: Wrench },
      { label: 'Rescheduling Requests', to: '/rescheduling', icon: RefreshCw, badgeKey: 'reschedules' },
      { label: 'Waiting List', to: '/waiting-list', icon: Hourglass, badgeKey: 'waitlist' },
      { label: 'Schedule Conflicts', to: '/scheduling/conflicts', icon: AlertTriangle, badgeKey: 'conflicts' },
    ],
  },
  {
    title: 'INSTRUCTORS',
    items: [
      { label: 'Instructor Directory', to: '/instructors', icon: UserCheck },
      { label: 'Instructor Assignments', to: '/instructors/assignments', icon: GitBranch },
      { label: 'Instructor Workload', to: '/instructors/workload', icon: BarChart3 },
      { label: 'Instructor Attendance', to: '/instructors/attendance', icon: CalendarCheck2 },
      { label: 'Instructor Performance', to: '/instructors/performance', icon: TrendingUp },
      { label: 'Instructor Payments', to: '/instructors/payments', icon: BadgeIndianRupee, requiredPermission: 'financial_reports' },
    ],
  },
  {
    title: 'TRAINING VEHICLES',
    items: [
      { label: 'Vehicle Fleet', to: '/vehicles', icon: CarFront },
      { label: 'Vehicle Allocation', to: '/vehicles/allocation', icon: Route },
      { label: 'Vehicle Usage Log', to: '/vehicles/usage', icon: History },
      { label: 'Vehicle Maintenance', to: '/vehicles/maintenance', icon: Wrench },
      { label: 'Vehicle Documentation', to: '/vehicles/documents', icon: FileCheck2 },
      { label: 'Fuel Records', to: '/vehicles/fuel', icon: Fuel },
      { label: 'Vehicle Expenses', to: '/vehicles/expenses', icon: ReceiptIndianRupee },
    ],
  },
  {
    title: 'LICENCE COORDINATION',
    items: [
      { label: 'Learner Licence Records', to: '/licence/learner', icon: IdCard },
      { label: 'Driving Licence Coordination', to: '/licence/driving', icon: ShieldCheck },
      { label: 'Student Documentation Checklist', to: '/licence/checklist', icon: CheckSquare },
      { label: 'Driving-Test Appointments', to: '/licence/appointments', icon: CalendarClock },
      { label: 'Demonstration Test Results', to: '/licence/results', icon: ClipboardCheck },
      { label: 'Course Completion Records', to: '/licence/completions', icon: GraduationCap },
    ],
  },
  {
    title: 'FEES & FINANCE',
    items: [
      { label: 'Fee Structure', to: '/finance/fee-structure', icon: Wallet },
      { label: 'Student Fee Register', to: '/finance/fees', icon: CreditCard },
      { label: 'Instalment Plans', to: '/finance/instalments', icon: Calendar },
      { label: 'Fee Collection', to: '/finance/collection', icon: BadgeIndianRupee },
      { label: 'Outstanding Fees', to: '/finance/outstanding', icon: AlertCircle, badgeKey: 'overdue' },
      { label: 'Discounts & Scholarships', to: '/finance/discounts', icon: Percent },
      { label: 'Refunds', to: '/finance/refunds', icon: RotateCcw },
      { label: 'Expenses', to: '/finance/expenses', icon: ReceiptIndianRupee },
      { label: 'Cash Counter', to: '/finance/cash-counter', icon: Banknote },
      { label: 'Daily Daybook', to: '/finance/daybook', icon: BookText },
    ],
  },
  {
    title: 'REPORTS',
    items: [
      { label: 'Student Reports', to: '/reports/students', icon: FileBarChart },
      { label: 'Admission Reports', to: '/reports/admissions', icon: FileBarChart },
      { label: 'Training Reports', to: '/reports/training', icon: FileBarChart },
      { label: 'Attendance Reports', to: '/reports/attendance', icon: FileBarChart },
      { label: 'Scheduling Reports', to: '/reports/scheduling', icon: FileBarChart },
      { label: 'Instructor Reports', to: '/reports/instructors', icon: FileBarChart },
      { label: 'Vehicle Reports', to: '/reports/vehicles', icon: FileBarChart },
      { label: 'Fee Collection Reports', to: '/reports/fees', icon: FileBarChart },
      { label: 'Licence Coordination Reports', to: '/reports/licence', icon: FileBarChart },
      { label: 'Branch Performance', to: '/reports/branches', icon: FileBarChart },
      { label: 'Financial Summary', to: '/reports/financial-summary', icon: FileBarChart },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      { label: 'Branch Management', to: '/admin/branches', icon: Building2 },
      { label: 'Staff Management', to: '/admin/staff', icon: Users },
      { label: 'Roles & Permissions', to: '/admin/roles', icon: ShieldCheck },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
      { label: 'Activity History', to: '/admin/activity', icon: History },
      { label: 'Data Import & Export', to: '/admin/import-export', icon: ArrowLeftRight },
      { label: 'Backup & Restore', to: '/admin/backup', icon: DatabaseBackup },
    ],
  },
];

export function findNavLabel(pathname: string): { section: string; label: string } {
  for (const section of NAV_SECTIONS) {
    for (const item of section.items) {
      if (item.to === pathname) {
        return { section: section.title, label: item.label };
      }
    }
  }
  if (pathname.startsWith('/students/')) return { section: 'ADMISSIONS & STUDENTS', label: 'Student Profile' };
  if (pathname.startsWith('/vehicles/') && pathname !== '/vehicles/allocation' && pathname !== '/vehicles/usage' && pathname !== '/vehicles/maintenance' && pathname !== '/vehicles/documents' && pathname !== '/vehicles/fuel' && pathname !== '/vehicles/expenses') {
    return { section: 'TRAINING VEHICLES', label: 'Vehicle Detail Workspace' };
  }
  if (pathname.startsWith('/instructors/')) return { section: 'INSTRUCTORS', label: 'Instructor Profile' };
  if (pathname.startsWith('/student-portal')) return { section: 'DEMONSTRATION', label: 'Student Demonstration View' };
  return { section: 'OVERVIEW', label: 'Dashboard' };
}
