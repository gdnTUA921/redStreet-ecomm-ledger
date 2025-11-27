// src/components/AppShell.jsx
import { NavLink } from "react-router-dom";
import redStreetLogo from "../assets/redStreet.png";

export default function AppShell({ children }) {
  return (
    <div className="app-shell">
      {/* Top Nav */}
      <header className="sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-4 md:px-6 lg:px-8 pt-4">
          <div className="card-soft flex items-center justify-between px-4 py-3 md:px-5 md:py-4">
            {/* Left: Logo + Brand */}
            <div className="flex items-center gap-3">
              <div className="relative h-9 w-9 md:h-10 md:w-10 rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-lg bg-black/70">
                <img
                  src={redStreetLogo}
                  alt="RedStreet Sneakers"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-semibold tracking-wide text-slate-100">
                  RedStreet E-Commerce Ledger
                </span>
                <span className="text-[11px] uppercase tracking-[0.18em] text-soft">
                  Sneaker Sales Analytics
                </span>
              </div>
            </div>

            {/* Right: Nav links */}
            <nav className="hidden md:flex items-center gap-2">
              {[
                { to: "/dashboard", label: "Dashboard" },
                { to: "/orders", label: "Orders" },
                { to: "/reports", label: "Reports" },
                { to: "/jobs", label: "Jobs" },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    [
                      "text-xs font-medium px-3 py-2 rounded-full transition-all duration-150",
                      isActive
                        ? "bg-[var(--rs-red-soft)] text-red-100 shadow-[0_0_0_1px_rgba(196,35,36,0.4)]"
                        : "text-soft hover:bg-white/5 hover:text-slate-100",
                    ].join(" ")
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Right: Compact pill for smaller screens */}
            <div className="md:hidden">
              <span className="badge-brand">Admin</span>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="app-shell-main">
        <div className="app-shell-content space-y-6">
          {/* accent line */}
          <div className="divider-soft" />
          {children}
        </div>
      </main>
    </div>
  );
}
