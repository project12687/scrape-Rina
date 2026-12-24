/**
ᘎ 𝗡𝗮𝗺𝗲 : Your Name in Landsat
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://science(.)nasa(.)gov
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://science.nasa.gov/specials/your-name-in-landsat/';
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

const loadSite = async () => {
  const r = await request({ url: BASE + 'assets/main.min.js' });
  if (r.status !== 200) throw new Error('main.js: HTTP ' + r.status);

  const js = String(r.data);
  const counts = {};
  const cm = js.match(/letterImageCounts=\{([^}]+)\}/);
  if (!cm) throw new Error('letterImageCounts tidak ditemukan');

  for (const part of cm[1].split(',')) {
    const [k, v] = part.split(':');
    counts[k.trim()] = Number(v);
  }

  const info = {};
  const re = /"([a-z0-9]_\d+)"==x\.alt&&\(locationTitle\.innerHTML="([^"]*)",locationTitle\.href="([^"]*)",locationCoordinates\.innerHTML="([^"]*)",locationCoordinates\.href="([^"]*)"\)/g;
  let m;

  while ((m = re.exec(js))) {
    info[m[1]] = { location: m[2], coordinates: m[4], mapsUrl: m[5] };
    if (!m[3].includes('none.com')) info[m[1]].locationUrl = m[3];
  }

  return { counts, info };
};

const actions = {
  name: {
    sampleInput: 'Rina',
    run: async (input) => {
      const name = String(input || '').trim();
      if (!name) return err('nama kosong');
      if (!/^[A-Za-z0-9 ]+$/.test(name)) return err('nama hanya huruf A-Z, angka, dan spasi');
      if (name.length > 50) return err('nama maksimal 50 karakter');

      const { counts, info } = await loadSite();
      const available = {};
      const letters = [];

      for (const ch of name) {
        if (ch === ' ') {
          letters.push({ letter: ' ', code: '', imageUrl: '', note: 'spasi' });
          continue;
        }

        const letter = ch.toLowerCase();
        const count = counts[letter] || 1;
        if (!available[letter] || !available[letter].length) {
          available[letter] = Array.from({ length: count }, (_, i) => i);
        }

        const idx = Math.floor(Math.random() * available[letter].length);
        const variant = available[letter].splice(idx, 1)[0];
        const code = letter + '_' + variant;
        const imageUrl = BASE + 'images/' + code + '.jpg';

        const head = await request({ url: imageUrl, method: 'head' });
        if (head.status !== 200 || !String(head.headers['content-type'] || '').startsWith('image/')) {
          return err('gambar ' + code + ': HTTP ' + head.status);
        }

        letters.push({
          letter: ch.toUpperCase(),
          code,
          variant,
          totalVariants: count,
          imageUrl,
          ...(info[code] || {})
        });
      }

      const codes = letters.filter((x) => x.code).map((x) => x.code);
      const shareUrl = BASE + '?' + codes.map((c, i) => 'img' + (i + 1) + '=' + c).join('&');

      return ok({
        name,
        total: letters.length,
        letters,
        images: letters.filter((x) => x.imageUrl).map((x) => x.imageUrl),
        shareUrl,
        note: 'Varian gambar tiap huruf dipilih acak seperti di situs NASA, jadi hasil bisa beda tiap run.'
      });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js name Rina');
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
