import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { useWeb3 } from "../context/Web3Context";
import { useA11y } from "../context/A11yContext";
import { shortenAddress } from "../utils/helpers";

const LINKS = [
  { to: "/predictions", label: "Predictions" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/profile",     label: "Profile" },
  { to: "/about",       label: "About" },
];

export default function Navbar() {
  const { account, isAdmin, connectWallet, disconnectWallet, connecting } = useWeb3();
  const { a11yMode, toggleA11y } = useA11y();
  const location = useLocation();
  const logoRef  = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const handleMouseMove = (e) => {
    const rect = logoRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top  + rect.height / 2;
    rotateX.set(((e.clientY - cy) / rect.height) * -20);
    rotateY.set(((e.clientX - cx) / rect.width) * 20);
  };
  const handleMouseLeave = () => { rotateX.set(0); rotateY.set(0); };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3"
      style={{ background: "rgba(8,8,20,0.85)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(99,102,241,0.15)" }}
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Logo */}
      <Link to="/" aria-label="CrediCast home">
        <motion.div
          ref={logoRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 500 }}
          className="flex items-center gap-2 cursor-pointer select-none"
        >
          <motion.div
            className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-sm"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}
          >
            CC
          </motion.div>
          <span className="font-bold text-lg tracking-tight text-white hidden sm:block">
            Credi<span style={{ color: "#6366f1" }}>Cast</span>
          </span>
        </motion.div>
      </Link>

      {/* Desktop links */}
      <div className="hidden md:flex items-center gap-1">
        {LINKS.map(({ to, label }) => (
          <Link key={to} to={to}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
            style={{
              color: location.pathname.startsWith(to) ? "#a5b4fc" : "#94a3b8",
              background: location.pathname.startsWith(to) ? "rgba(99,102,241,0.12)" : "transparent",
            }}
            aria-current={location.pathname.startsWith(to) ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
        {isAdmin && (
          <Link to="/admin"
            className="px-4 py-2 rounded-lg text-sm font-medium"
            style={{ color: "#fbbf24", background: "rgba(251,191,36,0.1)" }}
          >
            Admin ⚡
          </Link>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* A11y toggle */}
        <button
          onClick={toggleA11y}
          aria-pressed={a11yMode}
          aria-label="Toggle accessibility mode"
          title="Accessibility mode"
          className="p-2 rounded-lg text-lg transition-all"
          style={{ color: a11yMode ? "#6366f1" : "#475569", background: a11yMode ? "rgba(99,102,241,0.15)" : "transparent" }}
        >
          ♿
        </button>

        {account ? (
          <div className="flex items-center gap-2">
            <span className="hidden sm:block text-xs font-mono px-3 py-1.5 rounded-lg"
              style={{ color: "#a5b4fc", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
              {shortenAddress(account)}
            </span>
            <button
              onClick={disconnectWallet}
              className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
              style={{ color: "#f87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}
              aria-label="Disconnect wallet"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={connectWallet}
            disabled={connecting}
            className="text-sm font-semibold px-4 py-2 rounded-lg"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white" }}
            aria-label="Connect your Web3 wallet"
          >
            {connecting ? "Connecting…" : "Connect Wallet"}
          </motion.button>
        )}

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2"
          onClick={() => setMenuOpen(v => !v)}
          aria-label="Toggle mobile menu"
          aria-expanded={menuOpen}
        >
          <div className="w-5 h-0.5 bg-slate-400 mb-1" />
          <div className="w-5 h-0.5 bg-slate-400 mb-1" />
          <div className="w-5 h-0.5 bg-slate-400" />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full left-0 right-0 p-4 md:hidden"
          style={{ background: "rgba(8,8,20,0.98)", borderBottom: "1px solid rgba(99,102,241,0.2)" }}
        >
          {LINKS.map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setMenuOpen(false)}
              className="block px-4 py-3 text-sm font-medium"
              style={{ color: "#94a3b8" }}
            >
              {label}
            </Link>
          ))}
          {isAdmin && (
            <Link to="/admin" onClick={() => setMenuOpen(false)}
              className="block px-4 py-3 text-sm font-medium"
              style={{ color: "#fbbf24" }}
            >Admin ⚡</Link>
          )}
        </motion.div>
      )}
    </nav>
  );
}
