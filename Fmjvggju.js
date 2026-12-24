/**
ᘎ 𝗡𝗮𝗺𝗲 : YouTube Transcript
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://youtube-transcript(.)ai
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _a7 = ['YCUw', 'YXhZ'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://youtube-transcript.ai';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9,en;q=0.8',
  origin: BASE,
  referer: BASE + '/transcript'
};

const FORMATS = ['txt', 'srt', 'vtt', 'json'];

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

  const joined = text + '|' + BASE + '|' + HEAD.referer + '|' + FORMATS.join(',');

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

const videoIdOf = (input) => {
  const text = String(input || '').trim();

  if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text;

  const match = text.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|live\/|embed\/)|youtu\.be\/|youtube-transcript\.ai\/transcript\?[^#]*v=)([A-Za-z0-9_-]{11})/);

  return match ? match[1] : '';
};

const stamp = (seconds, srt) => {
  const ms = Math.round((seconds % 1) * 1000);
  const total = Math.floor(seconds);
  const pad = (n, l) => String(n).padStart(l || 2, '0');
  const time = pad(Math.floor(total / 3600)) + ':' + pad(Math.floor(total / 60) % 60) + ':' + pad(total % 60);

  return time + (srt ? ',' : '.') + pad(ms, 3);
};

const shortStamp = (seconds) => {
  const total = Math.floor(seconds);
  const pad = (n) => String(n).padStart(2, '0');
  const hours = Math.floor(total / 3600);

  return (hours ? hours + ':' : '') + pad(Math.floor(total / 60) % 60) + ':' + pad(total % 60);
};

const buildFormat = (segments, format) => {
  if (format === 'srt') {
    return segments
      .map((s, i) => (i + 1) + '\n' + stamp(s.start, true) + ' --> ' + stamp(s.end, true) + '\n' + s.text)
      .join('\n\n');
  }

  if (format === 'vtt') {
    return 'WEBVTT\n\n' + segments
      .map((s) => stamp(s.start) + ' --> ' + stamp(s.end) + '\n' + s.text)
      .join('\n\n');
  }

  if (format === 'json') return JSON.stringify(segments, null, 2);

  return segments
    .map((s) => '[' + shortStamp(s.start) + '] ' + s.text)
    .join('\n');
};

const fetchPlayer = async (videoId) => {
  _v();

  const clients = [
    { clientName: 'IOS', clientVersion: '20.10.4', hl: 'id', gl: 'ID' },
    { clientName: 'ANDROID', clientVersion: '20.10.38', androidSdkVersion: 30, hl: 'id', gl: 'ID' }
  ];

  let lastError = '';

  for (const client of clients) {
    const r = await axios.post('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
      context: { client },
      videoId
    }, {
      timeout: 25000,
      headers: HEAD,
      validateStatus: () => true
    });

    const tracks = r.data
      && r.data.captions
      && r.data.captions.playerCaptionsTracklistRenderer
      && r.data.captions.playerCaptionsTracklistRenderer.captionTracks;

    if (r.status === 200 && tracks && tracks.length) return r.data;

    lastError = 'player ' + client.clientName + ': HTTP ' + r.status
      + (r.data && r.data.playabilityStatus ? ' ' + (r.data.playabilityStatus.status || '') : '');
  }

  throw new Error(lastError || 'caption tidak ditemukan');
};

const _c9 = ['X2Q=', 28159933];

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
  transcript: {
    sampleInput: 'https://youtube-transcript.ai/transcript?v=YpZqsoy9u9A',

    run: async (input, flags = {}) => {
      const videoId = videoIdOf(input);

      if (!videoId) return err('Isi link YouTube, link youtube-transcript.ai, atau video ID 11 karakter');

      const format = String(flags.format || 'txt').toLowerCase();

      if (!FORMATS.includes(format)) {
        return err('format tidak valid, pilihan: ' + FORMATS.join(', '));
      }

      try {
        const player = await fetchPlayer(videoId);
        const renderer = player.captions.playerCaptionsTracklistRenderer;
        const tracks = renderer.captionTracks || [];
        const languages = tracks.map((t) => ({
          code: t.languageCode,
          name: (t.name && (t.name.simpleText || (t.name.runs || []).map((x) => x.text).join(''))) || t.languageCode,
          auto: t.kind === 'asr'
        }));

        let track = tracks[0];

        if (flags.lang) {
          const lang = String(flags.lang).toLowerCase();

          track = tracks.find((t) => t.languageCode.toLowerCase() === lang)
            || tracks.find((t) => t.languageCode.toLowerCase().startsWith(lang + '-'));

          if (!track) {
            return err('bahasa "' + flags.lang + '" tidak ada, tersedia: '
              + languages.map((l) => l.code).join(', '));
          }
        }

        const cap = await axios.get(track.baseUrl + '&fmt=json3', {
          timeout: 25000,
          headers: HEAD,
          validateStatus: () => true
        });

        if (cap.status !== 200 || !cap.data || !Array.isArray(cap.data.events)) {
          return err('caption: HTTP ' + cap.status + ', coba lagi sebentar');
        }

        const segments = cap.data.events
          .filter((e) => e.segs)
          .map((e) => {
            const start = (e.tStartMs || 0) / 1000;
            const duration = (e.dDurationMs || 0) / 1000;
            const text = e.segs.map((s) => s.utf8 || '').join('').replace(/\s+/g, ' ').trim();

            return {
              start,
              end: Math.round((start + duration) * 1000) / 1000,
              timestamp: shortStamp(start),
              text
            };
          })
          .filter((s) => s.text);

        if (!segments.length) return err('transcript kosong, video mungkin tidak punya caption');

        const detail = player.videoDetails || {};
        const language = languages.find((l) => l.code === track.languageCode) || languages[0];

        return ok({
          videoId,
          title: detail.title || '',
          author: detail.author || '',
          duration: Number(detail.lengthSeconds) || 0,
          url: 'https://www.youtube.com/watch?v=' + videoId,
          language: language.code,
          languageName: language.name,
          autoGenerated: language.auto,
          languages,
          format,
          total: segments.length,
          segments,
          text: segments.map((s) => s.text).join(' '),
          transcript: buildFormat(segments, format),
          note: 'Timestamp di segments dan transcript. Format lain: --format srt|vtt|json|txt, bahasa: --lang <kode>.'
        });
      } catch (e) {
        return err(e.message);
      }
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
    console.log(' node scrape.js transcript https://youtube-transcript.ai/transcript?v=YpZqsoy9u9A');
    console.log(' node scrape.js transcript https://www.youtube.com/watch?v=YpZqsoy9u9A --format srt');
    console.log(' node scrape.js transcript YpZqsoy9u9A --lang id --format txt');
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
