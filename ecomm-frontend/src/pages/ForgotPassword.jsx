import { useState } from "react";
import api from "../lib/api";
import toast from "react-hot-toast";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email) return toast.error("Enter your email");

    setLoading(true);
    try {
      await api.post("/forgot-password", { email });
      toast.success("Password reset link sent!");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Unable to send reset email."
      );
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
            Reset Your Password
          </h1>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm text-gray-300">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm 
                           outline-none focus:ring-2 focus:ring-red-500/80 transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-500 text-white py-2 rounded-xl 
                         font-semibold shadow-lg shadow-red-900/40 transition"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="text-center mt-4">
            <a href="/login" className="text-sm text-gray-400 hover:text-gray-200">
              Back to login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
