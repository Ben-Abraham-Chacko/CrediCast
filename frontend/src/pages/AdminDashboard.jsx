import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { useWeb3 } from "../context/Web3Context";
import { usePredictions, usePlatformStats } from "../hooks/usePredictions";
import { timeUntil, formatDate, getPredictionStatus } from "../utils/helpers";

function ResolveModal({ prediction, contract, onDone, onClose }) {
  const [outcome, setOutcome] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const resolve = async () => {
    if (outcome === null) return;
    setLoading(true); setError(null);
    try {
      const tx = await contract.resolvePrediction(prediction.id, outcome);
      await tx.wait();
      onDone();
      onClose();
    } catch (e) {
      setError(e.reason || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(8px)" }}
      role="dialog" aria-modal="true" aria-labelledby="resolve-title">
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="w-full max-w-md rounded-2xl p-6"
        style={{ background: "rgba(8,8,20,0.99)", border: "1px solid rgba(251,191,36,0.3)" }}>
        <div className="flex justify-between items-start mb-4">
          <h2 id="resolve-title" className="text-lg font-bold text-white">Resolve Prediction</h2>
          <button onClick={onClose} className="text-slate-400 text-2xl">×</button>
        </div>
        <p className="text-slate-400 text-sm mb-5 leading-relaxed">{prediction.question}</p>

        <div className="grid grid-cols-2 gap-3 mb-5">
          {[{v:true,l:"YES ✅"},{v:false,l:"NO ❌"}].map(opt => (
            <button key={opt.l} onClick={() => setOutcome(opt.v)}
              aria-pressed={outcome === opt.v}
              className="py-4 rounded-xl font-bold text-lg transition-all"
              style={{
                color: opt.v ? "#10b981" : "#ef4444",
                background: outcome === opt.v
                  ? (opt.v ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)")
                  : "rgba(255,255,255,0.03)",
                border: `2px solid ${outcome === opt.v ? (opt.v ? "#10b981" : "#ef4444") : "rgba(255,255,255,0.1)"}`,
              }}>{opt.l}</button>
          ))}
        </div>

        {error && <p className="text-red-400 text-sm mb-4 px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)" }}>{error}</p>}

        <button
          onClick={resolve}
          disabled={outcome === null || loading}
          className="w-full py-3 rounded-xl font-bold text-white disabled:opacity-40"
          style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}>
          {loading ? "Resolving…" : "Confirm Resolution"}
        </button>
      </motion.div>
    </div>
  );
}

