import { ROLE_DEFINITIONS, ALL_PERMISSIONS } from '@/config/roles';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/stores/useAppStore';
import { Check, Minus } from 'lucide-react';

export function RolesPermissionsPage() {
  const { currentRole, setCurrentRole } = useAppStore();
  const roles = Object.values(ROLE_DEFINITIONS);

  return (
    <div>
      <PageHeader
        title="Roles & Simulated Permissions"
        description="Local role restrictions demonstrate operational workflows across owner, manager, scheduler, instructor, fleet and accountant roles. Not production security."
        badge={<StatusBadge label={`Active: ${ROLE_DEFINITIONS[currentRole].shortLabel}`} tone="teal" />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 mb-5">
        {roles.map((r) => (
          <button
            key={r.id}
            onClick={() => setCurrentRole(r.id)}
            className={`card-surface p-3.5 text-left transition-all cursor-pointer ${currentRole === r.id ? 'border-[#087F8C] ring-1 ring-[#087F8C]' : 'hover:border-[#087F8C]/40'}`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-[14px]">{r.name}</span>
              {currentRole === r.id && <StatusBadge label="Active" tone="green" />}
            </div>
            <p className="mt-1 text-[11.5px] text-[var(--text-secondary)]">{r.description}</p>
          </button>
        ))}
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left border-collapse text-[12px]">
          <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-color)]">
            <tr>
              <th className="px-3.5 py-2.5 font-semibold text-[var(--text-secondary)]">Permission</th>
              {roles.slice(0, 8).map((r) => (
                <th key={r.id} className="px-2 py-2.5 text-center font-semibold text-[var(--text-secondary)] whitespace-nowrap">{r.shortLabel}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-color)]">
            {ALL_PERMISSIONS.map((perm) => (
              <tr key={perm.key}>
                <td className="px-3.5 py-2 font-medium">{perm.label}</td>
                {roles.slice(0, 8).map((r) => (
                  <td key={r.id} className="px-2 py-2 text-center">
                    {r.permissions.includes(perm.key) ? (
                      <Check className="h-3.5 w-3.5 text-[#23834F] mx-auto" />
                    ) : (
                      <Minus className="h-3.5 w-3.5 text-[var(--text-muted)]/50 mx-auto" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
