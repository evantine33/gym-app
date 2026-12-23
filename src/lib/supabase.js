import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// If env vars are not set, the app falls back to localStorage (demo mode)
export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export const isSupabaseEnabled = Boolean(supabaseUrl && supabaseAnonKey)

// ─── Auth ──────────────────────────────────────────────────────────────────────
export async function sbSignUp(email, password, meta = {}) {
  return supabase.auth.signUp({ email, password, options: { data: meta } })
}

export async function sbSignIn(email, password) {
  return supabase.auth.signInWithPassword({ email, password })
}

export async function sbSignOut() {
  return supabase.auth.signOut()
}

export async function sbResetPasswordEmail(email) {
  return supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + '/reset-password',
  })
}

export async function sbUpdatePassword(newPassword) {
  return supabase.auth.updateUser({ password: newPassword })
}

export async function sbGetSession() {
  return supabase.auth.getSession()
}

// ─── Profiles ─────────────────────────────────────────────────────────────────
export async function insertProfile(profile) {
  return supabase.from('profiles').insert(profile)
}

export async function updateProfile(id, data) {
  return supabase.from('profiles').update(data).eq('id', id)
}

export async function getProfile(id) {
  return supabase.from('profiles').select('*').eq('id', id).single()
}

export async function getGymMembers(gymId) {
  return supabase.from('profiles').select('*').eq('gym_id', gymId)
}

// ─── Gyms ─────────────────────────────────────────────────────────────────────
export async function insertGym(gym) {
  return supabase.from('gyms').insert(gym)
}

export async function getGymByCode(code) {
  return supabase.from('gyms').select('*').eq('join_code', code.toUpperCase()).single()
}

export async function rpcJoinGym(code) {
  return supabase.rpc('join_gym_by_code', { p_code: code })
}

export async function getGymById(id) {
  return supabase.from('gyms').select('*').eq('id', id).single()
}

// ─── Workouts ─────────────────────────────────────────────────────────────────
export async function insertWorkout(workout) {
  return supabase.from('workouts').insert({
    id: workout.id,
    title: workout.title,
    date: workout.date,
    gym_id: workout.gymId,
    created_by: workout.createdBy,
    exercises: workout.exercises,
    warmup: workout.warmup || [],
    assigned_to: workout.assignedTo || null,
    from_program: workout.fromProgram || null,
    week_number: workout.weekNumber || null,
  })
}

export async function updateWorkout(id, data) {
  return supabase.from('workouts').update({
    title: data.title,
    exercises: data.exercises,
    warmup: data.warmup || [],
  }).eq('id', id)
}

export async function deleteWorkout(id) {
  return supabase.from('workouts').delete().eq('id', id)
}

export async function getGymWorkouts(gymId) {
  return supabase.from('workouts').select('*').eq('gym_id', gymId).order('date', { ascending: false })
}

// ─── Workout Logs ─────────────────────────────────────────────────────────────
export async function upsertWorkoutLog(log) {
  return supabase.from('workout_logs').upsert({
    id: log.id,
    user_id: log.userId,
    exercise_id: log.exerciseId,
    workout_id: log.workoutId,
    gym_id: log.gymId,
    exercise_name: log.exerciseName || '',
    sets: log.sets,
    notes: log.notes || '',
    logged_at: log.date || new Date().toISOString(),
  }, { onConflict: 'user_id,workout_id,exercise_id' })
}

export async function getGymLogs(gymId) {
  return supabase.from('workout_logs').select('*').eq('gym_id', gymId).order('logged_at', { ascending: false })
}

// ─── Habits ───────────────────────────────────────────────────────────────────
export async function upsertHabitDef(def) {
  return supabase.from('habit_defs').upsert({
    id: def.id,
    user_id: def.userId,
    name: def.name,
    description: def.description || '',
    emoji: def.emoji || '✅',
  })
}

export async function deleteHabitDef(id) {
  return supabase.from('habit_defs').delete().eq('id', id)
}

export async function getUserHabitDefs(userId) {
  return supabase.from('habit_defs').select('*').eq('user_id', userId)
}

