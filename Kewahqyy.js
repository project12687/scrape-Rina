/**
ᘎ 𝗡𝗮𝗺𝗲 : Chord Indonesia
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://www(.)chordindonesia(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _a7 = ['aTAg', 'TXol'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://www.chordindonesia.com';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  referer: BASE + '/'
};

const FEATURE = 'latest,popular,search,artist,detail,transpose';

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

async function fetchPage(path) {
  _v();

  const url = /^https?:\/\//i.test(path) ? path : BASE + path;
  const r = await request({ url });

  if (r.status !== 200 || typeof r.data !== 'string') {
    throw new Error('halaman: HTTP ' + r.status + ' untuk ' + url);
  }

  return cheerio.load(r.data);
}

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

const norm = (s) => String(s || '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9 ]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

function mapLink($, el) {
  const url = new URL($(el).attr('href'), BASE).toString();
  const title = clean($(el).attr('title') || $(el).text()).replace(/^Chord\s+/i, '');

  return { title, url };
}

function widgetItems($, name) {
  let items = [];

  $('aside.widget').each((_, aside) => {
    if (clean($(aside).find('h3.widget-title').first().text()).toLowerCase().includes(name)) {
      items = $(aside).find('a[href]').map((__, a) => mapLink($, a)).get()
        .filter((x) => x.title && x.url.startsWith(BASE + '/'));
    }
  });

  return items;
}

async function homeWidget(name) {
  const $ = await fetchPage('/');
  const items = widgetItems($, name);

  if (!items.length) throw new Error(name + ': hasil kosong');
  return items;
}

async function letterArtists(query) {
  const first = norm(query).charAt(0);
  const letter = /[a-z]/.test(first) ? first : '0-9';
  const $ = await fetchPage('/' + letter);

  return $('.list-artis a[href]').map((_, a) => mapLink($, a)).get()
    .filter((x) => x.title && x.url.includes('/chord/'));
}

async function artistSongs(url, maxPages = 10) {
  const items = [];
  let pageUrl = url;
  let artist = '';
  let pages = 0;

  while (pageUrl && pages < maxPages) {
    const $ = await fetchPage(pageUrl);
    pages++;

    if (!artist) artist = clean($('h1').first().text()).replace(/^Kumpulan Chord\s+/i, '');

    const songs = $('#primary .archives a[href]').map((_, a) => mapLink($, a)).get()
      .filter((x) => x.title && !x.url.includes('/chord/') && !x.url.includes('/page/'));

    if (!songs.length && pages === 1) break;

    for (const song of songs) {
      if (!items.some((x) => x.url === song.url)) items.push(song);
    }

    const next = $('.wp-pagenavi a.nextpostslink').attr('href');
    pageUrl = next ? new URL(next, BASE).toString() : '';
  }

  return { artist, items, pages };
}

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };

function shiftNote(note, steps) {
  const name = FLAT[note] || note;
  const at = NOTES.indexOf(name);

  if (at < 0) return note;
  return NOTES[(((at + steps) % 12) + 12) % 12];
}

function transposeChord(chord, steps) {
  const m = String(chord).trim().match(/^([A-G](?:#|b)?)([^/]*)(\/([A-G](?:#|b)?))?$/);

  if (!m) return chord;

  return shiftNote(m[1], steps) + m[2] + (m[4] ? '/' + shiftNote(m[4], steps) : '');
}

function transposeText(text, steps) {
  return String(text).replace(/(^|[\s[(])([A-G](?:#|b)?(?:maj|min|dim|aug|sus[24]?|add\d+|m|M)?(?:\d{1,2})?(?:\/[A-G](?:#|b)?)?)(?=$|[\s\])\.,:;|])/gm,
    (all, before, chord) => before + transposeChord(chord, steps));
}

function parseSteps(flags) {
  const raw = flags.transpose !== undefined ? flags.transpose : flags.steps;
  const steps = raw === undefined ? 0 : Number(raw);

  if (!Number.isInteger(steps) || steps < -11 || steps > 11) return null;
  return steps;
}

const _c9 = ['UTk=', 3229903709];

const actions = {
  latest: {
    sampleInput: '1',
    run: async () => {
      const items = await homeWidget('chord terbaru');
      return ok({ total: items.length, items });
    }
  },

  popular: {
    sampleInput: '1',
    run: async () => {
      const items = await homeWidget('mainkan juga');
      return ok({ total: items.length, items, note: 'Widget rekomendasi "Mainkan Juga" di beranda ChordIndonesia.' });
    }
  },

  search: {
    sampleInput: 'ungu tercipta untukku',
    run: async (input, flags = {}) => {
      if (!input) return err('kata kunci kosong, contoh: ungu tercipta untukku');

      const query = norm(input);
      const tokens = query.split(' ');
      const artists = await letterArtists(query);

      let best = null;
      let usedTokens = 0;

      for (let n = tokens.length; n >= 1 && !best; n--) {
        const prefix = tokens.slice(0, n).join(' ');
        best = artists.find((a) => norm(a.title) === prefix)
          || artists.find((a) => norm(a.title).startsWith(prefix + ' '))
          || (n === 1 ? artists.find((a) => norm(a.title).includes(prefix)) : null);
        if (best) usedTokens = n;
      }

      if (!best) {
        return err('search: artis tidak ditemukan untuk "' + input + '", coba format artis + judul, contoh: ungu tercipta untukku');
      }

      const { artist, items: songs } = await artistSongs(best.url);
      const rest = tokens.slice(usedTokens);
      const limit = Math.min(Math.max(Number(flags.limit) || 20, 1), 100);
      const items = (rest.length
        ? songs.filter((s) => rest.every((t) => norm(s.title).includes(t)))
        : songs).slice(0, limit);

      if (!items.length) return err('search: lagu tidak ditemukan untuk "' + input + '" di artis ' + artist);
      return ok({ query: input, artist, artistUrl: best.url, total: items.length, items });
    }
  },

  artist: {
    sampleInput: 'ungu',
    run: async (input, flags = {}) => {
      if (!input) return err('nama artis kosong, contoh: ungu');

      let url = '';

      if (/^https?:\/\//i.test(input)) {
        url = input;
      } else {
        const artists = await letterArtists(input);
        const found = artists.find((a) => norm(a.title) === norm(input))
          || artists.find((a) => norm(a.title).includes(norm(input)));

        if (!found) return err('artist: artis tidak ditemukan: ' + input);
        url = found.url;
      }

      const { artist, items, pages } = await artistSongs(url);
      const limit = Math.min(Math.max(Number(flags.limit) || 50, 1), 500);

      if (!items.length) return err('artist: daftar lagu kosong untuk ' + input);
      return ok({ artist, url, total: items.length, halaman: pages, ditampilkan: Math.min(limit, items.length), items: items.slice(0, limit) });
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].url,
    run: async (input, flags = {}) => {
      if (!input) return err('url chord kosong, contoh: https://www.chordindonesia.com/chord-ungu-tercipta-untukku');

      const steps = parseSteps(flags);
      if (steps === null) return err('transpose harus bilangan -11 sampai 11, contoh: --transpose 2');

      const url = /^https?:\/\//i.test(input) ? input : BASE + '/' + String(input).replace(/^\/+/, '');
      const $ = await fetchPage(url);
      const pre = $('pre').first();

      if (!pre.length) return err('detail: chord tidak ditemukan di ' + url);

      const title = clean($('h1.entry-title').first().text())
        .replace(/^Kunci Gitar Chord\s+/i, '')
        .replace(/\s+Chord Mudah$/i, '');

      const originalChords = [...new Set(pre.find('span.showTip').map((_, el) => clean($(el).text())).get().filter(Boolean))];

      if (steps !== 0) {
        pre.find('span.showTip').each((_, el) => {
          $(el).text(transposeChord(clean($(el).text()), steps));
        });
      }

      const chord = pre.text().replace(/\n{3,}/g, '\n\n').trim();
      const ringkasan = clean($('.chord-ringkas').first().text());
      const info = clean($('.song-info').first().text());
      const youtube = ($('iframe[src*="youtube.com/embed/"]').first().attr('src') || '').split('?')[0];
      const related = widgetItems($, 'mainkan chord ini juga');

      const out = {
        title,
        url,
        transpose: steps,
        chords: steps === 0 ? originalChords : originalChords.map((c) => transposeChord(c, steps)),
        chord,
        related
      };

      if (ringkasan) out.ringkasan = ringkasan;
      if (info) out.info = info;
      if (youtube) out.youtube = youtube;

      return ok(out);
    }
  },

  transpose: {
    sampleInput: 'C Am F G',
    run: async (input, flags = {}) => {
      if (!input) return err('chord kosong, contoh: C Am F G --steps 2');

      const steps = parseSteps(flags);
      if (steps === null || steps === 0) return err('steps wajib bilangan -11 sampai 11 selain 0, contoh: --steps 2');

      const hasil = transposeText(input, steps);
      if (hasil === input) return err('transpose: tidak ada chord yang dikenali di "' + input + '"');

      return ok({ asal: input, steps, hasil });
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
    console.log(' node scrape.js latest');
    console.log(' node scrape.js popular');
    console.log(' node scrape.js search <artis judul> [--limit 20]');
    console.log(' node scrape.js artist <nama artis> [--limit 50]');
    console.log(' node scrape.js detail <url chord> [--transpose 2]');
    console.log(' node scrape.js transpose <chord> --steps 2');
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
        cache[name] = await actions[name].run(await getSample(name), name === 'transpose' ? { steps: 2 } : {});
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
