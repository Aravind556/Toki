import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const supabaseUrl      = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey  = process.env.VITE_SUPABASE_ANON_KEY;
const supabaseAdminKey = process.env.SUPABASE_SERVICE_KEY; // Service role key for admin ops

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('SUPABASE ERROR: Missing URL or Anon Key in .env');
}

// Standard client — used for all user-scoped operations
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Admin client — used ONLY for deleteUser (requires service role key)
const supabaseAdmin = supabaseAdminKey
  ? createClient(supabaseUrl, supabaseAdminKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
  : null;

/**
 * IN-MEMORY USER CACHE
 * Set once on login/signup, cleared on sign-out.
 * Eliminates repeated auth.getUser() + profile queries.
 */
let _cachedUser = null;

const getCachedUser  = ()     => _cachedUser;
const setCachedUser  = (user) => { _cachedUser = user; };
const clearCachedUser = ()    => { _cachedUser = null; };

// ─── Helper ────────────────────────────────────────────────────────────────
// Fetch a user's profile and merge with auth data
const fetchMergedUser = async (authUser) => {
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .single();
  return { ...authUser, ...(profile || {}) };
};

/**
 * ════════════════════════════════════════
 *  AUTH OPERATIONS
 * ════════════════════════════════════════
 */

export const signUp = async (username, email, password) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: username } }
  });

  if (error) throw error;
  if (data?.user?.identities?.length === 0) {
    throw new Error('An account with this email already exists. Please sign in.');
  }

  // Upsert profile — this is the authoritative write for full_name.
  // The DB trigger also handles this, but we upsert here to guarantee
  // the value is correct immediately (avoids trigger race conditions).
  if (data.user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert(
        [{ id: data.user.id, email, full_name: username }],
        { onConflict: 'id' }
      );
    if (profileError) console.warn('Profile upsert warning:', profileError);
  }

  const user = await fetchMergedUser(data.user);
  setCachedUser(user);
  return user;
};

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  const user = await fetchMergedUser(data.user);
  setCachedUser(user);
  return user;
};

export const signOut = async () => {
  clearCachedUser();
  await supabase.auth.signOut();
};

export const getCurrentUser = async () => {
  // Return from cache if available — no network round-trip
  if (_cachedUser) return _cachedUser;

  // Cold start: session still valid via Supabase token
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const merged = await fetchMergedUser(user);
  setCachedUser(merged);
  return merged;
};

export const updateProfile = async (id, updates) => {
  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', id);

  if (error) throw error;

  // Keep cache in sync
  if (_cachedUser) setCachedUser({ ..._cachedUser, ...updates });
};

export const deleteAccount = async (userId) => {
  if (!supabaseAdmin) {
    throw new Error(
      'SUPABASE_SERVICE_KEY is not set in .env — cannot delete account. ' +
      'Add your service role key to enable this feature.'
    );
  }

  const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (error) throw error;

  // The ON DELETE CASCADE foreign key handles profiles + sessions cleanup.
  clearCachedUser();
};

/**
 * ════════════════════════════════════════
 *  DATA OPERATIONS
 *  All use cached user.id — zero extra auth calls.
 * ════════════════════════════════════════
 */

export const saveSession = async (seconds, title, notes) => {
  const user = getCachedUser();
  if (!user) throw new Error('UNAUTHORIZED');

  const { data, error } = await supabase
    .from('sessions')
    .insert([{
      user_id:          user.id,
      duration_seconds: seconds,
      title:            title || 'Untitled Session',
      notes:            notes || '',
      completed_at:     new Date().toISOString()
    }])
    .select();

  if (error) throw error;
  return data;
};

export const getStats = async () => {
  const user = getCachedUser();
  if (!user) return null;

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data: sessions, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', user.id)
    .gte('completed_at', sevenDaysAgo)
    .order('completed_at', { ascending: false });

  if (error) return null;

  let todaySeconds = 0;
  let todayCount   = 0;
  let weekTotal    = 0;
  const history    = {};
  const dayStart   = new Date().setHours(0, 0, 0, 0);

  for (const s of sessions) {
    const day = s.completed_at.split('T')[0];
    if (new Date(s.completed_at).getTime() >= dayStart) {
      todaySeconds += s.duration_seconds;
      todayCount   += 1;
    }
    weekTotal += s.duration_seconds;
    if (!history[day]) history[day] = { total: 0, entries: [] };
    history[day].total += s.duration_seconds;
    history[day].entries.push({ title: s.title, notes: s.notes });
  }

  return {
    todayFocusTime:    todaySeconds,
    sessionsCompleted: todayCount,
    history,
    currentWeekTime:   weekTotal,
    growthPercentage:  0
  };
};

export const getAllSessions = async () => {
  const user = getCachedUser();
  if (!user) return {};

  const { data: sessions, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', user.id)
    .order('completed_at', { ascending: false });

  if (error) throw error;

  const history = {};
  for (const s of sessions) {
    const day = s.completed_at.split('T')[0];
    if (!history[day]) history[day] = { total: 0, entries: [] };
    history[day].total += s.duration_seconds;
    history[day].entries.push({
      id:           s.id,
      title:        s.title,
      notes:        s.notes,
      completed_at: s.completed_at
    });
  }

  return history;
};
