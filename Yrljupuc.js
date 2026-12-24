/**
ᘎ 𝗡𝗮𝗺𝗲 : YouTubeUltra Downloader
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://youtubeultra(.)com/id/
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H';
const BASE = 'https://youtubeultra.com';
const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7'
};

const VALID_FORMATS = ['mp4', 'mp4-fast', 'mp3', 'm4a', 'webm', 'av1', 'video-only'];
const VALID_QUALITIES = ['144', '240', '360', '480', '720', '1080', '1440', '2160', 'best'];
const VALID_THUMB_SIZES = ['default', 'mqdefault', 'hqdefault', 'sddefault', 'maxresdefault'];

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

const extractVideoId = (input) => {
  const raw = String(input || '').trim();
  if (!raw) return { error: 'url atau video id kosong' };

  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return { videoId: raw };

  try {
    const u = new URL(raw);
    if (!['https:', 'http:'].includes(u.protocol)) return { error: 'protokol url tidak valid' };

    const host = u.hostname.toLowerCase();
    let id;

    if (['youtu.be', 'www.youtu.be'].includes(host)) {
      id = u.pathname.split('/')[1];
    } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(host)) {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else {
        const m = u.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/);
        if (m) id = m[1];
      }
    }

    if (/^[a-zA-Z0-9_-]{11}$/.test(id || '')) return { videoId: id };
    return { error: 'url youtube tidak valid' };
  } catch {
    return { error: 'url atau video id tidak valid' };
  }
};

const formatDuration = (sec) => {
  const n = Number(sec);
  if (!Number.isFinite(n) || n < 0) return undefined;

  const t = Math.floor(n);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;

  if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  return m + ':' + String(s).padStart(2, '0');
};

const compactObject = (obj) => {
  const out = {};

  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v) && v.length === 0) continue;

    if (typeof v === 'object' && !Array.isArray(v)) {
      const cleaned = compactObject(v);
      if (Object.keys(cleaned).length > 0) out[k] = cleaned;
      continue;
    }

    out[k] = v;
  }

  return out;
};

const isJsonResponse = (res) => {
  const ct = String((res.headers && res.headers['content-type']) || '');
  return ct.includes('json') && res.data && typeof res.data === 'object';
};

const fetchOembed = async (videoId) => {
  const watchUrl = 'https://www.youtube.com/watch?v=' + videoId;
  const r = await request({
    url: BASE + '/api/oembed',
    params: { url: watchUrl },
    headers: { ...HEAD, accept: 'application/json' }
  });

  if (r.status !== 200) throw new Error('info: HTTP ' + r.status);
  if (!isJsonResponse(r)) throw new Error('info: response bukan JSON');
  if (!r.data.ok || !r.data.data) throw new Error('info: ' + (r.data.message || 'data kosong'));

  return r.data.data;
};

const resolveDownloadUrl = async (jobId) => {
  let current = BASE + '/api/download/jobs/' + encodeURIComponent(jobId) + '/file';
  const proxyUrl = current;

  for (let hop = 0; hop < 5; hop++) {
    const isUltra = /^https:\/\/(?:ytx\.)?youtubeultra\.com\//i.test(current);

    if (isUltra) {
      const r = await request({
        url: current,
        maxRedirects: 0,
        headers: { ...HEAD, range: 'bytes=0-15' }
      }, 2);

      if ([301, 302, 303, 307, 308].includes(r.status) && r.headers.location) {
        current = new URL(r.headers.location, current).toString();
        continue;
      }

      const ct = String((r.headers && r.headers['content-type']) || '');
      if (ct.includes('html')) {
        const $ = cheerio.load(typeof r.data === 'string' ? r.data : '');
        const pageTitle = $('title').first().text().trim();
        throw new Error('resolve: server mengembalikan HTML (' + (pageTitle || 'bukan file media') + ')');
      }

      if (r.status === 200 || r.status === 206) {
        return { downloadUrl: current, proxyUrl, contentType: ct.split(';')[0].trim() };
      }

      throw new Error('resolve: HTTP ' + r.status);
    }

    const mediaRes = await axios({
      url: current,
      timeout: 15000,
      maxRedirects: 3,
      headers: { ...HEAD, range: 'bytes=0-15' },
      responseType: 'arraybuffer',
      validateStatus: () => true
    });

    const ct = String((mediaRes.headers && mediaRes.headers['content-type']) || '');
    if (mediaRes.status !== 200 && mediaRes.status !== 206) {
      throw new Error('media: HTTP ' + mediaRes.status);
    }

    if (!/^(?:video|audio)\//i.test(ct)) {
      throw new Error('media: content-type bukan video/audio (' + (ct || 'kosong') + ')');
    }

    return { downloadUrl: current, proxyUrl, contentType: ct.split(';')[0].trim() };
  }

  throw new Error('resolve: terlalu banyak redirect');
};

const actions = {
  info: {
    sampleInput: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    run: async (input) => {
      const parsed = extractVideoId(input);
      if (parsed.error) return err(parsed.error);

      try {
        const d = await fetchOembed(parsed.videoId);
        return ok(compactObject({
          videoId: d.videoId || parsed.videoId,
          url: 'https://www.youtube.com/watch?v=' + (d.videoId || parsed.videoId),
          title: d.title,
          authorName: d.authorName,
          authorUrl: d.authorUrl,
          providerName: d.providerName,
          thumbnailUrl: d.thumbnailUrl,
          thumbnailProxyUrl: BASE + '/api/thumbnail?id=' + (d.videoId || parsed.videoId) + '&size=hqdefault',
          thumbnailWidth: d.thumbnailWidth,
          thumbnailHeight: d.thumbnailHeight,
          embedWidth: d.embedWidth,
          embedHeight: d.embedHeight
        }));
      } catch (e) {
        return err((e && e.message) || e);
      }
    }
  },

  thumbnail: {
    sampleInput: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    run: async (input, flags = {}) => {
      const parsed = extractVideoId(input);
      if (parsed.error) return err(parsed.error);

      const size = String((flags && flags.size) || 'hqdefault').trim();
      if (!VALID_THUMB_SIZES.includes(size)) {
        return err('size tidak valid. Pilihan: ' + VALID_THUMB_SIZES.join(', '));
      }

      const url = BASE + '/api/thumbnail?id=' + encodeURIComponent(parsed.videoId) + '&size=' + encodeURIComponent(size);

      try {
        const r = await request({ url, responseType: 'arraybuffer' });
        if (r.status !== 200) return err('thumbnail: HTTP ' + r.status);

        const ct = String((r.headers && r.headers['content-type']) || '').split(';')[0].trim();
        if (!/^image\//i.test(ct)) return err('thumbnail: response bukan gambar (' + (ct || 'kosong') + ')');

        const bytes = Buffer.isBuffer(r.data) ? r.data.length : Buffer.byteLength(r.data || '');
        if (!bytes) return err('thumbnail: data gambar kosong');

        return ok({
          videoId: parsed.videoId,
          size,
          url,
          contentType: ct,
          bytes
        });
      } catch (e) {
        return err((e && e.message) || e);
      }
    }
  },

  download: {
    sampleInput: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    run: async (input, flags = {}) => {
      const parsed = extractVideoId(input);
      if (parsed.error) return err(parsed.error);

      const requestedFormat = String((flags && flags.format) || 'mp4').trim().toLowerCase();
      const requestedQuality = String((flags && flags.quality) || 'best').trim().toLowerCase();

      if (!VALID_FORMATS.includes(requestedFormat)) {
        return err('format tidak valid. Pilihan: ' + VALID_FORMATS.join(', '));
      }

      if (!VALID_QUALITIES.includes(requestedQuality)) {
        return err('quality tidak valid. Pilihan: ' + VALID_QUALITIES.join(', '));
      }

      const videoId = parsed.videoId;
      let job;

      try {
        const start = await request({
          method: 'POST',
          url: BASE + '/api/download/jobs',
          headers: {
            ...HEAD,
            'content-type': 'application/json',
            accept: 'application/json',
            origin: BASE,
            referer: BASE + '/id/'
          },
          data: { videoId, format: requestedFormat, quality: requestedQuality }
        });

        if (start.status !== 200) {
          const msg = start.data && start.data.message ? start.data.message : ('HTTP ' + start.status);
          return err('start: ' + msg);
        }

        if (!isJsonResponse(start)) return err('start: response bukan JSON');
        job = start.data;
        if (!job.id) return err('start: job id tidak ditemukan');

        const deadline = Date.now() + 60000;
        let currentId = job.id;

        while (job.state === 'preparing') {
          if (Date.now() >= deadline) return err('polling: waktu tunggu habis (maks 60 detik)');
          await sleep(2000);

          const poll = await request({
            url: BASE + '/api/download/jobs/' + encodeURIComponent(currentId),
            headers: { ...HEAD, accept: 'application/json', 'cache-control': 'no-cache' }
          });

          if (poll.status !== 200) {
            const msg = poll.data && poll.data.message ? poll.data.message : ('HTTP ' + poll.status);
            return err('polling: ' + msg);
          }

          if (!isJsonResponse(poll)) return err('polling: response bukan JSON');
          job = poll.data;
          if (job.id) currentId = job.id;
        }

        if (job.state !== 'ready') {
          return err('download: ' + (job.message || ('state ' + job.state)));
        }

        const [mediaInfo, oembedRes] = await Promise.all([
          resolveDownloadUrl(job.id),
          fetchOembed(videoId).catch(() => undefined)
        ]);

        const meta = job.metadata || {};
        const title = meta.title || (oembedRes && oembedRes.title);
        const channel = meta.channel || (oembedRes && oembedRes.authorName);
        const duration = Number.isFinite(Number(meta.duration)) && Number(meta.duration) > 0 ? Number(meta.duration) : undefined;
        const actualQuality = job.quality ? String(job.quality) : undefined;
        const ext = job.extension ? String(job.extension) : undefined;
        const formatMismatch = requestedFormat !== ext && requestedFormat !== job.format;
        const qualityMismatch = requestedQuality !== 'best' && requestedQuality !== actualQuality;

        const data = compactObject({
          jobId: job.id,
          videoId: job.videoId || videoId,
          url: 'https://www.youtube.com/watch?v=' + (job.videoId || videoId),
          title,
          channel,
          duration,
          durationText: duration !== undefined ? formatDuration(duration) : undefined,
          width: meta.width ? Number(meta.width) : undefined,
          height: meta.height ? Number(meta.height) : undefined,
          fps: meta.fps ? Number(meta.fps) : undefined,
          requestedFormat,
          requestedQuality,
          actualFormat: job.format,
          actualQuality,
          extension: ext,
          directDownload: Boolean(job.directDownload),
          preparationMs: job.preparationMs ? Number(job.preparationMs) : undefined,
          contentType: mediaInfo.contentType,
          downloadUrl: mediaInfo.downloadUrl,
          proxyUrl: mediaInfo.proxyUrl,
          message: job.message,
          note: (formatMismatch || qualityMismatch)
            ? 'server saat ini mengembalikan ' + (actualQuality || '360') + 'p ' + String(ext || 'mp4').toUpperCase()
            : undefined
        });

        return ok(data);
      } catch (e) {
        return err((e && e.message) || e);
      }
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js info <url|videoId>');
    console.log(' node scrape.js thumbnail <url|videoId> [--size hqdefault]');
    console.log(' node scrape.js download <url|videoId> [--format mp4] [--quality best]');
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
