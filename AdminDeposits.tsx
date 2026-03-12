"use client";

import { useState, useEffect } from "react";
import { db, DepositRequest } from "@/lib/store";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/helpers";
import { CheckCircle, XCircle, Clock, Search, Filter } from "lucide-react";

export default function AdminDeposits() {
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [rejectNote, setRejectNote] = useState("");
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const reload = () => setDeposits(db.getDeposits());
  useEffect(reload, []);

  const filtered = deposits.filter((d) => {
    const matchSearch = d.userName.toLowerCase().includes(search.toLowerCase()) ||
      d.utrNumber.toLowerCase().includes(search.toLowerCase()) ||
      d.userPhone.includes(search);
    const matchFilter = filter === "all" || d.status === filter;
    return matchSearch && matchFilter;
  });

  const handleApprove = (id: string) => {
    setLoading(id);
    setTimeout(() => {
      db.approveDeposit(id);
      reload();
      setLoading(null);
    }, 500);
  };

  const handleReject = (id: string) => {
    setLoading(id);
    setTimeout(() => {
      db.rejectDeposit(id, rejectNote || "Rejected by admin");
      reload();
      setRejectId(null);
      setRejectNote("");
      setLoading(null);
    }, 500);
  };

  const counts = {
    all: deposits.length,
    pending: deposits.filter((d) => d.status === "pending").length,
    approved: deposits.filter((d) => d.status === "approved").length,
    rejected: deposits.filter((d) => d.status === "rejected").length,
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Deposit Requests</h1>
        <p className="text-muted-foreground text-sm mt-1">Review and approve user deposit requests</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total", value: counts.all, color: "text-foreground" },
          { label: "Pending", value: counts.pending, color: "text-yellow-400" },
          { label: "Approved", value: counts.approved, color: "text-green-400" },
          { label: "Rejected", value: counts.rejected, color: "text-red-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-4 text-center">
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Search by name, phone, UTR..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-input border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                filter === s ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
              {s !== "all" && <span className="ml-1.5 text-xs opacity-70">({counts[s]})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No deposit requests found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">User</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Amount</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">UTR Number</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Date</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-sm">{d.userName}</p>
                      <p className="text-xs text-muted-foreground">{d.userPhone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-bold text-green-400">{formatCurrency(d.amount)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-mono text-sm">{d.utrNumber}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-muted-foreground">{formatDate(d.createdAt)}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusColor(d.status)}`}>
                        {d.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {d.status === "pending" && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(d.id)}
                            disabled={loading === d.id}
                            className="flex items-center gap-1.5 bg-green-400/10 text-green-400 border border-green-400/30 rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-green-400/20 transition-colors disabled:opacity-50"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            {loading === d.id ? "..." : "Approve"}
                          </button>
                          <button
                            onClick={() => setRejectId(d.id)}
                            disabled={loading === d.id}
                            className="flex items-center gap-1.5 bg-red-400/10 text-red-400 border border-red-400/30 rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-red-400/20 transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      )}
                      {d.status !== "pending" && d.note && (
                        <p className="text-xs text-muted-foreground italic">{d.note}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {rejectId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setRejectId(null)} />
          <div className="relative bg-card border border-border rounded-2xl p-6 w-full max-w-md mx-4 z-10">
            <h3 className="font-bold text-lg mb-4">Reject Deposit</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Deposit: {formatCurrency(deposits.find((d) => d.id === rejectId)?.amount || 0)} from {deposits.find((d) => d.id === rejectId)?.userName}
            </p>
            <textarea
              placeholder="Reason for rejection (optional)"
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary resize-none"
              rows={3}
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setRejectId(null)}
                className="flex-1 bg-secondary rounded-xl py-3 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(rejectId)}
                disabled={!!loading}
                className="flex-1 bg-red-500 text-white rounded-xl py-3 font-semibold hover:bg-red-600 transition-colors"
              >
                {loading ? "..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
