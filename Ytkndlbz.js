/**
ᘎ 𝗡𝗮𝗺𝗲 : CineVibes Catalog
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://cinevibes(.)lk
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://cinevibes.lk';
const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9'
};

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (m) => ({ ok: false, status: 500, creator, source, data: { message: String(m) } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const request = async (config, tries = 3) => {
  for (let i = 1; ; i++) {
    let res;

    try {
      res = await axios({ timeout: 20000, headers: HEAD, validateStatus: () => true, ...config });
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

let actionIdCache = '';

const getActionId = async () => {
  if (actionIdCache) return actionIdCache;

  const home = await request({ url: BASE + '/' });
  const chunks = [...new Set(String(home.data).match(/\/_next\/static\/chunks\/[^"?]+\.js/g) || [])];

  const texts = await Promise.all(chunks.map(async (chunk) => {
    try {
      const r = await request({ url: BASE + chunk });
      return String(r.data);
    } catch (e) {
      return '';
    }
  }));

  for (const text of texts) {
    const match = text.match(/createServerReference\)\("([a-f0-9]+)"[^)]*?"getPaginatedMovies"\)/);
    if (match) {
      actionIdCache = match[1];
      return actionIdCache;
    }
  }

  actionIdCache = '7cae10f0f6e5eb4631243f39d0de416d8dea1510b3';
  return actionIdCache;
};

const mapItem = (item) => ({
  id: item._id || '',
  title: item.title || '',
  slug: item.slug || '',
  type: item.type || '',
  badge: item.badge || '',
  genre: item.genre || '',
  language: item.language || '',
  year: item.year || 0,
  rating: item.rating || 0,
  poster: item.posterUrl || '',
  cover: item.coverUrl || '',
  views: item.stats ? item.stats.views || 0 : 0,
  updatedAt: item.updatedAt || '',
  url: BASE + (item.type === 'TVShow' ? '/tv-show/' : '/movie/') + item.slug
});

const paginated = async (category, search, page) => {
  const actionId = await getActionId();
  const r = await request({
    method: 'post',
    url: BASE + '/',
    headers: {
      ...HEAD,
      'content-type': 'text/plain;charset=UTF-8',
      'next-action': actionId,
      accept: 'text/x-component'
    },
    data: JSON.stringify([page || 1, 24, category, 'All', search || '']),
    responseType: 'text'
  });

  if (r.status !== 200) throw new Error('katalog: HTTP ' + r.status);

  const line = String(r.data).split('\n').find((x) => x.startsWith('1:{'));
  if (!line) throw new Error('katalog: response tidak valid');

  const data = JSON.parse(line.slice(2));
  if (!data.success || !Array.isArray(data.movies)) throw new Error('katalog: data kosong');

  return {
    total: data.movies.length,
    hasMore: Boolean(data.hasMore),
    items: data.movies.map(mapItem)
  };
};

const categories = async () => {
  const r = await request({ url: BASE + '/api/categories' });
  if (r.status !== 200 || !r.data || !Array.isArray(r.data.genres)) {
    throw new Error('genres: HTTP ' + r.status);
  }
  return r.data;
};

const actions = {
  home: {
    sampleInput: 'home',
    run: async () => {
      const [latest, trending, cats] = await Promise.all([
        paginated('Movies', '', 1),
        paginated('Trending', '', 1),
        categories()
      ]);

      return ok({
        total: latest.total,
        items: latest.items,
        trending: trending.items,
        genres: cats.genres,
        languages: cats.languages || []
      });
    }
  },

  latest: {
    sampleInput: '1',
    run: async (input, flags) => {
      const page = Number((flags && flags.page) || input || 1) || 1;
      const data = await paginated('Movies', '', page);
      if (!data.items.length) return err('latest: hasil kosong');
      return ok({ page, ...data });
    }
  },

  recent: {
    sampleInput: 'recent',
    allowEmpty: true,
    run: async () => ok({
      total: 0,
      items: [],
      note: 'Recent tersimpan di localStorage browser pengguna (recentMovies), tidak ada data publik anonim.'
    })
  },

  genres: {
    sampleInput: 'genres',
    run: async () => {
      const cats = await categories();
      return ok({
        total: cats.genres.length,
        genres: cats.genres,
        languages: cats.languages || []
      });
    }
  },

  genre: {
    sampleInput: 'Action',
    run: async (input, flags) => {
      const name = String(input || '').trim();
      if (!name) return err('nama genre kosong');

      const page = Number((flags && flags.page) || 1) || 1;
      const data = await paginated(name, '', page);
      if (!data.items.length) return err('genre: hasil kosong untuk ' + name);

      return ok({ genre: name, page, ...data });
    }
  },

  search: {
    sampleInput: 'Maaran',
    run: async (input, flags) => {
      const keyword = String(input || '').trim();
      if (!keyword) return err('kata kunci kosong');

      const page = Number((flags && flags.page) || 1) || 1;
      const data = await paginated('All', keyword, page);
      if (!data.items.length) return err('search: hasil kosong untuk ' + keyword);

      return ok({ keyword, page, ...data });
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: (cache) => cache.search.data.items[0].url,
    run: async (input) => {
      const text = String(input || '').trim();
      if (!text) return err('slug atau url kosong');

      const match = text.match(/\/(movie|tv-show)\/([a-z0-9-]+)/i);
      const slug = match ? match[2] : text.replace(/^\/+|\/+$/g, '');
      const types = match ? [match[1]] : ['movie', 'tv-show'];

      for (const type of types) {
        const url = BASE + '/' + type + '/' + slug;
        const r = await request({ url });
        if (r.status !== 200) continue;

        const $ = cheerio.load(r.data);
        const title = $('h1').first().text().trim();
        const ogTitle = $('meta[property="og:title"]').attr('content') || '';
        if (!title || !ogTitle.includes(title)) continue;

        const yearMatch = ogTitle.match(/\((\d{4})\)/);

        return ok({
          title,
          slug,
          type: type === 'tv-show' ? 'TVShow' : 'Movie',
          year: yearMatch ? Number(yearMatch[1]) : 0,
          description: $('meta[property="og:description"]').attr('content') || '',
          image: $('meta[property="og:image"]').attr('content') || '',
          url
        });
      }

      return err('detail: tidak ditemukan untuk ' + slug);
    }
  },

  watchlist: {
    sampleInput: 'watchlist',
    allowEmpty: true,
    run: async () => ok({
      total: 0,
      items: [],
      note: 'Watchlist tersimpan di localStorage browser pengguna (savedMovies), tidak ada data publik anonim.'
    })
  },

  community: {
    sampleInput: 'community',
    allowEmpty: true,
    run: async () => ok({
      total: 0,
      items: [],
      note: 'Community wajib login, tidak tersedia untuk anonim.'
    })
  },

  subcredits: {
    sampleInput: 'subcredits',
    run: async () => {
      const r = await request({ url: BASE + '/sub-credits' });
      if (r.status !== 200) return err('subcredits: HTTP ' + r.status);

      const $ = cheerio.load(r.data);
      const providers = [];

      $('a[href^="http"]').each((_, el) => {
        const href = $(el).attr('href');
        if (!/Visit Provider/.test($(el).text())) return;
        providers.push({
          name: new URL(href).hostname.replace(/^www\./, ''),
          url: href
        });
      });

      const headings = $('h1, h2, h3').map((_, el) => $(el).text().trim()).get().filter(Boolean);

      if (!providers.length) return err('subcredits: hasil kosong');

      return ok({
        title: $('title').first().text().trim(),
        headings,
        total: providers.length,
        providers,
        url: BASE + '/sub-credits'
      });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js home');
    console.log(' node scrape.js latest 1');
    console.log(' node scrape.js recent');
    console.log(' node scrape.js genres');
    console.log(' node scrape.js genre Action');
    console.log(' node scrape.js search Maaran');
    console.log(' node scrape.js detail https://cinevibes.lk/movie/maaran-2022');
    console.log(' node scrape.js watchlist');
    console.log(' node scrape.js community');
    console.log(' node scrape.js subcredits');
    console.log(' node scrape.js test');
    return;
  }

  const fail = (e) => ({ ok: false, status: 500, creator, source, data: { message: String((e && e.message) || e) } });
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

    const out = { ok: allOk, status: allOk ? 200 : 500, creator, source, data };
    const allowEmpty = Object.keys(actions).filter((n) => actions[n].allowEmpty);
    if (allowEmpty.length) out.allowEmpty = allowEmpty;

    return print(out);
  }

  print({ ok: false, status: 400, creator, source, data: { message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ') } });
}

if (require.main === module) main();
