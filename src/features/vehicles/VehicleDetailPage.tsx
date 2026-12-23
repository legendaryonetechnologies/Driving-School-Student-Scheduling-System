import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Fuel, Gauge, Wrench } from 'lucide-react';
import { db } from '@/database/db';
import { computeVehicleMetrics } from '@/domain/progress/metrics';
import { PageHeader, KpiCard } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn, formatDate, formatINR, formatTime } from '@/lib/utils';

const TABS = ['Overview', 'Upcoming Lessons', 'Maintenance', 'Fuel Records', 'Usage History'] as const;

export function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');

  const vehicle = useLiveQuery(() => (id ? db.vehicles.get(id) : undefined), [id]);
  const lessons = useLiveQuery(() => (id ? db.practicalLessons.where('vehicleId').equals(id).toArray() : []), [id]) ?? [];
  const maintenance = useLiveQuery(() => (id ? db.vehicleMaintenance.where('vehicleId').equals(id).toArray() : []), [id]) ?? [];
  const fuel = useLiveQuery(() => (id ? db.fuelRecords.where('vehicleId').equals(id).toArray() : []), [id]) ?? [];
  const usage = useLiveQuery(() => (id ? db.vehicleUsage.where('vehicleId').equals(id).toArray() : []), [id]) ?? [];

  if (!vehicle) {
    return (
      <div className="card-surface p-8 text-center">
        <p className="text-[var(--text-secondary)]">Vehicle not found.</p>
        <Link to="/vehicles" className="mt-3 inline-block text-[#087F8C] hover:underline">Back to Vehicle Fleet</Link>
      </div>
    );
  }

  const metrics = computeVehicleMetrics(vehicle, lessons, usage);
  const fuelCost = fuel.reduce((s, f) => s + f.totalAmountPaise, 0);
  const maintCost = maintenance.reduce((s, m) => s + (m.actualCostPaise || m.estimatedCostPaise), 0);

  return (
    <div>
      <Link to="/vehicles" className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)] hover:text-[#087F8C] mb-2">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Fleet
      </Link>
      <PageHeader
        title={`${vehicle.vehicleCode} — ${vehicle.nickname}`}
        description={`${vehicle.brand} ${vehicle.model} (${vehicle.year}) · ${vehicle.category} · ${vehicle.transmission} · Demo Reg: ${vehicle.registrationRef}`}
        badge={<StatusBadge label={vehicle.status} />}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <KpiCard label="Completed Training Hrs" value={`${metrics.completedHours}h`} sublabel={`${metrics.lessonCount} total lessons`} icon={<Gauge className="h-4 w-4" />} accent="teal" />
        <KpiCard label="Recorded Distance" value={`${metrics.totalDistanceKm} km`} sublabel={`Odometer ${vehicle.odometerKm.toLocaleString('en-IN')} km`} icon={<Gauge className="h-4 w-4" />} accent="navy" />
        <KpiCard label="Fuel / Charging Spend" value={formatINR(fuelCost)} sublabel={`${fuel.length} entries`} icon={<Fuel className="h-4 w-4" />} accent="amber" />
        <KpiCard label="Maintenance Spend" value={formatINR(maintCost)} sublabel={`${maintenance.length} service records`} icon={<Wrench className="h-4 w-4" />} accent="red" />
      </div>

      <div className="flex items-center gap-1 border-b border-[var(--border-color)] mb-4 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-3.5 py-2 text-[13px] font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer',
              tab === t ? 'border-[#087F8C] text-[#087F8C] dark:text-[#70D6DC]' : 'border-transparent text-[var(--text-secondary)]'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="card-surface p-4">
        {tab === 'Overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {vehicle.imageUrl && (
              <img src={vehicle.imageUrl} alt={vehicle.nickname} className="rounded-lg h-44 w-full object-cover" />
            )}
            <div className="md:col-span-2 grid grid-cols-2 gap-3 text-[13px]">
              <div><div className="text-[11px] text-[var(--text-muted)]">Ownership</div><div>{vehicle.ownership}</div></div>
              <div><div className="text-[11px] text-[var(--text-muted)]">Fuel Type</div><div>{vehicle.fuelType}</div></div>
              <div><div className="text-[11px] text-[var(--text-muted)]">Dual-Control Fitted</div><div>{vehicle.dualControlFitted ? 'Yes' : 'No'}</div></div>
              <div><div className="text-[11px] text-[var(--text-muted)]">Insurance Expiry (Demo)</div><div>{formatDate(vehicle.insuranceExpiry)}</div></div>
              <div><div className="text-[11px] text-[var(--text-muted)]">Next Service Date</div><div>{formatDate(vehicle.nextServiceDate)}</div></div>
              <div><div className="text-[11px] text-[var(--text-muted)]">Next Service Odometer</div><div className="font-mono">{vehicle.nextServiceKm.toLocaleString('en-IN')} km</div></div>
            </div>
          </div>
        )}
        {tab === 'Upcoming Lessons' && (
          <div className="space-y-2">
            {lessons.filter((l) => l.status !== 'Completed' && l.status !== 'Cancelled').map((l) => (
              <div key={l.id} className="flex justify-between items-center border-b border-[var(--border-color)] py-2 text-[13px]">
                <span><span className="font-mono">{l.lessonRef}</span> · {formatDate(l.date)} {formatTime(l.startTime)}</span>
                <StatusBadge label={l.status} />
              </div>
            ))}
          </div>
        )}
        {tab === 'Maintenance' && (
          <div className="space-y-2">
            {maintenance.map((m) => (
              <div key={m.id} className="flex flex-wrap justify-between items-center border-b border-[var(--border-color)] py-2 text-[13px]">
                <div><span className="font-mono font-semibold">{m.maintenanceRef}</span> · {m.category} — {m.description}</div>
                <StatusBadge label={m.status} />
              </div>
            ))}
          </div>
        )}
        {tab === 'Fuel Records' && (
          <div className="space-y-2">
            {fuel.map((f) => (
              <div key={f.id} className="flex justify-between border-b border-[var(--border-color)] py-2 text-[13px]">
                <span>{formatDate(f.date)} · {f.quantity} {f.unit} ({f.fuelType})</span>
                <span className="font-semibold tabular-nums">{formatINR(f.totalAmountPaise)}</span>
              </div>
            ))}
          </div>
        )}
        {tab === 'Usage History' && (
          <div className="space-y-2">
            {usage.slice(0, 20).map((u) => (
              <div key={u.id} className="flex justify-between border-b border-[var(--border-color)] py-2 text-[13px]">
                <span>{formatDate(u.date)} · {u.purpose}</span>
                <span className="font-mono">{u.distanceKm} km</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
