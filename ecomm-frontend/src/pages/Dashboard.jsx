import { useEffect, useState, useMemo } from "react";
import api from "../lib/api";
import DataTable from "../components/DataTable";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch first page of reports for dashboard preview
  const fetchRecentReports = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/reports/preview?page=1", {});

      const rows = data?.data || [];
      setRecentReports(rows.slice(0, 8)); // only top 8 for dashboard
    } catch (e) {
      toast.error("Failed to load recent reports preview");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentReports();
  }, []);

  // ---------------------------------------------
  // REPORT COLUMNS (same structure as Reports.jsx)
  // ---------------------------------------------
  const statusBadgeClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "completed")
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
    if (s === "pending")
      return "bg-amber-500/15 text-amber-300 border-amber-500/40";
    if (s === "cancelled")
      return "bg-rose-500/15 text-rose-300 border-rose-500/40";
    return "bg-slate-500/15 text-slate-200 border-slate-500/40";
  };

  const columns = useMemo(
    () => [
      {
        header: "Order ID",
        accessorKey: "id",
        meta: { width: "120px", align: "center" },
      },

      {
        header: "Customer",
        accessorKey: "customer.name",
        meta: { width: "240px", align: "center" },
        cell: ({ row }) => row.original.customer?.name || "—",
      },

      {
        header: "Region",
        accessorKey: "customer.region.name",
        meta: { width: "200px", align: "center" },
        cell: ({ row }) => row.original.customer?.region?.name || "—",
      },

      {
        header: "Status",
        accessorKey: "status",
        meta: { width: "150px", align: "center" },
        cell: ({ row }) => {
          const status = row.original.status;
          return (
            <div className="flex justify-center w-full">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(
                  status
                )}`}
              >
                {status?.toUpperCase() || "UNKNOWN"}
              </span>
            </div>
          );
        },
      },

      {
        header: "Total",
        accessorKey: "total_amount",
        meta: { width: "160px", align: "center" },
        cell: ({ getValue }) =>
          "₱" +
          parseFloat(getValue() || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }),
      },

      {
        header: "Date",
        accessorKey: "order_date",
        meta: { width: "150px", align: "center" },
        cell: ({ getValue }) => {
          const date = getValue();
          if (!date) return "";
          return new Date(date).toISOString().split("T")[0];
        },
      },
    ],
    []
  );

  // ---------------------------------------------
  // STATS
  // ---------------------------------------------
  const totalPreview = recentReports.length;
  const completedPreview = recentReports.filter((r) => r.status === "completed").length;
  const pendingPreview = recentReports.filter((r) => r.status === "pending").length;
  const revenuePreview = recentReports.reduce(
    (sum, r) => sum + parseFloat(r.total_amount || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="card relative overflow-hidden border border-red-500/30 bg-white/80 dark:bg-slate-900/80 shadow-xl shadow-red-900/30 backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-red-600/20 via-transparent to-black/40" />
        <div className="relative px-6 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-red-500 font-semibold mb-2">
              RedStreet Sneakers
            </p>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              Reports Overview
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 max-w-xl">
              Live summary of your order reports, filtered data, and quick
              analytics — all in one glance.
            </p>
          </div>

          <div className="flex flex-col items-end gap-1 text-right text-xs text-gray-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-600/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.21em] text-red-500">
              LIVE ENVIRONMENT
            </span>
            <span>Preview updates in real-time.</span>
          </div>
        </div>
      </section>

      {/* Stats row */}
      <section className="grid md:grid-cols-4 gap-4">
        <StatCard label="Preview Rows" value={totalPreview} helper="Based on first page" />
        <StatCard
          label="Completed (Preview)"
          value={completedPreview}
          helper="From preview set"
          tone="success"
        />
        <StatCard
          label="Pending (Preview)"
          value={pendingPreview}
          helper="From preview set"
          tone="warning"
        />
        <StatCard
          label="Preview Revenue"
          value={
            "₱" +
            revenuePreview.toLocaleString("en-PH", {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })
          }
          helper="Total of preview sample"
        />
      </section>

      {/* Bottom grid */}
      <section className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4 pb-8">
        {/* Recent Reports */}
        <div className="card border border-slate-200/60 dark:border-slate-800/60 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-lg shadow-black/20">
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <div>
              <h2 className="text-sm font-semibold">Recent Reports</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Based on the latest report preview set.
              </p>
            </div>
            <button
              className="btn-outline text-xs px-3 py-1 rounded-full"
              onClick={fetchRecentReports}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
          <div className="px-3 pb-4">
            <DataTable columns={columns} data={recentReports} />
          </div>
        </div>

        {/* Helpful links */}
        <div className="space-y-4">
          <div className="card border border-slate-200/60 dark:border-slate-800/60 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-lg shadow-black/20 p-4">
            <h2 className="text-sm font-semibold mb-2">Quick Actions</h2>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li>• Review and export datasets in the Reports tab.</li>
              <li>• Queue PDF/Excel exports for large filtered reports.</li>
              <li>• Monitor export jobs and CSV imports in the Jobs page.</li>
            </ul>
          </div>

          <div className="card border border-red-500/30 bg-gradient-to-br from-red-600/10 via-transparent to-black/60 backdrop-blur-xl shadow-lg shadow-red-900/40 p-4">
            <h2 className="text-sm font-semibold mb-1">RedStreet Tip</h2>
            <p className="text-xs text-gray-100/90">
              Use date-range filters in Reports to discover month-over-month
              sales trends instantly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, helper, tone }) {
  let ring = "border-slate-200/70 dark:border-slate-800/70";
  let accent = "text-slate-900 dark:text-slate-50";

  if (tone === "success") {
    ring = "border-emerald-500/40";
    accent = "text-emerald-400";
  }
  if (tone === "warning") {
    ring = "border-amber-500/40";
    accent = "text-amber-400";
  }

  return (
    <div
      className={`card px-4 py-3 border ${ring} bg-white/80 dark:bg-slate-900/75 backdrop-blur-xl shadow-md shadow-black/15`}
    >
      <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-gray-500 dark:text-gray-400 mb-1">
        {label}
      </p>
      <p className={`text-xl font-semibold ${accent}`}>{value}</p>
      {helper && (
        <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
          {helper}
        </p>
      )}
    </div>
  );
}
