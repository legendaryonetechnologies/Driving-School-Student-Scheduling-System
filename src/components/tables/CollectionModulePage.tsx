import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { ColumnDef } from '@tanstack/react-table';
import { FileDown } from 'lucide-react';
import { PageHeader, KpiCard } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/tables/DataTable';
import { Button } from '@/components/ui/Button';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';
import { useAppStore } from '@/stores/useAppStore';

interface StatDef<T> {
  label: string;
  compute: (rows: T[]) => string | number;
  icon: React.ReactNode;
  accent?: 'teal' | 'navy' | 'amber' | 'green' | 'red' | 'indigo' | 'purple';
}

interface CollectionModulePageProps<T> {
  title: string;
  description: string;
  exportName: string;
  fetcher: () => Promise<T[]>;
  deps?: unknown[];
  branchFilterKey?: keyof T;
  columns: ColumnDef<T, any>[];
  csvHeaders: string[];
  csvRow: (row: T) => (string | number | null | undefined)[];
  stats?: StatDef<T>[];
  searchPlaceholder?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
  onRowClick?: (row: T) => void;
  toolbarExtra?: React.ReactNode;
}

export function CollectionModulePage<T extends Record<string, any>>({
  title,
  description,
  exportName,
  fetcher,
  deps = [],
  branchFilterKey,
  columns,
  csvHeaders,
  csvRow,
  stats,
  searchPlaceholder,
  actions,
  badge,
  onRowClick,
  toolbarExtra,
}: CollectionModulePageProps<T>) {
  const branchId = useAppStore((s) => s.selectedBranchId);
  const raw = useLiveQuery(fetcher, [...deps, branchId]) ?? [];

  const data = useMemo(() => {
    if (!branchFilterKey || branchId === 'all') return raw;
    return raw.filter((item) => item[branchFilterKey] === branchId);
  }, [raw, branchFilterKey, branchId]);

  const handlePDF = () =>
    exportToPDF({
      filename: exportName,
      title,
      subtitle: description,
      headers: csvHeaders,
      rows: data.map(csvRow),
    });

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        badge={badge}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handlePDF}>
              <FileDown className="h-3.5 w-3.5" /> PDF
            </Button>
            {actions}
          </>
        }
      />

      {stats && stats.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
          {stats.map((s) => (
            <KpiCard key={s.label} label={s.label} value={s.compute(data)} icon={s.icon} accent={s.accent} />
          ))}
        </div>
      )}

      <DataTable
        data={data}
        columns={columns}
        searchPlaceholder={searchPlaceholder ?? `Search ${title.toLowerCase()}...`}
        onExportCSV={() => exportToCSV(exportName, csvHeaders, data.map(csvRow))}
        onExportExcel={() => exportToExcel(exportName, title, csvHeaders, data.map(csvRow))}
        onRowClick={onRowClick}
        toolbarExtra={toolbarExtra}
      />
    </div>
  );
}