export default function AdminDashboard() {
  const { account, isAdmin, contract } = useWeb3();
  const navigate = useNavigate();
  const { predictions, loading, refresh } = usePredictions();
  const stats = usePlatformStats();
  const [resolving, setResolving] = useState(null);
  const [feeTx, setFeeTx]         = useState(null);

  if (!account) return (
    <div className="min-h-screen pt-24 flex items-center justify-center text-center">
      <div>
        <p className="text-3xl mb-4">🔒</p>
        <p className="text-white font-bold text-xl">Connect Wallet</p>
        <p className="text-slate-500 text-sm mt-2">Admin access requires wallet connection</p>
      </div>
    </div>
  );

  if (!isAdmin) return (
    <div className="min-h-screen pt-24 flex items-center justify-center text-center">
      <div>
        <p className="text-3xl mb-4">🚫</p>
        <p className="text-white font-bold text-xl">Access Denied</p>
        <p className="text-slate-500 text-sm mt-2">This dashboard is only accessible to the contract admin.</p>
      </div>
    </div>
  );

  const awaitingResolution = predictions.filter(
    p => !p.resolved && !p.cancelled && Date.now() >= p.deadline
  );
  const livePredictions = predictions.filter(
    p => !p.resolved && !p.cancelled && Date.now() < p.deadline
  );

  const withdrawFees = async () => {
    try {
      setFeeTx("Withdrawing…");
      const tx = await contract.withdrawFees();
      await tx.wait();
      setFeeTx("Withdrawn ✅");
      setTimeout(() => setFeeTx(null), 3000);
    } catch (e) {
      setFeeTx(`Error: ${e.reason || e.message}`);
    }
  };

  return (
    <div className="min-h-screen pt-24 px-4 pb-16 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <span className="text-2xl">⚡</span>
          <div>
            <h1 className="text-3xl font-black text-white">Admin Dashboard</h1>
            <p className="text-yellow-400 text-sm font-mono mt-0.5">{account}</p>
          </div>
        </div>

        {/* Platform Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { l: "Total Predictions", v: stats.totalPredictions, c: "#6366f1" },
              { l: "Total Users",       v: stats.totalUsers,       c: "#10b981" },
              { l: "Total Volume",      v: `${parseFloat(stats.totalVolume).toFixed(3)} SHM`, c: "#f59e0b" },
              { l: "Accumulated Fees",  v: `${parseFloat(stats.fees).toFixed(4)} SHM`,       c: "#ef4444" },
            ].map(s => (
              <div key={s.l} className="rounded-xl p-4"
                style={{ background: "rgba(15,15,35,0.8)", border: `1px solid ${s.c}20` }}>
                <p className="text-2xl font-black" style={{ color: s.c }}>{s.v}</p>
                <p className="text-xs text-slate-500 mt-1">{s.l}</p>
              </div>
            ))}
          </div>
        )}

        {/* Fee Withdrawal */}
        <div className="rounded-2xl p-5 mb-8 flex items-center justify-between"
          style={{ background: "rgba(15,15,35,0.8)", border: "1px solid rgba(251,191,36,0.2)" }}>
          <div>
            <p className="text-white font-semibold">Withdraw Platform Fees</p>
            <p className="text-sm text-slate-500">Accumulated: {stats ? `${parseFloat(stats.fees).toFixed(4)} SHM` : "—"}</p>
          </div>
          <button
            onClick={withdrawFees}
            disabled={!!feeTx}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
            style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}
            aria-label="Withdraw accumulated platform fees"
          >
            {feeTx || "Withdraw"}
          </button>
        </div>

        {/* Awaiting Resolution */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4">
            ⏳ Awaiting Resolution
            <span className="ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold"
              style={{ background: "rgba(239,68,68,0.2)", color: "#f87171" }}>
              {awaitingResolution.length}
            </span>
          </h2>
          {awaitingResolution.length === 0 ? (
            <p className="text-slate-600 text-sm">No predictions awaiting resolution.</p>
          ) : (
            <div className="space-y-3">
              {awaitingResolution.map(p => (
                <div key={p.id} className="flex items-center justify-between gap-4 p-4 rounded-xl"
                  style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)" }}>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{p.question}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Pool: {parseFloat(p.totalPool).toFixed(4)} SHM · Ended {formatDate(p.deadline)}</p>
                  </div>
                  <button
                    onClick={() => setResolving(p)}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-white flex-shrink-0"
                    style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}
                    aria-label={`Resolve prediction: ${p.question}`}
                  >
                    Resolve
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Predictions */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">
            🟢 Live Predictions
            <span className="ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold"
              style={{ background: "rgba(16,185,129,0.2)", color: "#34d399" }}>
              {livePredictions.length}
            </span>
          </h2>
          {livePredictions.length === 0 ? (
            <p className="text-slate-600 text-sm">No live predictions.</p>
          ) : (
            <div className="space-y-3">
              {livePredictions.map(p => (
                <div key={p.id} className="flex items-center justify-between gap-4 p-4 rounded-xl"
                  style={{ background: "rgba(16,185,129,0.04)", border: "1px solid rgba(16,185,129,0.15)" }}>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{p.question}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pool: {parseFloat(p.totalPool).toFixed(4)} SHM · Closes in {timeUntil(p.deadline)}
                    </p>
                  </div>
                  <button
                    onClick={async () => {
                      if (!confirm("Cancel this prediction?")) return;
                      try { const tx = await contract.cancelPrediction(p.id); await tx.wait(); refresh(); }
                      catch(e) { alert(e.reason || e.message); }
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold text-slate-400 flex-shrink-0"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                    aria-label={`Cancel prediction: ${p.question}`}
                  >
                    Cancel
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {resolving && (
        <ResolveModal
          prediction={resolving}
          contract={contract}
          onDone={refresh}
          onClose={() => setResolving(null)}
        />
      )}
    </div>
  );
}
