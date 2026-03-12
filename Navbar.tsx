"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Trophy, Wallet, Bell, LogOut, User, Menu, X, Home, Star, ChevronDown } from "lucide-react";
import { formatCurrency } from "@/lib/helpers";

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string, data?: Record<string, string>) => void;
}


export default function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navLinks = [
    { id: "home", label: "Contests", icon: Home },
    { id: "myteams", label: "My Teams", icon: Star },
    { id: "wallet", label: "Wallet", icon: Wallet },
  ];

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={() => onNavigate("home")} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Trophy className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg hidden sm:block">FantasyPro11</span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  currentPage === id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Wallet balance */}
            <button
              onClick={() => onNavigate("wallet")}
              className="hidden sm:flex items-center gap-2 bg-secondary border border-border rounded-xl px-3 py-2 hover:border-primary/50 transition-colors"
            >
              <Wallet className="w-4 h-4 text-primary" />
              <div className="text-left">
                <p className="text-xs text-muted-foreground leading-none">Balance</p>
                <p className="text-sm font-bold text-foreground leading-tight">
                  {formatCurrency(user?.walletBalance || 0)}
                </p>
              </div>
            </button>

            {/* Add money button */}
            <button
              onClick={() => onNavigate("wallet")}
              className="hidden sm:flex bg-primary text-primary-foreground rounded-xl px-4 py-2 text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              + Add Cash
            </button>

            {/* Profile dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 bg-secondary border border-border rounded-xl px-3 py-2 hover:border-primary/50 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-sm font-bold text-primary">
                  {user?.avatar}
                </div>
                <span className="hidden sm:block text-sm font-medium max-w-20 truncate">{user?.name}</span>
                <ChevronDown className="w-3 h-3 text-muted-foreground hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50">
                  <div className="p-4 border-b border-border">
                    <p className="font-semibold">{user?.name}</p>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                    <div className="mt-2 flex gap-2">
                      <div className="bg-primary/10 rounded-lg px-2 py-1 text-xs text-primary">
                        Balance: {formatCurrency(user?.walletBalance || 0)}
                      </div>
                      <div className="bg-accent/10 rounded-lg px-2 py-1 text-xs text-accent">
                        Bonus: {formatCurrency(user?.bonusBalance || 0)}
                      </div>
                    </div>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => { setProfileOpen(false); onNavigate("profile"); }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-secondary text-sm transition-colors"
                    >
                      <User className="w-4 h-4" />
                      My Profile
                    </button>
                    <button
                      onClick={() => { setProfileOpen(false); onNavigate("wallet"); }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-secondary text-sm transition-colors"
                    >
                      <Wallet className="w-4 h-4" />
                      Wallet & Payments
                    </button>
                    <button
                      onClick={() => { logout(); setProfileOpen(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-destructive/10 text-sm text-destructive-foreground transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu */}
            <button
              className="md:hidden p-2 rounded-xl hover:bg-secondary transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-card">
          <div className="p-4 space-y-1">
            {navLinks.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { onNavigate(id); setMobileOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  currentPage === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
            <div className="pt-2 border-t border-border mt-2">
              <div className="px-4 py-2 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Wallet Balance</span>
                <span className="font-bold text-primary">{formatCurrency(user?.walletBalance || 0)}</span>
              </div>
              <button
                onClick={() => { onNavigate("wallet"); setMobileOpen(false); }}
                className="w-full bg-primary text-primary-foreground rounded-xl px-4 py-3 text-sm font-semibold mt-1"
              >
                + Add Cash
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
