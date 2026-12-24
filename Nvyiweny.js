/**
ᘎ 𝗡𝗮𝗺𝗲 : DrakorID Katalog
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://drakorid(.)to
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://drakorid.to';
const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9'
};

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (m) => ({ ok: false, status: 500, creator, source, data: { message: String(m) } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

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

const page = async (url) => {
  const r = await request({ url });
  if (r.status !== 200) throw new Error(url + ': HTTP ' + r.status);
  return { $: cheerio.load(r.data), html: String(r.data), headers: r.headers };
};

const slugOf = (url) => (String(url || '').match(/\/nonton\/([^/?#]+)/) || [])[1] || '';

const cards = ($) => {
  const items = [];
  const seen = new Set();

  $('.movie-list-card').each((_, el) => {
    const a = $(el).find('a[href*="/nonton/"]').first();
    const url = a.attr('href') || '';
    const slug = slugOf(url);
    if (!slug || seen.has(slug)) return;
    seen.add(slug);

    const img = $(el).find('img').first();
    const title = clean(img.attr('alt') || $(el).find('.movie-list-card__title').attr('data-original-title') || $(el).find('.movie-list-card__title').text());
    const episode = (title.match(/Episode\s*(\d+)/i) || [])[1];

    items.push({
      title: title.replace(/\s*Episode\s*\d+\s*$/i, ''),
      slug,
      url,
      poster: img.attr('src') || img.attr('data-src') || '',
      episode: episode ? Number(episode) : null
    });
  });

  return items;
};

const popularRail = ($) => {
  const items = [];
  const seen = new Set();

  $('a.right-rail-popular-card[href*="/nonton/"]').each((_, el) => {
    const url = $(el).attr('href') || '';
    const slug = slugOf(url);
    if (!slug || seen.has(slug)) return;
    seen.add(slug);
    items.push({
      title: clean($(el).text()).replace(/^\d+\s*/, ''),
      slug,
      url,
      poster: $(el).find('img').attr('src') || ''
    });
  });

  return items;
};

