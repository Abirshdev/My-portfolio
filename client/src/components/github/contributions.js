import { request, user } from './github.js';

const calendarAPI = 'https://github-contributions-api.jogruber.de';
const dayMs = 86400000;

export function readCalendar(payload, year) {
  const total = payload?.total?.[year];
  const rows = payload?.contributions;
  const start = Date.UTC(year, 0, 1);
  const length = (Date.UTC(year + 1, 0, 1) - start) / dayMs;
  if (!Number.isSafeInteger(total) || total < 0 || !Array.isArray(rows) || !rows.length || rows.length > length) {
    throw new Error('Invalid contribution year');
  }
  let sum = 0;
  const days = rows.map(({ date, count, level }, index) => {
    // Reject gaps, duplicates and out-of-year data instead of filling in zeros.
    const expected = new Date(start + index * dayMs).toISOString().slice(0, 10);
    if (date !== expected || !Number.isSafeInteger(count) || count < 0 ||
        !Number.isInteger(level) || level < 0 || level > 4) throw new Error('Invalid contribution day');
    sum += count;
    return { date, count, level };
  });
  if (sum !== total) throw new Error('Inconsistent contribution total');
  return { total, days };
}

export function getContributions(year) {
  return request('/v4/' + user + '?y=' + year, payload => readCalendar(payload, year), calendarAPI);
}

export function nextDay(key, index, length) {
  const offsets = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  if (!Object.hasOwn(offsets, key)) return null;
  return Math.min(length - 1, Math.max(0, index + offsets[key]));
}

export function countLabel(count) {
  return count.toLocaleString('en-US') + (count === 1 ? ' contribution' : ' contributions');
}

const dates = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export function describeDay(day) {
  return dates.format(new Date(day.date + 'T00:00:00Z')) + ' · ' + countLabel(day.count);
}
