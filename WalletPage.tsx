"use client";

import { useState, useEffect } from "react";
import { db, DepositRequest, WithdrawRequest, Transaction } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/helpers";
import {
  Wallet, ArrowDownCircle, ArrowUpCircle, Clock, CheckCircle, XCircle,
  Copy, QrCode, AlertCircle, ArrowLeft
} from "lucide-react";

// Company QR/UPI details (admin configures this in production)
const COMPANY_UPI = "fantasypro11@upi";
const COMPANY_NAME = "FantasyPro11";

interface WalletPageProps {
  onBack: () => void;
}

type Tab = "overview" | "deposit" | "withdraw" | "history";

export default function WalletPage({ onBack }: WalletPageProps) {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawRequest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const loadData = () => {
    if (!user) return;
    setDeposits(db.getDepositsByUser(user.id));
    setWithdrawals(db.getWithdrawalsByUser(user.id));
    setTransactions(db.getTransactionsByUser(user.id));
    refreshUser();
  };

  useEffect(() => { loadData(); }, [user?.id]);

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-2 rounded-xl hover:bg-secondary transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold">My Wallet</h2>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Wallet className="w-5 h-5 text-primary" />
            <span className="text-sm text-muted-foreground">Wallet Balance</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{formatCurrency(user.walletBalance)}</p>
          <p className="text-xs text-muted-foreground mt-1">Available to play & withdraw</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="w-5 h-5 text-accent" />
            <span className="text-sm text-muted-foreground">Bonus Balance</span>
          </div>
          <p className="text-3xl font-bold text-accent">{formatCurrency(user.bonusBalance)}</p>
          <p className="text-xs text-muted-foreground mt-1">Can be used to join contests</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-secondary rounded-xl p-1 mb-6">
        {([
          { key: "overview", label: "Overview" },
          { key: "deposit", label: "Add Money" },
          { key: "withdraw", label: "Withdraw" },
          { key: "history", label: "History" },
        ] as { key: Tab; label: string }[]).map(({ key, label }) => (
          <button
            key={key}
            onClick={() => { setTab(key); loadData(); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setTab("deposit")}
              className="bg-primary/10 border border-primary/30 rounded-2xl p-5 text-left hover:bg-primary/15 transition-colors"
            >
              <ArrowDownCircle className="w-8 h-8 text-primary mb-3" />
              <p className="font-bold">Add Money</p>
              <p className="text-sm text-muted-foreground mt-1">Pay via UPI & submit UTR</p>
            </button>
            <button
              onClick={() => setTab("withdraw")}
              className="bg-accent/10 border border-accent/30 rounded-2xl p-5 text-left hover:bg-accent/15 transition-colors"
            >
              <ArrowUpCircle className="w-8 h-8 text-accent mb-3" />
              <p className="font-bold">Withdraw</p>
              <p className="text-sm text-muted-foreground mt-1">Transfer to bank account</p>
            </button>
          </div>

          {/* Recent transactions preview */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold mb-4">Recent Transactions</h3>
            {transactions.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">No transactions yet</p>
            ) : (
              <div className="space-y-3">
                {transactions.slice(0, 5).map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} />
                ))}
              </div>
            )}
            {transactions.length > 5 && (
              <button onClick={() => setTab("history")} className="w-full mt-3 text-primary text-sm font-semibold hover:underline">
                View All Transactions
              </button>
            )}
          </div>
        </div>
      )}

      {tab === "deposit" && (
        <DepositForm
          userId={user.id}
          onSuccess={() => { loadData(); setTab("overview"); }}
        />
      )}

      {tab === "withdraw" && (
        <WithdrawForm
          userId={user.id}
          balance={user.walletBalance}
          onSuccess={() => { loadData(); setTab("overview"); }}
        />
      )}

      {tab === "history" && (
        <div className="space-y-4">
          {/* Deposit requests */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold mb-4">Deposit Requests</h3>
            {deposits.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">No deposit requests</p>
            ) : (
              <div className="space-y-3">
                {deposits.map((d) => (
                  <div key={d.id} className="flex items-center justify-between p-3 bg-secondary rounded-xl">
                    <div>
                      <p className="font-semibold text-sm">+{formatCurrency(d.amount)}</p>
                      <p className="text-xs text-muted-foreground">UTR: {d.utrNumber}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(d.createdAt)}</p>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getStatusColor(d.status)}`}>
                      {d.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Withdrawal requests */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold mb-4">Withdrawal Requests</h3>
            {withdrawals.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">No withdrawal requests</p>
            ) : (
              <div className="space-y-3">
                {withdrawals.map((w) => (
                  <div key={w.id} className="flex items-center justify-between p-3 bg-secondary rounded-xl">
                    <div>
                      <p className="font-semibold text-sm">-{formatCurrency(w.amount)}</p>
                      <p className="text-xs text-muted-foreground">{w.bankName} • {w.accountNumber}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(w.createdAt)}</p>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getStatusColor(w.status)}`}>
                      {w.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* All transactions */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold mb-4">All Transactions</h3>
            {transactions.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">No transactions</p>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <TransactionRow key={tx.id} tx={tx} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function TransactionRow({ tx }: { tx: Transaction }) {
  const isCredit = tx.amount > 0;
  return (
    <div className="flex items-center gap-3">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
        isCredit ? "bg-green-400/10" : "bg-red-400/10"
      }`}>
        {isCredit ? <ArrowDownCircle className="w-5 h-5 text-green-400" /> : <ArrowUpCircle className="w-5 h-5 text-red-400" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{tx.description}</p>
        <p className="text-xs text-muted-foreground">{formatDate(tx.createdAt)}</p>
      </div>
      <p className={`font-bold text-sm flex-shrink-0 ${isCredit ? "text-green-400" : "text-red-400"}`}>
        {isCredit ? "+" : ""}{formatCurrency(Math.abs(tx.amount))}
      </p>
    </div>
  );
}

function DepositForm({ userId, onSuccess }: { userId: string; onSuccess: () => void }) {
  const [amount, setAmount] = useState("");
  const [utr, setUtr] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const quickAmounts = [100, 200, 500, 1000, 2000, 5000];

  const copyUpi = () => {
    navigator.clipboard.writeText(COMPANY_UPI).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !utr || Number(amount) < 50) return;
    setLoading(true);
    setTimeout(() => {
      db.submitDeposit(userId, Number(amount), utr.trim());
      setLoading(false);
      setSubmitted(true);
      setTimeout(onSuccess, 2000);
    }, 800);
  };

  if (submitted) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-bold mb-2">Request Submitted!</h3>
        <p className="text-muted-foreground">Your deposit request is under review. Amount will be credited within 30 minutes.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step 1: Pay */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">1</div>
          <h3 className="font-bold">Pay via UPI</h3>
        </div>
        <div className="bg-secondary rounded-xl p-4 mb-4 text-center">
          <QrCode className="w-24 h-24 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-xs text-muted-foreground mb-2">Scan QR or pay to UPI ID</p>
          <div className="flex items-center justify-center gap-2 bg-card rounded-lg px-4 py-2.5 border border-border">
            <span className="font-mono font-bold">{COMPANY_UPI}</span>
            <button onClick={copyUpi} className="text-primary hover:text-primary/80 transition-colors">
              {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Pay to: <span className="text-foreground font-semibold">{COMPANY_NAME}</span></p>
        </div>
        <div className="bg-accent/10 border border-accent/30 rounded-xl p-3 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            Note the <span className="text-foreground font-semibold">UTR/Reference number</span> from your UPI app after payment.
            You will need it in Step 2.
          </p>
        </div>
      </div>

      {/* Step 2: Submit UTR */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">2</div>
          <h3 className="font-bold">Submit Payment Details</h3>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Amount Paid (₹)</label>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {quickAmounts.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAmount(String(a))}
                  className={`py-2 rounded-xl text-sm font-semibold border transition-all ${
                    amount === String(a) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  ₹{a}
                </button>
              ))}
            </div>
            <input
              type="number"
              placeholder="Enter amount (min ₹50)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="50"
              className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">UTR / Reference Number</label>
            <input
              type="text"
              placeholder="12-digit UTR from UPI app"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">Find this in your UPI transaction history</p>
          </div>
          <button
            type="submit"
            disabled={loading || !amount || !utr}
            className="w-full bg-primary text-primary-foreground rounded-xl py-4 font-bold disabled:opacity-40 hover:bg-primary/90 transition-colors"
          >
            {loading ? "Submitting..." : "Submit for Verification"}
          </button>
        </form>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold">How it works</span>
        </div>
        <ul className="space-y-1 text-xs text-muted-foreground">
          <li>• Pay to our UPI ID and note the UTR number</li>
          <li>• Submit the amount and UTR number above</li>
          <li>• Admin verifies and credits within 30 minutes</li>
          <li>• Min deposit: ₹50 | Max deposit: ₹50,000</li>
        </ul>
      </div>
    </div>
  );
}

function WithdrawForm({ userId, balance, onSuccess }: { userId: string; balance: number; onSuccess: () => void }) {
  const [form, setForm] = useState({
    amount: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    accountHolder: "",
    upiId: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [method, setMethod] = useState<"bank" | "upi">("bank");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(form.amount);
    if (amt < 100) { setError("Minimum withdrawal is ₹100"); return; }
    if (amt > balance) { setError("Insufficient wallet balance"); return; }
    setLoading(true);
    setError("");
    setTimeout(() => {
      db.requestWithdrawal(userId, amt, {
        bankName: method === "bank" ? form.bankName : "UPI",
        accountNumber: method === "bank" ? form.accountNumber : form.upiId,
        ifscCode: method === "bank" ? form.ifscCode : "N/A",
        accountHolder: form.accountHolder || "Account Holder",
        upiId: form.upiId,
      });
      setLoading(false);
      setSubmitted(true);
      setTimeout(onSuccess, 2000);
    }, 800);
  };

  if (submitted) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
        <h3 className="text-xl font-bold mb-2">Withdrawal Requested!</h3>
        <p className="text-muted-foreground">Your withdrawal is being processed. Amount will be transferred within 24 hours.</p>
      </div>
    );
  }

  if (balance < 100) {
    return (
      <div className="text-center py-12">
        <XCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold mb-2">Insufficient Balance</h3>
        <p className="text-muted-foreground mb-4">You need at least ₹100 to withdraw. Current balance: {formatCurrency(balance)}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex gap-2 mb-6">
          {(["bank", "upi"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                method === m ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground"
              }`}
            >
              {m === "bank" ? "Bank Transfer" : "UPI Transfer"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Amount to Withdraw (₹)</label>
            <input
              type="number"
              placeholder="Min ₹100"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              min="100"
              max={balance}
              className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">Available: {formatCurrency(balance)}</p>
          </div>

          {method === "bank" ? (
            <>
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">Bank Name</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC Bank"
                  value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                  className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">Account Number</label>
                <input
                  type="text"
                  placeholder="Your bank account number"
                  value={form.accountNumber}
                  onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
                  className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">IFSC Code</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC0001234"
                  value={form.ifscCode}
                  onChange={(e) => setForm({ ...form, ifscCode: e.target.value.toUpperCase() })}
                  className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground block mb-2">Account Holder Name</label>
                <input
                  type="text"
                  placeholder="Name as per bank account"
                  value={form.accountHolder}
                  onChange={(e) => setForm({ ...form, accountHolder: e.target.value })}
                  className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                  required
                />
              </div>
            </>
          ) : (
            <div>
              <label className="text-sm font-medium text-muted-foreground block mb-2">UPI ID</label>
              <input
                type="text"
                placeholder="yourname@upi"
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                required
              />
            </div>
          )}

          {error && (
            <div className="bg-destructive/10 border border-destructive/30 rounded-xl px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-primary-foreground rounded-xl py-4 font-bold disabled:opacity-40 hover:bg-primary/90 transition-colors"
          >
            {loading ? "Processing..." : "Request Withdrawal"}
          </button>
        </form>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Withdrawal Info</span>
        </div>
        <ul className="space-y-1 text-xs text-muted-foreground">
          <li>• Min withdrawal: ₹100 | Max: ₹10,000/day</li>
          <li>• Processing time: 24 hours (working days)</li>
          <li>• Amount is deducted immediately and held</li>
          <li>• Rejected withdrawals are refunded to wallet</li>
        </ul>
      </div>
    </div>
  );
}
