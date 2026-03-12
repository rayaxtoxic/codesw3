"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard, Trophy, Users, Wallet, LogOut, Menu, X,
  TrendingUp, ArrowDownCircle, ArrowUpCircle, Clock, CheckCircle, XCircle, Shield
} from "lucide-react";
import AdminDashboard from "./AdminDashboard";
import AdminDeposits from "./AdminDeposits";
import AdminWithdrawals from "./AdminWithdrawals";
import AdminContests from "./AdminContests";
import AdminUsers from "./AdminUsers";

type AdminPage = "dashboard" | "deposits" | "withdrawals" | "contests" | "users";

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [page, setPage] = useState<AdminPage>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { id: "dashboard" as AdminPage, label: "Dashboard", icon: LayoutDashboard },
    { id: "deposits" as AdminPage, label: "Deposits", icon: ArrowDownCircle },
    { id: "withdrawals" as AdminPage, label: "Withdrawals", icon: ArrowUpCircle },
    { id: "contests" as AdminPage, label: "Contests", icon: Trophy },
    { id: "users" as AdminPage, label: "Users", icon: Users },
  ];

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <p className="font-bold">FantasyPro11</p>
            <p className="text-xs text-muted-foreground">Admin Panel</p>
          </div>
        </div>
        <div className="mt-4 bg-secondary rounded-xl px-3 py-2">
          <p className="text-xs text-muted-foreground">Logged in as</p>
          <p className="font-semibold text-sm">{user?.name}</p>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setPage(id); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              page === id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-border">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive-foreground transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-card border-r border-border flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 bg-card border-r border-border flex flex-col">
            <button
              className="absolute top-4 right-4 p-2 rounded-xl hover:bg-secondary"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center gap-4 px-4 py-3 bg-card border-b border-border">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl hover:bg-secondary">
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="font-bold">
            {navItems.find((n) => n.id === page)?.label || "Admin"}
          </h1>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {page === "dashboard" && <AdminDashboard />}
          {page === "deposits" && <AdminDeposits />}
          {page === "withdrawals" && <AdminWithdrawals />}
          {page === "contests" && <AdminContests />}
          {page === "users" && <AdminUsers />}
        </main>
      </div>
    </div>
  );
}
