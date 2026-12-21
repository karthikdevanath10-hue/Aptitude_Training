function getTodayDateStr() {
  return new Date().toISOString().split('T')[0];
}

function parseDateUTC(dateStr) {
  if (!dateStr) return null;
  const clean = String(dateStr).split('T')[0];
  const parts = clean.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

function diffCalendarDays(fromDateStr, toDateStr) {
  const fromMs = parseDateUTC(fromDateStr);
  const toMs = parseDateUTC(toDateStr);
  if (fromMs === null || toMs === null) return null;
  return Math.round((toMs - fromMs) / 86400000);
}

function computeNextStreak(currentStreak, longestStreak, lastActiveDate, todayStr = getTodayDateStr()) {
  const cleanLast = lastActiveDate ? String(lastActiveDate).split('T')[0] : null;
  let nextStreak = Number(currentStreak) || 0;

  if (cleanLast === todayStr) {
    nextStreak = Math.max(1, nextStreak);
  } else if (cleanLast) {
    const diff = diffCalendarDays(cleanLast, todayStr);
    if (diff === 1) {
      nextStreak = nextStreak + 1;
    } else if (diff === null || diff > 1) {
      nextStreak = 1;
    } else {
      nextStreak = Math.max(1, nextStreak);
    }
  } else {
    nextStreak = 1;
  }

  const nextLongest = Math.max(nextStreak, Number(longestStreak) || 0);
  return { nextStreak, nextLongest, today: todayStr };
}

function getEffectiveStreak(currentStreak, lastActiveDate, todayStr = getTodayDateStr()) {
  const count = Number(currentStreak) || 0;
  if (count <= 0 || !lastActiveDate) return 0;
  const diff = diffCalendarDays(lastActiveDate, todayStr);
  if (diff === null || diff > 1) return 0;
  return count;
}

module.exports = {
  getTodayDateStr,
  diffCalendarDays,
  computeNextStreak,
  getEffectiveStreak,
};
