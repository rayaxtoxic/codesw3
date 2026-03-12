"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { db, User } from "./store";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = db.refreshCurrentUser();
    setUser(u);
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const u = db.login(email, password);
    if (!u) return { success: false, message: "Invalid email or password" };
    setUser(u);
    return { success: true, message: "Login successful" };
  }, []);

  const register = useCallback(async (data: { name: string; email: string; phone: string; password: string }) => {
    const u = db.register(data);
    if (!u) return { success: false, message: "Email already registered" };
    setUser(u);
    return { success: true, message: "Account created successfully" };
  }, []);

  const logout = useCallback(() => {
    db.logout();
    setUser(null);
  }, []);

  const refreshUser = useCallback(() => {
    const u = db.refreshCurrentUser();
    setUser(u);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
