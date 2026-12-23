import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { CarFront, Wrench, Gauge } from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader, KpiCard } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/lib/utils';

export function VehiclesPage() {
  const navigate = useNavigate();
  const branchId = useAppStore((s) => s.selectedBranchId);
  const [catFilter, setCatFilter] = useState('All');

  const vehicles = useLiveQuery(() => db.vehicles.toArray(), []) ?? [];
  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const brMap = useMemo(() => new Map(branches.map((b) => [b.id, b])), [branches]);

  const filtered = useMemo(
    () =>
      vehicles.filter(
        (v) => (branchId === 'all' || v.branchId === branchId) && (catFilter === 'All' || v.category === catFilter)
      ),
    [vehicles, branchId, catFilter]
  );

  const avail = filtered.filter((v) => v.status === 'Available' || v.status === 'Scheduled' || v.status === 'In Training').length;
  const maint = filtered.filter((v) => v.status === 'Under Maintenance' || v.status === 'Temporarily Unavailable').length;

  return (
    <div>
      <PageHeader
        title="Training Vehicle Fleet"
        description="Manage dual-control manual cars, automatics, EVs, two-wheelers and commercial demonstration vehicles. Click a vehicle for full workspace."
        actions={
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="h-9 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-3 text-[13px]"
          >
            <option value="All">All Categories</option>
            <option value="Manual Car">Manual Car</option>
            <option value="Automatic Car">Automatic Car</option>
            <option value="Two-Wheeler">Two-Wheeler</option>
            <option value="Electric Car">Electric Car</option>
            <option value="Commercial Vehicle">Commercial Vehicle</option>
          </select>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 mb-5">
        <KpiCard label="Total Fleet" value={filtered.length} icon={<CarFront className="h-4 w-4" />} accent="navy" />
        <KpiCard label="Ready for Scheduling" value={avail} icon={<Gauge className="h-4 w-4" />} accent="green" />
        <KpiCard label="Maintenance / Blocked" value={maint} icon={<Wrench className="h-4 w-4" />} accent="amber" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {filtered.map((v) => (
          <button
            key={v.id}
            onClick={() => navigate(`/vehicles/${v.id}`)}
            className={cn(
              'card-surface overflow-hidden text-left transition-all hover:border-[#087F8C]/60 hover:shadow-md cursor-pointer flex flex-col'
            )}
          >
            <div className="relative h-36 w-full bg-[var(--bg-surface)] overflow-hidden">
              {v.imageUrl && (
                <img
                  src={v.imageUrl}
                  alt={v.nickname}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute top-2 right-2">
                <StatusBadge label={v.status} className="bg-white/90 dark:bg-[#1B2A36]/90 backdrop-blur-xs" />
              </div>
              <div className="absolute bottom-2 left-2 rounded bg-[#172B3C]/85 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                {v.vehicleCode}
              </div>
            </div>
            <div className="p-3.5 flex-1 flex flex-col">
              <div className="font-display font-bold text-[15px] text-[var(--text-primary)]">{v.nickname}</div>
              <div className="text-[12px] text-[var(--text-secondary)]">{v.brand} {v.model} ({v.year})</div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10.5px]">
                <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 font-medium">{v.category}</span>
                <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 font-medium">{v.transmission}</span>
                <span className="rounded bg-[var(--bg-surface)] px-2 py-0.5 font-medium">{v.fuelType}</span>
              </div>
              <div className="mt-auto pt-3 flex items-center justify-between text-[11.5px] text-[var(--text-muted)] border-t border-[var(--border-color)]">
                <span>{brMap.get(v.branchId)?.city ?? '—'}</span>
                <span className="font-mono">{v.odometerKm.toLocaleString('en-IN')} km</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
