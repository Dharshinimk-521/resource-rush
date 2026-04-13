import React, { useState } from 'react';
import Navbar        from './components/Navbar';
import HomePage      from './components/HomePage';
import GamePage      from './components/GamePage';
import RegisterModal from './components/RegisterModal';

// ── localStorage helpers ─────────────────────────────────────────────────────
function loadJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// ── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page,         setPage]         = useState('home');

  // ── profile: starts as null (logged out) every time the app opens ────────────
  // Scores/leaderboard persist, but the user must log in fresh each session.
  const [profile,      setProfile]      = useState(null);

  const [leaderboard,  setLeaderboard]  = useState(() => loadJSON('rr_leaderboard', []));
  const [showRegister, setShowRegister] = useState(false);

  // ── sound settings (shared between Navbar and GamePage) ─────────────────────
  const [soundSettings, setSoundSettings] = useState({
    bgm:      true,
    sfx:      true,
    collect:  true,
    gameover: true,
  });

  // ── login: find existing profile by username + passkey ──────────────────────
  // For new registration we just set directly.
  const handleRegister = (data) => {
    // Save the profile so next login can verify passkey (optional UX)
    saveJSON(`rr_profile_${data.username}`, data);
    setProfile(data);
    setShowRegister(false);
  };

  // ── logout ───────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    setProfile(null);
    setPage('home');
  };

  // ── save score after game ────────────────────────────────────────────────────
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

  return (
    <>
      <Navbar
        profile={profile}
        onHome={() => setPage('home')}
        onRegister={() => setShowRegister(true)}
        onProfile={() => setShowRegister(true)}
        onLogout={handleLogout}
        soundSettings={soundSettings}
        setSoundSettings={setSoundSettings}
      />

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
          soundSettings={soundSettings}
        />
      )}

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