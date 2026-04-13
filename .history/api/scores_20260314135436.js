// ============================================================
// api/scores.js  —  Vercel Serverless Function
// This file lives at: resource-rush/api/scores.js
// Vercel automatically makes it available at /api/scores
// ============================================================

const { google } = require('googleapis');

const SPREADSHEET_ID = '1vjqAv5H2uGDOIKczgNNdmMaXDfCZLLfIp-h8x6pR6po';
const SHEET_NAME     = 'Sheet1';
const HEADERS        = ['Username', 'Best Score', 'Total Games', 'Last Played', 'Time Survived (s)'];

// ── Auth using Service Account from environment variables ──────────────────
function getAuth() {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key:  process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

// ── Find row index (1-based) for a username, -1 if not found ──────────────
async function findUserRow(sheets, username) {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range:         `${SHEET_NAME}!A:A`,
  });
  const rows = res.data.values || [];
  for (let i = 1; i < rows.length; i++) {        // skip header row (i=0)
    if ((rows[i][0] || '').toLowerCase() === username.toLowerCase()) {
      return i + 1;                               // Sheets rows are 1-indexed
    }
  }
  return -1;
}

// ── Ensure header row exists ───────────────────────────────────────────────
async function ensureHeaders(sheets) {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range:         `${SHEET_NAME}!A1`,
  });
  const val = (res.data.values || [])[0]?.[0] || '';
  if (val !== 'Username') {
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range:         `${SHEET_NAME}!A1`,
      valueInputOption: 'RAW',
      requestBody: { values: [HEADERS] },
    });
  }
}

// ── Main handler ───────────────────────────────────────────────────────────
module.exports = async function handler(req, res) {
  // Allow requests from your Vercel frontend
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')   return res.status(405).json({ error: 'Method not allowed' });

  try {
    const auth   = getAuth();
    const sheets = google.sheets({ version: 'v4', auth });
    await ensureHeaders(sheets);

    const { action, username, score, time } = req.body;

    // ── SAVE SCORE ──────────────────────────────────────────────────────────
    if (action === 'saveScore') {
      const now     = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      const userRow = await findUserRow(sheets, username);

      if (userRow === -1) {
        // New user — append row
        await sheets.spreadsheets.values.append({
          spreadsheetId:    SPREADSHEET_ID,
          range:            `${SHEET_NAME}!A:E`,
          valueInputOption: 'RAW',
          insertDataOption: 'INSERT_ROWS',
          requestBody: { values: [[username, score, 1, now, time]] },
        });
      } else {
        // Existing user — read current best, update if beaten
        const rowRes = await sheets.spreadsheets.values.get({
          spreadsheetId: SPREADSHEET_ID,
          range:         `${SHEET_NAME}!A${userRow}:E${userRow}`,
        });
        const row        = (rowRes.data.values || [[]])[0];
        const currentBest  = Number(row[1]) || 0;
        const currentGames = Number(row[2]) || 0;
        const newBest      = Math.max(currentBest, score);

        await sheets.spreadsheets.values.update({
          spreadsheetId:    SPREADSHEET_ID,
          range:            `${SHEET_NAME}!A${userRow}:E${userRow}`,
          valueInputOption: 'RAW',
          requestBody: { values: [[username, newBest, currentGames + 1, now, time]] },
        });
      }
      return res.status(200).json({ success: true });
    }

    // ── GET USER ────────────────────────────────────────────────────────────
    if (action === 'getUser') {
      const userRow = await findUserRow(sheets, username);
      if (userRow === -1) return res.status(200).json({ found: false });

      const rowRes = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range:         `${SHEET_NAME}!A${userRow}:E${userRow}`,
      });
      const row = (rowRes.data.values || [[]])[0];
      return res.status(200).json({
        found:        true,
        username:     row[0],
        bestScore:    Number(row[1]) || 0,
        totalGames:   Number(row[2]) || 0,
        lastPlayed:   row[3] || '',
        timeSurvived: Number(row[4]) || 0,
      });
    }

    // ── GET LEADERBOARD ─────────────────────────────────────────────────────
    if (action === 'getLeaderboard') {
      const allRes = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range:         `${SHEET_NAME}!A:E`,
      });
      const rows = (allRes.data.values || []).slice(1); // skip header
      const leaderboard = rows
        .filter(r => r[0])
        .map(r => ({
          username:     r[0],
          bestScore:    Number(r[1]) || 0,
          totalGames:   Number(r[2]) || 0,
          lastPlayed:   r[3] || '',
          timeSurvived: Number(r[4]) || 0,
        }))
        .sort((a, b) => b.bestScore - a.bestScore)
        .slice(0, 20);
      return res.status(200).json({ leaderboard });
    }

    return res.status(400).json({ error: 'Unknown action' });

  } catch (err) {
    console.error('Sheets error:', err.message);
    return res.status(500).json({ error: err.message });
  }
};