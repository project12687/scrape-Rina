/**
ᘎ 𝗡𝗮𝗺𝗲 : Google Lens
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://lens(.)google(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

const _a7 = ['aTAg', 'Xzc4'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://lens.google.com';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9,en;q=0.8',
  referer: BASE
};

const FEATURE = 'search,upload,results';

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

async function lensUrlFromImageUrl(imageUrl) {
  _v();
  const r = await request({
    url: BASE + '/uploadbyurl',
    params: { url: imageUrl },
    maxRedirects: 0
  });

  if (!r.headers.location) throw new Error('lens: tidak dapat link hasil, HTTP ' + r.status);
  return r.headers.location;
}

async function lensUrlFromFile(file) {
  _v();
  const buf = fs.readFileSync(file);
  const type = /\.png$/i.test(file) ? 'image/png' : /\.webp$/i.test(file) ? 'image/webp' : 'image/jpeg';
  const fd = new FormData();
  fd.append('encoded_image', new Blob([buf], { type }), file.split('/').pop());
  fd.append('image_content', '');
  fd.append('processed_image_dimensions', '0,0');

  const r = await request({
    method: 'post',
    url: BASE + '/v3/upload?stcs=' + Date.now(),
    data: fd,
    maxRedirects: 0
  });

  if (!r.headers.location) throw new Error('upload: tidak dapat link hasil, HTTP ' + r.status);
  return r.headers.location;
}

async function renderResults(resultsUrl, limit) {
  _v();
  let puppeteer;

  try {
    puppeteer = require('puppeteer-core');
  } catch (e) {
    try {
      puppeteer = require('puppeteer');
    } catch (e2) {
      throw new Error('butuh puppeteer-core + chromium buat render hasil Lens, atau pakai --link buat ambil link hasil aja. Link: ' + resultsUrl);
    }
  }

  const candidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable'
  ].filter(Boolean);

  const executablePath = candidates.find((p) => fs.existsSync(p));
  let browser;

  try {
    browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--no-zygote']
    });

    const page = await browser.newPage();
    await page.setUserAgent(HEAD['user-agent']);
    await page.goto(resultsUrl, { waitUntil: 'networkidle2', timeout: 40000 });
    await sleep(3000);

    const data = await page.evaluate((max) => {
      const seen = new Set();
      const matches = [];

      for (const a of document.querySelectorAll('a[href]')) {
        const url = a.href;
        if (!/^https?:/.test(url) || /google\.|gstatic\.|youtube\.com\/redirect/.test(url) || seen.has(url)) continue;
        seen.add(url);
        const img = a.querySelector('img');
        matches.push({
          title: (a.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200),
          url,
          image: img ? img.src : ''
        });
        if (matches.length >= max) break;
      }

      return {
        title: document.title,
        text: (document.body.innerText || '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 4000),
        matches: matches.filter((m) => m.title || m.image)
      };
    }, limit);

    if (/consent|captcha|unusual traffic/i.test(data.text)) {
      throw new Error('lens: kena consent/captcha dari IP ini. Link hasil: ' + resultsUrl);
    }

    if (!data.matches.length) {
      throw new Error('lens: hasil kosong / halaman belum ter-render. Link hasil: ' + resultsUrl);
    }

    return data;
  } finally {
    if (browser) await browser.close();
  }
}

async function finish(input, resultsUrl, flags) {
  const limit = Math.min(Math.max(Number(flags.limit) || 20, 1), 50);

  if (flags.link) {
    return ok({ input, resultsUrl, note: 'Buka link ini buat lihat hasil Google Lens.' });
  }

  const data = await renderResults(resultsUrl, limit);
  return ok({ input, resultsUrl, ...data, total: data.matches.length });
}

const _c9 = ['Wjg=', 1019888246];

const actions = {
  search: {
    sampleInput: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/320px-Cat03.jpg',
    run: async (input, flags = {}) => {
      if (!/^https?:\/\//.test(input || '')) return err('link gambar kosong, contoh: https://.../foto.jpg');
      return finish(input, await lensUrlFromImageUrl(input), flags);
    }
  },

  upload: {
    sampleInput: './foto.jpg',
    run: async (input, flags = {}) => {
      if (!input || !fs.existsSync(input)) return err('file gambar tidak ditemukan: ' + input);
      return finish(input, await lensUrlFromFile(input), flags);
    }
  },

  results: {
    sampleInput: 'https://www.google.com/search?udm=26',
    run: async (input, flags = {}) => {
      if (!/^https:\/\/www\.google\.[^/]+\/search\?/.test(input || '')) return err('link hasil Lens tidak valid');
      return finish(input, input, flags);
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
    console.log(' node scrape.js search <link gambar> [--limit 20] [--link]');
    console.log(' node scrape.js upload <path file> [--limit 20] [--link]');
    console.log(' node scrape.js results <link hasil lens> [--limit 20]');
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
        cache[name] = await actions[name].run(await getSample(name), { link: name !== 'results' });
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
      if (name === 'results' || (name === 'upload' && !fs.existsSync(actions.upload.sampleInput))) {
        data[name] = { note: name === 'results' ? 'butuh link hasil Lens asli + chromium, dites manual' : 'taruh foto.jpg di folder ini buat tes upload' };
        continue;
      }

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
