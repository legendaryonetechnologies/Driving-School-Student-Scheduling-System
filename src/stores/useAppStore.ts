import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RoleId } from '@/config/roles';

export type ThemeMode = 'light' | 'dark' | 'system';

interface AppPreferencesState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  selectedBranchId: string; // 'all' or branch.id
  currentRole: RoleId;
  simulatedStudentId: string;
  simulatedInstructorId: string;
  calendarView: 'day' | 'week' | 'month' | 'instructor' | 'vehicle' | 'agenda';
  tableDensity: 'compact' | 'comfortable';
  recentSearches: string[];
  setTheme: (theme: ThemeMode) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setSelectedBranchId: (branchId: string) => void;
  setCurrentRole: (role: RoleId) => void;
  setSimulatedStudentId: (id: string) => void;
  setSimulatedInstructorId: (id: string) => void;
  setCalendarView: (view: AppPreferencesState['calendarView']) => void;
  setTableDensity: (density: 'compact' | 'comfortable') => void;
  addRecentSearch: (query: string) => void;
}

export const useAppStore = create<AppPreferencesState>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarCollapsed: false,
      selectedBranchId: 'all',
      currentRole: 'admin',
      simulatedStudentId: '',
      simulatedInstructorId: '',
      calendarView: 'instructor',
      tableDensity: 'compact',
      recentSearches: [],
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setSelectedBranchId: (selectedBranchId) => set({ selectedBranchId }),
      setCurrentRole: (currentRole) => set({ currentRole }),
      setSimulatedStudentId: (simulatedStudentId) => set({ simulatedStudentId }),
      setSimulatedInstructorId: (simulatedInstructorId) => set({ simulatedInstructorId }),
      setCalendarView: (calendarView) => set({ calendarView }),
      setTableDensity: (tableDensity) => set({ tableDensity }),
      addRecentSearch: (query) =>
        set((s) => {
          const clean = query.trim();
          if (!clean) return s;
          const next = [clean, ...s.recentSearches.filter((q) => q !== clean)].slice(0, 6);
          return { recentSearches: next };
        }),
    }),
    {
      name: 'leo-driveacademy-prefs-v1',
    }
  )
);
