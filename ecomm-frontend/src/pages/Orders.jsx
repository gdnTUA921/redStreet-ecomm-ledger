import { useEffect, useMemo, useState } from "react";
import api from "../lib/api";
import DataTable from "../components/DataTable";
import FileUploadDropzone from "../components/FileUploadDropzone";
import toast from "react-hot-toast";
import { useAuth } from "../lib/auth";

export default function Orders() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);

  // pagination state
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  // modal state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedOrder(null);
    setIsModalOpen(false);
  };

  // fetch paginated orders
  const fetchOrders = async (pageNumber = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders?page=${pageNumber}`);

      setRows(data.data || []);
      setMeta({
        current_page: data.current_page,
        last_page: data.last_page,
        total: data.total,
      });
      setPage(data.current_page);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(1);
  }, []);

  const statusBadgeClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "completed") return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
    if (s === "pending") return "bg-amber-500/15 text-amber-300 border-amber-500/40";
    if (s === "cancelled") return "bg-rose-500/15 text-rose-300 border-rose-500/40";
    return "bg-slate-500/15 text-slate-200 border-slate-500/40";
  };

const columns = useMemo(
  () => [
    {
      header: "ID",
      accessorKey: "id",
      meta: { width: "150px", align: "center" },
    },

    {
      header: "Customer",
      accessorKey: "customer.name",
      meta: { width: "250px", align: "center" },
      cell: ({ row }) => row.original.customer?.name || "—",
    },

    {
      header: "Region",
      accessorKey: "customer.region.name",
      meta: { width: "180px", align: "center" },
      cell: ({ row }) => row.original.customer?.region?.name || "—",
    },

    {
      header: "Date",
      accessorKey: "order_date",
      meta: { width: "180px", align: "center" },
      cell: ({ getValue }) => {
        const date = getValue();
        if (!date) return "";
        return new Date(date).toISOString().split("T")[0];
      },
    },

    {
      header: "Status",
      accessorKey: "status",
      meta: { width: "180px", align: "center" },
      cell: ({ row }) => {
        const status = row.original.status || "-";
        return (
          <div className="flex justify-center w-full">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(
                status
              )}`}
            >
              {status.toUpperCase()}
            </span>
          </div>
        );
      },
    },

    {
      header: "Total",
      accessorKey: "total_amount",
      meta: { width: "180px", align: "center" },
      cell: ({ row }) => {
        const value = parseFloat(row.original.total_amount);
        if (isNaN(value)) return "—";
        return (
          "₱" +
          value.toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        );
      },
    },

    {
      header: "",
      id: "actions",
      meta: { width: "180px", align: "center" },
      cell: ({ row }) => (
        <div className="flex justify-center w-full">
          <button
            onClick={() => openModal(row.original)}
            className="inline-flex items-center rounded-full border border-red-500/60 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-200 hover:bg-red-500/20 transition-colors"
          >
            View details
          </button>
        </div>
      ),
    },
  ],
  []
);




  const uploadCSV = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      await api.post("/orders/import", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Import queued");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Import failed");
    }
  };

  const role = user?.role || "";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-50 tracking-tight">
            Order Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor orders, imports, and drill into full transaction details.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-200 shadow-[0_0_20px_rgba(224,38,38,0.35)]">
          Role: {role || "unknown"}
        </span>
      </div>

      {(role === "admin" || role === "staff") && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-4 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
            <FileUploadDropzone onFile={uploadCSV} />
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 shadow-[0_12px_40px_rgba(0,0,0,0.65)] flex flex-col justify-between">
            <div>
              <p className="text-sm text-slate-300">
                Upload a CSV to queue bulk order import. Progress will appear in{" "}
                <span className="font-semibold text-red-300">Jobs</span>.
              </p>
            </div>
            <button
              className="mt-4 inline-flex items-center justify-center rounded-xl border border-red-500/60 bg-red-500/20 px-4 py-2 text-sm font-semibold text-red-50 hover:bg-red-500/30 disabled:opacity-60 transition-colors"
              onClick={() => fetchOrders(page)}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "Refresh Orders"}
            </button>
          </div>
        </div>
      )}

      {/* DataTable card */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-4 shadow-[0_18px_60px_rgba(0,0,0,0.75)]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-200 tracking-wide">
            RECENT ORDERS
          </h2>
          <span className="text-xs text-slate-400">
            Showing{" "}
            <span className="font-semibold text-slate-200">
              {rows.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-200">
              {meta.total}
            </span>
          </span>
        </div>
        <DataTable columns={columns} data={rows} />
      </div>

      {/* PAGINATION CONTROLS */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-4 shadow-[0_12px_40px_rgba(0,0,0,0.65)] flex items-center justify-between gap-4">
        <button
          className="btn-outline inline-flex items-center rounded-xl border border-slate-500/60 px-4 py-2 text-sm font-medium text-slate-200 hover:border-red-500/70 hover:text-red-200 transition-colors disabled:opacity-50"
          disabled={page <= 1 || loading}
          onClick={() => fetchOrders(page - 1)}
        >
          Previous
        </button>

        <div className="text-sm text-slate-300 text-center">
          Page{" "}
          <span className="font-semibold text-slate-50">
            {meta.current_page}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-50">
            {meta.last_page}
          </span>{" "}
          • Total:{" "}
          <span className="font-semibold text-slate-50">
            {meta.total}
          </span>{" "}
          orders
        </div>

        <button
          className="btn-outline inline-flex items-center rounded-xl border border-slate-500/60 px-4 py-2 text-sm font-medium text-slate-200 hover:border-red-500/70 hover:text-red-200 transition-colors disabled:opacity-50"
          disabled={page >= meta.last_page || loading}
          onClick={() => fetchOrders(page + 1)}
        >
          Next
        </button>
      </div>

      {/* 🔴 DETAILS MODAL */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl mx-4 rounded-3xl border border-white/15 bg-gradient-to-br from-slate-950/95 via-slate-900/95 to-black/95 shadow-[0_0_40px_rgba(224,38,38,0.45)]">
            {/* Top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-red-500 via-red-400 to-red-600 rounded-t-3xl" />

            <div className="p-5 md:p-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] text-red-400/80 uppercase">
                    Order Details
                  </p>
                  <h2 className="mt-1 text-xl md:text-2xl font-semibold text-slate-50">
                    Order #{selectedOrder.id}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Created on{" "}
                    {selectedOrder.order_date
                      ? new Date(selectedOrder.order_date)
                          .toISOString()
                          .split("T")[0]
                      : "—"}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={closeModal}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-600/60 bg-slate-800/60 text-slate-300 hover:text-red-300 hover:border-red-500/70 hover:bg-slate-900 transition-colors"
                  >
                    ✕
                  </button>
                  <span
                    className={
                      "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold " +
                      statusBadgeClass(selectedOrder.status)
                    }
                  >
                    {selectedOrder.status?.toUpperCase() || "UNKNOWN"}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="grid md:grid-cols-2 gap-4 md:gap-6 mb-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                      Customer
                    </p>
                    <p className="text-sm font-medium text-slate-50">
                      {selectedOrder.customer?.name || "—"}
                    </p>
                    <p className="text-xs text-slate-400">
                      {selectedOrder.customer?.email || "—"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                        Region
                      </p>
                      <p className="text-sm text-slate-100">
                        {selectedOrder.customer?.region?.name || "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                        Payment Method
                      </p>
                      <p className="text-sm text-slate-100">
                        {selectedOrder.payment_method || "—"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                      Total Amount
                    </p>
                    <p className="text-xl font-semibold text-red-300">
                      {selectedOrder.total_amount
                        ? "₱" +
                          parseFloat(selectedOrder.total_amount).toLocaleString(
                            "en-PH",
                            {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }
                          )
                        : "—"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                        Order ID
                      </p>
                      <p className="text-sm text-slate-100">
                        #{selectedOrder.id}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                        Customer ID
                      </p>
                      <p className="text-sm text-slate-100">
                        {selectedOrder.customer_id || "—"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 max-h-64 overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">
                    Order Items
                  </p>
                  <span className="text-[11px] text-slate-400">
                    {selectedOrder.order_items?.length || 0} item(s)
                  </span>
                </div>

                {selectedOrder.order_items && selectedOrder.order_items.length > 0 ? (
                  <div className="space-y-2">
                    {selectedOrder.order_items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-700/70 bg-slate-900/80 px-3 py-2.5"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-50">
                            {item.product?.name || "Unnamed product"}
                          </p>
                          <p className="text-xs text-slate-400">
                            Qty:{" "}
                            <span className="font-semibold text-slate-100">
                              {item.quantity}
                            </span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-400">Subtotal</p>
                          <p className="text-sm font-semibold text-red-200">
                            {item.subtotal
                              ? "₱" +
                                parseFloat(item.subtotal).toLocaleString("en-PH", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })
                              : "—"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    No order items available for this record.
                  </p>
                )}
              </div>

              {/* Footer buttons */}
              <div className="mt-5 flex justify-end gap-3">
                <button
                  onClick={closeModal}
                  className="inline-flex items-center rounded-xl border border-slate-600/70 px-4 py-2 text-xs font-medium text-slate-200 hover:border-slate-400 hover:bg-slate-900 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
