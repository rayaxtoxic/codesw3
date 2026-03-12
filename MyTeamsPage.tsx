"use client";

import { useState, useEffect } from "react";
import { db, UserTeam, ContestEntry } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { formatCurrency, formatDate } from "@/lib/helpers";
import { Users, Trophy, Clock, ArrowLeft } from "lucide-react";

interface MyTeamsPageProps {
  onBack: () => void;
}

export default function MyTeamsPage({ onBack }: MyTeamsPageProps) {
  const { user } = useAuth();
  const [teams, setTeams] = useState<UserTeam[]>([]);
  const [entries, setEntries] = useState<ContestEntry[]>([]);

  useEffect(() => {
    if (!user) return;
    setTeams(db.getTeamsByUser(user.id));
    setEntries(db.getEntriesByUser(user.id));
  }, [user?.id]);

  if (!user) return null;

  const totalWinnings = entries.reduce((s, e) => s + e.winnings, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-2 rounded-xl hover:bg-secondary transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-bold">My Teams & Contests</h2>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Contests Joined", value: entries.length, icon: Trophy },
          { label: "Teams Created", value: teams.length, icon: Users },
          { label: "Total Winnings", value: formatCurrency(totalWinnings), icon: Clock },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-4 text-center">
            <Icon className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="text-xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {teams.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-2xl">
          <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="text-xl font-bold mb-2">No teams yet</p>
          <p className="text-muted-foreground mb-6">Create your first team by joining a contest</p>
          <button onClick={onBack} className="bg-primary text-primary-foreground rounded-xl px-6 py-3 font-semibold">
            Explore Contests
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <h3 className="font-bold">My Teams</h3>
          {teams.map((team) => {
            const match = db.getMatchById(team.matchId);
            const contest = db.getContestById(team.contestId);
            const entry = entries.find((e) => e.teamId === team.id);
            const captainPlayer = db.getPlayers().find((p) => p.id === team.captain);
            const vcPlayer = db.getPlayers().find((p) => p.id === team.viceCaptain);

            return (
              <div key={team.id} className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-bold">{match?.team1Short} vs {match?.team2Short}</p>
                    <p className="text-sm text-muted-foreground">{contest?.name}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    team.status === "confirmed" ? "text-green-400 bg-green-400/10" : "text-yellow-400 bg-yellow-400/10"
                  }`}>
                    {team.status.toUpperCase()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-secondary rounded-xl p-3">
                    <p className="text-xs text-muted-foreground mb-1">Captain</p>
                    <p className="font-semibold text-sm">{captainPlayer?.name || "-"}</p>
                    <p className="text-xs text-primary">2x Points</p>
                  </div>
                  <div className="bg-secondary rounded-xl p-3">
                    <p className="text-xs text-muted-foreground mb-1">Vice Captain</p>
                    <p className="font-semibold text-sm">{vcPlayer?.name || "-"}</p>
                    <p className="text-xs text-accent">1.5x Points</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border text-sm">
                  <span className="text-muted-foreground">{team.players.length} players • {team.totalCredits} credits</span>
                  <div className="flex items-center gap-3">
                    {entry && entry.winnings > 0 && (
                      <span className="text-green-400 font-bold">Won: {formatCurrency(entry.winnings)}</span>
                    )}
                    {team.points > 0 && (
                      <span className="text-primary font-bold">{team.points} pts</span>
                    )}
                    <span className="text-muted-foreground text-xs">{formatDate(team.createdAt)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
