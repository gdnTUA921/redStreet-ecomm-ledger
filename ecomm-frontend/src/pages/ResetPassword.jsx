import { useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import api from "../lib/api";
import toast from "react-hot-toast";

export default function ResetPassword() {
  const { token } = useParams(); 
  const [search] = useSearchParams();
  const navigate = useNavigate();

  const email = search.get("email");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    if (!password || !confirm)
      return toast.error("Enter your new password");

    if (password !== confirm)
      return toast.error("Passwords do not match");

    setLoading(true);

    try {
      await api.post("/reset-password", {
        token,
        email,
        password,
        password_confirmation: confirm,
      });

      toast.success("Password reset successful!");
      navigate("/login");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d] px-4">
      <div className="w-full max-w-md">
        <div className="relative border border-red-500/20 bg-white/5 backdrop-blur-xl 
                        rounded-2xl p-8 shadow-xl">

          <h1 className="text-xl font-semibold text-white text-center mb-4">
            Set New Password
          </h1>

          <form onSubmit={submit} className="space-y-4">

            {/* NEW PASSWORD */}
            <div className="relative">
              <label className="text-sm text-gray-300">New Password</label>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 
                           text-sm outline-none focus:ring-2 focus:ring-red-500/80 transition pr-10"
              />

              {/* Eye toggle */}
              <button
                type="button"
                className="absolute right-3 top-[31px] text-gray-400 hover:text-gray-200 transition"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? (
                  <i className="bi bi-eye-slash-fill text-lg"></i>
                ) : (
                  <i className="bi bi-eye-fill text-lg"></i>
                )}
              </button>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="relative">
              <label className="text-sm text-gray-300">Confirm Password</label>
              <input
                type={showConfirm ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 
                           text-sm outline-none focus:ring-2 focus:ring-red-500/80 transition pr-10"
              />

              {/* Eye toggle */}
              <button
                type="button"
                className="absolute right-3 top-[31px] text-gray-400 hover:text-gray-200 transition"
                onClick={() => setShowConfirm(!showConfirm)}
                tabIndex={-1}
              >
                {showConfirm ? (
                  <i className="bi bi-eye-slash-fill text-lg"></i>
                ) : (
                  <i className="bi bi-eye-fill text-lg"></i>
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-500 text-white py-2 rounded-xl 
                         font-semibold shadow-lg shadow-red-900/40 transition"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
