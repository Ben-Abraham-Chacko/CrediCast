import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Web3Provider } from "./context/Web3Context";
import { A11yProvider } from "./context/A11yContext";
import Navbar from "./components/Navbar";
import AnimatedBackground from "./components/AnimatedBackground";

// Pages
import Home             from "./pages/Home";
import Predictions      from "./pages/Predictions";
import PredictionDetail from "./pages/PredictionDetail";
import Leaderboard      from "./pages/Leaderboard";
import Profile          from "./pages/Profile";
import AdminDashboard   from "./pages/AdminDashboard";
import About            from "./pages/About";

export default function App() {
  return (
    <A11yProvider>
      <Web3Provider>
        <BrowserRouter>
          <div
            className="min-h-screen"
            style={{ background: "#080814", color: "white", fontFamily: "'DM Sans', sans-serif" }}
          >
            <AnimatedBackground />
            <div className="relative z-10">
              <Navbar />
              <main id="main-content">
                <Routes>
                  <Route path="/"                  element={<Home />} />
                  <Route path="/predictions"        element={<Predictions />} />
                  <Route path="/predictions/:id"   element={<PredictionDetail />} />
                  <Route path="/leaderboard"        element={<Leaderboard />} />
                  <Route path="/profile"            element={<Profile />} />
                  <Route path="/admin"              element={<AdminDashboard />} />
                  <Route path="/about"              element={<About />} />
                  <Route path="*" element={
                    <div className="min-h-screen pt-24 flex items-center justify-center text-center">
                      <div>
                        <p className="text-6xl mb-4">404</p>
                        <p className="text-white text-xl font-bold mb-2">Page not found</p>
                        <a href="/" className="text-indigo-400 text-sm hover:underline">← Go home</a>
                      </div>
                    </div>
                  } />
                </Routes>
              </main>
            </div>
          </div>
        </BrowserRouter>
      </Web3Provider>
    </A11yProvider>
  );
}
