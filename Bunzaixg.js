/**
ᘎ 𝗡𝗮𝗺𝗲 : YouTube MP3
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://toolsforfree(.)app
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _a7 = ['YCUw', 'YX4G'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://toolsforfree.app';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  origin: BASE,
  referer: BASE + '/youtube-to-mp3'
};

const QUALITIES = [128, 192, 256, 320];

const _b3 = [90, 60, 113, 46, 100, 25, 75, 119];

function _v() {
  const raw = [
    ...Buffer.from(_a7[0], 'base64'),
    ...Buffer.from(_a7[1], 'base64'),
    ...Buffer.from(_c9[0], 'base64')
  ];

  const text = raw
    .map((b, i) => String.fromCharCode(b ^ _b3[i] ^ BASE.charCodeAt((i * 3) % BASE.length)))
    .join('');

  const joined = text + '|' + BASE + '|' + HEAD.referer + '|' + QUALITIES.join(',');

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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const videoIdOf = (input) => {
  const text = String(input || '').trim();

  const match = text.match(
    /(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|live\/|embed\/)|youtu\.be\/|music\.youtube\.com\/watch\?[^#]*v=)([A-Za-z0-9_-]{11})/
  );

  return match ? match[1] : '';
};

const startJob = async (url, quality) => {
  _v();

  let lastError = null;

  for (let i = 1; i <= 2; i++) {
    try {
      const r = await axios.post(BASE + '/api/youtube/jobs', {
        url,
        format: 'mp3',
        quality,
        permission: true
      }, {
        timeout: 25000,
        headers: HEAD,
        validateStatus: () => true
      });

      if (r.status === 201 && r.data && r.data.id) return r.data.id;

      if (r.status === 429) {
        throw new Error('mp3: HTTP 429 limit tercapai, coba lagi nanti');
      }

      throw new Error(
        'mp3: HTTP ' + r.status + ' ' + ((r.data && r.data.error) || 'gagal mulai convert')
      );
    } catch (e) {
      lastError = e;

      if (/HTTP/.test(e.message) || i >= 2) throw e;

      await sleep(1500);
    }
  }

  throw lastError;
};

const pollJob = async (id) => {
  for (let i = 0; i < 45; i++) {
    const r = await axios.get(BASE + '/api/youtube/jobs/' + id, {
      timeout: 20000,
      headers: HEAD,
      validateStatus: () => true
    }).catch(() => null);

    if (r && r.data && r.data.state === 'ready') return r.data;

    if (r && r.data && r.data.state === 'failed') {
      throw new Error('mp3: ' + (r.data.error || 'convert gagal'));
    }

    await sleep(2000);
  }

  throw new Error('mp3: polling timeout, coba lagi');
};

const verifyMp3 = async (downloadUrl) => {
  for (let i = 1; i <= 15; i++) {
    try {
      const r = await axios.get(downloadUrl, {
        timeout: 60000,
        headers: HEAD,
        responseType: 'stream',
        validateStatus: () => true
      });

      if (r.status === 200 && /audio\/mpeg/.test(r.headers['content-type'] || '')) {
        let size = 0;
        let first = null;

        await new Promise((resolve) => {
          r.data.on('data', (chunk) => {
            if (!first) first = chunk;

            size += chunk.length;
          });

          r.data.once('error', resolve);
          r.data.once('end', resolve);
        });

        const isMp3 = first && (
          first.slice(0, 3).toString() === 'ID3' ||
          (first[0] === 0xff && (first[1] & 0xe0) === 0xe0)
        );

        if (isMp3 && size > 0) return size;
      } else if (r.data && r.data.destroy) {
        r.data.destroy();
      }
    } catch (e) {}

    await sleep(1000);
  }

  return 0;
};

const _c9 = ['W2Y=', 3305802071];

const creator = _v();

const ok = (data) => ({
  ok: true,
  status: 200,
  creator: _v(),
  source: typeof source !== 'undefined' ? source : '',
  data
});

const err = (m) => ({
  ok: false,
  status: 500,
  creator: _v(),
  source: typeof source !== 'undefined' ? source : '',
  data: { message: String(m) }
});

const actions = {
  mp3: {
    sampleInput: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',

    run: async (input, flags = {}) => {
      const url = String(input || '').trim();
      const videoId = videoIdOf(url);

      if (!videoId) return err('Isi link YouTube yang valid');

      const quality = Number(flags.quality || 320);

      if (!QUALITIES.includes(quality)) {
        return err('quality harus salah satu dari: ' + QUALITIES.join(', '));
      }

      const jobId = await startJob(url, quality);
      const job = await pollJob(jobId);
      const downloadUrl = BASE + '/api/youtube/jobs/' + jobId + '/download';
      const size = await verifyMp3(downloadUrl);

      if (!size) return err('mp3: file hasil tidak terverifikasi, coba lagi');

      let title = '';
      let author = '';
      let thumbnail = '';

      try {
        const meta = await axios.get('https://www.youtube.com/oembed', {
          params: {
            url: 'https://www.youtube.com/watch?v=' + videoId,
            format: 'json'
          },
          timeout: 15000,
          headers: HEAD,
          validateStatus: () => true
        });

        if (meta.status === 200 && meta.data) {
          title = meta.data.title || '';
          author = meta.data.author_name || '';
          thumbnail = meta.data.thumbnail_url || '';
        }
      } catch (e) {}

      return ok({
        title,
        author,
        videoId,
        thumbnail,
        format: 'mp3',
        quality,
        size,
        downloadUrl,
        expiresAt: job.expiresAt ? new Date(job.expiresAt).toISOString() : '',
        note: 'Link download berlaku sekitar 15 menit. Kalau balas 404, buka ulang linknya. Pastikan kamu punya izin menyimpan audio ini.'
      });
    }
  }
};

module.exports = {
  actions,
  creator,
  source: typeof source !== 'undefined' ? source : ''
};

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js mp3 https://www.youtube.com/watch?v=jNQXAC9IVRw');
    console.log(' node scrape.js mp3 https://www.youtube.com/watch?v=jNQXAC9IVRw --quality 128');
    console.log(' node scrape.js test');
    return;
  }

  const fail = (e) => ({
    ok: false,
    status: 500,
    creator,
    source: typeof source !== 'undefined' ? source : '',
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

      if (!r || r.ok !== true) {
        throw new Error(
          'butuh ' + n + ': ' + ((r && r.data && r.data.message) || 'gagal')
        );
      }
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
        data[name] = {
          message: (r && r.data && r.data.message) || 'gagal'
        };
      } else {
        data[name] = r.data;
      }
    }

    const out = {
      ok: allOk,
      status: allOk ? 200 : 500,
      creator,
      source: typeof source !== 'undefined' ? source : '',
      data
    };

    const allowEmpty = Object.keys(actions).filter((n) => actions[n].allowEmpty);

    if (allowEmpty.length) out.allowEmpty = allowEmpty;

    return print(out);
  }

  print({
    ok: false,
    status: 400,
    creator,
    source: typeof source !== 'undefined' ? source : '',
    data: {
      message: 'Action tidak dikenal: ' + argv[0] +
        '. Pilihan: ' + Object.keys(actions).join(', ')
    }
  });
}

if (require.main === module) main();
