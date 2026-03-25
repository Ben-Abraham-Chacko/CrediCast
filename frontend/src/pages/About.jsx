import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const Section = ({ icon, title, children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className="rounded-2xl p-6 sm:p-8 mb-6"
    style={{ background: "rgba(15,15,35,0.8)", border: "1px solid rgba(99,102,241,0.15)" }}
  >
    <div className="flex items-center gap-3 mb-4">
      <span className="text-3xl">{icon}</span>
      <h2 className="text-xl font-bold text-white">{title}</h2>
    </div>
    <div className="text-slate-400 leading-relaxed space-y-3 text-sm sm:text-base">
      {children}
    </div>
  </motion.div>
);

const Callout = ({ emoji, title, content, color = "#f59e0b" }) => (
  <div className="rounded-xl p-4 my-4"
    style={{ background: `${color}10`, border: `1px solid ${color}30` }}>
    <p className="font-bold text-sm mb-1" style={{ color }}>
      {emoji} {title}
    </p>
    <p className="text-slate-400 text-sm">{content}</p>
  </div>
);

const Step = ({ n, text }) => (
  <div className="flex items-start gap-3 mb-3">
    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5"
      style={{ background: "rgba(99,102,241,0.25)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.3)" }}>
      {n}
    </div>
    <p className="text-slate-400 text-sm leading-relaxed">{text}</p>
  </div>
);

export default function About() {
  const [expanded, setExpanded] = useState(null);

  const faqs = [
    {
      q: "Is my SHM safe?",
      a: "Your SHM is held by the smart contract — not by any person or company. The contract code is public and verifiable. However, smart contracts can have bugs, and you should always bet only what you can afford to lose."
    },
    {
      q: "What if a prediction is never resolved?",
      a: "Currently, the admin is responsible for resolving predictions. In a future version, a decentralized oracle system (like Chainlink) would automate this. For now, if a prediction is cancelled, bets are fully refunded."
    },
    {
      q: "Can I change my bet?",
      a: "No. Once placed, bets cannot be changed or withdrawn before resolution. You can add more SHM to your existing bet, but you cannot switch sides."
    },
    {
      q: "How does the 2% platform fee work?",
      a: "A 2% fee is taken from the losing pool before distributing rewards to winners. This fee is kept in the contract and can only be withdrawn by the admin."
    },
    {
      q: "What does a negative credibility score mean?",
      a: "A negative score means you've been consistently wrong in your predictions. It's a reputation signal — not a financial penalty. You can always rebuild your score by making accurate predictions."
    },
  ];

  return (
    <div className="min-h-screen pt-24 px-4 pb-16 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-white mb-3">How CrediCast Works</h1>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            Everything you need to know before participating. Please read this before placing your first bet.
          </p>
        </div>
      </motion.div>

      {/* How prediction voting works */}
      <Section icon="🗳️" title="How Prediction Voting Works" delay={0.1}>
        <p>
          CrediCast is a <strong className="text-white">decentralized prediction market</strong>. Anyone can create a
          yes/no question about a future event — for example, "Will SHM reach $5,000 by December?"
        </p>
        <Step n="1" text="A user creates a prediction with a question and a deadline. After the deadline, no more bets can be placed." />
        <Step n="2" text="Other users bet SHM on either 'YES' (they think it will happen) or 'NO' (they think it won’t). Funds are immediately locked in the smart contract." />
        <Step n="3" text="After the deadline passes, the admin resolves the prediction by recording the actual outcome (YES or NO)." />
        <Step n="4" text="Winners claim their rewards. Losers don't get their SHM back — this is why it's a real financial risk." />
        <Callout emoji="⚠️" title="Risk Warning" color="#ef4444"></Callout>
          content="You can lose all the SHM you bet. Only participate with amounts you are fully comfortable losing. CrediCast is not a savings product." />
      </Section>

      {/* How credibility score works */}
      <Section icon="⭐" title="How Credibility Score Works" delay={0.15}>
        <p>
          Every user starts with a Credibility Score of <strong className="text-white">100 points</strong>.
          Your score changes every time a prediction you bet on is resolved.
        </p>
        <div className="grid grid-cols-2 gap-3 my-4">
          <div className="rounded-xl p-4 text-center" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
            <p className="text-2xl font-black" style={{ color: "#10b981" }}>+7 to +15</p>
            <p className="text-sm text-slate-400 mt-1">Correct prediction</p>
          </div>
          <div className="rounded-xl p-4 text-center" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <p className="text-2xl font-black" style={{ color: "#ef4444" }}>−5</p>
            <p className="text-sm text-slate-400 mt-1">Wrong prediction</p>
          </div>
        </div>
        <p>
          The score is a <strong className="text-white">public reputation metric</strong> — it doesn't affect
          how much you can win, but it shows how reliable your predictions are.
          Over time, high-scoring users are seen as more trustworthy forecasters.
        </p>
        <Callout emoji="💡" title="Score floor" color="#6366f1"
          content="Your score cannot drop below −500. Even after many wrong predictions, you can always start rebuilding by being accurate." />
      </Section>

      {/* Weighted credibility */}
      <Section icon="🎯" title="What Weighted Credibility Means" delay={0.2}>
        <p>
          Not all correct bets earn the same number of points. CrediCast rewards
          <strong className="text-white"> contrarian accuracy</strong> — being right when most others were wrong
          earns you more credibility than betting with the crowd.
        </p>
        <div className="space-y-3 my-4">
          {[
            { label: "You bet YES, only 20% of pool was YES → outcome is YES", points: "+15", desc: "Contrarian and correct — highest reward" },
            { label: "You bet YES, 40–74% of pool was YES → outcome is YES",    points: "+10", desc: "Moderate crowd agreement" },
            { label: "You bet YES, 75%+ of pool was YES → outcome is YES",      points: "+7",  desc: "Crowd follower — correct but less impressive" },
          ].map((r, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <span className="text-lg font-black mt-0.5" style={{ color: "#10b981" }}>{r.points}</span>
              <div>
                <p className="text-sm text-white">{r.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p>
          This design incentivizes <strong className="text-white">genuine research and independent thinking</strong>,
          rather than just following popular opinion.
        </p>
      </Section>

      {/* How rewards are calculated */}
      <Section icon="💸" title="How Rewards Are Calculated" delay={0.25}>
        <p>
          Rewards come from the losing pool. If you bet on the winning side, you get your original bet back
          plus a proportional share of the losing pool (minus a 2% platform fee).
        </p>
        <div className="rounded-xl p-4 my-4 font-mono text-sm"
          style={{ background: "rgba(8,8,20,0.8)", border: "1px solid rgba(99,102,241,0.2)" }}>
          <p className="text-indigo-300 mb-2">// Example calculation:</p>
          <p className="text-slate-300">YES pool = <span style={{ color: "#10b981" }}>3 SHM</span></p>
          <p className="text-slate-300">NO pool  = <span style={{ color: "#ef4444" }}>1 SHM</span></p>
          <p className="text-slate-300">Outcome  = YES wins</p>
          <p className="text-slate-500 mt-2">Platform fee (2%) = 0.02 SHM</p>
          <p className="text-slate-500">Net losing pool = 0.98 SHM</p>
          <p className="text-slate-300 mt-2">You bet 1.5 SHM on YES (50% of YES pool)</p>
          <p style={{ color: "#f59e0b" }}>Your reward = 1.5 + (0.5 × 0.98) = <strong>1.99 SHM</strong></p>
        </div>
        <p>
          The more SHM on the other side, the higher your potential payout. A correct bet on a very
          unpopular side can yield significantly higher returns.
        </p>
        <Callout emoji="⚠️" title="No guaranteed returns" color="#f59e0b"
          content="If the pool is very one-sided, the reward for the majority side may be small. Always check the pool distribution before betting." />
      </Section>

      {/* Risks */}
      <Section icon="⚠️" title="Risks Involved — Please Read" delay={0.3}>
        <p className="font-semibold text-white">Before placing any bet, understand these risks:</p>
        <div className="space-y-3 mt-3">
          {[
            { title: "You can lose money", desc: "If your prediction is wrong, your entire bet is forfeited. There are no refunds for incorrect predictions." },
            { title: "Smart contract risk", desc: "This contract has not been professionally audited. Bugs could theoretically result in loss of funds." },
            { title: "Centralized resolution", desc: "The admin resolves predictions manually. This is a single point of trust. A dishonest admin could resolve incorrectly." },
            { title: "No liquidity", desc: "You cannot exit a bet before the deadline. Your funds are locked for the entire duration." },
            { title: "Price volatility", desc: "If you bet SHM and SHM price drops significantly before you receive your reward, your real-world return may be lower." },
          ].map((r, i) => (
            <div key={i} className="flex gap-3 p-3 rounded-lg" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.12)" }}>
              <span className="text-red-400 flex-shrink-0 mt-0.5">▸</span>
              <div>
                <p className="text-white text-sm font-semibold">{r.title}</p>
                <p className="text-slate-500 text-xs mt-0.5">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <Section icon="❓" title="Frequently Asked Questions" delay={0.35}>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-xl overflow-hidden"
              style={{ border: "1px solid rgba(99,102,241,0.15)" }}>
              <button
                onClick={() => setExpanded(expanded === i ? null : i)}
                className="w-full text-left px-4 py-3 flex justify-between items-center transition-all"
                style={{ background: expanded === i ? "rgba(99,102,241,0.1)" : "transparent" }}
                aria-expanded={expanded === i}
              >
                <span className="text-white text-sm font-medium">{faq.q}</span>
                <span className="text-slate-400 ml-2">{expanded === i ? "−" : "+"}</span>
              </button>
              {expanded === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="px-4 pb-4"
                >
                  <p className="text-slate-400 text-sm leading-relaxed">{faq.a}</p>
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <div className="text-center mt-10">
        <p className="text-slate-500 text-sm mb-4">Ready to start? Browse current predictions.</p>
        <Link to="/predictions">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="px-8 py-3 rounded-xl font-bold text-white"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            View Predictions →
          </motion.button>
        </Link>
      </div>
    </div>
  );
}
