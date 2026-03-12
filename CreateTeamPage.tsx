"use client";

import { useState, useEffect } from "react";
import { db, Player } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { ArrowLeft, CheckCircle, Info, Users } from "lucide-react";

interface CreateTeamPageProps {
  matchId: string;
  contestId: string;
  onNavigate: (page: string, data?: Record<string, string>) => void;
}

const ROLE_LIMITS = {
  cricket: {
    wicketkeeper: { min: 1, max: 4 },
    batsman: { min: 3, max: 6 },
    allrounder: { min: 1, max: 4 },
    bowler: { min: 3, max: 6 },
  },
};

const ROLE_DISPLAY: Record<string, string> = {
  wicketkeeper: "WK",
  batsman: "BAT",
  bowler: "BOWL",
  allrounder: "AR",
  forward: "FW",
  midfielder: "MF",
  defender: "DEF",
  goalkeeper: "GK",
};

const MAX_CREDITS = 100;
const TEAM_SIZE = 11;

export default function CreateTeamPage({ matchId, contestId, onNavigate }: CreateTeamPageProps) {
  const { user, refreshUser } = useAuth();
  const [players, setPlayers] = useState<Player[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [captain, setCaptain] = useState<string>("");
  const [viceCaptain, setViceCaptain] = useState<string>("");
  const [step, setStep] = useState<"select" | "captain" | "confirm">("select");
  const [filterRole, setFilterRole] = useState("all");
  const [filterTeam, setFilterTeam] = useState("all");
  const [saving, setSaving] = useState(false);
  const [match, setMatch] = useState(db.getMatchById(matchId));
  const [contest, setContest] = useState(db.getContestById(contestId));
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    const p = db.getPlayersByMatch(matchId);
    setPlayers(p);
  }, [matchId]);

  const selectedPlayers = players.filter((p) => selected.has(p.id));
  const usedCredits = selectedPlayers.reduce((s, p) => s + p.credits, 0);
  const remainingCredits = MAX_CREDITS - usedCredits;

  const teams = [...new Set(players.map((p) => p.team))];
  const roles = ["all", ...new Set(players.map((p) => p.role))];

  const filteredPlayers = players.filter((p) => {
    if (filterRole !== "all" && p.role !== filterRole) return false;
    if (filterTeam !== "all" && p.team !== filterTeam) return false;
    return true;
  });

  const togglePlayer = (player: Player) => {
    if (selected.has(player.id)) {
      const next = new Set(selected);
      next.delete(player.id);
      if (captain === player.id) setCaptain("");
      if (viceCaptain === player.id) setViceCaptain("");
      setSelected(next);
    } else {
      if (selected.size >= TEAM_SIZE) return;
      if (usedCredits + player.credits > MAX_CREDITS) return;
      // Check team limit (max 7 from one team)
      const teamCount = selectedPlayers.filter((p) => p.team === player.team).length;
      if (teamCount >= 7) return;
      setSelected(new Set([...selected, player.id]));
    }
  };

  const handleJoin = async () => {
    if (!user || !captain || !viceCaptain) return;
    setSaving(true);
    // Save team
    const team = db.saveTeam({
      userId: user.id,
      matchId,
      contestId,
      name: `Team ${Date.now()}`,
      players: [...selected],
      captain,
      viceCaptain,
      totalCredits: usedCredits,
      points: 0,
      status: "confirmed",
    });
    // Join contest
    const result = db.joinContest(user.id, contestId, team.id);
    refreshUser();
    setSaving(false);
    if (result.success) {
      setMessage({ type: "success", text: "Team created and contest joined successfully!" });
      setTimeout(() => onNavigate("myteams"), 1500);
    } else {
      setMessage({ type: "error", text: result.message });
    }
  };

  if (!match || !contest) return <div className="p-8 text-center text-muted-foreground">Match or contest not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => onNavigate("home")} className="p-2 rounded-xl hover:bg-secondary transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="font-bold text-lg">{match.team1Short} vs {match.team2Short}</h2>
          <p className="text-sm text-muted-foreground">{contest.name} • ₹{contest.entryFee} Entry</p>
        </div>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-4 mb-6">
        {[
          { label: "Pick Players", key: "select" },
          { label: "Choose Captain", key: "captain" },
          { label: "Confirm", key: "confirm" },
        ].map(({ label, key }, i) => (
          <div key={key} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
              step === key ? "bg-primary text-primary-foreground" :
              ["select", "captain", "confirm"].indexOf(step) > i ? "bg-primary/30 text-primary" :
              "bg-secondary text-muted-foreground"
            }`}>
              {i + 1}
            </div>
            <span className={`text-sm font-medium ${step === key ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
            {i < 2 && <div className="flex-1 h-px bg-border" />}
          </div>
        ))}
      </div>

      {/* Credits bar */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{selected.size}/{TEAM_SIZE}</p>
            <p className="text-xs text-muted-foreground">Players</p>
          </div>
          <div className="flex-1 mx-6">
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
              <span>Credits Used: {usedCredits.toFixed(1)}</span>
              <span>Remaining: {remainingCredits.toFixed(1)}</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div
                className="h-2 rounded-full bg-primary transition-all"
                style={{ width: `${(usedCredits / MAX_CREDITS) * 100}%` }}
              />
            </div>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{remainingCredits.toFixed(1)}</p>
            <p className="text-xs text-muted-foreground">Credits Left</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {["wicketkeeper", "batsman", "allrounder", "bowler"].map((role) => {
            const count = selectedPlayers.filter((p) => p.role === role).length;
            return (
              <div key={role} className="bg-secondary rounded-lg px-3 py-1 text-xs">
                <span className="text-muted-foreground">{ROLE_DISPLAY[role]}: </span>
                <span className="font-bold text-foreground">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {step === "select" && (
        <>
          {/* Filters */}
          <div className="flex gap-2 mb-4 overflow-x-auto">
            <div className="flex gap-1 bg-card border border-border rounded-xl p-1">
              {["all", ...teams].map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterTeam(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    filterTeam === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t === "all" ? "All" : t}
                </button>
              ))}
            </div>
            <div className="flex gap-1 bg-card border border-border rounded-xl p-1">
              {["all", "wicketkeeper", "batsman", "allrounder", "bowler"].map((r) => (
                <button
                  key={r}
                  onClick={() => setFilterRole(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    filterRole === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {r === "all" ? "All" : ROLE_DISPLAY[r]}
                </button>
              ))}
            </div>
          </div>

          {/* Players list */}
          <div className="space-y-2 mb-6">
            {filteredPlayers.map((player) => {
              const isSelected = selected.has(player.id);
              const canSelect = !isSelected && selected.size < TEAM_SIZE && usedCredits + player.credits <= MAX_CREDITS;
              return (
                <button
                  key={player.id}
                  onClick={() => togglePlayer(player)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    isSelected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30"
                  } ${!canSelect && !isSelected ? "opacity-40" : ""}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                    isSelected ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                  }`}>
                    {ROLE_DISPLAY[player.role]}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-sm">{player.name}</p>
                    <p className="text-xs text-muted-foreground">{player.team} • {player.selectionPercentage}% selected</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">{player.credits} Cr</p>
                    <div className={`text-xs px-2 py-0.5 rounded-full ${
                      player.selectionPercentage > 70 ? "text-green-400 bg-green-400/10" : "text-muted-foreground bg-secondary"
                    }`}>
                      {player.selectionPercentage}%
                    </div>
                  </div>
                  {isSelected && <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          <button
            disabled={selected.size < TEAM_SIZE}
            onClick={() => setStep("captain")}
            className="w-full bg-primary text-primary-foreground rounded-xl py-4 font-bold text-lg disabled:opacity-40 hover:bg-primary/90 transition-colors"
          >
            {selected.size < TEAM_SIZE ? `Select ${TEAM_SIZE - selected.size} more player(s)` : "Next: Choose Captain"}
          </button>
        </>
      )}

      {step === "captain" && (
        <>
          <div className="bg-secondary/50 border border-border rounded-xl p-4 mb-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              Captain gets <span className="text-primary font-bold">2x</span> points and Vice Captain gets{" "}
              <span className="text-accent font-bold">1.5x</span> points.
            </p>
          </div>
          <div className="space-y-2 mb-6">
            {selectedPlayers.map((player) => (
              <div key={player.id} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card">
                <div className="flex-1">
                  <p className="font-semibold">{player.name}</p>
                  <p className="text-xs text-muted-foreground">{player.team} • {ROLE_DISPLAY[player.role]}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setCaptain(player.id); if (viceCaptain === player.id) setViceCaptain(""); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      captain === player.id ? "bg-yellow-400 text-black border-yellow-400" : "border-border text-muted-foreground hover:border-yellow-400/50"
                    }`}
                  >
                    C
                  </button>
                  <button
                    onClick={() => { setViceCaptain(player.id); if (captain === player.id) setCaptain(""); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      viceCaptain === player.id ? "bg-blue-400 text-black border-blue-400" : "border-border text-muted-foreground hover:border-blue-400/50"
                    }`}
                  >
                    VC
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep("select")} className="flex-1 bg-secondary rounded-xl py-4 font-semibold">Back</button>
            <button
              disabled={!captain || !viceCaptain}
              onClick={() => setStep("confirm")}
              className="flex-1 bg-primary text-primary-foreground rounded-xl py-4 font-bold disabled:opacity-40"
            >
              Preview Team
            </button>
          </div>
        </>
      )}

      {step === "confirm" && (
        <>
          <div className="bg-card border border-border rounded-2xl p-6 mb-6">
            <h3 className="font-bold text-lg mb-4">Team Preview</h3>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {selectedPlayers.map((player) => (
                <div key={player.id} className="flex items-center gap-3 bg-secondary rounded-xl p-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                    {ROLE_DISPLAY[player.role]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{player.name}</p>
                    <p className="text-xs text-muted-foreground">{player.team}</p>
                  </div>
                  <div className="ml-auto flex gap-1">
                    {captain === player.id && <span className="text-xs bg-yellow-400 text-black rounded px-1 font-bold">C</span>}
                    {viceCaptain === player.id && <span className="text-xs bg-blue-400 text-black rounded px-1 font-bold">VC</span>}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-muted-foreground">Contest Entry Fee</span>
                <span className="font-bold">{contest.entryFee === 0 ? "FREE" : `₹${contest.entryFee}`}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-muted-foreground">Your Wallet Balance</span>
                <span className="font-bold text-primary">₹{user?.walletBalance || 0}</span>
              </div>
              {contest.entryFee > 0 && (
                <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span>Balance after joining</span>
                  <span>₹{(user?.walletBalance || 0) - contest.entryFee}</span>
                </div>
              )}
            </div>
          </div>

          {message && (
            <div className={`mb-4 p-4 rounded-xl ${
              message.type === "success" ? "bg-green-400/10 border border-green-400/30 text-green-400" : "bg-red-400/10 border border-red-400/30 text-red-400"
            }`}>
              {message.text}
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep("captain")} className="flex-1 bg-secondary rounded-xl py-4 font-semibold">Back</button>
            <button
              onClick={handleJoin}
              disabled={saving || (contest.entryFee > 0 && (user?.walletBalance || 0) < contest.entryFee)}
              className="flex-1 bg-primary text-primary-foreground rounded-xl py-4 font-bold disabled:opacity-40 hover:bg-primary/90 transition-colors"
            >
              {saving ? "Joining..." : contest.entryFee === 0 ? "Join Free Contest" : `Pay ₹${contest.entryFee} & Join`}
            </button>
          </div>
          {contest.entryFee > 0 && (user?.walletBalance || 0) < contest.entryFee && (
            <button
              onClick={() => onNavigate("wallet")}
              className="w-full mt-3 bg-accent text-accent-foreground rounded-xl py-3 font-semibold"
            >
              Add Money to Wallet
            </button>
          )}
        </>
      )}
    </div>
  );
}
