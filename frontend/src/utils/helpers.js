export const shortenAddress = (addr) =>
  addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : "";

export const formatEth = (val, decimals = 4) =>
  parseFloat(val).toFixed(decimals);

export const timeUntil = (ms) => {
  const diff = ms - Date.now();
  if (diff <= 0) return "Ended";
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

export const formatDate = (ms) =>
  new Date(ms).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

export const getCredibilityTier = (score) => {
  const s = Number(score);
  if (s >= 500) return { label: "Oracle",    color: "#f59e0b", icon: "👁" };
  if (s >= 300) return { label: "Expert",    color: "#10b981", icon: "⭐" };
  if (s >= 150) return { label: "Analyst",   color: "#3b82f6", icon: "📊" };
  if (s >= 50)  return { label: "Novice",    color: "#8b5cf6", icon: "🔮" };
  if (s >= 0)   return { label: "Rookie",    color: "#6b7280", icon: "🌱" };
  return             { label: "Unreliable", color: "#ef4444", icon: "⚠️" };
};

export const categoryColor = (cat) => ({
  Crypto:        "#f59e0b",
  DeFi:          "#10b981",
  Sports:        "#3b82f6",
  Politics:      "#ef4444",
  Technology:    "#8b5cf6",
  Finance:       "#06b6d4",
  Entertainment: "#ec4899",
  Science:       "#84cc16",
  Other:         "#6b7280",
}[cat] || "#6b7280");

export const getPredictionStatus = (p) => {
  if (p.cancelled)  return { label: "Cancelled", color: "#6b7280" };
  if (p.resolved)   return { label: p.outcome ? "YES Won" : "NO Won", color: p.outcome ? "#10b981" : "#ef4444" };
  if (Date.now() > p.deadline) return { label: "Awaiting Resolution", color: "#f59e0b" };
  return { label: "Live", color: "#10b981" };
};
