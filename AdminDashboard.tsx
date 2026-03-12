"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/store";
import { formatCurrency, formatDate } from "@/lib/helpers";
import { Users, TrendingUp, ArrowDownCircle, ArrowUpCircle, Clock, AlertCircle } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState(db.getStats());
  const [recentDeposits, setRecentDeposits] = useState(db.getDeposits().slice(0, 5));
  const [recentWithdrawals, setRecentWithdrawals] = useState(db.getWithdrawals().slice(0, 5));

  useEffect(() => {
    setStats(db.getStats());
    setRecentDeposits(db.getDeposits().slice(0, 5));
    setRecentWithdrawals(db.getWithdrawals().slice(0, 5));
  }, []);

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "Total Deposited", value: formatCurrency(stats.totalDeposited), icon: ArrowDownCircle, color: "text-green-400", bg: "bg-green-400/10" },
    { label: "Total Withdrawn", value: formatCurrency(stats.totalWithdrawn), icon: ArrowUpCircle, color: "text-red-400", bg: "bg-red-400/10" },
    { label: "Revenue", value: formatCurrency(stats.revenue), icon: TrendingUp, color: "text-primary", bg: "bg-primary/10" },
    { label: "Pending Deposits", value: stats.pendingDeposits, icon: Clock, color: "text-yellow-400", bg: "bg-yellow-400/10" },
    { label: "Pending Withdrawals", value: stats.pendingWithdrawals, icon: AlertCircle, color: "text-orange-400", bg: "bg-orange-400/10" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Platform statistics and recent activity</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Deposits */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">Recent Deposits</h3>
            <span className={`text-xs px-2 py-1 rounded-full ${
              stats.pendingDeposits > 0 ? "bg-yellow-400/10 text-yellow-400" : "bg-green-400/10 text-green-400"
            }`}>
              {stats.pendingDeposits} pending
            </span>
          </div>
          {recentDeposits.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-4">No deposits yet</p>
          ) : (
            <div className="space-y-3">
              {recentDeposits.map((d) => (
                <div key={d.id} className="flex items-center justify-between p-3 bg-secondary rounded-xl">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{d.userName}</p>
                    <p className="text-xs text-muted-foreground">UTR: {d.utrNumber}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(d.createdAt)}</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <p className="font-bold text-green-400">{formatCurrency(d.amount)}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      d.status === "approved" ? "bg-green-400/10 text-green-400" :
                      d.status === "pending" ? "bg-yellow-400/10 text-yellow-400" :
                      "bg-red-400/10 text-red-400"
                    }`}>
                      {d.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Withdrawals */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">Recent Withdrawals</h3>
            <span className={`text-xs px-2 py-1 rounded-full ${
              stats.pendingWithdrawals > 0 ? "bg-yellow-400/10 text-yellow-400" : "bg-green-400/10 text-green-400"
            }`}>
              {stats.pendingWithdrawals} pending
            </span>
          </div>
          {recentWithdrawals.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-4">No withdrawals yet</p>
          ) : (
            <div className="space-y-3">
              {recentWithdrawals.map((w) => (
                <div key={w.id} className="flex items-center justify-between p-3 bg-secondary rounded-xl">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{w.userName}</p>
                    <p className="text-xs text-muted-foreground">{w.bankName}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(w.createdAt)}</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <p className="font-bold text-red-400">-{formatCurrency(w.amount)}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      w.status === "paid" ? "bg-green-400/10 text-green-400" :
                      w.status === "pending" ? "bg-yellow-400/10 text-yellow-400" :
                      "bg-red-400/10 text-red-400"
                    }`}>
                      {w.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
