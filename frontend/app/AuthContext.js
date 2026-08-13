"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import api from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { userId, fullName, email, role }
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = Cookies.get("user");
    const token = Cookies.get("token");
    if (stored && token) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        Cookies.remove("token");
        Cookies.remove("user");
      }
    }
    setLoading(false);
  }, []);

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    persistSession(data);
    return data;
  }

  async function register(fullName, email, password, phone) {
    const { data } = await api.post("/auth/register", {
      fullName,
      email,
      password,
      phone,
    });
    persistSession(data);
    return data;
  }

  function persistSession(data) {
    Cookies.set("token", data.token, { expires: 1 });
    const userInfo = {
      userId: data.userId,
      fullName: data.fullName,
      email: data.email,
      role: data.role,
    };
    Cookies.set("user", JSON.stringify(userInfo), { expires: 1 });
    setUser(userInfo);
  }

  function logout() {
    Cookies.remove("token");
    Cookies.remove("user");
    setUser(null);
    router.push("/login");
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
