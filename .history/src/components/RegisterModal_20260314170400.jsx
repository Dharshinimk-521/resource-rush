import React, { useState } from 'react';
import Modal from './Modal';
import { AVATARS } from '../constants';

// ── LOGIN TAB ─────────────────────────────────────────────────────────────────
function LoginForm({ onLogin, loginError, onSwitch }) {
  const [username, setUsername] = useState('');
  const [passkey,  setPasskey]  = useState('');

  return (
    <>
      <p style={{ color: '#888', fontSize: '0.85rem', textAlign: 'center', marginBottom: '20px' }}>
        Welcome back! Enter your credentials to continue.
      </p>

      <div className="form-group">
        <label className="form-label">Username</label>
        <input
          className="form-input"
          placeholder="e.g. optimus_prime"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Password</label>
        <input
          className="form-input"
          type="password"
          placeholder="Enter your password"
          value={passkey}
          onChange={e => setPasskey(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && onLogin(username, passkey)}
        />
      </div>

      {loginError && (
        <div style={{ color: '#FF4060', fontSize: '0.85rem', marginBottom: '12px', fontWeight: 700 }}>
          ⚠️ {loginError}
        </div>
      )}

      <button
        className="btn-primary"
        style={{ width: '100%', fontSize: '1rem', padding: '12px', marginBottom: '12px' }}
        onClick={() => onLogin(username, passkey)}
      >
        🎮 Login
      </button>

      <p style={{ textAlign: 'center', color: '#888', fontSize: '0.85rem' }}>
        New here?{' '}
        <span
          onClick={onSwitch}
          style={{ color: '#FFD93D', cursor: 'pointer', fontWeight: 700 }}
        >
          Create an account
        </span>
      </p>
    </>
  );
}

// ── REGISTER TAB ──────────────────────────────────────────────────────────────
function RegisterForm({ onRegister, onSwitch }) {
  const [username, setUsername] = useState('');
  const [passkey,  setPasskey]  = useState('');
  const [avatarId, setAvatarId] = useState(1);
  const [error,    setError]    = useState('');

  const handleSubmit = () => {
    if (!username.trim())    return setError('Username is required!');
    if (username.length < 3) return setError('Username must be at least 3 characters!');
    if (!passkey.trim())     return setError('Password is required!');
    if (passkey.length < 4)  return setError('Password must be at least 4 characters!');
    setError('');
    onRegister({ username: username.trim().replace(/\s+/g, '_'), passkey, avatarId });
  };

  return (
    <>
      <p style={{ color: '#888', fontSize: '0.85rem', textAlign: 'center', marginBottom: '20px' }}>
        Welcome to Resource Rush! 🎮<br/>Create your account to start playing.
      </p>

      <div className="form-group">
        <label className="form-label">Username</label>
        <input
          className="form-input"
          placeholder="e.g. optimus_prime"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Password</label>
        <input
          className="form-input"
          type="password"
          placeholder="Min 4 characters"
          value={passkey}
          onChange={e => setPasskey(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Choose Your Avatar</label>
        <div className="avatar-grid">
          {AVATARS.map(av => (
            <div
              key={av.id}
              className={`avatar-option ${avatarId === av.id ? 'selected' : ''}`}
              onClick={() => setAvatarId(av.id)}
              style={{ background: av.bg }}
              title={av.label}
            >
              {av.emoji}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div style={{ color: '#FF4060', fontSize: '0.85rem', marginBottom: '12px', fontWeight: 700 }}>
          ⚠️ {error}
        </div>
      )}

      <button
        className="btn-primary"
        style={{ width: '100%', fontSize: '1rem', padding: '12px', marginBottom: '12px' }}
        onClick={handleSubmit}
      >
        🚀 Create Account
      </button>

      <p style={{ textAlign: 'center', color: '#888', fontSize: '0.85rem' }}>
        Already have an account?{' '}
        <span
          onClick={onSwitch}
          style={{ color: '#FFD93D', cursor: 'pointer', fontWeight: 700 }}
        >
          Login
        </span>
      </p>
    </>
  );
}

// ── MAIN MODAL ────────────────────────────────────────────────────────────────
export default function RegisterModal({ onClose, onLogin, onRegister, loginError, startTab = 'login' }) {
  const [tab, setTab] = useState(startTab);

  return (
    <Modal title={tab === 'login' ? '🔑 Login' : '🆕 Register'} onClose={onClose}>
      {/* Tab switcher */}
      <div style={{
        display: 'flex', gap: '8px', marginBottom: '20px',
        background: 'var(--bg3)', borderRadius: '12px', padding: '4px',
      }}>
        {['login', 'register'].map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1, padding: '8px', borderRadius: '10px', border: 'none',
              cursor: 'pointer', fontFamily: 'Nunito', fontWeight: 800, fontSize: '0.9rem',
              background: tab === t ? 'var(--card)' : 'transparent',
              color: tab === t ? 'var(--yellow)' : 'var(--muted)',
              transition: 'all 0.2s',
            }}
          >
            {t === 'login' ? '🔑 Login' : '🆕 Register'}
          </button>
        ))}
      </div>

      {tab === 'login'
        ? <LoginForm    onLogin={onLogin}    loginError={loginError} onSwitch={() => setTab('register')} />
        : <RegisterForm onRegister={onRegister}                      onSwitch={() => setTab('login')} />
      }
    </Modal>
  );
}