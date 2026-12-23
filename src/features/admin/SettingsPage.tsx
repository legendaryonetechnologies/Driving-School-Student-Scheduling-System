import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { db, DEFAULT_SETTINGS, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import type { AppSettings } from '@/types/models';

export function SettingsPage() {
  const stored = useLiveQuery(() => db.settings.get('default'), []);
  const { theme, setTheme, tableDensity, setTableDensity } = useAppStore();
  const [form, setForm] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    if (stored) setForm(stored);
  }, [stored]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.settings.put(form);
    await logActivity({
      user: 'Simulated Admin',
      role: 'Administrator',
      module: 'Settings',
      action: 'Settings Updated',
      recordRef: 'SETTINGS',
      summary: `Updated scheduling buffer (${form.turnaroundBufferMin}m), slot duration (${form.standardSlotMin}m) and business preferences.`,
    });
    toast.success('Application settings saved locally.');
  };

  return (
    <div>
      <PageHeader
        title="System Settings"
        description="Configure business defaults, scheduling buffers, lesson-credit policies, appearance and demonstration tax rules. All settings persist in IndexedDB."
      />

      <form onSubmit={handleSave} className="space-y-4 max-w-3xl">
        <div className="card-surface p-5 space-y-4">
          <h2 className="font-display text-[15px] font-bold">Business & Scheduling Policy</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium mb-1">School Name</label>
              <input value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Receipt Prefix</label>
              <input value={form.receiptPrefix} onChange={(e) => setForm({ ...form, receiptPrefix: e.target.value })} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Standard Lesson Duration (min)</label>
              <input type="number" min={30} max={120} value={form.standardSlotMin} onChange={(e) => setForm({ ...form, standardSlotMin: Number(e.target.value) })} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Turnaround Buffer (min)</label>
              <input type="number" min={0} max={60} value={form.turnaroundBufferMin} onChange={(e) => setForm({ ...form, turnaroundBufferMin: Number(e.target.value) })} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Default Open Time</label>
              <input type="time" value={form.defaultOpenTime} onChange={(e) => setForm({ ...form, defaultOpenTime: e.target.value })} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Default Close Time</label>
              <input type="time" value={form.defaultCloseTime} onChange={(e) => setForm({ ...form, defaultCloseTime: e.target.value })} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Discount Approval Threshold (%)</label>
              <input type="number" min={0} max={50} value={form.discountApprovalThresholdPct} onChange={(e) => setForm({ ...form, discountApprovalThresholdPct: Number(e.target.value) })} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]" />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input id="noshow" type="checkbox" checked={form.noShowConsumesCredit} onChange={(e) => setForm({ ...form, noShowConsumesCredit: e.target.checked })} />
              <label htmlFor="noshow" className="text-[12.5px]">No-show consumes lesson credit</label>
            </div>
          </div>
        </div>

        <div className="card-surface p-5 space-y-4">
          <h2 className="font-display text-[15px] font-bold">Appearance Preferences</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium mb-1">Theme Mode</label>
              <select value={theme} onChange={(e) => setTheme(e.target.value as any)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                <option value="light">Light Theme</option>
                <option value="dark">Dark Theme</option>
                <option value="system">System Preference</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium mb-1">Data Table Density</label>
              <select value={tableDensity} onChange={(e) => setTableDensity(e.target.value as any)} className="h-9.5 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px]">
                <option value="compact">Compact</option>
                <option value="comfortable">Comfortable</option>
              </select>
            </div>
          </div>
        </div>

        <Button type="submit">
          <Save className="h-4 w-4" /> Save Settings
        </Button>
      </form>
    </div>
  );
}
