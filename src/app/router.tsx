import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/app/layouts/AppLayout';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { DailyOperationsPage } from '@/features/daily-operations/DailyOperationsPage';
import { MasterCalendarPage } from '@/features/master-calendar/MasterCalendarPage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { EnquiriesPage } from '@/features/enquiries/EnquiriesPage';
import { AdmissionsPage } from '@/features/admissions/AdmissionsPage';
import { StudentsPage } from '@/features/students/StudentsPage';
import { StudentDetailPage } from '@/features/students/StudentDetailPage';
import { PracticalLessonsPage } from '@/features/practical-lessons/PracticalLessonsPage';
import { SchedulingCommandCentrePage } from '@/features/scheduling-command-centre/SchedulingCommandCentrePage';
import { VehiclesPage } from '@/features/vehicles/VehiclesPage';
import { VehicleDetailPage } from '@/features/vehicles/VehicleDetailPage';
import { FeeCollectionPage } from '@/features/finance/FeeCollectionPage';
import { SettingsPage } from '@/features/admin/SettingsPage';
import { BackupRestorePage } from '@/features/admin/BackupRestorePage';
import { RolesPermissionsPage } from '@/features/admin/RolesPermissionsPage';
import { StudentPortalPage } from '@/features/student-portal/StudentPortalPage';
import {
  EnrolmentsView,
  BatchesView,
  StudentDocumentsView,
  FollowUpsView,
  CoursesView,
  PackagesView,
  CurriculumView,
  TheoryClassesView,
  AttendanceView,
  LessonCreditsView,
  StudentProgressView,
  AssessmentsView,
  MockTestsView,
  ReschedulingView,
  WaitingListView,
  InstructorsView,
  InstructorWorkloadView,
  InstructorAttendanceView,
  InstructorPaymentsView,
  AvailabilityExceptionsView,
  VehicleMaintenanceView,
  VehicleUsageView,
  VehicleDocumentsView,
  FuelRecordsView,
  LearnerLicenceView,
  DrivingLicenceView,
  TestAppointmentsView,
  CourseCompletionsView,
  FeeStructureView,
  InstalmentsView,
  OutstandingFeesView,
  RefundsView,
  ExpensesView,
  CashCounterView,
  FinancialSummaryReportView,
  BranchesView,
  StaffView,
  ActivityHistoryView,
} from '@/app/moduleViews';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          {/* Overview */}
          <Route index element={<DashboardPage />} />
          <Route path="/daily-operations" element={<DailyOperationsPage />} />
          <Route path="/calendar" element={<MasterCalendarPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/student-portal" element={<StudentPortalPage />} />

          {/* Admissions & Students */}
          <Route path="/enquiries" element={<EnquiriesPage />} />
          <Route path="/admissions" element={<AdmissionsPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/students/:id" element={<StudentDetailPage />} />
          <Route path="/enrolments" element={<EnrolmentsView />} />
          <Route path="/batches" element={<BatchesView />} />
          <Route path="/student-documents" element={<StudentDocumentsView />} />
          <Route path="/follow-ups" element={<FollowUpsView />} />

          {/* Courses & Training */}
          <Route path="/courses" element={<CoursesView />} />
          <Route path="/packages" element={<PackagesView />} />
          <Route path="/curriculum" element={<CurriculumView />} />
          <Route path="/practical-lessons" element={<PracticalLessonsPage />} />
          <Route path="/theory-classes" element={<TheoryClassesView />} />
          <Route path="/attendance" element={<AttendanceView />} />
          <Route path="/lesson-credits" element={<LessonCreditsView />} />
          <Route path="/student-progress" element={<StudentProgressView />} />
          <Route path="/assessments" element={<AssessmentsView />} />
          <Route path="/mock-tests" element={<MockTestsView />} />

          {/* Smart Scheduling */}
          <Route path="/scheduling" element={<SchedulingCommandCentrePage />} />
          <Route path="/scheduling/practical-calendar" element={<MasterCalendarPage />} />
          <Route path="/scheduling/instructors" element={<MasterCalendarPage />} />
          <Route path="/scheduling/vehicles" element={<MasterCalendarPage />} />
          <Route path="/scheduling/batches" element={<BatchesView />} />
          <Route path="/scheduling/instructor-availability" element={<AvailabilityExceptionsView />} />
          <Route path="/scheduling/vehicle-availability" element={<VehicleMaintenanceView />} />
          <Route path="/rescheduling" element={<ReschedulingView />} />
          <Route path="/waiting-list" element={<WaitingListView />} />
          <Route path="/scheduling/conflicts" element={<SchedulingCommandCentrePage />} />

          {/* Instructors */}
          <Route path="/instructors" element={<InstructorsView />} />
          <Route path="/instructors/assignments" element={<InstructorsView />} />
          <Route path="/instructors/workload" element={<InstructorWorkloadView />} />
          <Route path="/instructors/attendance" element={<InstructorAttendanceView />} />
          <Route path="/instructors/performance" element={<InstructorWorkloadView />} />
          <Route path="/instructors/payments" element={<InstructorPaymentsView />} />

          {/* Training Vehicles */}
          <Route path="/vehicles" element={<VehiclesPage />} />
          <Route path="/vehicles/allocation" element={<MasterCalendarPage />} />
          <Route path="/vehicles/usage" element={<VehicleUsageView />} />
          <Route path="/vehicles/maintenance" element={<VehicleMaintenanceView />} />
          <Route path="/vehicles/documents" element={<VehicleDocumentsView />} />
          <Route path="/vehicles/fuel" element={<FuelRecordsView />} />
          <Route path="/vehicles/expenses" element={<ExpensesView />} />
          <Route path="/vehicles/:id" element={<VehicleDetailPage />} />

          {/* Licence Coordination */}
          <Route path="/licence/learner" element={<LearnerLicenceView />} />
          <Route path="/licence/driving" element={<DrivingLicenceView />} />
          <Route path="/licence/checklist" element={<StudentDocumentsView />} />
          <Route path="/licence/appointments" element={<TestAppointmentsView />} />
          <Route path="/licence/results" element={<TestAppointmentsView />} />
          <Route path="/licence/completions" element={<CourseCompletionsView />} />

          {/* Fees & Finance */}
          <Route path="/finance/fee-structure" element={<FeeStructureView />} />
          <Route path="/finance/fees" element={<FeeCollectionPage />} />
          <Route path="/finance/instalments" element={<InstalmentsView />} />
          <Route path="/finance/collection" element={<FeeCollectionPage />} />
          <Route path="/finance/outstanding" element={<OutstandingFeesView />} />
          <Route path="/finance/discounts" element={<FeeCollectionPage />} />
          <Route path="/finance/refunds" element={<RefundsView />} />
          <Route path="/finance/expenses" element={<ExpensesView />} />
          <Route path="/finance/cash-counter" element={<CashCounterView />} />
          <Route path="/finance/daybook" element={<FinancialSummaryReportView />} />

          {/* Reports */}
          <Route path="/reports/students" element={<StudentsPage />} />
          <Route path="/reports/admissions" element={<EnquiriesPage />} />
          <Route path="/reports/training" element={<PracticalLessonsPage />} />
          <Route path="/reports/attendance" element={<AttendanceView />} />
          <Route path="/reports/scheduling" element={<SchedulingCommandCentrePage />} />
          <Route path="/reports/instructors" element={<InstructorWorkloadView />} />
          <Route path="/reports/vehicles" element={<VehicleUsageView />} />
          <Route path="/reports/fees" element={<FeeCollectionPage />} />
          <Route path="/reports/licence" element={<DrivingLicenceView />} />
          <Route path="/reports/branches" element={<BranchesView />} />
          <Route path="/reports/financial-summary" element={<FinancialSummaryReportView />} />

          {/* Administration */}
          <Route path="/admin/branches" element={<BranchesView />} />
          <Route path="/admin/staff" element={<StaffView />} />
          <Route path="/admin/roles" element={<RolesPermissionsPage />} />
          <Route path="/admin/settings" element={<SettingsPage />} />
          <Route path="/admin/activity" element={<ActivityHistoryView />} />
          <Route path="/admin/import-export" element={<BackupRestorePage />} />
          <Route path="/admin/backup" element={<BackupRestorePage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
