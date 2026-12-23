import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  X,
  Building2,
  ShieldAlert,
  CalendarPlus,
} from 'lucide-react';
import { db } from '@/database/db';
import { NAV_SECTIONS, findNavLabel } from '@/config/navigation';
import { ROLE_DEFINITIONS, type RoleId } from '@/config/roles';
import { useAppStore } from '@/stores/useAppStore';
import { BrandLogo, DeveloperCredit } from '@/components/branding/BrandLogo';
import { CommandSearch } from '@/components/navigation/CommandSearch';
import { QuickLessonModal } from '@/components/scheduling/QuickLessonModal';
import { Button } from '@/components/ui/Button';
import { cn, formatDate, todayISO } from '@/lib/utils';

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickLessonOpen, setQuickLessonOpen] = useState(false);

  const {
    theme,
    setTheme,
    sidebarCollapsed,
    toggleSidebar,
    selectedBranchId,
    setSelectedBranchId,
    currentRole,
    setCurrentRole,
  } = useAppStore();

  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const unreadNotifs = useLiveQuery(
    () => db.notifications.filter((n) => !n.read && !n.dismissed).count(),
    []
  ) ?? 0;
  const pendingReschedules = useLiveQuery(
    () => db.rescheduleRequests.filter((r) => r.status === 'Requested' || r.status === 'Under Review').count(),
    []
  ) ?? 0;
  const waitingCount = useLiveQuery(
    () => db.waitingList.filter((w) => w.status === 'Waiting' || w.status === 'Slot Suggested').count(),
    []
  ) ?? 0;
  const overdueFeesCount = useLiveQuery(
    () => db.studentFees.filter((f) => f.status === 'Overdue').count(),
    []
  ) ?? 0;

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const crumb = findNavLabel(location.pathname);

  const getBadge = (key?: string): number => {
    if (key === 'notifications') return unreadNotifs;
    if (key === 'reschedules') return pendingReschedules;
    if (key === 'waitlist') return waitingCount;
    if (key === 'overdue') return overdueFeesCount;
    return 0;
  };

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => {
    const collapsed = !mobile && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col bg-[var(--bg-sidebar)] text-[var(--text-sidebar)]">
        <div
          className={cn(
            'flex h-15 items-center border-b border-white/10 px-3.5 shrink-0',
            collapsed ? 'justify-center' : 'justify-between'
          )}
        >
          <Link to="/" className="min-w-0">
            <BrandLogo size={collapsed ? 'sm' : 'md'} showText={!collapsed} inverted />
          </Link>
          {mobile && (
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[#D8E6EF] hover:bg-white/10 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto sidebar-scroll px-2.5 py-3 space-y-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <div className="px-2.5 mb-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase text-[#8AA6BA]">
                  {section.title}
                </div>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.to === '/'
                      ? location.pathname === '/'
                      : location.pathname === item.to ||
                        (item.to !== '/scheduling' &&
                          item.to !== '/instructors' &&
                          item.to !== '/vehicles' &&
                          location.pathname.startsWith(item.to + '/'));
                  const badge = getBadge(item.badgeKey);

                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'group flex items-center gap-2.5 rounded-lg px-2.5 py-1.75 text-[12.5px] font-medium transition-colors duration-150',
                        active
                          ? 'bg-[var(--bg-sidebar-active)] text-white shadow-xs'
                          : 'text-[#C8DBE8] hover:bg-white/8 hover:text-white',
                        collapsed && 'justify-center px-0'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          active ? 'text-[#70D6DC]' : 'text-[#8FAFC4] group-hover:text-white'
                        )}
                      />
                      {!collapsed && <span className="truncate flex-1">{item.label}</span>}
                      {!collapsed && badge > 0 && (
                        <span className="ml-auto rounded-full bg-[#D89B38] px-1.5 py-0.2 text-[10px] font-bold text-[#101B25] tabular-nums">
                          {badge > 99 ? '99+' : badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3 shrink-0 space-y-2">
          {!collapsed && (
            <button
              onClick={() => navigate('/student-portal')}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11.5px] font-medium text-[#D8E6EF] hover:bg-white/10 cursor-pointer"
            >
              Student Demo View
            </button>
          )}
          {!collapsed && <DeveloperCredit inverted compact />}
          {!mobile && (
            <button
              onClick={toggleSidebar}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="flex w-full items-center justify-center rounded-lg py-1 text-[#9BB5C6] hover:bg-white/8 hover:text-white cursor-pointer"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen w-full bg-[var(--bg-app)]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'no-print hidden lg:block sticky top-0 h-screen shrink-0 transition-[width] duration-200 border-r border-black/5 z-30',
          sidebarCollapsed ? 'w-[72px]' : 'w-[264px]'
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/55" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-[276px] max-w-[85vw] h-full shadow-2xl">
            <SidebarContent mobile />
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Sticky Header */}
        <header className="no-print sticky top-0 z-20 flex h-15 items-center justify-between gap-2 border-b border-[var(--border-color)] bg-[var(--bg-card)]/95 backdrop-blur-sm px-3 sm:px-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex flex-col min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
                {crumb.section}
              </span>
              <span className="text-[13.5px] font-semibold text-[var(--text-primary)] truncate leading-tight">
                {crumb.label}
              </span>
            </div>
            <div className="sm:hidden">
              <BrandLogo size="sm" showText />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Branch Selector */}
            <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2 h-8.5">
              <Building2 className="h-3.5 w-3.5 text-[#087F8C] shrink-0" />
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                aria-label="Select branch"
                className="bg-transparent text-[12px] font-medium text-[var(--text-primary)] focus:outline-none max-w-[165px] cursor-pointer"
              >
                <option value="all">All Branches</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.city} Centre
                  </option>
                ))}
              </select>
            </div>

            {/* Role Switcher */}
            <select
              value={currentRole}
              onChange={(e) => {
                const role = e.target.value as RoleId;
                setCurrentRole(role);
                if (role === 'student_demo') navigate('/student-portal');
              }}
              aria-label="Simulated role switcher"
              className="hidden xl:block h-8.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
            >
              {Object.values(ROLE_DEFINITIONS).map((r) => (
                <option key={r.id} value={r.id}>
                  Role: {r.shortLabel}
                </option>
              ))}
            </select>

            {/* Business Date */}
            <span className="hidden 2xl:inline-flex items-center rounded-lg bg-[var(--bg-surface)] px-2.5 h-8.5 text-[12px] font-mono text-[var(--text-secondary)]">
              {formatDate(todayISO(), 'dd MMM yyyy')}
            </span>

            {/* Global Search Trigger */}
            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-8.5 items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-2.5 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Global search"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline font-mono text-[10px] rounded border border-[var(--border-color)] px-1">
                ⌘K
              </kbd>
            </button>

            {/* Quick Schedule Button */}
            <Button size="sm" onClick={() => setQuickLessonOpen(true)} className="hidden sm:inline-flex">
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Schedule</span>
            </Button>
            <Button
              size="icon"
              onClick={() => setQuickLessonOpen(true)}
              className="sm:hidden h-8.5 w-8.5"
              aria-label="Quick schedule lesson"
            >
              <Plus className="h-4 w-4" />
            </Button>

            {/* Notifications */}
            <Link
              to="/notifications"
              className="relative flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C84A4A] px-1 text-[9px] font-bold text-white tabular-nums">
                  {unreadNotifs}
                </span>
              )}
            </Link>

            {/* Theme Switcher */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className="flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#E8B867]" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Compact Demonstration Banner */}
        <div className="no-print flex items-center justify-between gap-3 border-b border-[var(--border-color)] bg-[#D89B38]/10 px-4 py-1.5 text-[11px] text-[#7a5212] dark:text-[#f0cd8f]">
          <div className="flex items-center gap-1.5 truncate">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              <strong>Demo Mode:</strong> Fictional local browser data only. Role: {ROLE_DEFINITIONS[currentRole].name}. Not an official licensing platform.
            </span>
          </div>
          <span className="hidden sm:inline shrink-0 font-medium opacity-80">
            Powered by Legendary One
          </span>
        </div>

        {/* Route Outlet */}
        <main className="flex-1 p-3.5 sm:p-5 lg:p-6 max-w-[1680px] w-full mx-auto">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="no-print border-t border-[var(--border-color)] px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
          <span>LEO Driving School &amp; Student Scheduling System · Demonstration Environment</span>
          <DeveloperCredit />
        </footer>
      </div>

      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      <QuickLessonModal open={quickLessonOpen} onOpenChange={setQuickLessonOpen} />
    </div>
  );
}
