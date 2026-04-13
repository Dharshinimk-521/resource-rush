import React, { useState } from 'react';
import Navbar        from './components/Navbar';
import HomePage      from './components/HomePage';
import GamePage      from './components/GamePage';
import RegisterModal from './components/RegisterModal';

// ── localStorage helpers ──────────────────────────────────────────────────────
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function loadPlayers()        { return load('rr_players', []); }
function savePlayers(p)       { save('rr_players', p); }
function loadLeaderboard()    { return load('rr_leaderboard', []); }
function saveLeaderboard(lb)  { save('rr_leaderboard', lb); }

export default function App() {
  const [page,          setPage]          = useState('home');
  const [profile,       setProfile]       = useState(null);
  const [leaderboard,   setLeaderboard]   = useState(loadLeaderboard);
  const [showAuth,      setShowAuth]      = useState(false);
  const [authTab,       setAuthTab]       = useState('login');  // 'login' | 'register'
  const [loginError,    setLoginError]    = useState('');
  const [soundSettings, setSoundSettings] = useState({
    bgm: true, sfx: true, collect: true, gameover: true,
  });

  // ── Open login modal ──────────────────────────────────────────────────────
  const openLogin    = () => { setAuthTab('login');    setLoginError(''); setShowAuth(true); };
  const openRegister = () => { setAuthTab('register'); setLoginError(''); setShowAuth(true); };

  // ── LOGIN: check existing player ──────────────────────────────────────────
  const handleLogin = (username, passkey) => {
    if (!username.trim()) return setLoginError('Username is required!');
    if (!passkey.trim())  return setLoginError('Password is required!');

    const players  = loadPlayers();
    const existing = players.find(p => p.username.toLowerCase() === username.toLowerCase());

    if (!existing)               return setLoginError('Username not found! Please register first.');
    if (existing.passkey !== passkey) return setLoginError('Wrong password! Try again.');

    setProfile({
      username:     existing.username,
      passkey:      existing.passkey,
      avatarId:     existing.avatarId,
      bestScore:    existing.bestScore    || 0,
      totalGames:   existing.totalGames   || 0,
      lastPlayed:   existing.lastPlayed   || '',
      timeSurvived: existing.timeSurvived || 0,
    });
    setLoginError('');
    setShowAuth(false);
  };

  // ── REGISTER: create new player ───────────────────────────────────────────
  const handleRegister = (data) => {
    const players  = loadPlayers();
    const existing = players.find(p => p.username.toLowerCase() === data.username.toLowerCase());
    if (existing) {
      setAuthTab('register');
      setLoginError('Username already taken! Choose another or login.');
      return;
    }
    const newPlayer = {
      username:     data.username,
      passkey:      data.passkey,
      avatarId:     data.avatarId,
      bestScore:    0,
      totalGames:   0,
      lastPlayed:   '',
      timeSurvived: 0,
    };
    savePlayers([...players, newPlayer]);
    setProfile(newPlayer);
    setLoginError('');
    setShowAuth(false);
  };

  // ── LOGOUT ────────────────────────────────────────────────────────────────
  const handleLogout = () => { setProfile(null); setPage('home'); };

  // ── GAME OVER: update score ───────────────────────────────────────────────
  const handleGameOver = (score, time) => {
    if (profile) {
      const players = loadPlayers();
      const now     = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      const newBest = Math.max(profile.bestScore || 0, score);
      const newGames= (profile.totalGames || 0) + 1;

      // Update players list
      const updatedPlayers = players.map(p =>
        p.username.toLowerCase() === profile.username.toLowerCase()
          ? { ...p, bestScore: newBest, totalGames: newGames, lastPlayed: now, timeSurvived: time }
          : p
      );
      savePlayers(updatedPlayers);

      // Update leaderboard — one entry per username only
      const lb = loadLeaderboard();
      const exists = lb.find(e => e.username.toLowerCase() === profile.username.toLowerCase());
      let updatedLB;
      if (exists) {
        updatedLB = lb.map(e =>
          e.username.toLowerCase() === profile.username.toLowerCase()
            ? { ...e, bestScore: newBest, totalGames: newGames, lastPlayed: now, timeSurvived: time, avatarId: profile.avatarId }
            : e
        );
      } else {
        updatedLB = [...lb, {
          username:     profile.username,
          avatarId:     profile.avatarId,
          bestScore:    newBest,
          totalGames:   newGames,
          lastPlayed:   now,
          timeSurvived: time,
        }];
      }
      updatedLB = updatedLB.sort((a, b) => b.bestScore - a.bestScore).slice(0, 20);
      saveLeaderboard(updatedLB);
      setLeaderboard(updatedLB);
      setProfile(prev => ({ ...prev, bestScore: newBest, totalGames: newGames }));
    }
    setPage('home');
  };

  return (
    <>
      <Navbar
        profile={profile}
        onHome={() => setPage('home')}
        onRegister={openRegister}
        onProfile={openLogin}
        onLogout={handleLogout}
        soundSettings={soundSettings}
        setSoundSettings={setSoundSettings}
      />

      {page === 'home' && (
        <HomePage
          profile={profile}
          onPlay={() => setPage('game')}
          onLogin={openLogin}
          onRegister={openRegister}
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

      {showAuth && (
        <RegisterModal
          onClose={() => { setShowAuth(false); setLoginError(''); }}
          onLogin={handleLogin}
          onRegister={handleRegister}
          loginError={loginError}
          startTab={authTab}
        />
      )}
    </>
  );
}