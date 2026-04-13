import React, { useState } from 'react';
import Modal from './Modal';
import { AVATARS } from '../constants';

export default function RegisterModal({ onClose, onRegister, existing, loginError }) {
  const [username, setUsername] = useState(existing?.username || '');
  const [passkey,  setPasskey]  = useState('');
  const [avatarId, setAvatarId] = useState(existing?.avatarId || 1);
  const [error,    setError]    = useState('');

  const handleSubmit = () => {
    if (!username.trim())    return setError('Username is required!');
    if (username.length < 3) return setError('Username must be at least 3 characters!');
    if (!passkey.trim())     return setError('Passkey is required!');
    if (passkey.length < 4)  return setError('Passkey must be at least 4 characters!');
    setError('');
    onRegister({ username: username.trim().replace(/\s+/g, '_'), passkey, avatarId });
  };

  const displayError = loginError || error;

  return (
    <Modal title="👤 Login / Register" onClose={onClose}>

      <p style={{ color: '#888', fontSize: '0.85rem', textAlign: 'center', marginBottom: '20px' }}>
        New player? Just pick a username and passkey to create your account.<br/>
        Returning? Enter your same username and passkey to log back in.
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
        <label className="form-label">Passkey</label>
        <input
          className="form-input"
          type="password"
          placeholder="Min 4 characters"
          value={passkey}
          onChange={e => setPasskey(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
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

      {displayError && (
        <div style={{ color: '#FF4060', fontSize: '0.85rem', marginBottom: '12px', fontWeight: 700 }}>
          ⚠️ {displayError}
        </div>
      )}

      <button
        className="btn-primary"
        style={{ width: '100%', fontSize: '1rem', padding: '12px' }}
        onClick={handleSubmit}
      >
        🚀 Login / Create Account
      </button>
    </Modal>
  );
}