import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context";
import { usePredictions } from "../hooks/usePredictions";
import { shortenAddress, getCredibilityTier, formatDate } from "../utils/helpers";

function StatCard({ label, value, sub, color = "#6366f1" }) {
  return (
    <div className="rounded-xl p-5" style={{ background: "rgba(15,15,35,0.8)", border: `1px solid ${color}20` }}>
      <p className="text-2xl font-black" style={{ color }}>{value}</p>
      <p className="text-sm font-medium text-white mt-0.5">{label}</p>
      {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
    </div>
  );
}

export default function Profile() {
  const { account, userStats, connectWallet, connecting } = useWeb3();
  const { predictions } = usePredictions();

  if (!account) return (
    <div className="min-h-screen pt-24 flex items-center justify-center text-center px-4">
      <div>
        <p className="text-5xl mb-6">🔮</p>
        <h2 className="text-2xl font-bold text-white mb-3">Connect Your Wallet</h2>
        <p className="text-slate-500 mb-8">View your stats, bets, and credibility score</p>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={connectWallet}
          disabled={connecting}
          className="px-8 py-4 rounded-xl font-bold text-white"
          style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
        >
          {connecting ? "Connecting…" : "Connect Wallet"}
        </motion.button>
      </div>
    </div>
  );

  const tier       = userStats ? getCredibilityTier(userStats.credibilityScore) : getCredibilityTier(0);
  const winRate    = userStats && parseInt(userStats.totalBets) > 0
    ? Math.round((parseInt(userStats.correctBets) / parseInt(userStats.totalBets)) * 100)
    : 0;

  return (
    <div className="min-h-screen pt-24 px-4 pb-16 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Profile header */}
        <div className="rounded-2xl p-6 mb-6 flex flex-wrap items-center gap-6"
          style={{ background: "rgba(15,15,35,0.85)", border: "1px solid rgba(99,102,241,0.2)" }}>
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0"
            style={{ background: `${tier.color}15`, border: `2px solid ${tier.color}40` }}>
            {tier.icon}
          </div>
          <div className="flex-1">
            <p className="font-mono text-white font-semibold text-lg">{shortenAddress(account)}</p>
            <p className="text-sm font-bold mt-0.5" style={{ color: tier.color }}>
              {tier.label} Tier
            </p>
            {userStats && (
              <p className="text-xs text-slate-500 mt-1">
                Member since {formatDate(parseInt(userStats.joinedAt) * 1000)}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-4xl font-black" style={{ color: tier.color }}>
              {userStats?.credibilityScore ?? 100}
            </p>
            <p className="text-xs text-slate-500">Credibility Score</p>
          </div>
        </div>

        {/* Stats grid */}
        {userStats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <StatCard label="Total Bets"    value={userStats.totalBets}    color="#6366f1" />
            <StatCard label="Correct Bets"  value={userStats.correctBets}  color="#10b981" />
            <StatCard label="Win Rate"      value={`${winRate}%`}          color="#f59e0b" />
            <StatCard label="ETH Won"       value={`${parseFloat(userStats.totalWon).toFixed(4)}`} sub="ETH" color="#34d399" />
          </div>
        )}

        {/* Credibility score bar */}
        {userStats && (
          <div className="rounded-2xl p-5 mb-8"
            style={{ background: "rgba(15,15,35,0.7)", border: "1px solid rgba(99,102,241,0.15)" }}>
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold text-white">Credibility Progress</span>
              <span className="text-sm font-bold" style={{ color: tier.color }}>
                {userStats.credibilityScore} pts
              </span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${tier.color}, ${tier.color}80)` }}
                initial={{ width: "0%" }}
                animate={{ width: `${Math.min(Math.max((parseInt(userStats.credibilityScore) / 500) * 100, 0), 100)}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-600 mt-1.5">
              <span>0</span><span>Rookie</span><span>Novice</span><span>Analyst</span><span>Expert</span><span>Oracle 500</span>
            </div>
          </div>
        )}

        {/* No stats fallback */}
        {!userStats && (
          <div className="rounded-2xl p-8 text-center"
            style={{ background: "rgba(15,15,35,0.7)", border: "1px solid rgba(99,102,241,0.15)" }}>
            <p className="text-slate-500 mb-2">No activity yet.</p>
            <Link to="/predictions" className="text-sm text-indigo-400 hover:underline">
              Start betting to build your profile →
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
