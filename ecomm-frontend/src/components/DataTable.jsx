import { useRef } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";

export default function DataTable({ columns, data, height = 520 }) {
  const table = useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
  });

  const parentRef = useRef(null);

  const rowVirtualizer = useVirtualizer({
    count: table.getRowModel().rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
    overscan: 10,
  });

  return (
    <div className="card p-4">

      {/* TABLE HEADER */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 bg-[#0f0f13] z-10 border-b border-white/10">
            {table.getHeaderGroups().map((hg) => (
              <tr
                key={hg.id}
                className="grid"
                style={{
                  gridTemplateColumns: hg.headers
                    .map((h) => h.column.columnDef.meta?.width || "1fr")
                    .join(" "),
                }}
              >
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    className={`px-3 py-3 font-semibold text-gray-300 uppercase tracking-wide ${
                      h.column.columnDef.meta?.align === "center"
                        ? "text-center"
                        : "text-left"
                    }`}
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
        </table>
      </div>

      {/* TABLE BODY (VIRTUALIZED) */}
      <div ref={parentRef} className="overflow-auto" style={{ height }}>
        <div
          style={{
            height: rowVirtualizer.getTotalSize(),
            position: "relative",
          }}
        >
          {rowVirtualizer.getVirtualItems().map((vi) => {
            const row = table.getRowModel().rows[vi.index];

            return (
              <div
                key={row.id}
                className={
                  vi.index % 2
                    ? "bg-white/[0.02]"
                    : "bg-transparent"
                }
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${vi.start}px)`,
                }}
              >
                <div
                  className="grid border-b border-white/5"
                  style={{
                    gridTemplateColumns: row
                      .getVisibleCells()
                      .map(
                        (cell) => cell.column.columnDef.meta?.width || "1fr"
                      )
                      .join(" "),
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <div
                      key={cell.id}
                      className={`px-3 py-3 text-gray-200 ${
                        cell.column.columnDef.meta?.align === "center"
                          ? "flex justify-center text-center"
                          : "flex justify-start text-left"
                      }`}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
