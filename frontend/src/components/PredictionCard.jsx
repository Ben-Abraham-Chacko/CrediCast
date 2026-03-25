import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { timeUntil, categoryColor, getPredictionStatus } from "../utils/helpers";

export default function PredictionCard({ prediction, index = 0 }) {
  const status = getPredictionStatus(prediction);
  const catColor = categoryColor(prediction.category);
  const total = parseFloat(prediction.totalPool);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
    >
      <Link
        to={`/predictions/${prediction.id}`}
        aria-label={`View prediction: ${prediction.question}`}
        className="block rounded-2xl p-5 transition-all duration-300"
        style={{
          background: "rgba(15,15,35,0.8)",
          border: "1px solid rgba(99,102,241,0.15)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ color: catColor, background: `${catColor}18`, border: `1px solid ${catColor}30` }}
            >
              {prediction.category}
            </span>
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ color: status.color, background: `${status.color}18`, border: `1px solid ${status.color}30` }}
            >
              ● {status.label}
            </span>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {timeUntil(prediction.deadline)}
          </span>
        </div>

        {/* Question */}
        <p className="text-white font-semibold leading-snug mb-4 line-clamp-2">
          {prediction.question}
        </p>

        {/* Odds bar */}
        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-medium" style={{ color: "#10b981" }}>YES {prediction.yesPercent}%</span>
            <span className="font-medium" style={{ color: "#ef4444" }}>NO {100 - prediction.yesPercent}%</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(239,68,68,0.25)" }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg, #10b981, #34d399)" }}
              initial={{ width: "50%" }}
              animate={{ width: `${prediction.yesPercent}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Footer stats */}
        <div className="flex justify-between items-center text-xs text-slate-500">
          <span>💰 {total > 0 ? `${parseFloat(total).toFixed(3)} SHM pool` : "No bets yet"}</span>
          <span className="flex items-center gap-1">
            <span style={{ color: "#6366f1" }}>→</span> View
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
