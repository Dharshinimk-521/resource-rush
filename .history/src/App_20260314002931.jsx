import React, { useState } from 'react';
import Navbar       from './components/Navbar';
import HomePage     from './components/HomePage';
import GamePage     from './components/GamePage';
import RegisterModal from './components/RegisterModal';

// ── localStorage helpers ────────────────────────────────────────────────────
function loadJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// ── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [page,        setPage]        = useState('home');
  const [profile,     setProfile]     = useState(() => loadJSON('rr_profile', null));
  const [leaderboard, setLeaderboard] = useState(() => loadJSON('rr_leaderboard', []));
  const [showRegister, setShowRegister] = useState(false);

  // ── register / edit profile ────────────────────────────────────────────────
  const handleRegister = (data) => {
    saveJSON('rr_profile', data);
    setProfile(data);
  };

  // ── save score after game ends ─────────────────────────────────────────────
  const handleGameOver = (score, time) => {
    if (profile) {
      const entry   = { username: profile.username, avatarId: profile.avatarId, score, time };
      const updated = [...leaderboard, entry]
        .sort((a, b) => b.score - a.score)
        .slice(0, 20);
      saveJSON('rr_leaderboard', updated);
      setLeaderboard(updated);
    }
    setPage('home');
  };

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Persistent navbar on every page */}
      <Navbar
        profile={profile}
        onHome={() => setPage('home')}
        onRegister={() => setShowRegister(true)}
        onProfile={() => setShowRegister(true)}   // opens edit-profile modal
      />

      {/* Page routing */}
      {page === 'home' && (
        <HomePage
          profile={profile}
          onPlay={() => setPage('game')}
          onRegister={handleRegister}
          leaderboard={leaderboard}
        />
      )}

      {page === 'game' && (
        <GamePage
          profile={profile || { username: 'Guest', avatarId: 1 }}
          onBack={() => setPage('home')}
          onGameOver={handleGameOver}
        />
      )}

      {/* Global register modal (triggered from navbar) */}
      {showRegister && (
        <RegisterModal
          onClose={() => setShowRegister(false)}
          onRegister={handleRegister}
          existing={profile}
        />
      )}
    </>
  );
}