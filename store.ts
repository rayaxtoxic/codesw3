// ============================================================
// FantasyPro11 - localStorage-based Database
// Schema mirrors a real PostgreSQL setup for easy migration
// ============================================================

export type UserRole = "user" | "admin";
export type DepositStatus = "pending" | "approved" | "rejected";
export type WithdrawStatus = "pending" | "paid" | "rejected";
export type ContestStatus = "upcoming" | "live" | "completed";
export type TeamStatus = "draft" | "confirmed";

// ---- Tables / Entities ----

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string; // hashed (simple btoa for demo)
  role: UserRole;
  walletBalance: number;
  bonusBalance: number;
  avatar: string;
  createdAt: string;
  isVerified: boolean;
}

export interface Match {
  id: string;
  sport: "cricket" | "football" | "kabaddi" | "basketball";
  team1: string;
  team1Short: string;
  team2: string;
  team2Short: string;
  startTime: string; // ISO
  venue: string;
  status: "upcoming" | "live" | "completed";
  team1Score?: string;
  team2Score?: string;
  createdAt: string;
}

export interface Contest {
  id: string;
  matchId: string;
  name: string;
  entryFee: number;
  totalPrize: number;
  maxTeams: number;
  filledTeams: number;
  firstPrize: number;
  prizeBreakdown: { rank: string; prize: number }[];
  type: "mega" | "small" | "free" | "head2head";
  status: ContestStatus;
  createdAt: string;
}

export interface Player {
  id: string;
  name: string;
  role: "batsman" | "bowler" | "allrounder" | "wicketkeeper" | "forward" | "midfielder" | "defender" | "goalkeeper";
  team: string;
  credits: number;
  matchId: string;
  sport: string;
  selectionPercentage: number;
  points?: number;
}

export interface UserTeam {
  id: string;
  userId: string;
  matchId: string;
  contestId: string;
  name: string;
  players: string[]; // player IDs
  captain: string; // player ID
  viceCaptain: string; // player ID
  totalCredits: number;
  points: number;
  rank?: number;
  status: TeamStatus;
  createdAt: string;
}

export interface ContestEntry {
  id: string;
  userId: string;
  contestId: string;
  teamId: string;
  rank?: number;
  winnings: number;
  createdAt: string;
}

