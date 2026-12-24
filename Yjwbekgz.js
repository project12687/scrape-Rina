/**
ᘎ 𝗡𝗮𝗺𝗲 : AM Preset Finder
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://amfinder(.)web(.)id
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://amfinder.web.id';
const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  referer: BASE + '/'
};

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (m) => ({ ok: false, status: 500, creator, source, data: { message: String(m) } });

const handshake = async () => {
  const crypto = require('crypto');
  const did = crypto.randomUUID();
  const post = async (body) => {
    const r = await axios.post(BASE + '/api/v/9c72e41f', body, {
      timeout: 25000, headers: { ...HEAD, origin: BASE, 'sec-fetch-dest': 'empty', 'sec-fetch-mode': 'cors', 'sec-fetch-site': 'same-origin' }, validateStatus: () => true
    });
    if (r.status !== 200 || !r.data.ok) {
      throw new Error('handshake: HTTP ' + r.status + ' ' + ((r.data && r.data.error) || ''));
    }
    return r.data;
  };

  const n = await post({ did });
  const env = { c: -987654321, sw: 1920, sh: 1080, cd: 24, dpr: 1, tz: 'Asia/Jakarta', tzo: -420, hc: 8, mtp: 0, w: true, d: true };

  let h = 23063;
  const o = n.salt + ':' + n.p + ':' + env.tz + ':' + env.tzo + ':' + env.cd;
  for (let i = 0; i < o.length; i++) {
    h = (h << 5) - h + o.charCodeAt(i) * (i + 1) | 0;
    h ^= h >>> 7;
  }

  const bsig = crypto.createHash('sha256')
    .update('v2#' + n.p + '#' + n.cid + '#' + n.salt + '#' + env.c + '#' + env.sw + 'x' + env.sh + '#' + env.tz + '#' + env.tzo + '#' + env.hc + '#' + env.dpr + '#' + h)
    .digest('hex');
  const a = n.p + '#' + n.cid + '#' + did + '#' + n.ts + '#' + bsig + '#' + n.salt.slice(0, 8);
  const key = crypto.createHmac('sha256', Buffer.from(n.salt, 'hex')).update(n.p + ':am-pow-v2').digest();

  let msg = Buffer.from(a);
  for (let i = 0; i < n.rounds; i++) {
    msg = crypto.createHmac('sha256', key).update(msg).digest();
  }

  const tok = await post({ cid: n.cid, did, ts: n.ts, proof: msg.toString('hex'), bsig, env, score: 0, reasons: [] });
  if (!tok.token) throw new Error('handshake: token kosong');
  return tok.token;
};

const actions = {
  find: {
    sampleInput: 'https://vt.tiktok.com/ZSGokW1Qv/',
    run: async (input) => {
      const link = String(input || '').trim();
      if (!/^https?:\/\/(vt\.|vm\.|www\.)?tiktok\.com\/|^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(link)) {
        return err('Isi link TikTok atau YouTube yang valid');
      }

      await axios.get(BASE + '/', { timeout: 25000, headers: HEAD, validateStatus: () => true }).catch(() => null);
      const token = await handshake();
      const r = await axios.get(BASE + '/api/find', {
        params: { url: link, t: token },
        timeout: 120000,
        headers: { ...HEAD, accept: 'text/event-stream', 'cache-control': 'no-cache', 'sec-fetch-dest': 'empty', 'sec-fetch-mode': 'cors', 'sec-fetch-site': 'same-origin' },
        validateStatus: () => true,
        responseType: 'text'
      });

      if (r.status !== 200) {
        let message = 'find: HTTP ' + r.status;
        try {
          const j = JSON.parse(r.data);
          if (j.error) message += ' ' + j.error;
        } catch (e) {}
        return err(message + ' (server menolak IP ini, coba di server kamu)');
      }

      let result = null;
      for (const line of String(r.data).split('\n')) {
        if (!line.startsWith('data:')) continue;
        try {
          const j = JSON.parse(line.slice(5).trim());
          if (j && (j.found !== undefined || j.presetLinks)) result = j;
        } catch (e) {}
      }

      if (!result) return err('find: hasil kosong dari server');

      return ok({
        input: link,
        found: Boolean(result.found),
        presetLinks: result.presetLinks || [],
        result,
        note: 'Preset AM dari link TikTok/YouTube.'
      });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js find https://vt.tiktok.com/ZSGokW1Qv/');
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
