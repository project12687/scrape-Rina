/**
ᘎ 𝗡𝗮𝗺𝗲 : Fizzo Novel
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://www(.)fizzo(.)org
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _a7 = ['aTAg', 'TX8t'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://www.fizzo.org';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  referer: BASE + '/'
};

const FEATURE = 'detail,chapters';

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

function parseBookId(input) {
  const text = String(input || '').trim();
  if (/^\d{10,}$/.test(text)) return text;

  const m = text.match(/[?&]bid=(\d{10,})/) || text.match(/book_id=(\d{10,})/);
  return m ? m[1] : '';
}

async function fetchBook(input) {
  _v();

  const bookId = parseBookId(input);
  if (!bookId) {
    throw new Error('book_id/link share Fizzo tidak valid, contoh: https://www.fizzo.org/page/share/?bid=7334240270306753786');
  }

  const r = await request({
    url: BASE + '/i18n_novel/book/land_page_info/v:version/',
    params: { book_id: bookId, aid: 4171 },
    headers: { ...HEAD, referer: BASE + '/page/share/?bid=' + bookId }
  });

  if (r.status !== 200) throw new Error('detail: HTTP ' + r.status);
  if (!r.data || r.data.code !== 0 || !r.data.data || !r.data.data.book_name) {
    throw new Error('detail: novel tidak ditemukan: ' + bookId);
  }

  return r.data.data;
}

function mapCategories(raw) {
  try {
    return (JSON.parse(raw || '[]') || [])
      .map((x) => ({ id: x.ObjectId, name: x.Name || '' }))
      .filter((x) => x.name);
  } catch (e) {
    return [];
  }
}

const shareUrl = (bookId) => BASE + '/page/share/?bid=' + bookId + '&isNew=1&language=id&region=ID';

const _c9 = ['UD8=', 1078943799];

const actions = {
  detail: {
    sampleInput: '7334240270306753786',
    run: async (input) => {
      if (!input) return err('book_id/link share kosong, contoh: 7334240270306753786');

      const d = await fetchBook(input);
      const categories = mapCategories(d.category_info);

      return ok({
        bookId: d.book_id,
        title: d.book_name,
        author: d.author || '',
        synopsis: (d.abstract || '').trim(),
        cover: d.thumb_url || '',
        language: d.language || '',
        categories,
        category: categories.map((x) => x.name).join(', '),
        totalChaptersPreview: (d.title_list || []).length,
        url: shareUrl(d.book_id),
        note: 'Katalog publik Fizzo. Isi bab dibaca di aplikasi Fizzo lewat link ini.'
      });
    }
  },

  chapters: {
    sampleInput: '7334240270306753786',
    run: async (input, flags = {}) => {
      if (!input) return err('book_id/link share kosong, contoh: 7334240270306753786');

      const d = await fetchBook(input);
      const titles = d.title_list || [];
      const ids = d.item_list || [];
      const limit = Math.min(Math.max(Number(flags.limit) || titles.length, 1), titles.length || 1);

      const items = titles.slice(0, limit).map((title, i) => ({
        no: i + 1,
        itemId: ids[i] || '',
        title
      })).filter((x) => x.title);

      if (!items.length) return err('chapters: daftar bab kosong');

      return ok({
        bookId: d.book_id,
        title: d.book_name,
        author: d.author || '',
        total: items.length,
        items,
        url: shareUrl(d.book_id),
        note: 'Daftar bab preview publik Fizzo (maksimal 23 bab pertama dari web share), bukan isi bab. Baca lengkapnya di aplikasi Fizzo.'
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
    console.log(' node scrape.js detail <book_id/link share>');
    console.log(' node scrape.js chapters <book_id/link share> [--limit 23]');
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
