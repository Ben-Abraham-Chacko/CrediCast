import React from "react";
import { motion } from "framer-motion";
import { useLeaderboard } from "../hooks/usePredictions";
import { shortenAddress, getCredibilityTier } from "../utils/helpers";
import { useWeb3 } from "../context/Web3Context";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function Leaderboard() {
  const { leaders, loading } = useLeaderboard();
  const { account } = useWeb3();

  return (
    <div className="min-h-screen pt-24 px-4 pb-16 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-black text-white mb-2">Leaderboard</h1>
        <p className="text-slate-500 text-sm mb-8">Top predictors ranked by Credibility Score</p>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3,4,5].map(i => (
              <div key={i} className="h-16 rounded-xl animate-pulse" style={{ background: "rgba(15,15,35,0.5)" }} />
            ))}
          </div>
        ) : leaders.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-500">No users yet. Be the first to bet!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {leaders.map((leader, i) => {
              const tier     = getCredibilityTier(leader.score);
              const isMe     = account && leader.address.toLowerCase() === account.toLowerCase();
              return (
                <motion.div
                  key={leader.address}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 px-5 py-4 rounded-xl"
                  style={{
                    background: isMe ? "rgba(99,102,241,0.12)" : "rgba(15,15,35,0.8)",
                    border: isMe ? "1px solid rgba(99,102,241,0.4)" : "1px solid rgba(99,102,241,0.1)",
                  }}
                  role="listitem"
                  aria-label={`Rank ${leader.rank}: ${shortenAddress(leader.address)}, score ${leader.score}`}
                >
                  {/* Rank */}
                  <span className="text-2xl w-8 text-center flex-shrink-0">
                    {i < 3 ? MEDALS[i] : <span className="text-base font-bold text-slate-500">#{leader.rank}</span>}
                  </span>

                  {/* Address */}
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-sm font-semibold truncate"
                      style={{ color: isMe ? "#a5b4fc" : "white" }}>
                      {shortenAddress(leader.address)}
                      {isMe && <span className="ml-2 text-xs text-indigo-400">(You)</span>}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: tier.color }}>
                      {tier.icon} {tier.label}
                    </p>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <p className="font-black text-lg" style={{ color: tier.color }}>
                      {leader.score}
                    </p>
                    <p className="text-xs text-slate-600">points</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Tier legend */}
        <div className="mt-12">
          <h2 className="text-lg font-bold text-white mb-4">Credibility Tiers</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: "Oracle",    range: "500+",    color: "#f59e0b", icon: "👁" },
              { label: "Expert",    range: "300–499", color: "#10b981", icon: "⭐" },
              { label: "Analyst",   range: "150–299", color: "#3b82f6", icon: "📊" },
              { label: "Novice",    range: "50–149",  color: "#8b5cf6", icon: "🔮" },
              { label: "Rookie",    range: "0–49",    color: "#6b7280", icon: "🌱" },
              { label: "Unreliable",range: "< 0",     color: "#ef4444", icon: "⚠️" },
            ].map(t => (
              <div key={t.label} className="flex items-center gap-3 p-3 rounded-lg"
                style={{ background: "rgba(15,15,35,0.6)", border: `1px solid ${t.color}20` }}>
                <span className="text-xl">{t.icon}</span>
                <div>
                  <p className="text-sm font-semibold" style={{ color: t.color }}>{t.label}</p>
                  <p className="text-xs text-slate-600">{t.range}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
