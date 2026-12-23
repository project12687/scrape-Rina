/**
ᘎ 𝗡𝗮𝗺𝗲 : KonMik Catalog
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://api.konkon(.)id
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://api.konkon.id/api';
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

const api = async (path, params) => {
  const r = await request({ url: BASE + path, params });
  if (r.status !== 200) throw new Error(path + ': HTTP ' + r.status);
  return r.data;
};

const list = (data) => {
  const items = Array.isArray(data) ? data : data.data || [];
  return { total: items.length, items };
};

const actions = {
  home: {
    sampleInput: 'home',
    run: async () => {
      const [config, originals, latest, popular] = await Promise.all([
        api('/app_config'),
        api('/originals'),
        api('/novel/sakuranovel/latest'),
        api('/novel/sakuranovel/popular')
      ]);
      return ok({
        config,
        originals: list(originals).items.slice(0, 10),
        latest: list(latest).items.slice(0, 10),
        popular: list(popular).items.slice(0, 10)
      });
    }
  },

  originals: {
    sampleInput: 'originals',
    run: async () => {
      const data = list(await api('/originals'));
      if (!data.total) return err('originals: hasil kosong');
      return ok(data);
    }
  },

  genres: {
    sampleInput: 'genres',
    run: async () => {
      const data = await api('/originals/genres');
      return ok({ total: (data.genres || []).length, genres: data.genres || [] });
    }
  },

  latest: {
    sampleInput: 'latest',
    run: async () => {
      const data = list(await api('/novel/sakuranovel/latest'));
      if (!data.total) return err('latest: hasil kosong');
      return ok(data);
    }
  },

  popular: {
    sampleInput: 'popular',
    run: async () => {
      const data = list(await api('/novel/sakuranovel/popular'));
      if (!data.total) return err('popular: hasil kosong');
      return ok(data);
    }
  },

  search: {
    sampleInput: 'lord',
    run: async (input) => {
      const keyword = String(input || '').trim();
      if (!keyword) return err('kata kunci kosong');
      const data = list(await api('/novel/sakuranovel/search', { q: keyword }));
      if (!data.total) return err('search: hasil kosong untuk ' + keyword);
      return ok({ keyword, ...data });
    }
  },

  sources: {
    sampleInput: 'sources',
    run: async () => {
      const data = await api('/source_domains');
      return ok(data.data || data);
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js home');
    console.log(' node scrape.js originals');
    console.log(' node scrape.js genres');
    console.log(' node scrape.js latest');
    console.log(' node scrape.js popular');
    console.log(' node scrape.js search lord');
    console.log(' node scrape.js sources');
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
