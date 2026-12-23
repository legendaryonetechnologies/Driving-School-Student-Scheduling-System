import { useState } from 'react';
import { Download, Upload, RotateCcw, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { db, DB_VERSION } from '@/database/db';
import { ensureSeeded } from '@/database/seed/seedData';
import { triggerDownload } from '@/utils/export';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';

export function BackupRestorePage() {
  const [resetInput, setResetInput] = useState('');
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        schemaVersion: DB_VERSION,
        exportedAt: new Date().toISOString(),
        app: 'LEO DriveAcademy',
        tables: {},
      };
      const tablesData: Record<string, unknown[]> = {};
      for (const table of db.tables) {
        tablesData[table.name] = await table.toArray();
      }
      payload.tables = tablesData;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      triggerDownload(blob, `LEO-DriveAcademy-Backup-${new Date().toISOString().slice(0, 10)}.json`);
      toast.success('Full JSON backup exported.');
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || !parsed.tables || !parsed.schemaVersion) {
        toast.error('Invalid backup file format.');
        return;
      }
      await db.transaction('rw', db.tables, async () => {
        for (const table of db.tables) {
          const rows = parsed.tables[table.name];
          if (Array.isArray(rows)) {
            await table.clear();
            if (rows.length > 0) await table.bulkPut(rows);
          }
        }
      });
      toast.success('Backup restored transactionally!');
    } catch {
      toast.error('Could not parse or restore backup JSON.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleReset = async () => {
    if (resetInput.trim() !== 'RESET') {
      toast.error('Type RESET exactly to confirm.');
      return;
    }
    setBusy(true);
    try {
      await ensureSeeded(true);
      setResetInput('');
      toast.success('Demonstration dataset restored to initial state.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Backup, Restore & Reset"
        description="Export a versioned JSON snapshot of all IndexedDB records, restore validated backups, or reset the demonstration dataset."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 max-w-5xl">
        <div className="card-surface p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-[16px] font-bold">Export JSON Backup</h2>
            <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
              Downloads every table (students, lessons, credits, fleet, finance, settings and activity history) with schema version metadata.
            </p>
          </div>
          <Button onClick={handleExport} disabled={busy}>
            <Download className="h-4 w-4" /> Download Backup
          </Button>
        </div>

        <div className="card-surface p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-[16px] font-bold">Restore Backup</h2>
            <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
              Select a valid LEO DriveAcademy JSON backup. Restoration executes inside an atomic IndexedDB transaction.
            </p>
          </div>
          <label className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium cursor-pointer hover:opacity-90">
            <Upload className="h-4 w-4" /> Choose Backup JSON
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" disabled={busy} />
          </label>
        </div>

        <div className="card-surface p-5 border-[#C84A4A]/35 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#C84A4A]">
              <AlertTriangle className="h-4 w-4" />
              <h2 className="font-display text-[16px] font-bold">Reset Demonstration Data</h2>
            </div>
            <p className="mt-1 text-[12.5px] text-[var(--text-secondary)]">
              Clears local changes and re-seeds the default fictional dataset. Type <strong>RESET</strong> to confirm.
            </p>
          </div>
          <div className="space-y-2">
            <input
              value={resetInput}
              onChange={(e) => setResetInput(e.target.value)}
              placeholder="Type RESET"
              className="h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-app)] px-3 text-[13px] font-mono"
            />
            <Button variant="danger" className="w-full" onClick={handleReset} disabled={busy || resetInput.trim() !== 'RESET'}>
              <RotateCcw className="h-4 w-4" /> Reset Demo Data
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
