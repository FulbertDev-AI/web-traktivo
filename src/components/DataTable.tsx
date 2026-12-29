import type { ReactNode } from "react";

export interface DataTableColumn<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
}

export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = "Aucun résultat à afficher.",
}: DataTableProps<T>) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white">
      {/* Petit écran : cartes à la place du tableau */}
      <div className="block md:hidden divide-y divide-neutral-100">
        {rows.length > 0 ? (
          rows.map((row) => (
            <div key={rowKey(row)} className="p-4">
              {columns.map((column) => (
                <div key={column.key} className="mb-2.5 last:mb-0">
                  <span className="text-[10px] font-medium text-neutral-500 uppercase tracking-wide">{column.label}</span>
                  <div className="text-sm text-neutral-700">{column.render(row)}</div>
                </div>
              ))}
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-neutral-500 text-sm">{emptyMessage}</div>
        )}
      </div>

      {/* Ordinateur : tableau */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
          <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className="px-5 py-3.5 font-medium">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.length > 0 ? (
              rows.map((row) => (
                <tr key={rowKey(row)} className="align-middle">
                  {columns.map((column) => (
                    <td key={column.key} className="px-5 py-4 text-neutral-700">
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-5 py-12 text-center text-neutral-500">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
