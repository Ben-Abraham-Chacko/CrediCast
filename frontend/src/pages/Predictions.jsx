import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ethers } from "ethers";
import { useWeb3 } from "../context/Web3Context";
import { usePredictions } from "../hooks/usePredictions";
import PredictionCard from "../components/PredictionCard";
import { CATEGORIES } from "../utils/contract";

const FILTERS = ["All", "Live", "Resolved", "Awaiting"];

function CreateModal({ onClose, onCreated }) {
  const { contract, account } = useWeb3();
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState("Crypto");
  const [deadline, setDeadline] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  const minDate = new Date(Date.now() + 3600 * 1000 * 2).toISOString().slice(0, 16);

  const submit = async (e) => {
    e.preventDefault();
    if (!contract) return;
    setLoading(true); setError(null);
    try {
      const ts = Math.floor(new Date(deadline).getTime() / 1000);
      const tx = await contract.createPrediction(question, category, ts);
      await tx.wait();
      onCreated();
      onClose();
    } catch (err) {
      setError(err.reason || err.message || "Transaction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-modal-title"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-lg rounded-2xl p-6"
        style={{ background: "rgba(8,8,20,0.98)", border: "1px solid rgba(99,102,241,0.3)" }}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 id="create-modal-title" className="text-xl font-bold text-white">Create Prediction</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl" aria-label="Close modal">×</button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="question" className="block text-sm font-medium text-slate-400 mb-2">
              Question <span className="text-red-400">*</span>
            </label>
            <textarea
              id="question"
              value={question}
              onChange={e => setQuestion(e.target.value)}
              required
              maxLength={500}
              rows={3}
              placeholder="Will Bitcoin reach $100k by end of 2025?"
              className="w-full rounded-xl px-4 py-3 text-sm text-white resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
              style={{ background: "rgba(15,15,35,0.8)", border: "1px solid rgba(99,102,241,0.2)" }}
            />
            <p className="text-xs text-slate-600 mt-1">{question.length}/500</p>
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-400 mb-2">Category</label>
            <select
              id="category"
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              style={{ background: "rgba(15,15,35,0.8)", border: "1px solid rgba(99,102,241,0.2)" }}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="deadline" className="block text-sm font-medium text-slate-400 mb-2">
              Deadline <span className="text-red-400">*</span>
            </label>
            <input
              id="deadline"
              type="datetime-local"
              value={deadline}
              min={minDate}
              onChange={e => setDeadline(e.target.value)}
              required
              className="w-full rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              style={{ background: "rgba(15,15,35,0.8)", border: "1px solid rgba(99,102,241,0.2)" }}
            />
          </div>

          {error && (
            <p className="text-sm text-red-400 px-3 py-2 rounded-lg" style={{ background: "rgba(239,68,68,0.1)" }}>
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-400 transition-all"
              style={{ border: "1px solid rgba(99,102,241,0.2)" }}>
              Cancel
            </button>
            <button type="submit" disabled={loading || !account}
              className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
              {loading ? "Creating…" : "Create Prediction"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function Predictions() {
  const { account } = useWeb3();
  const { predictions, loading, refresh } = usePredictions();
  const [filter, setFilter]     = useState("All");
  const [search, setSearch]     = useState("");
  const [category, setCategory] = useState("All");
  const [showCreate, setShowCreate] = useState(false);

  const filtered = predictions.filter(p => {
    const matchFilter =
      filter === "All"      ? true :
      filter === "Live"     ? (!p.resolved && !p.cancelled && Date.now() < p.deadline) :
      filter === "Resolved" ? p.resolved :
      filter === "Awaiting" ? (!p.resolved && !p.cancelled && Date.now() >= p.deadline) :
      true;

    const matchSearch   = !search   || p.question.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === "All" || p.category === category;
    return matchFilter && matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen pt-24 px-4 pb-16 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-white">Predictions</h1>
          <p className="text-slate-500 text-sm mt-1">{predictions.length} total · {filtered.length} showing</p>
        </div>
        {account && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowCreate(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            aria-label="Create a new prediction"
          >
            + New Prediction
          </motion.button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search predictions…"
          aria-label="Search predictions"
          className="flex-1 min-w-48 px-4 py-2.5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          style={{ background: "rgba(15,15,35,0.8)", border: "1px solid rgba(99,102,241,0.2)" }}
        />
        <div className="flex items-center gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                color: filter === f ? "white" : "#64748b",
                background: filter === f ? "rgba(99,102,241,0.25)" : "rgba(15,15,35,0.6)",
                border: filter === f ? "1px solid rgba(99,102,241,0.4)" : "1px solid rgba(99,102,241,0.1)",
              }}
              aria-pressed={filter === f}
            >
              {f}
            </button>
          ))}
        </div>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="px-4 py-2.5 rounded-xl text-sm text-slate-300 focus:outline-none"
          style={{ background: "rgba(15,15,35,0.8)", border: "1px solid rgba(99,102,241,0.2)" }}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-48 rounded-2xl animate-pulse" style={{ background: "rgba(15,15,35,0.5)" }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-slate-500 text-lg">No predictions found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p, i) => <PredictionCard key={p.id} prediction={p} index={i} />)}
        </div>
      )}

      <AnimatePresence>
        {showCreate && (
          <CreateModal
            onClose={() => setShowCreate(false)}
            onCreated={refresh}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