const ajaxList = async (pagePath, ajaxPath, pageNum) => {
  const first = await page(BASE + pagePath);
  const token = (first.html.match(/token_now\s*=\s*"([^"]+)"/) || [])[1];
  if (!token) throw new Error('token halaman tidak ditemukan');

  const cookie = (first.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  const body = new URLSearchParams({ token, page: String(pageNum) }).toString();
  const r = await request({
    method: 'post',
    url: BASE + ajaxPath,
    data: body,
    headers: {
      ...HEAD,
      cookie,
      'content-type': 'application/x-www-form-urlencoded',
      'x-requested-with': 'XMLHttpRequest',
      referer: BASE + pagePath
    }
  });
  if (r.status !== 200) throw new Error(ajaxPath + ': HTTP ' + r.status);

  return cards(cheerio.load(r.data));
};

const detailSlug = (input) => {
  const s = String(input || '').trim();
  return slugOf(s) || s.replace(/^\/+|\/+$/g, '');
};

const fetchDetail = async (input) => {
  const slug = detailSlug(input);
  if (!slug) throw new Error('slug/url kosong');

  const url = BASE + '/nonton/' + slug + '/';
  const { $ } = await page(url);
  const title = clean($('meta[property="og:title"]').attr('content')).replace(/\s*Sub Indo.*$/i, '')
    || $('h2').map((_, el) => clean($(el).text())).get().find((t) => t && !/^(Cast|Daftar Pemeran|Populer)/i.test(t)) || '';
  if (!title) throw new Error('detail: judul kosong');

  const genres = [];
  $('a[href*="/kategori/"]').each((_, el) => {
    const name = clean($(el).text());
    const href = $(el).attr('href') || '';
    const gslug = (href.match(/\/kategori\/([^/]+)\//) || [])[1] || '';
    if (name && gslug && !genres.some((g) => g.slug === gslug)) genres.push({ name, slug: gslug, url: href });
  });

  const cast = [];
  $('a[href*="/artist/"]').each((_, el) => {
    const name = clean($(el).text());
    const href = $(el).attr('href') || '';
    if (name && !cast.some((c) => c.url === href)) cast.push({ name, url: href });
  });

  const episodes = $('.episode-pick-num').map((_, el) => Number(clean($(el).text()))).get().filter(Boolean);
  const year = (title.match(/\((\d{4})\)/) || [])[1];

  return {
    title,
    slug,
    url,
    year: year ? Number(year) : null,
    poster: $('meta[property="og:image"]').attr('content') || '',
    synopsis: clean($('meta[property="og:description"]').attr('content')),
    genres,
    cast,
    episodeCount: episodes.length,
    episodes,
    note: 'Katalog saja, stream/download tidak diambil.'
  };
};

const actions = {
  home: {
    sampleInput: '',
    run: async () => {
      const latest = await page(BASE + '/list/1');
      const items = cards(latest.$);
      if (!items.length) return err('home: hasil kosong');
      return ok({ total: items.length, latest: items, popular: popularRail(latest.$) });
    }
  },

  latest: {
    sampleInput: '1',
    run: async (input, flags) => {
      const pageNum = Math.max(1, Number((flags && flags.page) || input) || 1);
      const { $ } = await page(BASE + '/list/' + pageNum);
      const items = cards($);
      if (!items.length) return err('latest: hasil kosong');
      return ok({ page: pageNum, total: items.length, items });
    }
  },

  ongoing: {
    sampleInput: '1',
    run: async (input, flags) => {
      const pageNum = Math.max(1, Number((flags && flags.page) || input) || 1);
      const items = await ajaxList('/drama-ongoing/', '/ajax/drama/ongoing.php', pageNum);
      if (!items.length) return err('ongoing: hasil kosong');
      return ok({ page: pageNum, total: items.length, items });
    }
  },

  populer: {
    sampleInput: '1',
    run: async (input, flags) => {
      const pageNum = Math.max(1, Number((flags && flags.page) || input) || 1);
      const items = await ajaxList('/drama-populer/', '/ajax/drama/populer.php', pageNum);
      if (!items.length) return err('populer: hasil kosong');
      return ok({ page: pageNum, total: items.length, items });
    }
  },

  trending: {
    sampleInput: '',
    run: async () => {
      const { $ } = await page(BASE + '/trending.html');
      const items = [];
      const seen = new Set();

      $('a.trending-card__title[href*="/nonton/"]').each((_, el) => {
        const url = $(el).attr('href') || '';
        const slug = slugOf(url);
        if (!slug || seen.has(slug)) return;
        seen.add(slug);
        items.push({ rank: items.length + 1, title: clean($(el).text()), slug, url });
      });

      if (!items.length) return err('trending: hasil kosong');
      return ok({ total: items.length, items });
    }
  },

  genres: {
    sampleInput: '',
    run: async () => {
      const { $ } = await page(BASE + '/kategori.html');
      const items = [];
      const seen = new Set();

      $('a[href*="/kategori/"]').each((_, el) => {
        const href = $(el).attr('href') || '';
        const slug = (href.match(/\/kategori\/([^/]+)\//) || [])[1] || '';
        if (!slug || seen.has(slug)) return;
        seen.add(slug);
        const text = clean($(el).text());
        const count = (text.match(/(\d+)\s*$/) || [])[1];
        items.push({
          name: text.replace(/\s*\d+\s*$/, ''),
          slug,
          count: count ? Number(count) : null,
          url: href
        });
      });

      if (!items.length) return err('genres: hasil kosong');
      return ok({ total: items.length, items });
    }
  },

  genre: {
    sampleInput: 'romance',
    run: async (input, flags) => {
      const slug = String(input || '').trim().toLowerCase().replace(/\s+/g, '-');
      if (!slug) return err('genre kosong, contoh romance');
      const pageNum = Math.max(1, Number(flags && flags.page) || 1);
      const { $ } = await page(BASE + '/kategori/' + encodeURIComponent(slug) + '/' + pageNum);
      const items = cards($);
      if (!items.length) return err('genre: hasil kosong');
      return ok({ genre: slug, page: pageNum, total: items.length, items });
    }
  },

  search: {
    sampleInput: 'queen',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('kata kunci kosong');
      const { $ } = await page(BASE + '/cari.html?q=' + encodeURIComponent(q));
      const items = cards($);
      if (!items.length) return err('search: hasil kosong');
      return ok({ query: q, total: items.length, items });
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].slug,
    run: async (input) => {
      if (!String(input || '').trim()) return err('slug/url kosong');
      return ok(await fetchDetail(input));
    }
  },

  episodes: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].slug,
    run: async (input) => {
      if (!String(input || '').trim()) return err('slug/url kosong');
      const d = await fetchDetail(input);
      return ok({
        title: d.title,
        slug: d.slug,
        url: d.url,
        total: d.episodeCount,
        episodes: d.episodes.map((n) => ({ episode: n })),
        note: 'Daftar nomor episode saja, stream/download tidak diambil.'
      });
    }
  },

  jadwal: {
    sampleInput: '',
    run: async () => {
      const { $ } = await page(BASE + '/jadwal.html');
      const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
      const items = [];
      let day = '';

      $('body *').each((_, el) => {
        const tag = (el.tagName || '').toLowerCase();
        const text = clean($(el).clone().children().remove().end().text());
        if (days.includes(text)) day = text;

        if (tag === 'a') {
          const href = $(el).attr('href') || '';
          const slug = slugOf(href);
          if (!slug) return;
          const full = clean($(el).text());
          const time = (full.match(/(\d{2}:\d{2} WIB|Jam tidak pasti)/) || [])[1] || '';
          const title = clean($(el).find('img').attr('alt') || full.replace(time, ''));
          if (title && !items.some((x) => x.day === day && x.slug === slug && x.time === time)) {
            items.push({ day, time, title, slug, url: href, poster: $(el).find('img').attr('src') || '' });
          }
        }
      });

      if (!items.length) return err('jadwal: hasil kosong');
      return ok({ total: items.length, items });
    }
  },

  artis: {
    sampleInput: '',
    run: async () => {
      const { $ } = await page(BASE + '/artis.html');
      const items = [];
      const seen = new Set();

      $('a[href*="artist-detail.html"]').each((_, el) => {
        const href = $(el).attr('href') || '';
        const name = clean($(el).text());
        if (!name || seen.has(href)) return;
        seen.add(href);
        items.push({ name, url: href });
      });

      if (!items.length) return err('artis: hasil kosong');
      return ok({ total: items.length, items });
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
    console.log(' node scrape.js ongoing 1');
    console.log(' node scrape.js populer 1');
    console.log(' node scrape.js trending');
    console.log(' node scrape.js genres');
    console.log(' node scrape.js genre romance');
    console.log(' node scrape.js search queen');
    console.log(' node scrape.js detail queenmaker-2023');
    console.log(' node scrape.js episodes queenmaker-2023');
    console.log(' node scrape.js jadwal');
    console.log(' node scrape.js artis');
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
