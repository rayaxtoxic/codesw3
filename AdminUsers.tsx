"use client";

import { useState, useEffect } from "react";
import { db, User } from "@/lib/store";
import { formatCurrency, formatDate } from "@/lib/helpers";
import { Search, Shield, Wallet } from "lucide-react";

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustType, setAdjustType] = useState<"add" | "deduct">("add");

  const reload = () => setUsers(db.getUsers().filter((u) => u.role === "user"));
  useEffect(reload, []);

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.phone.includes(search)
  );

  const handleAdjustBalance = () => {
    if (!selectedUser || !adjustAmount) return;
    const amount = Number(adjustAmount);
    const finalAmount = adjustType === "add" ? amount : -amount;
    db.updateUserBalance(selectedUser.id, finalAmount);
    db.addTransaction({
      userId: selectedUser.id,
      type: adjustType === "add" ? "bonus" : "withdraw",
      amount: finalAmount,
      description: `Admin balance adjustment: ${adjustType === "add" ? "+" : "-"}₹${amount}`,
    });
    reload();
    setSelectedUser(null);
    setAdjustAmount("");
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-muted-foreground text-sm mt-1">View and manage all registered users</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Users", value: users.length },
          { label: "Total Wallet Balance", value: formatCurrency(users.reduce((s, u) => s + u.walletBalance, 0)) },
          { label: "Total Bonus Balance", value: formatCurrency(users.reduce((s, u) => s + u.bonusBalance, 0)) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-4 text-center">
            <p className="text-xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="Search by name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-input border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
        />
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">User</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Contact</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Wallet</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Bonus</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Joined</th>
                <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                        {u.avatar}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm">{u.email}</p>
                    <p className="text-xs text-muted-foreground">{u.phone}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-bold text-primary">{formatCurrency(u.walletBalance)}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-bold text-accent">{formatCurrency(u.bonusBalance)}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm text-muted-foreground">{formatDate(u.createdAt)}</p>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => setSelectedUser(u)}
                      className="flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/30 rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-primary/20 transition-colors"
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      Adjust
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Balance Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSelectedUser(null)} />
          <div className="relative bg-card border border-border rounded-2xl p-6 w-full max-w-md mx-4 z-10">
            <h3 className="font-bold text-lg mb-2">Adjust Wallet Balance</h3>
            <p className="text-sm text-muted-foreground mb-4">
              User: <span className="text-foreground font-semibold">{selectedUser.name}</span>
              <br />
              Current Balance: <span className="text-primary font-bold">{formatCurrency(selectedUser.walletBalance)}</span>
            </p>
            <div className="flex gap-2 mb-4">
              {(["add", "deduct"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setAdjustType(t)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                    adjustType === t ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground"
                  }`}
                >
                  {t === "add" ? "Add Balance" : "Deduct Balance"}
                </button>
              ))}
            </div>
            <input
              type="number"
              placeholder="Enter amount"
              value={adjustAmount}
              onChange={(e) => setAdjustAmount(e.target.value)}
              min="1"
              className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => setSelectedUser(null)} className="flex-1 bg-secondary rounded-xl py-3 font-semibold">Cancel</button>
              <button
                onClick={handleAdjustBalance}
                disabled={!adjustAmount}
                className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 font-semibold disabled:opacity-40 hover:bg-primary/90 transition-colors"
              >
                Apply Adjustment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
