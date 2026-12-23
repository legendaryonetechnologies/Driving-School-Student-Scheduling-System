import { BRAND } from '@/config/brand';
import { sanitizeSpreadsheetCell } from '@/lib/utils';

export function exportToCSV(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const escaped = [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => {
          const safe = sanitizeSpreadsheetCell(cell);
          return `"${safe.replace(/"/g, '""')}"`;
        })
        .join(',')
    )
    .join('\r\n');
  const blob = new Blob([`\uFEFF${escaped}`], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

export async function exportToExcel(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
) {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = `${BRAND.shortName} — ${BRAND.companyName}`;
  wb.created = new Date();
  const ws = wb.addWorksheet(sheetName.slice(0, 31));
  ws.addRow(headers);
  const headerRow = ws.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF172B3C' } };
  for (const r of rows) {
    ws.addRow(r.map((cell) => (typeof cell === 'number' ? cell : sanitizeSpreadsheetCell(cell))));
  }
  ws.columns.forEach((col) => {
    col.width = 20;
  });
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export async function exportToPDF(params: {
  filename: string;
  title: string;
  subtitle?: string;
  headers: string[];
  rows: (string | number | null | undefined)[][];
  disclaimer?: string;
}) {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF({ orientation: params.headers.length > 6 ? 'landscape' : 'portrait' });
  doc.setFillColor(23, 43, 60);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(BRAND.shortName, 14, 11);
  doc.setFontSize(9);
  doc.text(params.title, 14, 18);

  if (params.subtitle) {
    doc.setTextColor(82, 106, 123);
    doc.setFontSize(9);
    doc.text(params.subtitle, 14, 31);
  }

  autoTable(doc, {
    startY: params.subtitle ? 36 : 30,
    head: [params.headers],
    body: params.rows.map((r) => r.map((c) => String(c ?? ''))),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [8, 127, 140], textColor: 255 },
    alternateRowStyles: { fillColor: [244, 247, 250] },
  });

  const pageH = doc.internal.pageSize.getHeight();
  doc.setFontSize(7.5);
  doc.setTextColor(109, 129, 145);
  doc.text(
    params.disclaimer ?? BRAND.demoNotice,
    14,
    pageH - 12
  );
  doc.text(`Powered by ${BRAND.companyName} (${BRAND.companyUrl})`, 14, pageH - 7);

  doc.save(params.filename.endsWith('.pdf') ? params.filename : `${params.filename}.pdf`);
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
