import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Users, UserCheck, CarFront, BookOpen, Calendar, Layers } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/database/db';
import { NAV_SECTIONS } from '@/config/navigation';
import { useAppStore } from '@/stores/useAppStore';

interface CommandSearchProps {
  open: boolean;
  onClose: () => void;
}

interface SearchHit {
  id: string;
  group: string;
  label: string;
  sublabel?: string;
  to: string;
  icon: React.ReactNode;
}

export function CommandSearch({ open, onClose }: CommandSearchProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const branchId = useAppStore((s) => s.selectedBranchId);
  const addRecentSearch = useAppStore((s) => s.addRecentSearch);

  const students = useLiveQuery(() => db.students.toArray(), []) ?? [];
  const instructors = useLiveQuery(() => db.instructors.toArray(), []) ?? [];
  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  const courses = useLiveQuery(() => db.courses.toArray(), []) ?? [];
  const lessons = useLiveQuery(() => db.practicalLessons.limit(80).toArray(), []) ?? [];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  const results = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    const hits: SearchHit[] = [];

    // Pages
    for (const sec of NAV_SECTIONS) {
      for (const item of sec.items) {
        if (!q || item.label.toLowerCase().includes(q) || sec.title.toLowerCase().includes(q)) {
          hits.push({
            id: `nav-${item.to}`,
            group: 'Pages',
            label: item.label,
            sublabel: sec.title,
            to: item.to,
            icon: <Layers className="h-3.5 w-3.5" />,
          });
        }
      }
    }

    if (q.length >= 2) {
      students
        .filter(
          (s) =>
            (branchId === 'all' || s.branchId === branchId) &&
            (s.name.toLowerCase().includes(q) ||
              s.studentId.toLowerCase().includes(q) ||
              s.admissionNo.toLowerCase().includes(q))
        )
        .slice(0, 6)
        .forEach((s) =>
          hits.push({
            id: `stu-${s.id}`,
            group: 'Students',
            label: s.name,
            sublabel: `${s.studentId} · ${s.status}`,
            to: `/students/${s.id}`,
            icon: <Users className="h-3.5 w-3.5" />,
          })
        );

      instructors
        .filter(
          (i) =>
            (branchId === 'all' || i.branchId === branchId) &&
            (i.name.toLowerCase().includes(q) || i.instructorCode.toLowerCase().includes(q))
        )
        .slice(0, 4)
        .forEach((i) =>
          hits.push({
            id: `ins-${i.id}`,
            group: 'Instructors',
            label: i.name,
            sublabel: `${i.instructorCode} · ${i.specialisation}`,
            to: `/instructors`,
            icon: <UserCheck className="h-3.5 w-3.5" />,
          })
        );

      vehicles
        .filter(
          (v) =>
            (branchId === 'all' || v.branchId === branchId) &&
            (v.vehicleCode.toLowerCase().includes(q) ||
              v.nickname.toLowerCase().includes(q) ||
              v.model.toLowerCase().includes(q))
        )
        .slice(0, 4)
        .forEach((v) =>
          hits.push({
            id: `veh-${v.id}`,
            group: 'Vehicles',
            label: `${v.vehicleCode} — ${v.nickname}`,
            sublabel: `${v.category} · ${v.status}`,
            to: `/vehicles/${v.id}`,
            icon: <CarFront className="h-3.5 w-3.5" />,
          })
        );

      courses
        .filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((c) =>
          hits.push({
            id: `crs-${c.id}`,
            group: 'Courses',
            label: c.name,
            sublabel: `${c.code} · ${c.vehicleCategory}`,
            to: `/courses`,
            icon: <BookOpen className="h-3.5 w-3.5" />,
          })
        );

      lessons
        .filter((l) => l.lessonRef.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((l) =>
          hits.push({
            id: `lsn-${l.id}`,
            group: 'Lessons',
            label: l.lessonRef,
            sublabel: `${l.date} ${l.startTime} · ${l.status}`,
            to: `/practical-lessons`,
            icon: <Calendar className="h-3.5 w-3.5" />,
          })
        );
    }

    return hits.slice(0, 18);
  }, [query, students, instructors, vehicles, courses, lessons, branchId]);

  if (!open) return null;

  const grouped = results.reduce<Record<string, SearchHit[]>>((acc, hit) => {
    (acc[hit.group] ??= []).push(hit);
    return acc;
  }, {});

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0d1822]/60 pt-[10vh] px-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border-color)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students, IDs, vehicles, instructors, lessons or pages..."
            className="w-full bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="rounded border border-[var(--border-color)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
            ESC
          </kbd>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-[var(--text-muted)]">
              No matching records or pages found.
            </p>
          ) : (
            Object.entries(grouped).map(([group, hits]) => (
              <div key={group} className="mb-2">
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {group}
                </div>
                {hits.map((hit) => (
                  <button
                    key={hit.id}
                    onClick={() => {
                      if (query.trim()) addRecentSearch(query.trim());
                      navigate(hit.to);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[#087F8C] dark:text-[#70D6DC] shrink-0">{hit.icon}</span>
                      <div className="min-w-0">
                        <div className="font-medium text-[var(--text-primary)] truncate">{hit.label}</div>
                        {hit.sublabel && (
                          <div className="text-[11px] text-[var(--text-muted)] truncate">{hit.sublabel}</div>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
