/**
ᘎ 𝗡𝗮𝗺𝗲 : Komik Vyntex
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://komik(.)vyntex(.)my(.)id
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _a7 = ['aTAg', 'VXIu'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://komik.vyntex.my.id';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  accept: 'application/json',
  referer: BASE + '/'
};

const FEATURE = 'popular,latest,search,detail,chapters,leaderboard,community,profile';

const _b3 = [83, 41, 97, 26, 112, 58, 74, 39];

function _v() {
  const raw = [
    ...Buffer.from(_a7[0], 'base64'),
    ...Buffer.from(_a7[1], 'base64'),
    ...Buffer.from(_c9[0], 'base64')
  ];

  const text = raw
    .map((b, i) => String.fromCharCode(b ^ _b3[i] ^ BASE.charCodeAt((i * 3) % BASE.length)))
    .join('');

  const joined = text + '|' + BASE + '|' + HEAD.referer + '|' + FEATURE;

  let hash = 2166136261;

  for (const c of joined) {
    hash ^= c.charCodeAt(0);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  if (raw.length !== _b3.length || hash !== _c9[1]) {
    throw new Error('creator tidak valid');
  }

  return text;
}

const src = () => (typeof source !== 'undefined' ? source : '');

const ok = (data) => ({
  ok: true,
  status: 200,
  creator: _v(),
  source: src(),
  data
});

const err = (m) => ({
  ok: false,
  status: 500,
  creator: _v(),
  source: src(),
  data: { message: String(m) }
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const request = async (config, tries = 3) => {
  for (let i = 1; ; i++) {
    let res;

    try {
      res = await axios({ timeout: 25000, headers: HEAD, validateStatus: () => true, ...config });
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(i * 1000);
      continue;
    }

    if (![429, 502, 503, 504].includes(res.status) || i >= tries) return res;

    const wait = Number(res.headers['retry-after']) * 1000 || i * 1500;
    if (wait > 10000) return res;
    await sleep(wait);
  }
};

async function api(path) {
  _v();

  const r = await request({ url: BASE + path });

  if (r.status !== 200 || !r.data || typeof r.data !== 'object') {
    throw new Error(path.split('?')[0] + ': HTTP ' + r.status);
  }

  if (r.data.error) throw new Error(String(r.data.error));

  return r.data;
}

function routeSlug(item) {
  const url = String(item.url || '');
  const fromUrl = url.split('/').filter(Boolean).pop() || '';

  if (url.startsWith('/komik/')) return decodeURIComponent(fromUrl);
  if (item.source === 'soulscans' && item.slug) return 'ss-' + item.slug;
  if (item.source === 'keikomik' && item.slug) return 'kei-' + item.slug;
  if (item.source === 'klankomik' && item.slug) return 'kk-' + item.slug;

  return item.slug || decodeURIComponent(fromUrl);
}

function mapCard(item) {
  const slug = routeSlug(item);
  const out = {
    title: item.title,
    slug,
    url: BASE + '/komik/' + encodeURIComponent(slug),
    image: item.image || '',
    chapter: String(item.chapter || '').replace(/(\d+)\.00\b/g, '$1'),
    type: item.type || '',
    rating: item.rating || '',
    source: item.source || ''
  };

  if (item.updated) out.updated = item.updated;
  if (item.altTitles && item.altTitles.length) out.altTitles = item.altTitles;

  return out;
}

function mapCards(items) {
  return (Array.isArray(items) ? items : [])
    .filter((x) => x && x.title && !x.isAdult && !['komiktap', 'manhwadesu'].includes(String(x.source || '').toLowerCase()))
    .map(mapCard)
    .filter((x) => x.slug);
}

function parseSlug(input) {
  let slug = String(input || '').trim();

  if (/^https?:\/\//i.test(slug)) {
    const parts = new URL(slug).pathname.split('/').filter(Boolean);
    const at = parts.indexOf('komik');
    slug = at > -1 && parts[at + 1] ? parts[at + 1] : parts.pop() || '';
  }

  slug = decodeURIComponent(slug).replace(/^\/+|\/+$/g, '');

  if (!/^[a-z0-9][a-z0-9-]*$/i.test(slug)) return '';

  if (slug.startsWith('ss-')) return slug.slice(3);
  if (slug.startsWith('kl-')) return 'kk-' + slug.slice(3);

  return slug;
}

async function fetchDetail(input) {
  const slug = parseSlug(input);

  if (!slug) throw new Error('slug/url komik tidak valid, contoh: ss-solo-leveling-ragnarok');

  const d = await api('/api/safe/comic/' + encodeURIComponent(slug));

  if (!d.title) throw new Error('detail: komik tidak ditemukan: ' + slug);

  return d;
}

function mapDetail(d, input) {
  const route = d.source === 'keikomik'
    ? 'kei-' + (d.slug || parseSlug(input))
    : d.source === 'klankomik'
      ? 'kk-' + (d.slug || parseSlug(input))
      : d.source === 'soulscans'
        ? 'ss-' + (d.slug || parseSlug(input))
        : d.slug || parseSlug(input);

  const chapters = Array.isArray(d.chapters) ? d.chapters : [];
  const out = {
    title: d.title,
    slug: route,
    url: BASE + '/komik/' + encodeURIComponent(route),
    image: d.image || '',
    synopsis: d.synopsis || '',
    info: d.info || {},
    genres: d.genres || [],
    altTitles: d.altTitles || [],
    rating: d.rating || '',
    ratingCount: d.ratingCount || '',
    followedBy: d.followedBy || '',
    firstChapter: d.firstChapter || '',
    latestChapter: d.latestChapter || '',
    totalChapter: chapters.length,
    source: d.source || '',
    related: mapCards(d.related)
  };

  if (d.colorLabel) out.colorLabel = d.colorLabel;

  return out;
}

const _c9 = ['Wjo=', 1016807922];

const actions = {
  popular: {
    sampleInput: '1',
    run: async () => {
      const d = await api('/api/safe/home');
      const items = mapCards(d.popular);

      if (!items.length) return err('popular: hasil kosong');
      return ok({ total: items.length, items, updated: d.updated || '' });
    }
  },

  latest: {
    sampleInput: '1',
    run: async () => {
      const d = await api('/api/safe/home');
      const items = mapCards(d.latest);

      if (!items.length) return err('latest: hasil kosong');
      return ok({ total: items.length, items, updated: d.updated || '' });
    }
  },

  search: {
    sampleInput: 'solo leveling',
    run: async (input, flags = {}) => {
      if (!input) return err('kata kunci kosong, contoh: solo leveling');

      const d = await api('/api/safe/search?q=' + encodeURIComponent(input));
      const limit = Math.min(Math.max(Number(flags.limit) || 20, 1), 50);
      const items = mapCards(d.results).slice(0, limit);

      if (!items.length) return err('search: tidak ditemukan: ' + input);
      return ok({ query: input, total: items.length, totalSemua: d.total || items.length, items });
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].slug,
    run: async (input) => {
      if (!input) return err('slug/url komik kosong, contoh: ss-solo-leveling-ragnarok');
      return ok(mapDetail(await fetchDetail(input), input));
    }
  },

  chapters: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].slug,
    run: async (input, flags = {}) => {
      if (!input) return err('slug/url komik kosong, contoh: ss-solo-leveling-ragnarok');

      const d = await fetchDetail(input);
      const detail = mapDetail(d, input);
      const limit = Math.min(Math.max(Number(flags.limit) || 50, 1), 500);
      const items = (Array.isArray(d.chapters) ? d.chapters : [])
        .slice(0, limit)
        .map((c) => ({
          title: c.title,
          slug: c.slug,
          date: c.date || '',
          url: BASE + '/baca/' + encodeURIComponent(detail.slug) + '/' + encodeURIComponent(c.slug)
        }));

      if (!items.length) return err('chapters: daftar chapter kosong');
      return ok({ title: detail.title, slug: detail.slug, total: detail.totalChapter, ditampilkan: items.length, items });
    }
  },

  leaderboard: {
    sampleInput: 'xp all',
    run: async (input, flags = {}) => {
      const parts = String(input || 'xp all').toLowerCase().split(/\s+/);
      const type = String(flags.type || parts.find((x) => ['xp', 'read', 'level'].includes(x)) || 'xp');
      const period = String(flags.period || parts.find((x) => ['today', 'week', 'month', 'all'].includes(x)) || 'all');

      if (!['xp', 'read', 'level'].includes(type)) return err('type leaderboard tidak dikenal, pilihan: xp, read, level');
      if (!['today', 'week', 'month', 'all'].includes(period)) return err('period leaderboard tidak dikenal, pilihan: today, week, month, all');

      const d = await api('/api/leaderboard?period=' + period + '&type=' + type);
      const items = (Array.isArray(d.entries) ? d.entries : []).map((x, i) => {
        const out = {
          rank: i + 1,
          userId: x.userId,
          username: x.username,
          name: x.name,
          role: x.role,
          score: x.score
        };

        if (x.xp !== undefined) out.xp = x.xp;
        return out;
      });

      if (!items.length) return err('leaderboard: hasil kosong untuk ' + type + ' ' + period);
      return ok({ type: d.type || type, period: d.period || period, total: items.length, items, updatedAt: d.updatedAt || '' });
    }
  },

  community: {
    needs: ['search'],
    allowEmpty: true,
    sampleInput: (c) => c.search.data.items[0].slug,
    run: async (input) => {
      if (!input) return err('slug/url komik kosong, contoh: ss-solo-leveling-ragnarok');

      let slug = String(input).trim();

      if (/^https?:\/\//i.test(slug)) {
        const parts = new URL(slug).pathname.split('/').filter(Boolean);
        const at = parts.indexOf('komik');
        slug = at > -1 && parts[at + 1] ? parts[at + 1] : parts.pop() || '';
      }

      slug = decodeURIComponent(slug).replace(/^\/+|\/+$/g, '');
      if (!slug) return err('slug/url komik tidak valid');

      const d = await api('/api/community/' + encodeURIComponent(slug));
      const comments = (Array.isArray(d.comments) ? d.comments : []).map((x) => ({
        id: x.id || '',
        userId: x.userId || x.user_id || '',
        username: x.username || (x.user && x.user.username) || '',
        name: x.name || (x.user && x.user.name) || '',
        message: x.message || x.body || x.text || '',
        createdAt: x.createdAt || x.created_at || ''
      }));

      return ok({
        slug,
        url: BASE + '/komik/' + encodeURIComponent(slug),
        rating: { average: d.average || 0, total: d.ratingCount || 0 },
        totalKomentar: comments.length,
        comments
      });
    }
  },

  profile: {
    needs: ['leaderboard'],
    sampleInput: (c) => c.leaderboard.data.items[0].userId,
    run: async (input) => {
      const id = String(input || '').trim().replace(/^@/, '');

      if (!/^\d+$/.test(id)) return err('id user tidak valid, contoh: 00001 (ambil dari action leaderboard)');

      const d = await api('/api/users/' + encodeURIComponent(id));
      const u = d.user || d;

      if (!u || !u.username) return err('profile: user tidak ditemukan: ' + id);

      return ok({
        userId: u.userId,
        username: u.username,
        name: u.name,
        role: u.role,
        isOwner: !!u.isOwner,
        level: u.level,
        xp: u.xp,
        xpProgress: u.xpProgress,
        xpNext: u.xpNext,
        createdAt: u.createdAt
      });
    }
  }
};

module.exports = {
  actions,
  creator: _v(),
  source: src()
};

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js popular');
    console.log(' node scrape.js latest');
    console.log(' node scrape.js search <kata kunci> [--limit 20]');
    console.log(' node scrape.js detail <slug/url komik>');
    console.log(' node scrape.js chapters <slug/url komik> [--limit 50]');
    console.log(' node scrape.js leaderboard <xp|read|level> <today|week|month|all>');
    console.log(' node scrape.js community <slug/url komik>');
    console.log(' node scrape.js profile <id user>');
    console.log(' node scrape.js test');
    return;
  }

  const fail = (e) => ({
    ok: false,
    status: 500,
    creator: _v(),
    source: src(),
    data: { message: String((e && e.message) || e) }
  });
  const has = (name) => Object.prototype.hasOwnProperty.call(actions, name);
  const cache = {};

  const parseFlags = (arr) => {
    const flags = {};
    const pos = [];

    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];

      if (!a.startsWith('--')) {
        pos.push(a);
        continue;
      }

      const eq = a.indexOf('=');
      const next = arr[i + 1];

      if (eq > -1) flags[a.slice(2, eq)] = a.slice(eq + 1);
      else if (next !== undefined && !next.startsWith('--')) flags[a.slice(2)] = arr[++i];
      else flags[a.slice(2)] = true;
    }

    return { flags, pos };
  };

  const getSample = async (name) => {
    const a = actions[name];

    for (const n of (a.needs || [])) {
      const r = await runSample(n);
      if (!r || r.ok !== true) throw new Error('butuh ' + n + ': ' + ((r && r.data && r.data.message) || 'gagal'));
    }

    return typeof a.sampleInput === 'function' ? a.sampleInput(cache) : a.sampleInput;
  };

  const runSample = async (name) => {
    if (!cache[name]) {
      try {
        cache[name] = await actions[name].run(await getSample(name), {});
      } catch (e) {
        cache[name] = fail(e);
      }
    }

    return cache[name];
  };

  const print = (out) => {
    console.log(JSON.stringify(out, null, 2));
    if (!out.ok) process.exitCode = 1;
  };

  const command = argv[0].startsWith('--') ? null : argv[0];
  const { flags, pos } = parseFlags(command ? argv.slice(1) : argv);

  if (command && has(command)) {
    let result;

    try {
      const input = pos.length ? pos.join(' ') : await getSample(command);
      result = await actions[command].run(input, flags);
    } catch (e) {
      result = fail(e);
    }

    return print(result);
  }

  if (command === 'test') {
    const data = {};
    let allOk = true;

    for (const name of Object.keys(actions)) {
      const r = await runSample(name);

      if (!r || r.ok !== true) {
        allOk = false;
        data[name] = { message: (r && r.data && r.data.message) || 'gagal' };
      } else {
        data[name] = r.data;
      }
    }

    return print({ ok: allOk, status: allOk ? 200 : 500, creator: _v(), source: src(), data });
  }

  print({ ok: false, status: 400, creator: _v(), source: src(), data: { message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ') } });
}

if (require.main === module) main();
