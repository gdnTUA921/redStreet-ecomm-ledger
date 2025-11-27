import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import toast from "react-hot-toast";
import logo from "../assets/redStreet.png";

export default function LogIn() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // 👁 toggle

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d] px-4">
      <div className="w-full max-w-md">
        <div
          className="
            relative border border-red-500/20 bg-white/5 dark:bg-slate-900/40
            backdrop-blur-xl rounded-2xl shadow-xl shadow-red-900/30 overflow-hidden
          "
        >
          {/* Gradient Overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-red-600/20 via-transparent to-black/40" />

          <div className="relative p-8 space-y-6">
            {/* Logo + Title */}
            <div className="flex flex-col items-center gap-5">
              <div className="h-36 w-36 rounded-2xl bg-black/30 shadow-lg shadow-red-900/30 flex items-center justify-center overflow-hidden">
                <img
                  src={logo}
                  alt="RedStreet Sneakers"
                  className="h-36 w-36 object-contain drop-shadow-xl"
                />
              </div>

              <div className="text-center">
                <h1 className="text-2xl font-bold tracking-tight">
                  RedStreet Ledger
                </h1>
                <p className="text-sm text-gray-400">
                  Sign in to manage orders, reports, and jobs.
                </p>
              </div>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div className="space-y-1">
                <input
                  type="email"
                  className="
                    w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2
                    text-sm outline-none focus:ring-2 focus:ring-red-500/80 transition
                  "
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>

              {/* Password + Eye Toggle */}
              <div className="space-y-1 relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="
                    w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2
                    text-sm outline-none focus:ring-2 focus:ring-red-500/80 transition pr-10
                  "
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />

                {/* 👁 Toggle */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-[2px] text-gray-400 hover:text-gray-200 transition"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <i className="bi bi-eye-slash-fill text-lg"></i>
                  ) : (
                    <i className="bi bi-eye-fill text-lg"></i>
                  )}
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="
                  w-full bg-red-600 hover:bg-red-500 text-white py-2 rounded-xl 
                  font-semibold shadow-lg shadow-red-900/40 transition
                "
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {/* Forgot Password */}
            <div className="text-center -mt-2">
              <a
                href="/forgot-password"
                className="text-sm text-red-400 hover:text-red-300 underline tracking-wide"
              >
                Forgot Password?
              </a>
            </div>

            <p className="text-[11px] text-center text-gray-500">
              Internal tool for RedStreet Sneakers. Unauthorized access is prohibited.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
