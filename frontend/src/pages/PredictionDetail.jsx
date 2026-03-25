import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ethers } from "ethers";
import { useWeb3 } from "../context/Web3Context";
import { usePrediction } from "../hooks/usePredictions";
import { timeUntil, formatDate, categoryColor, getPredictionStatus, formatEth } from "../utils/helpers";
import { MIN_BET_SHM, MAX_BET_SHM } from "../utils/contract";

export default function PredictionDetail() {
  const { id } = useParams();
  const { contract, account, refreshUserStats } = useWeb3();
  const { prediction, userBet, loading, refresh } = usePrediction(id);

  const [choice, setChoice]   = useState(null);  // true=YES, false=NO
  const [amount, setAmount]   = useState("");
  const [betting, setBetting] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [txError, setTxError] = useState(null);
  const [txSuccess, setTxSuccess] = useState(null);

  if (loading) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
    </div>
  );
  if (!prediction) return (
    <div className="min-h-screen pt-24 text-center">
      <p className="text-slate-500">Prediction not found.</p>
      <Link to="/predictions" className="text-indigo-400 text-sm mt-2 block">← Back to Predictions</Link>
    </div>
  );

  const status    = getPredictionStatus(prediction);
  const catColor  = categoryColor(prediction.category);
  const isActive  = !prediction.resolved && !prediction.cancelled && Date.now() < prediction.deadline;
  const canClaim  = prediction.resolved && userBet && !userBet.claimed;

  const placeBet = async () => {
    if (!contract || choice === null || !amount) return;
    setTxError(null); setTxSuccess(null); setBetting(true);
    try {
      const value = ethers.parseEther(amount.toString());
      const tx    = await contract.placeBet(id, choice, { value });
      await tx.wait();
      setTxSuccess("Bet placed successfully! 🎉");
      setAmount(""); setChoice(null);
      await refresh();
      await refreshUserStats();
    } catch (e) {
      setTxError(e.reason || e.message || "Transaction failed");
    } finally {
      setBetting(false);
    }
  };

  const claimReward = async () => {
    if (!contract) return;
    setTxError(null); setTxSuccess(null); setClaiming(true);
    try {
      const tx = await contract.claimReward(id);
      await tx.wait();
      setTxSuccess(userBet?.choice === prediction.outcome
        ? "Reward claimed! Well predicted! 🏆"
        : "Bet processed. Better luck next time!");
      await refresh();
      await refreshUserStats();
    } catch (e) {
      setTxError(e.reason || e.message || "Transaction failed");
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 px-4 pb-16 max-w-4xl mx-auto">
      <Link to="/predictions" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 mb-6 transition-colors">
        ← Back to Predictions
      </Link>

      {/* Header card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 mb-6"
        style={{ background: "rgba(15,15,35,0.85)", border: "1px solid rgba(99,102,241,0.2)" }}
      >
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ color: catColor, background: `${catColor}18`, border: `1px solid ${catColor}30` }}>
            {prediction.category}
          </span>
          <span className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ color: status.color, background: `${status.color}18`, border: `1px solid ${status.color}30` }}>
            ● {status.label}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white leading-snug mb-4">
          {prediction.question}
        </h1>

        <div className="flex flex-wrap gap-4 text-sm text-slate-500">
          <span>📅 Deadline: {formatDate(prediction.deadline)} ({timeUntil(prediction.deadline)})</span>
          <span>🕐 Created: {formatDate(prediction.createdAt)}</span>
        </div>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "YES Pool",   value: `${parseFloat(prediction.totalYes).toFixed(4)} SHM`,  color: "#10b981" },
          { label: "NO Pool",    value: `${parseFloat(prediction.totalNo).toFixed(4)} SHM`,   color: "#ef4444" },
          { label: "Total Pool", value: `${parseFloat(prediction.totalPool).toFixed(4)} SHM`, color: "#6366f1" },
        ].map(s => (
          <div key={s.label} className="rounded-xl p-4 text-center"
            style={{ background: "rgba(15,15,35,0.7)", border: `1px solid ${s.color}25` }}>
            <p className="text-lg font-black" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Odds bar */}
      <div className="rounded-2xl p-5 mb-6"
        style={{ background: "rgba(15,15,35,0.7)", border: "1px solid rgba(99,102,241,0.15)" }}>
        <div className="flex justify-between text-sm font-semibold mb-3">
          <span style={{ color: "#10b981" }}>YES — {prediction.yesPercent}%</span>
          <span style={{ color: "#ef4444" }}>NO — {100 - prediction.yesPercent}%</span>
        </div>
        <div className="h-3 rounded-full overflow-hidden flex" style={{ background: "rgba(239,68,68,0.3)" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #10b981, #34d399)" }}
            initial={{ width: "50%" }}
            animate={{ width: `${prediction.yesPercent}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* User's existing bet */}
      {userBet && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl p-5 mb-6"
          style={{
            background: "rgba(99,102,241,0.08)",
            border: "1px solid rgba(99,102,241,0.3)",
          }}
          role="status"
          aria-label="Your existing bet"
        >
          <p className="text-sm font-semibold text-indigo-300 mb-1">Your Bet</p>
          <p className="text-white">
            <span className="font-black" style={{ color: userBet.choice ? "#10b981" : "#ef4444" }}>
              {userBet.choice ? "YES" : "NO"}
            </span>
            {" · "}{userBet.amount} SHM
            {userBet.claimed && " · ✅ Claimed"}
          </p>
        </motion.div>
      )}

      {/* Resolved outcome */}
      {prediction.resolved && (
        <div className="rounded-2xl p-6 mb-6 text-center"
          style={{
            background: prediction.outcome ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.08)",
            border: `1px solid ${prediction.outcome ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)"}`,
          }}
          role="status"
        >
          <p className="text-4xl mb-2">{prediction.outcome ? "✅" : "❌"}</p>
          <p className="text-xl font-black" style={{ color: prediction.outcome ? "#10b981" : "#ef4444" }}>
            {prediction.outcome ? "YES" : "NO"} was correct
          </p>
        </div>
      )}

      {/* Claim reward */}
      {canClaim && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={claimReward}
          disabled={claiming}
          className="w-full py-4 rounded-xl font-bold text-white text-lg mb-6 disabled:opacity-50"
          style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}
          aria-label="Claim your reward"
        >
          {claiming ? "Claiming…" : "🏆 Claim Reward"}
        </motion.button>
      )}

      {/* Betting UI */}
      {isActive && account && !userBet && (
        <div className="rounded-2xl p-6"
          style={{ background: "rgba(15,15,35,0.85)", border: "1px solid rgba(99,102,241,0.2)" }}>
          <h2 className="text-lg font-bold text-white mb-5">Place Your Bet</h2>

          {/* Choice */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {[
              { v: true,  label: "YES", color: "#10b981", bg: "rgba(16,185,129" },
              { v: false, label: "NO",  color: "#ef4444", bg: "rgba(239,68,68" },
            ].map(opt => (
              <button
                key={opt.label}
                onClick={() => setChoice(opt.v)}
                aria-pressed={choice === opt.v}
                className="py-4 rounded-xl font-black text-xl transition-all"
                style={{
                  color: opt.color,
                  background: choice === opt.v ? `${opt.bg},0.2)` : `${opt.bg},0.06)`,
                  border: choice === opt.v ? `2px solid ${opt.color}` : `2px solid ${opt.color}40`,
                  boxShadow: choice === opt.v ? `0 0 20px ${opt.color}30` : "none",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div className="mb-4">
            <label htmlFor="bet-amount" className="block text-sm font-medium text-slate-400 mb-2">
              Amount (ETH) — min {MIN_BET_SHM}, max {MAX_BET_SHM}
            </label>
            <div className="flex gap-2">
              <input
                id="bet-amount"
                type="number"
                min={MIN_BET_SHM}
                max={MAX_BET_SHM}
                step="0.001"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.01"
                className="flex-1 px-4 py-3 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                style={{ background: "rgba(8,8,20,0.8)", border: "1px solid rgba(99,102,241,0.25)" }}
              />
              {["0.01","0.1","0.5","1"].map(v => (
                <button key={v} onClick={() => setAmount(v)}
                  className="px-3 py-3 rounded-xl text-xs font-semibold transition-all"
                  style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.2)" }}>
                  {v}
                </button>
              ))}
            </div>
          </div>

          {txError && (
            <p className="text-sm text-red-400 mb-4 px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)" }}>
              {txError}
            </p>
          )}
          {txSuccess && (
            <p className="text-sm text-green-400 mb-4 px-3 py-2 rounded-lg" style={{ background: "rgba(16,185,129,0.1)" }}>
              {txSuccess}
            </p>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={placeBet}
            disabled={betting || choice === null || !amount || parseFloat(amount) < MIN_BET_SHM}
            className="w-full py-4 rounded-xl font-bold text-white text-base disabled:opacity-40 transition-all"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            aria-label={`Place ${amount} SHM bet on ${choice === null ? "..." : choice ? "YES" : "NO"}`}
          >
            {betting ? "Confirming…" : choice === null
              ? "Select YES or NO"
              : `Bet ${amount || "0"} SHM on ${choice ? "YES" : "NO"} →`
            }
          </motion.button>
        </div>
      )}

      {!account && isActive && (
        <div className="rounded-2xl p-6 text-center"
          style={{ background: "rgba(15,15,35,0.7)", border: "1px solid rgba(99,102,241,0.2)" }}>
          <p className="text-slate-400">Connect your wallet to place a bet.</p>
        </div>
      )}
    </div>
  );
}