export interface DepositRequest {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  amount: number;
  utrNumber: string;
  screenshot?: string;
  status: DepositStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WithdrawRequest {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountHolder: string;
  upiId?: string;
  status: WithdrawStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: "deposit" | "withdraw" | "contest_entry" | "winning" | "bonus";
  amount: number;
  description: string;
  refId?: string;
  createdAt: string;
}

// ---- Seeded Data ----

const SEED_USERS: User[] = [
  {
    id: "admin-001",
    name: "Admin",
    email: "admin@fantasypro11.com",
    phone: "9999999999",
    password: btoa("admin123"),
    role: "admin",
    walletBalance: 0,
    bonusBalance: 0,
    avatar: "A",
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    isVerified: true,
  },
  {
    id: "user-001",
    name: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "9876543210",
    password: btoa("user123"),
    role: "user",
    walletBalance: 1500,
    bonusBalance: 200,
    avatar: "R",
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    isVerified: true,
  },
  {
    id: "user-002",
    name: "Priya Patel",
    email: "priya@example.com",
    phone: "9876543211",
    password: btoa("user123"),
    role: "user",
    walletBalance: 800,
    bonusBalance: 100,
    avatar: "P",
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    isVerified: true,
  },
];

const now = new Date();
const future1 = new Date(now.getTime() + 3600000 * 2).toISOString();
const future2 = new Date(now.getTime() + 3600000 * 5).toISOString();
const future3 = new Date(now.getTime() + 3600000 * 24).toISOString();

const SEED_MATCHES: Match[] = [
  {
    id: "match-001",
    sport: "cricket",
    team1: "Mumbai Indians",
    team1Short: "MI",
    team2: "Chennai Super Kings",
    team2Short: "CSK",
    startTime: future1,
    venue: "Wankhede Stadium, Mumbai",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
  {
    id: "match-002",
    sport: "cricket",
    team1: "Royal Challengers Bangalore",
    team1Short: "RCB",
    team2: "Kolkata Knight Riders",
    team2Short: "KKR",
    startTime: future2,
    venue: "M. Chinnaswamy Stadium, Bengaluru",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
  {
    id: "match-003",
    sport: "cricket",
    team1: "Delhi Capitals",
    team1Short: "DC",
    team2: "Rajasthan Royals",
    team2Short: "RR",
    startTime: future3,
    venue: "Arun Jaitley Stadium, Delhi",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
  {
    id: "match-004",
    sport: "football",
    team1: "Mumbai City FC",
    team1Short: "MCFC",
    team2: "ATK Mohun Bagan",
    team2Short: "ATK",
    startTime: future2,
    venue: "Mumbai Football Arena, Mumbai",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
];

const SEED_CONTESTS: Contest[] = [
  {
    id: "contest-001",
    matchId: "match-001",
    name: "Mega Contest",
    entryFee: 49,
    totalPrize: 2000000,
    maxTeams: 100000,
    filledTeams: 45320,
    firstPrize: 500000,
    prizeBreakdown: [
      { rank: "1st", prize: 500000 },
      { rank: "2nd", prize: 200000 },
      { rank: "3rd", prize: 100000 },
      { rank: "4-10", prize: 10000 },
      { rank: "11-100", prize: 1000 },
    ],
    type: "mega",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
  {
    id: "contest-002",
    matchId: "match-001",
    name: "Small League",
    entryFee: 19,
    totalPrize: 50000,
    maxTeams: 5000,
    filledTeams: 1230,
    firstPrize: 15000,
    prizeBreakdown: [
      { rank: "1st", prize: 15000 },
      { rank: "2nd", prize: 7000 },
      { rank: "3rd", prize: 3000 },
    ],
    type: "small",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
  {
    id: "contest-003",
    matchId: "match-001",
    name: "Free Contest",
    entryFee: 0,
    totalPrize: 5000,
    maxTeams: 10000,
    filledTeams: 3500,
    firstPrize: 2000,
    prizeBreakdown: [
      { rank: "1st", prize: 2000 },
      { rank: "2nd", prize: 1000 },
      { rank: "3rd", prize: 500 },
    ],
    type: "free",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
  {
    id: "contest-004",
    matchId: "match-001",
    name: "Head to Head",
    entryFee: 99,
    totalPrize: 180,
    maxTeams: 2,
    filledTeams: 0,
    firstPrize: 180,
    prizeBreakdown: [{ rank: "Winner", prize: 180 }],
    type: "head2head",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
  {
    id: "contest-005",
    matchId: "match-002",
    name: "Mega Contest",
    entryFee: 49,
    totalPrize: 1500000,
    maxTeams: 80000,
    filledTeams: 22000,
    firstPrize: 400000,
    prizeBreakdown: [
      { rank: "1st", prize: 400000 },
      { rank: "2nd", prize: 150000 },
    ],
    type: "mega",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
  {
    id: "contest-006",
    matchId: "match-004",
    name: "Football League",
    entryFee: 29,
    totalPrize: 200000,
    maxTeams: 20000,
    filledTeams: 8500,
    firstPrize: 60000,
    prizeBreakdown: [
      { rank: "1st", prize: 60000 },
      { rank: "2nd", prize: 25000 },
    ],
    type: "small",
    status: "upcoming",
    createdAt: now.toISOString(),
  },
];

const SEED_PLAYERS: Player[] = [
  // MI players
  { id: "p-001", name: "Rohit Sharma", role: "batsman", team: "MI", credits: 10, matchId: "match-001", sport: "cricket", selectionPercentage: 78 },
  { id: "p-002", name: "Ishan Kishan", role: "wicketkeeper", team: "MI", credits: 9, matchId: "match-001", sport: "cricket", selectionPercentage: 65 },
  { id: "p-003", name: "Suryakumar Yadav", role: "batsman", team: "MI", credits: 9.5, matchId: "match-001", sport: "cricket", selectionPercentage: 82 },
  { id: "p-004", name: "Hardik Pandya", role: "allrounder", team: "MI", credits: 9.5, matchId: "match-001", sport: "cricket", selectionPercentage: 70 },
  { id: "p-005", name: "Jasprit Bumrah", role: "bowler", team: "MI", credits: 9, matchId: "match-001", sport: "cricket", selectionPercentage: 85 },
  { id: "p-006", name: "Tilak Varma", role: "batsman", team: "MI", credits: 8.5, matchId: "match-001", sport: "cricket", selectionPercentage: 45 },
  { id: "p-007", name: "Kieron Pollard", role: "allrounder", team: "MI", credits: 8, matchId: "match-001", sport: "cricket", selectionPercentage: 38 },
  { id: "p-008", name: "Krunal Pandya", role: "allrounder", team: "MI", credits: 8, matchId: "match-001", sport: "cricket", selectionPercentage: 32 },
  // CSK players
  { id: "p-009", name: "MS Dhoni", role: "wicketkeeper", team: "CSK", credits: 9, matchId: "match-001", sport: "cricket", selectionPercentage: 90 },
  { id: "p-010", name: "Ruturaj Gaikwad", role: "batsman", team: "CSK", credits: 9.5, matchId: "match-001", sport: "cricket", selectionPercentage: 72 },
  { id: "p-011", name: "Ravindra Jadeja", role: "allrounder", team: "CSK", credits: 10, matchId: "match-001", sport: "cricket", selectionPercentage: 88 },
  { id: "p-012", name: "Devon Conway", role: "batsman", team: "CSK", credits: 9, matchId: "match-001", sport: "cricket", selectionPercentage: 60 },
  { id: "p-013", name: "Deepak Chahar", role: "bowler", team: "CSK", credits: 8.5, matchId: "match-001", sport: "cricket", selectionPercentage: 55 },
  { id: "p-014", name: "Ambati Rayudu", role: "batsman", team: "CSK", credits: 8, matchId: "match-001", sport: "cricket", selectionPercentage: 40 },
  { id: "p-015", name: "Moeen Ali", role: "allrounder", team: "CSK", credits: 8.5, matchId: "match-001", sport: "cricket", selectionPercentage: 48 },
  { id: "p-016", name: "Tushar Deshpande", role: "bowler", team: "CSK", credits: 7.5, matchId: "match-001", sport: "cricket", selectionPercentage: 22 },
];

const SEED_DEPOSITS: DepositRequest[] = [
  {
    id: "dep-001",
    userId: "user-001",
    userName: "Rahul Sharma",
    userPhone: "9876543210",
    amount: 500,
    utrNumber: "UTR123456789",
    status: "pending",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "dep-002",
    userId: "user-002",
    userName: "Priya Patel",
    userPhone: "9876543211",
    amount: 1000,
    utrNumber: "UTR987654321",
    status: "approved",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 82800000).toISOString(),
  },
];

const SEED_WITHDRAWALS: WithdrawRequest[] = [
  {
    id: "wdl-001",
    userId: "user-001",
    userName: "Rahul Sharma",
    userPhone: "9876543210",
    amount: 300,
    bankName: "HDFC Bank",
    accountNumber: "****5678",
    ifscCode: "HDFC0001234",
    accountHolder: "Rahul Sharma",
    status: "pending",
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

// ---- Storage Keys ----
const KEYS = {
  users: "fp11_users",
  matches: "fp11_matches",
  contests: "fp11_contests",
  players: "fp11_players",
  teams: "fp11_teams",
  entries: "fp11_entries",
  deposits: "fp11_deposits",
  withdrawals: "fp11_withdrawals",
  transactions: "fp11_transactions",
  currentUser: "fp11_current_user",
};

// ---- Generic helpers ----
function get<T>(key: string, seed: T[]): T[] {
  if (typeof window === "undefined") return seed;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as T[];
  } catch {
    return seed;
  }
}

function set<T>(key: string, data: T[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(data));
}

// ---- DB API ----
export const db = {
  // Users
  getUsers: () => get<User>(KEYS.users, SEED_USERS),
  saveUsers: (users: User[]) => set(KEYS.users, users),
  getUserById: (id: string) => db.getUsers().find((u) => u.id === id),
  getUserByEmail: (email: string) => db.getUsers().find((u) => u.email === email),

  // Current session
  getCurrentUser: (): User | null => {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(KEYS.currentUser);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  },
  setCurrentUser: (user: User | null) => {
    if (typeof window === "undefined") return;
    if (user) localStorage.setItem(KEYS.currentUser, JSON.stringify(user));
    else localStorage.removeItem(KEYS.currentUser);
  },

  // Refresh current user from store
  refreshCurrentUser: (): User | null => {
    const current = db.getCurrentUser();
    if (!current) return null;
    const fresh = db.getUserById(current.id);
    if (fresh) {
      db.setCurrentUser(fresh);
      return fresh;
    }
    return current;
  },

  // Matches
  getMatches: () => get<Match>(KEYS.matches, SEED_MATCHES),
  saveMatches: (m: Match[]) => set(KEYS.matches, m),
  getMatchById: (id: string) => db.getMatches().find((m) => m.id === id),

  // Contests
  getContests: () => get<Contest>(KEYS.contests, SEED_CONTESTS),
  saveContests: (c: Contest[]) => set(KEYS.contests, c),
  getContestById: (id: string) => db.getContests().find((c) => c.id === id),
  getContestsByMatch: (matchId: string) => db.getContests().filter((c) => c.matchId === matchId),

  // Players
  getPlayers: () => get<Player>(KEYS.players, SEED_PLAYERS),
  getPlayersByMatch: (matchId: string) => db.getPlayers().filter((p) => p.matchId === matchId),

  // Teams
  getTeams: () => get<UserTeam>(KEYS.teams, []),
  saveTeams: (t: UserTeam[]) => set(KEYS.teams, t),
  getTeamsByUser: (userId: string) => db.getTeams().filter((t) => t.userId === userId),

  // Contest Entries
  getEntries: () => get<ContestEntry>(KEYS.entries, []),
  saveEntries: (e: ContestEntry[]) => set(KEYS.entries, e),
  getEntriesByUser: (userId: string) => db.getEntries().filter((e) => e.userId === userId),

  // Deposits
  getDeposits: () => get<DepositRequest>(KEYS.deposits, SEED_DEPOSITS),
  saveDeposits: (d: DepositRequest[]) => set(KEYS.deposits, d),
  getDepositsByUser: (userId: string) => db.getDeposits().filter((d) => d.userId === userId),

  // Withdrawals
  getWithdrawals: () => get<WithdrawRequest>(KEYS.withdrawals, SEED_WITHDRAWALS),
  saveWithdrawals: (w: WithdrawRequest[]) => set(KEYS.withdrawals, w),
  getWithdrawalsByUser: (userId: string) => db.getWithdrawals().filter((w) => w.userId === userId),

  // Transactions
  getTransactions: () => get<Transaction>(KEYS.transactions, []),
  saveTransactions: (t: Transaction[]) => set(KEYS.transactions, t),
  getTransactionsByUser: (userId: string) => db.getTransactions().filter((t) => t.userId === userId),
  addTransaction: (tx: Omit<Transaction, "id" | "createdAt">) => {
    const txs = db.getTransactions();
    const newTx: Transaction = {
      ...tx,
      id: `tx-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    txs.unshift(newTx);
    db.saveTransactions(txs);
    return newTx;
  },

  // Wallet operations
  updateUserBalance: (userId: string, amount: number, isBonus = false) => {
    const users = db.getUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return false;
    if (isBonus) {
      users[idx].bonusBalance = Math.max(0, users[idx].bonusBalance + amount);
    } else {
      users[idx].walletBalance = Math.max(0, users[idx].walletBalance + amount);
    }
    db.saveUsers(users);
    const current = db.getCurrentUser();
    if (current && current.id === userId) {
      db.setCurrentUser(users[idx]);
    }
    return true;
  },

  // Auth
  login: (email: string, password: string): User | null => {
    const user = db.getUserByEmail(email);
    if (!user) return null;
    if (user.password !== btoa(password)) return null;
    db.setCurrentUser(user);
    return user;
  },

  register: (data: { name: string; email: string; phone: string; password: string }): User | null => {
    const exists = db.getUserByEmail(data.email);
    if (exists) return null;
    const users = db.getUsers();
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: btoa(data.password),
      role: "user",
      walletBalance: 100, // welcome bonus
      bonusBalance: 50,
      avatar: data.name.charAt(0).toUpperCase(),
      createdAt: new Date().toISOString(),
      isVerified: true,
    };
    users.push(newUser);
    db.saveUsers(users);
    db.setCurrentUser(newUser);
    db.addTransaction({
      userId: newUser.id,
      type: "bonus",
      amount: 100,
      description: "Welcome bonus on registration",
    });
    return newUser;
  },

  logout: () => db.setCurrentUser(null),

  // Admin: Add match
  addMatch: (match: Omit<Match, "id" | "createdAt">) => {
    const matches = db.getMatches();
    const newMatch: Match = {
      ...match,
      id: `match-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    matches.push(newMatch);
    db.saveMatches(matches);
    return newMatch;
  },

  // Admin: Add contest
  addContest: (contest: Omit<Contest, "id" | "filledTeams" | "createdAt">) => {
    const contests = db.getContests();
    const newContest: Contest = {
      ...contest,
      id: `contest-${Date.now()}`,
      filledTeams: 0,
      createdAt: new Date().toISOString(),
    };
    contests.push(newContest);
    db.saveContests(contests);
    return newContest;
  },

  // Admin: Approve deposit
  approveDeposit: (depositId: string) => {
    const deposits = db.getDeposits();
    const idx = deposits.findIndex((d) => d.id === depositId);
    if (idx === -1) return false;
    deposits[idx].status = "approved";
    deposits[idx].updatedAt = new Date().toISOString();
    db.saveDeposits(deposits);
    // Credit wallet
    db.updateUserBalance(deposits[idx].userId, deposits[idx].amount);
    db.addTransaction({
      userId: deposits[idx].userId,
      type: "deposit",
      amount: deposits[idx].amount,
      description: `Deposit approved - UTR: ${deposits[idx].utrNumber}`,
      refId: depositId,
    });
    return true;
  },

  // Admin: Reject deposit
  rejectDeposit: (depositId: string, note: string) => {
    const deposits = db.getDeposits();
    const idx = deposits.findIndex((d) => d.id === depositId);
    if (idx === -1) return false;
    deposits[idx].status = "rejected";
    deposits[idx].note = note;
    deposits[idx].updatedAt = new Date().toISOString();
    db.saveDeposits(deposits);
    return true;
  },

  // Admin: Mark withdrawal as paid
  markWithdrawalPaid: (wdlId: string) => {
    const wdls = db.getWithdrawals();
    const idx = wdls.findIndex((w) => w.id === wdlId);
    if (idx === -1) return false;
    wdls[idx].status = "paid";
    wdls[idx].updatedAt = new Date().toISOString();
    db.saveWithdrawals(wdls);
    db.addTransaction({
      userId: wdls[idx].userId,
      type: "withdraw",
      amount: -wdls[idx].amount,
      description: `Withdrawal paid to ${wdls[idx].bankName} ${wdls[idx].accountNumber}`,
      refId: wdlId,
    });
    return true;
  },

  // Admin: Reject withdrawal
  rejectWithdrawal: (wdlId: string, note: string) => {
    const wdls = db.getWithdrawals();
    const idx = wdls.findIndex((w) => w.id === wdlId);
    if (idx === -1) return false;
    // Refund the amount
    db.updateUserBalance(wdls[idx].userId, wdls[idx].amount);
    wdls[idx].status = "rejected";
    wdls[idx].note = note;
    wdls[idx].updatedAt = new Date().toISOString();
    db.saveWithdrawals(wdls);
    db.addTransaction({
      userId: wdls[idx].userId,
      type: "deposit",
      amount: wdls[idx].amount,
      description: `Withdrawal rejected - amount refunded`,
      refId: wdlId,
    });
    return true;
  },

  // User: Submit deposit request
  submitDeposit: (userId: string, amount: number, utrNumber: string) => {
    const user = db.getUserById(userId);
    if (!user) return null;
    const deposits = db.getDeposits();
    const newDep: DepositRequest = {
      id: `dep-${Date.now()}`,
      userId,
      userName: user.name,
      userPhone: user.phone,
      amount,
      utrNumber,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    deposits.unshift(newDep);
    db.saveDeposits(deposits);
    return newDep;
  },

  // User: Request withdrawal
  requestWithdrawal: (
    userId: string,
    amount: number,
    bankDetails: { bankName: string; accountNumber: string; ifscCode: string; accountHolder: string; upiId?: string }
  ) => {
    const user = db.getUserById(userId);
    if (!user) return null;
    if (user.walletBalance < amount) return null;
    // Deduct balance immediately and hold
    db.updateUserBalance(userId, -amount);
    const wdls = db.getWithdrawals();
    const newWdl: WithdrawRequest = {
      id: `wdl-${Date.now()}`,
      userId,
      userName: user.name,
      userPhone: user.phone,
      amount,
      ...bankDetails,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    wdls.unshift(newWdl);
    db.saveWithdrawals(wdls);
    return newWdl;
  },

  // User: Join contest
  joinContest: (userId: string, contestId: string, teamId: string) => {
    const user = db.getUserById(userId);
    const contest = db.getContestById(contestId);
    if (!user || !contest) return { success: false, message: "Not found" };
    if (contest.filledTeams >= contest.maxTeams) return { success: false, message: "Contest full" };
    if (contest.entryFee > 0 && user.walletBalance < contest.entryFee) {
      return { success: false, message: "Insufficient balance" };
    }
    // Deduct fee
    if (contest.entryFee > 0) {
      db.updateUserBalance(userId, -contest.entryFee);
      db.addTransaction({
        userId,
        type: "contest_entry",
        amount: -contest.entryFee,
        description: `Joined ${contest.name} contest`,
        refId: contestId,
      });
    }
    // Add entry
    const entries = db.getEntries();
    entries.push({
      id: `entry-${Date.now()}`,
      userId,
      contestId,
      teamId,
      winnings: 0,
      createdAt: new Date().toISOString(),
    });
    db.saveEntries(entries);
    // Update contest count
    const contests = db.getContests();
    const cIdx = contests.findIndex((c) => c.id === contestId);
    if (cIdx !== -1) contests[cIdx].filledTeams++;
    db.saveContests(contests);
    return { success: true, message: "Joined successfully" };
  },

  // User: Save team
  saveTeam: (team: Omit<UserTeam, "id" | "createdAt">) => {
    const teams = db.getTeams();
    const newTeam: UserTeam = {
      ...team,
      id: `team-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    teams.push(newTeam);
    db.saveTeams(teams);
    return newTeam;
  },

  // Stats for admin
  getStats: () => {
    const users = db.getUsers().filter((u) => u.role === "user");
    const deposits = db.getDeposits();
    const withdrawals = db.getWithdrawals();
    const entries = db.getEntries();
    const totalDeposited = deposits.filter((d) => d.status === "approved").reduce((s, d) => s + d.amount, 0);
    const totalWithdrawn = withdrawals.filter((w) => w.status === "paid").reduce((s, w) => s + w.amount, 0);
    const pendingDeposits = deposits.filter((d) => d.status === "pending").length;
    const pendingWithdrawals = withdrawals.filter((w) => w.status === "pending").length;
    return {
      totalUsers: users.length,
      totalDeposited,
      totalWithdrawn,
      revenue: totalDeposited - totalWithdrawn,
      pendingDeposits,
      pendingWithdrawals,
      totalContestEntries: entries.length,
    };
  },
};
