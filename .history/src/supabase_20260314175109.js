import { createClient } from '@supabase/supabase-js';

// Anon key is safe to be public — it only has access to what RLS policies allow
const supabaseUrl  = 'https://zwzkmdrkpcbxapcsjjvm.supabase.co';
const supabaseKey  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp3emttZHJrcGNieGFwY3NqanZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0ODE5NzUsImV4cCI6MjA4OTA1Nzk3NX0.sj2qq7SelsRSpNNpbeoJpUdG9pO4IxhWli_GVNPt44Y';

export const supabase = createClient(supabaseUrl, supabaseKey);

// ── Get a single player by username ──────────────────────────────────────────
export async function getPlayer(username) {
  const { data, error } = await supabase
    .from('players')
    .select('*')
    .ilike('username', username)
    .single();
  if (error) return null;
  return data;
}

// ── Create a new player ───────────────────────────────────────────────────────
export async function createPlayer(username, passkey, avatarId) {
  const { data, error } = await supabase
    .from('players')
    .insert([{ username, passkey, avatar_id: avatarId, best_score: 0, total_games: 0 }])
    .select()
    .single();
  if (error) return null;
  return data;
}

// ── Update score after game ends ──────────────────────────────────────────────
export async function updateScore(username, score, time) {
  const player = await getPlayer(username);
  if (!player) return null;

  const newBest  = Math.max(player.best_score || 0, score);
  const newGames = (player.total_games || 0) + 1;
  const now      = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  const { data, error } = await supabase
    .from('players')
    .update({
      best_score:    newBest,
      total_games:   newGames,
      last_played:   now,
      time_survived: time,
    })
    .ilike('username', username)
    .select()
    .single();

  if (error) return null;
  return data;
}

// ── Get leaderboard (top 20 by best score) ────────────────────────────────────
export async function getLeaderboard() {
  const { data, error } = await supabase
    .from('players')
    .select('username, best_score, total_games, avatar_id')
    .order('best_score', { ascending: false })
    .limit(20);
  if (error) return [];
  return data;
}