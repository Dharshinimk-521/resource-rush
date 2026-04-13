import React, { useState, useEffect } from 'react';
import Navbar        from './components/Navbar';
import HomePage      from './components/HomePage';
import GamePage      from './components/GamePage';
import RegisterModal from './components/RegisterModal';
import { saveScore, getUser, getLeaderboard } from './sheetsAPI';

// ── localStorage helpers (profile stays local, scores go to Sheets) ──────────
function loadJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export default function App() {
  const [page,          setPage]          = useState('home');
  const [profile,       setProfile]       = useState(null);       // always logged out on open
  const [leaderboard,   setLeaderboard]   = useState([]);
  const [showRegister,  setShowRegister]  = useState(false);
  const [loadingLB,     setLoadingLB]     = useState(true);
  const [soundSettings, setSoundSettings] = useState({
    bgm: true, sfx: true, collect: true, gameover: true,
  });

  // ── Load leaderboard from Google Sheets on app start ─────────────────────
  useEffect(() => {
    getLeaderboard()
      .then(res => {
        if (res?.leaderboard) setLeaderboard(res.leaderboard);
      })
      .finally(() => setLoadingLB(false));
  }, []);

  // ── Register / Login ──────────────────────────────────────────────────────
  const handleRegister = async (data) => {
    saveJSON(`rr_profile_${data.username}`, data);
    setProfile(data);
    setShowRegister(false);

    // Fetch existing stats from Sheets for returning users
    const existing = await getUser(data.username);
    if (existing?.found) {
      setProfile(prev => ({
        ...prev,
        bestScore:  existing.bestScore,
        totalGames: existing.totalGames,
      }));
    }
  };

  // ── Logout ────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    setProfile(null);
    setPage('home');
  };

  // ── Game Over: save to Sheets + refresh leaderboard ──────────────────────
  const handleGameOver = async (score, time) => {
    if (profile) {
      await saveScore(profile.username, score, time);

      const newBest = Math.max(profile.bestScore || 0, score);
      const updated = { ...profile, bestScore: newBest, totalGames: (profile.totalGames || 0) + 1 };
      setProfile(updated);
      saveJSON(`rr_profile_${profile.username}`, updated);

      // Refresh leaderboard from Sheets
      const res = await getLeaderboard();
      if (res?.leaderboard) setLeaderboard(res.leaderboard);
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
          loadingLB={loadingLB}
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