"use client";

import { cn } from "../ui/cn";

/**
 * @template T
 * @param {{
 *   columns: { key: string; header: string; className?: string; cell?: (row: T) => React.ReactNode }[];
 *   rows: T[];
 *   getRowKey: (row: T, index: number) => string | number;
 *   emptyLabel: string;
 *   emptyHint?: string;
 *   loading?: boolean;
 *   className?: string;
 * }} props
 */
export function DataTable({ columns, rows, getRowKey, emptyLabel, emptyHint, loading, className }) {
  if (loading) {
    return (
      <div className="rounded-xl border border-black/5 bg-mist/40 px-4 py-8 text-center text-sm text-graphite">
        …
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-dashed border-black/15 bg-mist/30 px-4 py-8 text-center text-sm text-graphite">
        <p>{emptyLabel}</p>
        {emptyHint ? <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed opacity-90">{emptyHint}</p> : null}
      </div>
    );
  }

  return (
    <div className={cn("overflow-x-auto rounded-xl border border-black/5", className)}>
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr className="border-b border-black/10 bg-mist/40 text-start text-graphite">
            {columns.map((col) => (
              <th key={col.key} className={cn("px-3 py-2.5 font-medium", col.className)}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={getRowKey(row, i)} className="border-b border-black/5 last:border-0">
              {columns.map((col) => (
                <td key={col.key} className={cn("px-3 py-2.5 align-middle text-ink", col.className)}>
                  {col.cell ? col.cell(row) : String(row[col.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
