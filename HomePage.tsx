"use client";

import { useState, useEffect } from "react";
import { db, Match, Contest } from "@/lib/store";
import { formatCurrency, formatTime, getContestTypeColor, fillPercentage } from "@/lib/helpers";
import { Clock, Users, Trophy, ChevronRight, Flame, Filter } from "lucide-react";

interface HomePageProps {
  onNavigate: (page: string, data?: Record<string, string>) => void;
}

const SPORTS = ["All", "Cricket", "Football", "Kabaddi", "Basketball"];

export default function HomePage({ onNavigate }: HomePageProps) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<string | null>(null);
  const [contests, setContests] = useState<Contest[]>([]);
  const [sport, setSport] = useState("All");
  const [contestFilter, setContestFilter] = useState("all");

  useEffect(() => {
    const m = db.getMatches();
    setMatches(m);
  }, []);

  useEffect(() => {
    if (selectedMatch) {
      const c = db.getContestsByMatch(selectedMatch);
      setContests(c);
    }
  }, [selectedMatch]);

  const filteredMatches = sport === "All"
    ? matches
    : matches.filter((m) => m.sport === sport.toLowerCase());

  const filteredContests = contestFilter === "all"
    ? contests
    : contests.filter((c) => c.type === contestFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Banner */}
      <div className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute right-0 top-0 w-64 h-64 rounded-full bg-primary translate-x-20 -translate-y-20" />
          <div className="absolute left-0 bottom-0 w-48 h-48 rounded-full bg-accent -translate-x-10 translate-y-10" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-5 h-5 text-accent" />
            <span className="text-accent text-sm font-semibold">TODAY'S CONTESTS</span>
          </div>
          <h2 className="text-2xl font-bold mb-1">Win Up To <span className="text-primary">₹2 Crore</span></h2>
          <p className="text-muted-foreground text-sm">Multiple contests running across sports. Pick your team now!</p>
        </div>
      </div>

      {/* Sport Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {SPORTS.map((s) => (
          <button
            key={s}
            onClick={() => { setSport(s); setSelectedMatch(null); }}
            className={`flex-shrink-0 px-5 py-2 rounded-xl text-sm font-semibold border transition-all ${
              sport === s
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Matches */}
      <div>
        <h3 className="text-lg font-bold mb-3">Upcoming Matches</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMatches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              isSelected={selectedMatch === match.id}
              onClick={() => setSelectedMatch(match.id === selectedMatch ? null : match.id)}
            />
          ))}
        </div>
      </div>

      {/* Contests */}
      {selectedMatch && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">Available Contests</h3>
            <div className="flex gap-2">
              {["all", "mega", "small", "free", "head2head"].map((f) => (
                <button
                  key={f}
                  onClick={() => setContestFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all capitalize ${
                    contestFilter === f
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {f === "head2head" ? "H2H" : f}
                </button>
              ))}
            </div>
          </div>
          {filteredContests.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No contests found</div>
          ) : (
            <div className="space-y-3">
              {filteredContests.map((contest) => (
                <ContestCard
                  key={contest.id}
                  contest={contest}
                  matchId={selectedMatch}
                  onJoin={() => onNavigate("create-team", { matchId: selectedMatch, contestId: contest.id })}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {!selectedMatch && (
        <div className="text-center py-12 border border-dashed border-border rounded-2xl text-muted-foreground">
          <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">Select a match to view contests</p>
          <p className="text-sm mt-1">Tap any match card above to get started</p>
        </div>
      )}
    </div>
  );
}

function MatchCard({ match, isSelected, onClick }: { match: Match; isSelected: boolean; onClick: () => void }) {
  const sportIcons: Record<string, string> = { cricket: "🏏", football: "⚽", kabaddi: "🤸", basketball: "🏀" };

  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-card border rounded-2xl p-5 transition-all hover:border-primary/50 ${
        isSelected ? "border-primary bg-primary/5" : "border-border"
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-lg">{sportIcons[match.sport] || "🏆"}</span>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
          match.status === "live" ? "text-red-400 bg-red-400/10 border-red-400/30" :
          match.status === "upcoming" ? "text-primary bg-primary/10 border-primary/30" :
          "text-muted-foreground bg-muted/30 border-border"
        }`}>
          {match.status === "live" ? "LIVE" : match.status.toUpperCase()}
        </span>
      </div>
      <div className="flex items-center justify-between mb-3">
        <div className="text-center flex-1">
          <p className="text-xl font-bold">{match.team1Short}</p>
          <p className="text-xs text-muted-foreground truncate">{match.team1}</p>
        </div>
        <div className="px-4">
          <div className="text-sm font-bold text-muted-foreground">VS</div>
        </div>
        <div className="text-center flex-1">
          <p className="text-xl font-bold">{match.team2Short}</p>
          <p className="text-xs text-muted-foreground truncate">{match.team2}</p>
        </div>
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-border">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="w-3.5 h-3.5" />
          <span>{formatTime(match.startTime)}</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-primary font-semibold">
          View Contests <ChevronRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </button>
  );
}

function ContestCard({ contest, matchId, onJoin }: { contest: Contest; matchId: string; onJoin: () => void }) {
  const pct = fillPercentage(contest.filledTeams, contest.maxTeams);
  const typeColors = getContestTypeColor(contest.type);

  return (
    <div className="bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${typeColors}`}>
              {contest.type === "head2head" ? "H2H" : contest.type.toUpperCase()}
            </span>
            {contest.type === "mega" && <Flame className="w-4 h-4 text-accent" />}
          </div>
          <h4 className="font-bold text-lg">{contest.name}</h4>
          <p className="text-2xl font-bold text-primary">{formatCurrency(contest.totalPrize)}</p>
          <p className="text-xs text-muted-foreground">Total Prize Pool</p>
        </div>
        <button
          onClick={onJoin}
          className="bg-primary text-primary-foreground rounded-xl px-5 py-2.5 font-semibold text-sm hover:bg-primary/90 transition-colors flex-shrink-0"
        >
          {contest.entryFee === 0 ? "Join Free" : `₹${contest.entryFee}`}
        </button>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
          <span>{contest.filledTeams.toLocaleString()} teams joined</span>
          <span>{contest.maxTeams.toLocaleString()} max</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-1.5">
          <div
            className="h-1.5 rounded-full bg-primary transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 pt-3 border-t border-border">
        <div className="flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-yellow-400" />
          <span className="text-xs text-muted-foreground">1st: </span>
          <span className="text-xs font-bold text-foreground">{formatCurrency(contest.firstPrize)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs text-muted-foreground">Spots left: </span>
          <span className="text-xs font-bold text-foreground">
            {(contest.maxTeams - contest.filledTeams).toLocaleString()}
          </span>
        </div>
        <div className="ml-auto">
          <span className="text-xs font-semibold text-accent">View Prizes</span>
        </div>
      </div>
    </div>
  );
}
