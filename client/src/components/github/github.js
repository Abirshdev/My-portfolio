const base = 'https://api.github.com';
export const user = 'Abirshdev';
export const profileUrl = 'https://github.com/' + user;
const freshFor = 15 * 60 * 1000;
const inFlight = new Map();
const memory = new Map();

export function repoSlug(url) {
  try {
    const { protocol, hostname, pathname } = new URL(url);
    if (protocol !== 'https:' || hostname !== 'github.com') return null;
    const slug = pathname.replace(/^\/|\/$/g, '').replace(/\.git$/i, '');
    return /^[a-z\d-]+\/[a-z\d_.-]+$/i.test(slug) && !slug.endsWith('/..') && !slug.endsWith('/.') ? slug : null;
  } catch { return null; }
}

function read(key) {
  try {
    return memory.get(key) || JSON.parse(window.localStorage.getItem(key));
  } catch { return null; }
}

function save(key, record) {
  memory.set(key, record);
  try { window.localStorage.setItem(key, JSON.stringify(record)); } catch { /* Storage may be disabled. */ }
}

// Store only the public fields this interface displays. A failed refresh never
// replaces good data. Bound retries across the activity and detail widgets.
export async function request(path, select, origin = base) {
  const scope = origin === base ? 'pf:github:' : 'pf:calendar:';
  const key = scope + 'v1:' + path;
  const retryKey = scope + 'retry';
  const cached = read(key);
  if (cached?.saved && Date.now() - cached.saved < freshFor) return { data: cached.data };
  const limited = read(retryKey)?.until > Date.now();
  if (limited || cached?.retry > Date.now()) return { data: cached?.data, stale: true, limited };
  if (inFlight.has(key)) return inFlight.get(key);

  const pending = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);
    let rateLimited = false;
    try {
      const response = await fetch(origin + path, {
        headers: { Accept: origin === base ? 'application/vnd.github+json' : 'application/json' },
        credentials: 'omit', signal: controller.signal,
      });
      if (response.status === 403 || response.status === 429) {
        rateLimited = true;
        const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000 || 0;
        const retry = Number(response.headers.get('retry-after')) * 1000 || 0;
        const until = Math.max(Date.now() + 60000, reset, Date.now() + retry);
        save(retryKey, { until });
      }
      if (!response.ok) throw new Error('Unavailable');
      const data = select(await response.json());
      save(key, { saved: Date.now(), data });
      return { data };
    } catch {
      if (!rateLimited) save(key, { ...cached, retry: Date.now() + 60000 });
      return { data: cached?.data, stale: true, limited: rateLimited };
    } finally {
      clearTimeout(timer);
    }
  })();
  inFlight.set(key, pending);
  try { return await pending; } finally { inFlight.delete(key); }
}

function repository(row) {
  const slug = repoSlug(row.html_url);
  if (!slug || row.private || !Number.isInteger(row.stargazers_count) || !Number.isInteger(row.forks_count)) {
    throw new Error('Invalid public repository');
  }
  return {
    slug, stars: row.stargazers_count, forks: row.forks_count,
    language: typeof row.language === 'string' ? row.language : null,
    pushed: Number.isFinite(Date.parse(row.pushed_at)) ? row.pushed_at : null,
  };
}

export const getRepository = slug => request('/repos/' + slug, repository);

export async function getActivity() {
  const path = '/users/' + user;
  const [account, recent] = await Promise.all([
    request(path, row => {
      if (!Number.isInteger(row.public_repos)) throw new Error('Invalid profile');
      return row.public_repos;
    }),
    request(path + '/repos?type=owner&sort=pushed&direction=desc&per_page=6', rows => {
      const repos = rows.map(repository);
      for (const repo of repos) {
        save('pf:github:v1:/repos/' + repo.slug, { data: repo, saved: Date.now() });
      }
      return repos.slice(0, 3);
    }),
  ]);
  return {
    total: account.data, repos: recent.data, stale: account.stale || recent.stale,
    limited: account.limited || recent.limited,
  };
}
