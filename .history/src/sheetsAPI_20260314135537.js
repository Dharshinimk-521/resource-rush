// ============================================================
// src/sheetsAPI.js
// Calls YOUR OWN Vercel backend at /api/scores
// No third-party access — this is your own server
// ============================================================

async function callAPI(payload) {
  try {
    const res = await fetch('/api/scores', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });
    return await res.json();
  } catch (err) {
    console.error('API error:', err);
    return null;
  }
}

// Save or update a player's score after a game ends
export async function saveScore(username, score, time) {
  return callAPI({ action: 'saveScore', username, score, time });
}

// Fetch a single user's stats from the sheet
export async function getUser(username) {
  return callAPI({ action: 'getUser', username });
}

// Fetch the full leaderboard sorted by best score
export async function getLeaderboard() {
  return callAPI({ action: 'getLeaderboard' });
}