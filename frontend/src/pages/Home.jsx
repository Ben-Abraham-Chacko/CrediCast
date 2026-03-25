import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useWeb3 } from "../context/Web3Context";
import { usePredictions, usePlatformStats } from "../hooks/usePredictions";
import PredictionCard from "../components/PredictionCard";

const StatBox = ({ value, label }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center p-5 rounded-2xl"
    style={{ background: "rgba(15,15,35,0.7)", border: "1px solid rgba(99,102,241,0.2)" }}
  >
    <p className="text-3xl font-black text-white mb-1">{value}</p>
    <p className="text-xs text-slate-500 uppercase tracking-wider">{label}</p>
  </motion.div>
);

export default function Home() {
  const { account, connectWallet, connecting } = useWeb3();
  const { predictions, loading } = usePredictions();
  const stats = usePlatformStats();

  const live = predictions.filter(p => !p.resolved && !p.cancelled && Date.now() < p.deadline);

  return (
    <div className="min-h-screen pt-20 px-4 pb-16">
      {/* Hero */}
      <div className="max-w-4xl mx-auto text-center pt-16 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-6"
            style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", color: "#a5b4fc" }}>
            ⚡ Powered by Shardeum · EVM-Compatible
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-white leading-none tracking-tight mb-6">
            Predict.<br />
            <span style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Earn Cred.
            </span>
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            The decentralized prediction market where accuracy builds reputation.
            Bet on outcomes, earn credibility, win rewards.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {!account ? (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={connectWallet}
                disabled={connecting}
                className="px-8 py-4 rounded-xl font-bold text-white text-lg"
                style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 0 30px rgba(99,102,241,0.4)" }}
                aria-label="Connect your Web3 wallet to start"
              >
                {connecting ? "Connecting…" : "Connect Wallet →"}
              </motion.button>
            ) : (
              <Link to="/predictions">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="px-8 py-4 rounded-xl font-bold text-white text-lg"
                  style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 0 30px rgba(99,102,241,0.4)" }}
                >
                  Browse Predictions →
                </motion.button>
              </Link>
            )}
            <Link to="/about">
              <button
                className="px-8 py-4 rounded-xl font-bold text-slate-300 text-lg transition-all"
                style={{ border: "1px solid rgba(99,102,241,0.3)", background: "rgba(99,102,241,0.05)" }}
              >
                How It Works
              </button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Stats */}
      <div className="max-w-2xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 mb-20">
        <StatBox value={stats?.totalPredictions ?? "—"} label="Predictions" />
        <StatBox value={stats?.totalUsers ?? "—"}       label="Users" />
        <StatBox value={stats ? `${parseFloat(stats.totalVolume).toFixed(2)} ETH` : "—"} label="Volume" />
        <StatBox value={live.length}                    label="Live Now" />
      </div>

      {/* Live predictions */}
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-white">🔥 Live Predictions</h2>
          <Link to="/predictions" className="text-sm font-medium" style={{ color: "#6366f1" }}>
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3].map(i => (
              <div key={i} className="h-44 rounded-2xl animate-pulse" style={{ background: "rgba(15,15,35,0.6)" }} />
            ))}
          </div>
        ) : live.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-500 text-lg mb-4">No live predictions yet.</p>
            {account && (
              <Link to="/predictions">
                <button className="px-6 py-3 rounded-xl text-sm font-semibold"
                  style={{ background: "rgba(99,102,241,0.2)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.3)" }}>
                  Create the first one →
                </button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {live.slice(0, 6).map((p, i) => (
              <PredictionCard key={p.id} prediction={p} index={i} />
            ))}
          </div>
        )}
      </div>

      {/* Feature highlights */}
      <div className="max-w-4xl mx-auto mt-24 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { icon: "🔮", title: "Predict Outcomes", desc: "Bet ETH on YES or NO for real-world events. Funds are locked in smart contracts." },
          { icon: "🏆", title: "Earn Credibility", desc: "Build your Credibility Score by being correct. Contrarian correct bets earn more." },
          { icon: "💸", title: "Win Rewards", desc: "Winners split the losing pool proportionally to their stake." },
        ].map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="p-6 rounded-2xl text-center"
            style={{ background: "rgba(15,15,35,0.6)", border: "1px solid rgba(99,102,241,0.1)" }}
          >
            <div className="text-4xl mb-4">{f.icon}</div>
            <h3 className="text-white font-bold mb-2">{f.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
