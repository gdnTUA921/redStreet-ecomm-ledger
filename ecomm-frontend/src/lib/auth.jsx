import { createContext, useContext, useEffect, useState } from "react";
import api from "./api";
import toast from "react-hot-toast";

const AuthCtx = createContext(null);
const TOKEN_KEY = "ledger_token";
const USER_KEY  = "ledger_user";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.location.href = "/login";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });

  const login = async (email, password) => {
    const { data } = await api.post("/login", { email, password });
    // Expect { token: '...', user: {...} } from your Breeze API store()
    if (!data?.token) throw new Error("Invalid login response");
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setUser(data.user);
    toast.success("Welcome back!");
  };

  const fetchMe = async () => {
    try {
      const { data } = await api.get("/user");
      setUser(data);
      localStorage.setItem(USER_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  };

  const doLogout = async () => {
    try { await api.post("/logout"); } catch {}
    logout();
  };

  useEffect(() => {
    if (getToken() && !user) fetchMe();
  }, []);

  const value = { user, setUser, login, logout: doLogout };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
