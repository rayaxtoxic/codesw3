export function formatCurrency(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  if (diff < 0) return "Started";
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function formatDate(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getContestTypeColor(type: string): string {
  switch (type) {
    case "mega": return "text-yellow-400 bg-yellow-400/10 border-yellow-400/30";
    case "small": return "text-blue-400 bg-blue-400/10 border-blue-400/30";
    case "free": return "text-green-400 bg-green-400/10 border-green-400/30";
    case "head2head": return "text-purple-400 bg-purple-400/10 border-purple-400/30";
    default: return "text-gray-400 bg-gray-400/10 border-gray-400/30";
  }
}

export function getSportEmoji(sport: string): string {
  const map: Record<string, string> = {
    cricket: "🏏",
    football: "⚽",
    kabaddi: "🤸",
    basketball: "🏀",
  };
  return map[sport] || "🏆";
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "pending": return "text-yellow-400 bg-yellow-400/10";
    case "approved": case "paid": return "text-green-400 bg-green-400/10";
    case "rejected": return "text-red-400 bg-red-400/10";
    case "live": return "text-red-400 bg-red-400/10";
    case "upcoming": return "text-blue-400 bg-blue-400/10";
    case "completed": return "text-gray-400 bg-gray-400/10";
    default: return "text-gray-400 bg-gray-400/10";
  }
}

export function fillPercentage(filled: number, max: number): number {
  return Math.min(100, (filled / max) * 100);
}
