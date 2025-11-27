import { useEffect, useMemo, useState } from "react";
import api from "../lib/api";
import DataTable from "../components/DataTable";
import toast from "react-hot-toast";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedJob, setSelectedJob] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [authUser, setAuthUser] = useState(null);

  //Load the logged in user info
  useEffect(() => {
    api.get("/user").then(res => setAuthUser(res.data));
  }, []);

  // ------------------------------------
  // LOAD ALL JOBS MADE BY LOGGED IN USER
  // ------------------------------------
  const fetchJobs = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/reports/jobs");

      // Only jobs for logged-in user
      const filtered = authUser
        ? data.filter(job => job.user_id === authUser.id)
        : [];

      setJobs(filtered);

    } catch {
      toast.error("Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };


  // Auto-refresh every 3 seconds
  useEffect(() => {
    if (authUser) {
      fetchJobs();
      const interval = setInterval(fetchJobs, 3000);
      return () => clearInterval(interval);
    }
  }, [authUser]);

  // ------------------------------------
  // SINGLE JOB STATUS CHECK
  // ------------------------------------
  const fetchJobStatus = async (job) => {
    try {
      if (job.job_type === "export") {
        // EXPORT JOB: use report status endpoint
        const { data } = await api.get(`/reports/status/${job.id}`);
        setJobStatus(data);
        return;
      }

      if (job.job_type === "import") {
        // IMPORT JOB: ping a lightweight status endpoint
        // (We show progress only; no download button)
        const { data } = await api.get(`/orders/import-status/${job.id}`);
        setJobStatus(data);
        return;
      }

    } catch {
      toast.error("Failed to fetch job status");
    }
  };

  // ------------------------------------
  // OPEN MODAL
  // ------------------------------------
  const openModal = async (job) => {
    setSelectedJob(job);
    setIsModalOpen(true);
    await fetchJobStatus(job);
  };

  // ------------------------------------
  // AUTO-REFRESH JOB STATUS (in modal)
  // ------------------------------------
  useEffect(() => {
    if (!isModalOpen || !selectedJob) return;

    if (jobStatus?.status === "running" || jobStatus?.status === "Running") {
      const interval = setInterval(() => {
        fetchJobStatus(selectedJob);
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [isModalOpen, selectedJob, jobStatus]);

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedJob(null);
    setJobStatus(null);
  };

  // ------------------------------------
  // TABLE COLUMNS
  // ------------------------------------
  const columns = useMemo(
    () => [
      { header: "ID", accessorKey: "id" },

      {
        header: "Type",
        accessorKey: "type",
        cell: ({ row }) => {
          const type = row.original.type;
          const jobType = row.original.job_type;

          const base =
            "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] tracking-wide uppercase font-semibold";

          if (jobType === "import")
            return <span className={`${base} bg-blue-500/15 text-blue-300`}>Import CSV</span>;

          if (type === "PDF")
            return <span className={`${base} bg-red-500/15 text-red-300`}>PDF Export</span>;

          if (type === "XLSX")
            return <span className={`${base} bg-green-500/15 text-green-300`}>Excel Export</span>;

          if (type === "CSV")
            return <span className={`${base} bg-green-500/15 text-green-300`}>CSV Export</span>;

          return <span className={base}>{type}</span>;
        },
      },

      {
        header: "Status",
        accessorKey: "status",
        cell: ({ getValue }) => {
          const status = (getValue() || "").toLowerCase();
          const base =
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";

          if (status === "running")
            return <span className={`${base} bg-amber-500/15 text-amber-400`}>Running</span>;
          if (status === "done" || status === "completed")
            return <span className={`${base} bg-emerald-500/15 text-emerald-400`}>Completed</span>;
          if (status === "failed")
            return <span className={`${base} bg-rose-500/15 text-rose-400`}>Failed</span>;

          return <span className={base}>{status}</span>;
        },
      },

      {
        header: "Progress",
        accessorKey: "percent",
        cell: ({ row }) => {
          const percent = row.original.percent ?? 0;
          return (
            <div className="flex items-center gap-2 min-w-[120px]">
              <div className="flex-1 h-1.5 rounded-full bg-slate-700/40 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-500 via-red-400 to-rose-400 transition-all"
                  style={{ width: `${Math.min(100, percent)}%` }}
                />
              </div>
              <span className="text-xs text-gray-300 tabular-nums">
                {Math.round(percent)}%
              </span>
            </div>
          );
        },
      },

      {
        header: "Created",
        accessorKey: "created_at",
        cell: ({ getValue }) => {
          const d = new Date(getValue());
          return d.toLocaleString();
        },
      },

      {
        header: "",
        id: "actions",
        cell: ({ row }) => (
          <button
            onClick={() => openModal(row.original)}
            className="inline-flex items-center rounded-full border border-red-500/60 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-red-500/20 transition"
          >
            View Job
          </button>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="card border border-red-500/30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-xl shadow-red-900/30 px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Background Jobs</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Monitor running imports & report exports with real-time updates.
          </p>
        </div>

        <button
          className="btn-outline text-sm rounded-full px-4 py-1.5"
          onClick={fetchJobs}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh Jobs"}
        </button>
      </div>

      {/* TABLE */}
      <div className="card border border-slate-200/60 dark:border-slate-800/60 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-lg shadow-black/20 px-4 py-4">
        <DataTable columns={columns} data={jobs} />
      </div>

      {/* MODAL */}
      {isModalOpen && jobStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-lg mx-4 rounded-3xl border border-white/15 bg-gradient-to-br from-slate-950/95 via-slate-900/95 to-black/95 shadow-[0_0_40px_rgba(224,38,38,0.45)]">
            <div className="h-1 w-full bg-gradient-to-r from-red-500 to-red-600 rounded-t-3xl" />

            <div className="p-6 space-y-5">
              <h2 className="text-xl font-semibold text-slate-50">
                Job #{jobStatus.id}
              </h2>

              <p className="text-sm text-slate-300">
                Type:
                <span className="ml-2 font-semibold text-red-300">
                  {selectedJob?.type}
                </span>
              </p>

              {/* STATUS */}
              <p className="text-sm text-slate-300">
                Status:
                <span className="ml-2 font-semibold text-red-300">
                  {jobStatus.status}
                </span>
              </p>

              {/* PROGRESS */}
              <div className="space-y-1">
                <p className="text-xs text-slate-400">Progress</p>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-red-500 to-red-400 transition-all"
                    style={{ width: `${jobStatus.percent}%` }}
                  />
                </div>
              </div>

              {/* EXPORT DOWNLOAD BUTTON */}
              {selectedJob?.job_type === "export" && jobStatus.download_url && (
                <a
                  href={jobStatus.download_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-full rounded-xl border border-red-500 bg-red-500/20 px-4 py-2 text-sm font-medium text-red-200 hover:bg-red-500/30 transition"
                >
                  Download Report
                </a>
              )}

              {/* IMPORT JOBS — MESSAGE ONLY */}
              {selectedJob?.job_type === "import" && (
                <p className="text-xs text-red-200 italic">
                  Import jobs do not produce downloadable files.
                </p>
              )}

              {/* CLOSE BUTTON */}
              <div className="flex justify-end pt-3">
                <button
                  onClick={closeModal}
                  className="inline-flex items-center rounded-xl border border-slate-600 px-4 py-2 text-xs font-medium text-slate-200 hover:border-red-500 hover:text-red-200 transition"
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