export async function upsertHabitLog(log) {
  return supabase.from('habit_logs').upsert({
    id: log.id,
    habit_id: log.habitId,
    user_id: log.userId,
    date: log.date,
    completed: log.completed,
  }, { onConflict: 'habit_id,user_id,date' })
}

export async function deleteHabitLog(habitId, userId) {
  return supabase.from('habit_logs').delete()
    .eq('habit_id', habitId).eq('user_id', userId)
}

export async function getUserHabitLogs(userId) {
  return supabase.from('habit_logs').select('*').eq('user_id', userId)
}

// ─── Health Entries ───────────────────────────────────────────────────────────
export async function upsertHealthEntry(entry) {
  return supabase.from('health_entries').upsert({
    id: entry.id,
    user_id: entry.userId,
    metric: entry.metric,
    value: entry.value,
    value2: entry.value2 ?? null,
    date: entry.date,
    notes: entry.notes || '',
  }, { onConflict: 'id' })
}

export async function deleteHealthEntry(id) {
  return supabase.from('health_entries').delete().eq('id', id)
}

export async function getUserHealthEntries(userId) {
  return supabase.from('health_entries').select('*').eq('user_id', userId).order('date', { ascending: false })
}

// ─── Progress Photos ──────────────────────────────────────────────────────────
export async function upsertProgressPhoto(photo) {
  return supabase.from('progress_photos').upsert({
    id: photo.id,
    user_id: photo.userId,
    date: photo.date,
    caption: photo.caption || '',
    data_url: photo.dataUrl,
  }, { onConflict: 'id' })
}

export async function deleteProgressPhoto(id) {
  return supabase.from('progress_photos').delete().eq('id', id)
}

export async function getUserProgressPhotos(userId) {
  return supabase.from('progress_photos').select('*').eq('user_id', userId).order('date', { ascending: false })
}

// ─── Nutrition ────────────────────────────────────────────────────────────────
export async function upsertNutritionGoals(goals) {
  return supabase.from('nutrition_goals').upsert({
    user_id: goals.userId,
    calories: goals.calories,
    protein: goals.protein,
    carbs: goals.carbs,
    fat: goals.fat,
    fiber: goals.fiber,
  }, { onConflict: 'user_id' })
}

export async function getUserNutritionGoals(userId) {
  return supabase.from('nutrition_goals').select('*').eq('user_id', userId).single()
}

export async function upsertNutritionLog(log) {
  return supabase.from('nutrition_logs').upsert({
    id: log.id,
    user_id: log.userId,
    date: log.date,
    meal: log.meal,
    food_name: log.foodName,
    calories: log.calories,
    protein: log.protein,
    carbs: log.carbs,
    fat: log.fat,
    fiber: log.fiber,
    notes: log.notes || '',
  }, { onConflict: 'id' })
}

export async function deleteNutritionLog(id) {
  return supabase.from('nutrition_logs').delete().eq('id', id)
}

export async function getUserNutritionLogs(userId) {
  return supabase.from('nutrition_logs').select('*').eq('user_id', userId).order('date', { ascending: false })
}

// ─── Programs ─────────────────────────────────────────────────────────────────
export async function upsertProgram(program) {
  return supabase.from('programs').upsert({
    id: program.id,
    gym_id: program.gymId,
    created_by: program.createdBy,
    name: program.name,
    description: program.description || '',
    total_weeks: program.totalWeeks || 12,
    weeks: program.weeks || {},
  }, { onConflict: 'id' })
}

export async function deleteProgram(id) {
  return supabase.from('programs').delete().eq('id', id)
}

export async function getGymPrograms(gymId) {
  return supabase.from('programs').select('*').eq('gym_id', gymId)
}

