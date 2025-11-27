import { useEffect, useState } from "react";
import api from "../lib/api";
import toast from "react-hot-toast";

export default function Profile() {
  const [profile, setProfile] = useState(null);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Eye toggles (same style as login)
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data } = await api.get("/profile");
      setProfile(data);
    } catch {
      toast.error("Failed to load profile");
    }
  };

  const updatePassword = async (e) => {
    e.preventDefault();

    try {
      await api.post("/profile/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });

      toast.success("Password updated successfully!");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Error updating password");
    }
  };

  if (!profile) return <div className="text-center mt-10">Loading...</div>;

  return (
    <div className="flex justify-center pt-12 pb-20 px-4">
      <div className="w-full max-w-2xl bg-[#111] rounded-2xl shadow-xl p-8 border border-[#1f1f1f]">

        <h1 className="text-3xl font-bold mb-6">My Profile</h1>

        {/* Info */}
        <div className="space-y-1 mb-10 text-gray-300">
          <p><span className="font-semibold text-white">Name:</span> {profile.name}</p>
          <p><span className="font-semibold text-white">Email:</span> {profile.email}</p>
          <p><span className="font-semibold text-white">Role:</span> {profile.role}</p>
          <p>
            <span className="font-semibold text-white">Date Created:</span>{" "}
            {new Date(profile.created_at).toLocaleString()}
          </p>
        </div>

        <div className="border-t border-[#222] my-6"></div>

        <h2 className="text-xl font-semibold mb-4">Change Password</h2>

        {/* FORM */}
        <form onSubmit={updatePassword} className="space-y-6">

          {/* CURRENT PASSWORD */}
          <div className="space-y-1 relative">
            <label className="text-sm font-medium">Current Password</label>

            <input
              type={showCurrent ? "text" : "password"}
              className="
                w-full rounded-xl border border-[#333] bg-black/40 px-3 py-2
                text-sm outline-none focus:ring-2 focus:ring-red-500 transition pr-10
              "
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-4 top-[30px] text-gray-400 hover:text-gray-200"
              tabIndex={-1}
            >
              {showCurrent 
                ? <i className="bi bi-eye-slash-fill text-lg"></i>
                : <i className="bi bi-eye-fill text-lg"></i>}
            </button>
          </div>

          {/* NEW PASSWORD */}
          <div className="space-y-1 relative">
            <label className="text-sm font-medium">New Password</label>

            <input
              type={showNew ? "text" : "password"}
              className="
                w-full rounded-xl border border-[#333] bg-black/40 px-3 py-2
                text-sm outline-none focus:ring-2 focus:ring-red-500 transition pr-10
              "
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-4 top-[30px] text-gray-400 hover:text-gray-200"
              tabIndex={-1}
            >
              {showNew 
                ? <i className="bi bi-eye-slash-fill text-lg"></i>
                : <i className="bi bi-eye-fill text-lg"></i>}
            </button>
          </div>

          {/* CONFIRM PASSWORD */}
          <div className="space-y-1 relative">
            <label className="text-sm font-medium">Confirm New Password</label>

            <input
              type={showConfirm ? "text" : "password"}
              className="
                w-full rounded-xl border border-[#333] bg-black/40 px-3 py-2
                text-sm outline-none focus:ring-2 focus:ring-red-500 transition pr-10
              "
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-4 top-[30px] text-gray-400 hover:text-gray-200"
              tabIndex={-1}
            >
              {showConfirm
                ? <i className="bi bi-eye-slash-fill text-lg"></i>
                : <i className="bi bi-eye-fill text-lg"></i>}
            </button>
          </div>

          <button
            type="submit"
            className="
              w-full bg-red-600 hover:bg-red-700 py-3 rounded-lg font-medium
              text-white shadow-md transition
            "
          >
            Update Password
          </button>

        </form>
      </div>
    </div>
  );
}
