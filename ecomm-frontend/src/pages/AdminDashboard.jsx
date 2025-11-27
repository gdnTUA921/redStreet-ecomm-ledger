import { useState, useEffect } from "react";
import api from "../lib/api";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("users");

  // LOGGED IN USER (FROM /user)
  const [authUser, setAuthUser] = useState(null);

  // USERS
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // EDIT MODAL
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    role: "",
  });

  // AUDIT LOGS
  const [logs, setLogs] = useState([]);
  const [logsPage, setLogsPage] = useState(1);
  const [logsMeta, setLogsMeta] = useState({ total: 0, last_page: 1 });

  // REGISTER FORM
  const [regData, setRegData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    role: "staff",
  });

  // ---------------------------------------------------------
  // LOAD AUTH USER
  // ---------------------------------------------------------
  const loadAuthUser = async () => {
    try {
      const { data } = await api.get("/user");
      setAuthUser(data);
    } catch (e) {
      console.error("Failed to load auth user");
    }
  };

  // ---------------------------------------------------------
  // LOAD USERS
  // ---------------------------------------------------------
  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const { data } = await api.get("/admin/users");
      setUsers(data.data);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoadingUsers(false);
    }
  };

  // ---------------------------------------------------------
  // LOAD AUDIT LOGS
  // ---------------------------------------------------------
  const loadLogs = async (page = 1) => {
    try {
      const { data } = await api.get(`/admin/audit-logs?page=${page}`);
      setLogs(data.data);
      setLogsMeta({
        total: data.total,
        last_page: data.last_page,
      });
      setLogsPage(data.current_page);
    } catch {
      toast.error("Failed to load audit logs");
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    loadAuthUser();
    loadUsers();
    loadLogs(1);
  }, []);

  // ---------------------------------------------------------
  // UPDATE USER
  // ---------------------------------------------------------
  const updateUser = async (id, updatedData) => {
    try {
      await api.put(`/admin/users/${id}`, updatedData);
      toast.success("User updated");
      loadUsers();
    } catch {
      toast.error("Failed to update user");
    }
  };

  // ---------------------------------------------------------
  // DELETE USER
  // ---------------------------------------------------------
  const deleteUser = async (id) => {
    if (!confirm("Delete user?")) return;

    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("User deleted");
      loadUsers();
    } catch {
      toast.error("Error deleting user");
    }
  };

  // ---------------------------------------------------------
  // OPEN EDIT MODAL
  // ---------------------------------------------------------
  const openEditModal = (user) => {
    setEditUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
    });
    setEditModalOpen(true);
  };

  // ---------------------------------------------------------
  // SUBMIT EDIT FORM
  // ---------------------------------------------------------
  const submitEdit = async (e) => {
    e.preventDefault();

    const payload = {
      name: editForm.name,
      email: editForm.email,
      role: editForm.role,
    };

    await updateUser(editUser.id, payload);
    setEditModalOpen(false);
  };

  // ---------------------------------------------------------
  // REGISTER USER
  // ---------------------------------------------------------
  const registerUser = async (e) => {
    e.preventDefault();

    try {
      await api.post("/admin/register", regData);
      toast.success("User registered, email sent.");

      setRegData({
        name: "",
        email: "",
        role: "staff",
      });

      loadUsers();
    } catch {
      toast.error("Registration failed");
    }
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-50 tracking-tight">
          Admin Dashboard
        </h1>
      </div>

      {/* TABS */}
      <div className="flex gap-3">
        {["users", "logs", "register"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              activeTab === tab
                ? "bg-red-500/20 text-red-300 border border-red-500"
                : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10"
            }`}
          >
            {tab === "users" && "Manage Users"}
            {tab === "logs" && "Audit Logs"}
            {tab === "register" && "Register User"}
          </button>
        ))}
      </div>

      {/* ======================================================================
          USERS TAB
      ====================================================================== */}
      {activeTab === "users" && (
        <div className="card bg-white/5 border border-white/10 rounded-xl p-5">
          <h2 className="text-lg font-semibold text-slate-200 mb-4">Users List</h2>

          {loadingUsers ? (
            <p className="text-slate-400">Loading users...</p>
          ) : (
            <div className="space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between bg-black/20 rounded-xl p-3 border border-white/10"
                >
                  <div>
                    <p className="text-slate-100 font-medium">{u.name}</p>
                    <p className="text-xs text-slate-400">{u.email}</p>
                    <p className="text-xs text-red-300 mt-1">
                      Role: {u.role.toUpperCase()}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(u)}
                      className="px-3 py-1 text-xs rounded-lg border border-slate-400 text-slate-200 hover:bg-white/10"
                    >
                      Edit
                    </button>

                    {/* DO NOT RENDER DELETE BUTTON IF USER IS CURRENT LOGGED-IN USER */}
                    {authUser && authUser.name !== u.name && (
                      <button
                        onClick={() => deleteUser(u.id)}
                        className="px-3 py-1 text-xs rounded-lg border border-red-500 text-red-300 hover:bg-red-500/20"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================================================================
          EDIT USER MODAL
      ====================================================================== */}
      {editModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
          <div className="bg-slate-900 p-6 rounded-xl border border-white/10 w-96">

            <h2 className="text-xl font-semibold text-slate-200 mb-4">Edit User</h2>

            <form onSubmit={submitEdit} className="space-y-3">

              <input
                className="w-full px-3 py-2 rounded-lg bg-slate-800 text-slate-200"
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
                placeholder="Name"
                required
              />

              <input
                className="w-full px-3 py-2 rounded-lg bg-slate-800 text-slate-200"
                value={editForm.email}
                onChange={(e) =>
                  setEditForm({ ...editForm, email: e.target.value })
                }
                placeholder="Email"
                required
              />

              <select
                className="w-full px-3 py-2 rounded-lg bg-slate-800 text-slate-200"
                value={editForm.role}
                onChange={(e) =>
                  setEditForm({ ...editForm, role: e.target.value })
                }
              >
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
                <option value="viewer">Viewer</option>
              </select>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  onClick={() => setEditModalOpen(false)}
                  type="button"
                  className="px-3 py-1 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-4 py-1 rounded-lg bg-red-500 text-white font-semibold hover:bg-red-600"
                >
                  Save Changes
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ======================================================================
          AUDIT LOGS TAB
      ====================================================================== */}
      {activeTab === "logs" && (
        <div className="card bg-white/5 border border-white/10 rounded-xl p-5">
          <h2 className="text-lg font-semibold text-slate-200 mb-4">Audit Logs</h2>

          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="bg-black/20 rounded-xl p-3 border border-white/10"
              >
                <p className="text-slate-100">
                  <span className="text-red-300">{log.action}</span> — {log.details}
                </p>
                <p className="text-xs text-slate-400">
                  User: {log.user?.name || "Unknown"} • IP: {log.ip_address} •{" "}
                  {new Date(log.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          {/* PAGINATION */}
          <div className="flex justify-between items-center mt-4">
            <button
              disabled={logsPage <= 1}
              onClick={() => loadLogs(logsPage - 1)}
              className="px-3 py-1 rounded-lg text-sm border border-slate-600 text-slate-300 disabled:opacity-40"
            >
              Prev
            </button>

            <p className="text-slate-400 text-sm">
              Page {logsPage} of {logsMeta.last_page}
            </p>

            <button
              disabled={logsPage >= logsMeta.last_page}
              onClick={() => loadLogs(logsPage + 1)}
              className="px-3 py-1 rounded-lg text-sm border border-slate-600 text-slate-300 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* REGISTER USER TAB */}
      {activeTab === "register" && (
        <form 
          onSubmit={registerUser}
          className="card bg-white/5 border border-white/10 rounded-xl p-5 space-y-4"
        >
          <h2 className="text-lg font-semibold text-slate-200">Register a New User</h2>

          <input
            className="w-full px-3 py-2 rounded-lg bg-slate-800 text-slate-200"
            placeholder="Name"
            value={regData.name}
            onChange={(e) =>
              setRegData({ ...regData, name: e.target.value })
            }
            required
          />

          <input
            className="w-full px-3 py-2 rounded-lg bg-slate-800 text-slate-200"
            placeholder="Email"
            value={regData.email}
            onChange={(e) =>
              setRegData({ ...regData, email: e.target.value })
            }
            required
          />

          <select
            className="w-full px-3 py-2 rounded-lg bg-slate-800 text-slate-200"
            value={regData.role}
            onChange={(e) =>
              setRegData({ ...regData, role: e.target.value })
            }
          >
            <option value="staff">Staff</option>
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>

          <button
            type="submit"
            className="w-full rounded-xl px-4 py-2 bg-red-500/30 border border-red-400 text-red-200 font-semibold hover:bg-red-500/40 transition"
          >
            Register User
          </button>
        </form>
      )}

    </div>
  );
}