// ─── Community / Direct Messages ──────────────────────────────────────────────
export async function insertCommunityMessage(m) {
  return supabase.from('community_messages').insert({
    id: m.id, gym_id: m.gymId, user_id: m.userId,
    user_name: m.userName, initials: m.initials, text: m.text,
  })
}
export async function getGymCommunityMessages(gymId) {
  return supabase.from('community_messages').select('*').eq('gym_id', gymId)
    .order('created_at', { ascending: false }).limit(300)
}
export async function insertDirectMessage(m) {
  return supabase.from('direct_messages').insert({
    id: m.id, gym_id: m.gymId, from_id: m.fromId, to_id: m.toId, text: m.text, read: false,
  })
}
export async function markDirectMessagesRead(fromId, toId) {
  return supabase.from('direct_messages').update({ read: true })
    .eq('from_id', fromId).eq('to_id', toId).eq('read', false)
}
export async function getUserDirectMessages(userId) {
  return supabase.from('direct_messages').select('*')
    .or(`from_id.eq.${userId},to_id.eq.${userId}`)
    .order('created_at', { ascending: false }).limit(500)
}

// ─── Benchmarks ───────────────────────────────────────────────────────────────
export async function insertBenchmarkDef(d) {
  return supabase.from('benchmark_defs').insert({
    id: d.id, gym_id: d.gymId, created_by: d.createdBy, name: d.name,
    description: d.description || '', type: d.type, unit: d.unit,
    higher_is_better: d.higherIsBetter, scope: d.scope || 'gym',
  })
}
export async function deleteBenchmarkDef(id) {
  return supabase.from('benchmark_defs').delete().eq('id', id)
}
export async function insertBenchmarkEntry(e) {
  return supabase.from('benchmark_entries').insert({
    id: e.id, gym_id: e.gymId, user_id: e.userId, benchmark_id: e.benchmarkId,
    value: e.value, notes: e.notes || '', date: e.date,
  })
}
export async function deleteBenchmarkEntry(id) {
  return supabase.from('benchmark_entries').delete().eq('id', id)
}
export async function getGymBenchmarkDefs(gymId) {
  return supabase.from('benchmark_defs').select('*').eq('gym_id', gymId)
}
export async function getGymBenchmarkEntries(gymId) {
  return supabase.from('benchmark_entries').select('*').eq('gym_id', gymId)
}

// ─── Journal ──────────────────────────────────────────────────────────────────
export async function upsertJournalEntry(e) {
  return supabase.from('journal_entries').upsert({
    id: e.id, user_id: e.userId, date: e.date, title: e.title || '',
    content: e.content || '', mood: e.mood || null,
  }, { onConflict: 'id' })
}
export async function deleteJournalEntry(id) {
  return supabase.from('journal_entries').delete().eq('id', id)
}
export async function getUserJournalEntries(userId) {
  return supabase.from('journal_entries').select('*').eq('user_id', userId)
}

// ─── Platform owner ───────────────────────────────────────────────────────────
export async function rpcIsPlatformAdmin() {
  return supabase.rpc('is_platform_admin')
}
export async function rpcAdminOverview() {
  return supabase.rpc('admin_overview')
}
export async function rpcAdminSetBilling(b) {
  return supabase.rpc('admin_set_billing', {
    p_gym_id: b.gymId, p_status: b.status, p_price_cents: b.priceCents,
    p_plan: b.plan || '', p_notes: b.notes || '', p_trial_ends: b.trialEnds || null,
  })
}

// ─── Realtime Subscriptions ───────────────────────────────────────────────────
export function subscribeToGymWorkouts(gymId, callback) {
  return supabase
    .channel(`workouts:${gymId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'workouts',
      filter: `gym_id=eq.${gymId}`,
    }, callback)
    .subscribe()
}

export function subscribeToGymTable(gymId, table, callback) {
  return supabase
    .channel(`${table}:${gymId}`)
    .on('postgres_changes', {
      event: '*', schema: 'public', table, filter: `gym_id=eq.${gymId}`,
    }, callback)
    .subscribe()
}

export function subscribeToMyDirectMessages(userId, callback) {
  return supabase
    .channel(`dm:${userId}`)
    .on('postgres_changes', {
      event: '*', schema: 'public', table: 'direct_messages', filter: `to_id=eq.${userId}`,
    }, callback)
    .subscribe()
}

export function subscribeToGymLogs(gymId, callback) {
  return supabase
    .channel(`logs:${gymId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'workout_logs',
      filter: `gym_id=eq.${gymId}`,
    }, callback)
    .subscribe()
}
