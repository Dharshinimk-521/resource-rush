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

// ── All players stored as { username, passkey, avatarId, bestScore, totalGames, lastPlayed, timeSurvived }
function loadPlayers()          { return load('rr_players', []); }
function savePlayers(players)   { save('rr_players', players); }
function loadLeaderboard()      { return load('rr_leaderboard', []); }
function saveLeaderboard(lb)    { save('rr_leaderboard', lb); }

export default function App() {
  const [page,          setPage]          = useState('home');
  const [profile,       setProfile]       = useState(null);  // null = logged out
  const [leaderboard,   setLeaderboard]   = useState(loadLeaderboard);
  const [showRegister,  setShowRegister]  = useState(false);
  const [loginError,    setLoginError]    = useState('');
  const [soundSettings, setSoundSettings] = useState({
    bgm: true, sfx: true, collect: true, gameover: true,
  });

  // ── Register new player OR update existing profile ────────────────────────
  const handleRegister = (data) => {
    const players   = loadPlayers();
    const existing  = players.find(p => p.username.toLowerCase() === data.username.toLowerCase());

    if (existing) {
      // Returning player — verify passkey
      if (existing.passkey !== data.passkey) {
        setLoginError('Wrong passkey! Try again.');
        return;
      }
      // Correct passkey — log them in with their saved stats
      setProfile({
        username:    existing.username,
        passkey:     existing.passkey,
        avatarId:    data.avatarId || existing.avatarId,
        bestScore:   existing.bestScore   || 0,
        totalGames:  existing.totalGames  || 0,
        lastPlayed:  existing.lastPlayed  || '',
        timeSurvived:existing.timeSurvived|| 0,
      });
      // Update avatar if they changed it
      if (data.avatarId !== existing.avatarId) {
        const updated = players.map(p =>
          p.username.toLowerCase() === data.username.toLowerCase()
            ? { ...p, avatarId: data.avatarId }
            : p
        );
        savePlayers(updated);
      }
    } else {
      // Brand new player — create record
      const newPlayer = {
        username:    data.username,
        passkey:     data.passkey,
        avatarId:    data.avatarId,
        bestScore:   0,
        totalGames:  0,
        lastPlayed:  '',
        timeSurvived:0,
      };
      savePlayers([...players, newPlayer]);
      setProfile(newPlayer);
    }

    setLoginError('');
    setShowRegister(false);
  };

  // ── Logout ────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    setProfile(null);
    setPage('home');
  };

  // ── Save score after game ends ────────────────────────────────────────────
  const handleGameOver = (score, time) => {
    if (profile) {
      const players  = loadPlayers();
      const now      = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      const newBest  = Math.max(profile.bestScore || 0, score);
      const newGames = (profile.totalGames || 0) + 1;

      // Update player record
      const updatedPlayers = players.map(p =>
        p.username.toLowerCase() === profile.username.toLowerCase()
          ? { ...p, bestScore: newBest, totalGames: newGames, lastPlayed: now, timeSurvived: time }
          : p
      );
      savePlayers(updatedPlayers);

      // Update leaderboard
      const lb      = loadLeaderboard();
      const inLB    = lb.find(e => e.username.toLowerCase() === profile.username.toLowerCase());
      let updatedLB;
      if (inLB) {
        updatedLB = lb.map(e =>
          e.username.toLowerCase() === profile.username.toLowerCase()
            ? { ...e, bestScore: newBest, totalGames: newGames, lastPlayed: now, timeSurvived: time, avatarId: profile.avatarId }
            : e
        );
      } else {
        updatedLB = [...lb, {
          username:    profile.username,
          avatarId:    profile.avatarId,
          bestScore:   newBest,
          totalGames:  newGames,
          lastPlayed:  now,
          timeSurvived:time,
        }];
      }
      updatedLB = updatedLB.sort((a, b) => b.bestScore - a.bestScore).slice(0, 20);
      saveLeaderboard(updatedLB);
      setLeaderboard(updatedLB);

      // Update profile state
      setProfile(prev => ({ ...prev, bestScore: newBest, totalGames: newGames }));
    }
    setPage('home');
  };

  return (
    <>
      <Navbar
        profile={profile}
        onHome={() => setPage('home')}
        onRegister={() => { setLoginError(''); setShowRegister(true); }}
        onProfile={() => { setLoginError(''); setShowRegister(true); }}
        onLogout={handleLogout}
        soundSettings={soundSettings}
        setSoundSettings={setSoundSettings}
      />

      {page === 'home' && (
        <HomePage
          profile={profile}
          onPlay={() => setPage('game')}
          onRegister={() => { setLoginError(''); setShowRegister(true); }}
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
          onClose={() => { setShowRegister(false); setLoginError(''); }}
          onRegister={handleRegister}
          existing={profile}
          loginError={loginError}
        />
      )}
    </>
  );
}