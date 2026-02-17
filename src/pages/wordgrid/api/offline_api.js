import { getWordGridLevelData } from "../assets/word_grid_data/word_grid_data";

const STORAGE_PREFIX = "wordgrid_offline";

function nowIso() {
  return new Date().toISOString();
}

function storageKey(name) {
  return `${STORAGE_PREFIX}:${name}`;
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function nextId() {
  const key = storageKey("seq");
  const seq = Number(window.localStorage.getItem(key) || "1000");
  const next = seq + 1;
  window.localStorage.setItem(key, String(next));
  return next;
}

function sessionsKey() {
  return storageKey("sessions");
}

function bestKey({ rider_id, which_app }) {
  return storageKey(`best:${String(rider_id || "").trim()}:${String(which_app || "").trim()}`);
}

function loadSessions() {
  return readJson(sessionsKey(), {});
}

function saveSessions(map) {
  writeJson(sessionsKey(), map || {});
}

function buildWordFromPath(grid, path) {
  const letters = [];
  for (const step of path || []) {
    const r = Number(step?.r);
    const c = Number(step?.c);
    if (!Number.isFinite(r) || !Number.isFinite(c)) return { word: "", error: "invalid path" };
    const row = grid?.[r];
    const ch = row?.[c];
    if (!ch) return { word: "", error: "invalid path" };
    letters.push(String(ch));
  }
  return { word: letters.join("").toUpperCase(), error: null };
}

function sanitizeFoundWords(found_words) {
  return Array.isArray(found_words) ? found_words : [];
}

function foundTargets(found_words) {
  const set = new Set();
  for (const fw of sanitizeFoundWords(found_words)) {
    if (String(fw?.type || "target") !== "target") continue;
    const w = String(fw?.word || "").toUpperCase();
    if (w) set.add(w);
  }
  return set;
}

function foundAnyWords(found_words) {
  const set = new Set();
  for (const fw of sanitizeFoundWords(found_words)) {
    const w = String(fw?.word || "").toUpperCase();
    if (w) set.add(w);
  }
  return set;
}

function computeFinishSummary(session, levelData) {
  const target = new Set((levelData?.target_words || []).map((w) => String(w).toUpperCase()));
  const found = foundTargets(session?.found_words);
  const missed = Array.from(target).filter((w) => !found.has(w)).sort();

  const bonusPoints = Number(session?.bonus_score || 0);
  const score = Number(session?.score || 0);

  return {
    session_id: session.id,
    score,
    bonus_points: bonusPoints,
    time_saved_seconds: Number(session?.time_saved_seconds || 0),
    time_bonus_points: bonusPoints,
    correct_count: Number(session?.correct_count || 0),
    wrong_attempts: Number(session?.wrong_attempts || 0),
    found_words: Array.from(found).sort(),
    missed_words: missed,
    finished_at: session.finished_at || null,
  };
}

export async function createSession({ rider_id, which_app, event_id, department_id = null }) {
  const id = nextId();
  const level = 1;
  const levelData = getWordGridLevelData(level);
  const started_at = nowIso();

  const session = {
    id,
    rider_id,
    which_app,
    event_id,
    department_id,
    level,
    started_at,
    finished_at: null,
    is_finished: false,
    timer_seconds: Number(levelData?.timer_seconds || 180),
    score: 0,
    bonus_score: 0,
    time_saved_seconds: 0,
    correct_count: 0,
    wrong_attempts: 0,
    found_words: [],
  };

  const sessions = loadSessions();
  sessions[String(id)] = session;
  saveSessions(sessions);

  return session;
}

export async function getSession(sessionId) {
  const sessions = loadSessions();
  const s = sessions[String(sessionId)];
  if (!s) throw new Error("session not found");
  return s;
}

export async function getSessionPuzzle(sessionId) {
  const s = await getSession(sessionId);
  const levelData = getWordGridLevelData(s.level);
  return {
    grid: levelData.grid,
    target_words: levelData.target_words,
  };
}

export async function submitMove(sessionId, { path }) {
  const sessions = loadSessions();
  const s = sessions[String(sessionId)];
  if (!s) throw new Error("session not found");
  if (s.is_finished) throw new Error("session already finished");

  const levelData = getWordGridLevelData(s.level);
  const grid = levelData.grid;
  const { word, error } = buildWordFromPath(grid, path);
  if (error || !word) {
    s.wrong_attempts = Number(s.wrong_attempts || 0) + 1;
    sessions[String(sessionId)] = s;
    saveSessions(sessions);
    throw new Error(error || "invalid word");
  }

  const already = foundAnyWords(s.found_words);
  if (already.has(word)) throw new Error("word already found");

  const targetSet = new Set((levelData.target_words || []).map((w) => String(w).toUpperCase()));
  const dictSet = new Set((levelData.dictionary || []).map((w) => String(w).toUpperCase()));

  const isTarget = targetSet.has(word);
  const isBonus = !isTarget && dictSet.has(word);
  if (!isTarget && !isBonus) {
    s.wrong_attempts = Number(s.wrong_attempts || 0) + 1;
    sessions[String(sessionId)] = s;
    saveSessions(sessions);
    throw new Error("word not in target list");
  }

  const wordType = isTarget ? "target" : "bonus";
  const points_awarded = 1;

  const nextFound = sanitizeFoundWords(s.found_words).concat([{ word, type: wordType, path }]);
  s.found_words = nextFound;
  if (isTarget) s.correct_count = Number(s.correct_count || 0) + 1;
  s.score = Math.round((Number(s.score || 0) + points_awarded) * 100) / 100;
  if (isBonus) s.bonus_score = Math.round((Number(s.bonus_score || 0) + points_awarded) * 100) / 100;

  sessions[String(sessionId)] = s;
  saveSessions(sessions);

  return {
    word,
    type: wordType,
    score: s.score,
    points_awarded,
    correct_count: Number(s.correct_count || 0),
    wrong_attempts: Number(s.wrong_attempts || 0),
  };
}

export async function finishSession(sessionId) {
  const sessions = loadSessions();
  const s = sessions[String(sessionId)];
  if (!s) throw new Error("session not found");

  const levelData = getWordGridLevelData(s.level);

  if (s.is_finished || s.finished_at) {
    return computeFinishSummary(s, levelData);
  }

  s.is_finished = true;
  s.finished_at = nowIso();

  sessions[String(sessionId)] = s;
  saveSessions(sessions);

  return computeFinishSummary(s, levelData);
}

export async function retrySession(sessionId) {
  const s = await getSession(sessionId);
  return createSession({
    rider_id: s.rider_id,
    which_app: s.which_app,
    event_id: s.event_id,
    department_id: s.department_id ?? null,
  });
}

export async function getBestScore({ rider_id, which_app }) {
  const key = bestKey({ rider_id, which_app });
  const best = readJson(key, null);
  return { best };
}

export async function getHome({ rider_id, which_app }) {
  const key = bestKey({ rider_id, which_app });
  const best = readJson(key, null);
  return {
    best_score: {
      best: best ? { best_score: Number(best.best_score || 0), level: Number(best.level || 0) } : null,
    },
  };
}
