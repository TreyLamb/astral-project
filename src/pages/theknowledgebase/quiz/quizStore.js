// Saves for the shared runner: the run in progress (resume after refresh) and the miss pool (missed
// questions come back). Both are per browser, like the AFOQT drill save.
const RUN_PREFIX = 'tkb_quiz_run_v1:';
const MISS_PREFIX = 'tkb_quiz_misses_v1:';

const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? fallback; } catch { return fallback; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked: the run still works */ } };

export const loadRun = (quizKey) => read(RUN_PREFIX + quizKey, null);
export const saveRun = (quizKey, run) => write(RUN_PREFIX + quizKey, run);
export const clearRun = (quizKey) => { try { localStorage.removeItem(RUN_PREFIX + quizKey); } catch { /* nothing saved */ } };

export const loadMisses = (bankId) => read(MISS_PREFIX + bankId, {});
export const missIds = (bankId) => Object.keys(loadMisses(bankId));

// A miss stays in the pool until it is answered right on `clearDays` separate days.
export function updateMisses(pool, questions, answers, clearDays, today = new Date().toISOString().slice(0, 10)) {
  const next = { ...pool };
  questions.forEach((q, i) => {
    const a = answers[i];
    if (!a) return;
    if (!a.correct || a.missedOnce) { next[q.id] = { missedOn: today, rightDays: [] }; return; }
    const entry = next[q.id];
    if (!entry) return;
    const rightDays = entry.rightDays.includes(today) ? entry.rightDays : [...entry.rightDays, today];
    if (rightDays.length >= clearDays) delete next[q.id];
    else next[q.id] = { ...entry, rightDays };
  });
  return next;
}

export function recordMisses(bankId, questions, answers, clearDays) {
  write(MISS_PREFIX + bankId, updateMisses(loadMisses(bankId), questions, answers, clearDays));
}
