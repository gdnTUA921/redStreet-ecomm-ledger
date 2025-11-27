import { Link, NavLink } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../lib/api";
import { useAuth } from "../lib/auth";
import logo from "../assets/redStreet.png";

export default function Navbar() {

  // LOGGED IN USER FROM /user
  const [authUser, setAuthUser] = useState(null);

  const loadAuthUser = async () => {
    try {
      const { data } = await api.get("/user");
      setAuthUser(data);
    } catch (e) {
      console.error("Failed to load auth user");
    }
  };

  useEffect(() => {
    loadAuthUser();
  }, []);

  const { logout } = useAuth();

  const navItems = [
    { to: "/", label: "Dashboard" },
    { to: "/orders", label: "Orders" },
    { to: "/reports", label: "Reports" },
    { to: "/jobs", label: "Jobs" },
    { to: "/admin-dashboard", label: "Admin Dashboard" },
    { to: "/profile", label: "My Profile" },
  ];

  return (
    <header
      className="
        w-full 
        sticky top-0 z-50
        bg-black/40 backdrop-blur-xl 
        border-b border-white/5
        shadow-[0_8px_30px_rgba(0,0,0,0.35)]
      "
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">

        {/* LEFT: LOGO */}
        <div className="flex items-center gap-3">
          <img
            src={logo}
            alt="RedStreet"
            className="w-20 h-20 rounded-md shadow-md object-contain"
          />
          <div className="flex flex-col leading-tight">
            <span className="text-white font-semibold tracking-wide">
              RedStreet E-Commerce Ledger
            </span>
            <span className="text-xs text-red-400 tracking-widest">
              SNEAKER SALES ANALYTICS
            </span>
          </div>
        </div>

        {/* CENTER: NAV LINKS */}
        <nav className="flex gap-6">

          {navItems.map((item) => {

            // HIDE admin dashboard for non-admins
            const hideAdminDashboard =
              authUser && authUser.role !== "admin" && item.label === "Admin Dashboard";

            // HIDE orders for non-staff
            const hideOrders =
              authUser && authUser.role === "viewer" && item.label === "Orders";

            if (hideAdminDashboard || hideOrders) {
              return null; // ❌ DO NOT RENDER NavLink
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `
                  text-sm font-medium transition-all
                  px-2 py-1 rounded-md
                  ${
                    isActive
                      ? "text-red-400"
                      : "text-slate-300 hover:text-white/90"
                  }
                  `
                }
              >
                {item.label}
              </NavLink>
            );
          })}

        </nav>


        {/* RIGHT: USER + LOGOUT */}
        <div className="flex items-center gap-4">
          {authUser && (
            <span className="text-slate-300 text-sm hidden md:block">
              Hi, <span className="text-white">{authUser.name}</span>
            </span>
          )}

          <button
            onClick={logout}
            className="
              px-4 py-2 rounded-lg
              bg-red-600 hover:bg-red-500
              text-white text-sm font-semibold
              shadow-[0_0_15px_rgba(255,0,0,0.4)]
              hover:shadow-[0_0_20px_rgba(255,0,0,0.55)]
              transition-all
            "
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
