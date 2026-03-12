"use client";

import { useState, useEffect } from "react";
import { db, Contest, Match } from "@/lib/store";
import { formatCurrency, formatDate, getContestTypeColor } from "@/lib/helpers";
import { Plus, Trophy, Users, X, Clock } from "lucide-react";

export default function AdminContests() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [showAddContest, setShowAddContest] = useState(false);
  const [showAddMatch, setShowAddMatch] = useState(false);

  const reload = () => {
    setContests(db.getContests());
    setMatches(db.getMatches());
  };
  useEffect(reload, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Contests & Matches</h1>
          <p className="text-muted-foreground text-sm mt-1">Create and manage contests for users</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowAddMatch(true)}
            className="bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm font-semibold hover:border-primary/50 transition-colors"
          >
            + Add Match
          </button>
          <button
            onClick={() => setShowAddContest(true)}
            className="bg-primary text-primary-foreground rounded-xl px-4 py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Contest
          </button>
        </div>
      </div>

      {/* Matches */}
      <div>
        <h2 className="font-bold mb-4">Matches ({matches.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {matches.map((match) => {
            const matchContests = contests.filter((c) => c.matchId === match.id);
            return (
              <div key={match.id} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm capitalize text-muted-foreground">{match.sport}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    match.status === "live" ? "bg-red-400/10 text-red-400" : "bg-primary/10 text-primary"
                  }`}>
                    {match.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-lg">{match.team1Short}</span>
                  <span className="text-muted-foreground text-sm">VS</span>
                  <span className="font-bold text-lg">{match.team2Short}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-1">{match.venue}</p>
                <p className="text-xs text-muted-foreground mb-3">{formatDate(match.startTime)}</p>
                <div className="flex items-center gap-2 pt-3 border-t border-border">
                  <Trophy className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{matchContests.length} contest(s)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contests */}
      <div>
        <h2 className="font-bold mb-4">All Contests ({contests.length})</h2>
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Contest</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Match</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Prize Pool</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Entry Fee</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Teams</th>
                  <th className="text-left px-5 py-4 text-xs font-semibold text-muted-foreground uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {contests.map((c) => {
                  const match = matches.find((m) => m.id === c.matchId);
                  const pct = Math.round((c.filledTeams / c.maxTeams) * 100);
                  return (
                    <tr key={c.id} className="hover:bg-secondary/30">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-sm">{c.name}</p>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${getContestTypeColor(c.type)}`}>
                          {c.type.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-muted-foreground">
                        {match ? `${match.team1Short} vs ${match.team2Short}` : "-"}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-primary">{formatCurrency(c.totalPrize)}</p>
                        <p className="text-xs text-muted-foreground">1st: {formatCurrency(c.firstPrize)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold">{c.entryFee === 0 ? "FREE" : `₹${c.entryFee}`}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm">{c.filledTeams.toLocaleString()} / {c.maxTeams.toLocaleString()}</p>
                        <div className="w-20 bg-secondary rounded-full h-1.5 mt-1">
                          <div className="h-1.5 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          c.status === "live" ? "bg-red-400/10 text-red-400" :
                          c.status === "upcoming" ? "bg-primary/10 text-primary" :
                          "bg-gray-400/10 text-gray-400"
                        }`}>
                          {c.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Match Modal */}
      {showAddMatch && <AddMatchModal onClose={() => setShowAddMatch(false)} onSave={reload} />}
      {/* Add Contest Modal */}
      {showAddContest && <AddContestModal matches={matches} onClose={() => setShowAddContest(false)} onSave={reload} />}
    </div>
  );
}

function AddMatchModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    sport: "cricket" as "cricket" | "football" | "kabaddi" | "basketball",
    team1: "", team1Short: "", team2: "", team2Short: "",
    startTime: "", venue: "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      db.addMatch({ ...form, status: "upcoming" });
      setSaving(false);
      onSave();
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-2xl p-6 w-full max-w-lg mx-4 z-10 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg">Add New Match</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Sport</label>
            <select
              value={form.sport}
              onChange={(e) => setForm({ ...form, sport: e.target.value as typeof form.sport })}
              className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary"
            >
              <option value="cricket">Cricket</option>
              <option value="football">Football</option>
              <option value="kabaddi">Kabaddi</option>
              <option value="basketball">Basketball</option>
            </select>
          </div>
          {[
            { key: "team1", label: "Team 1 Name", placeholder: "e.g. Mumbai Indians" },
            { key: "team1Short", label: "Team 1 Short", placeholder: "e.g. MI" },
            { key: "team2", label: "Team 2 Name", placeholder: "e.g. Chennai Super Kings" },
            { key: "team2Short", label: "Team 2 Short", placeholder: "e.g. CSK" },
            { key: "venue", label: "Venue", placeholder: "Stadium name, City" },
          ].map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="text-sm font-medium text-muted-foreground block mb-2">{label}</label>
              <input
                type="text"
                placeholder={placeholder}
                value={(form as Record<string, string>)[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                required
              />
            </div>
          ))}
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Match Start Time</label>
            <input
              type="datetime-local"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: new Date(e.target.value).toISOString() })}
              className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary"
              required
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 bg-secondary rounded-xl py-3 font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 font-semibold disabled:opacity-40">
              {saving ? "Saving..." : "Add Match"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddContestModal({ matches, onClose, onSave }: { matches: Match[]; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    matchId: matches[0]?.id || "",
    name: "",
    entryFee: "49",
    totalPrize: "100000",
    maxTeams: "10000",
    firstPrize: "25000",
    type: "mega" as Contest["type"],
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      db.addContest({
        matchId: form.matchId,
        name: form.name,
        entryFee: Number(form.entryFee),
        totalPrize: Number(form.totalPrize),
        maxTeams: Number(form.maxTeams),
        firstPrize: Number(form.firstPrize),
        prizeBreakdown: [{ rank: "1st", prize: Number(form.firstPrize) }],
        type: form.type,
        status: "upcoming",
      });
      setSaving(false);
      onSave();
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-2xl p-6 w-full max-w-lg mx-4 z-10 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg">Create New Contest</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-secondary"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Match</label>
            <select
              value={form.matchId}
              onChange={(e) => setForm({ ...form, matchId: e.target.value })}
              className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-primary"
              required
            >
              {matches.map((m) => (
                <option key={m.id} value={m.id}>{m.team1Short} vs {m.team2Short} ({m.sport})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Contest Name</label>
            <input
              type="text"
              placeholder="e.g. Mega Contest"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground block mb-2">Contest Type</label>
            <div className="grid grid-cols-4 gap-2">
              {(["mega", "small", "free", "head2head"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm({ ...form, type: t })}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    form.type === t ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border text-muted-foreground"
                  }`}
                >
                  {t === "head2head" ? "H2H" : t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {[
            { key: "entryFee", label: "Entry Fee (₹)", placeholder: "0 for free", type: "number" },
            { key: "totalPrize", label: "Total Prize Pool (₹)", placeholder: "e.g. 100000", type: "number" },
            { key: "firstPrize", label: "1st Prize (₹)", placeholder: "e.g. 25000", type: "number" },
            { key: "maxTeams", label: "Max Teams", placeholder: "e.g. 10000", type: "number" },
          ].map(({ key, label, placeholder, type }) => (
            <div key={key}>
              <label className="text-sm font-medium text-muted-foreground block mb-2">{label}</label>
              <input
                type={type}
                placeholder={placeholder}
                value={(form as Record<string, string>)[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                min="0"
                className="w-full bg-input border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                required
              />
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 bg-secondary rounded-xl py-3 font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 bg-primary text-primary-foreground rounded-xl py-3 font-semibold disabled:opacity-40">
              {saving ? "Creating..." : "Create Contest"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
