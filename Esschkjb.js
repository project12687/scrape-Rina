/**
ᘎ 𝗡𝗮𝗺𝗲 : Pinterest Search & Download
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://www(.)pinterest(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

const _a7 = ['aTAg', 'TWkj'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://www.pinterest.com';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9,en;q=0.8',
  referer: BASE
};

const FEATURE = 'search,detail,download,boards,users,user';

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
      res = await axios({ timeout: 30000, headers: HEAD, validateStatus: () => true, ...config });
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(i * 1000);
      continue;
    }

    if (![429, 502, 503, 504].includes(res.status) || i >= tries) return res;

    const wait = Number(res.headers['retry-after']) * 1000 || i * 2000;
    if (wait > 10000) return res;
    await sleep(wait);
  }
};

let session = null;

const getSession = async () => {
  if (session) return session;

  const res = await request({ url: BASE + '/', headers: { ...HEAD, accept: 'text/html' } });
  const cookies = (res.headers['set-cookie'] || []).map((c) => c.split(';')[0]);
  const csrf = (cookies.find((c) => c.startsWith('csrftoken=')) || '').slice('csrftoken='.length);

  if (!csrf) throw new Error('session: csrftoken tidak ditemukan, Pinterest mungkin memblokir IP ini');

  session = { cookie: cookies.join('; '), csrf };
  return session;
};

const resource = async (name, sourceUrl, options, handler) => {
  _v();
  const s = await getSession();
  const data = encodeURIComponent(JSON.stringify({ options, context: {} }));

  const res = await request({
    url: BASE + '/resource/' + name + '/get/?source_url=' + encodeURIComponent(sourceUrl) + '&data=' + data,
    headers: {
      ...HEAD,
      accept: 'application/json',
      cookie: s.cookie,
      'x-csrftoken': s.csrf,
      'x-requested-with': 'XMLHttpRequest',
      'x-pinterest-pws-handler': handler,
      referer: BASE + sourceUrl
    }
  });

  if (res.status !== 200 || !res.data || !res.data.resource_response) {
    throw new Error(name + ': HTTP ' + res.status);
  }

  const rr = res.data.resource_response;

  if (rr.status !== 'success') {
    throw new Error(name + ': ' + ((rr.error && rr.error.message) || rr.message || 'gagal'));
  }

  return rr;
};

const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim();

const mapUser = (u) => u ? {
  id: u.id || '',
  username: u.username || '',
  fullName: u.full_name || '',
  avatar: u.image_large_url || u.image_medium_url || '',
  followers: u.follower_count ?? null,
  url: u.username ? BASE + '/' + u.username + '/' : ''
} : null;

const mapBoard = (b) => b ? {
  id: (Buffer.from(String(b.node_id || ''), 'base64').toString().split(':')[1] || ''),
  name: b.name || '',
  url: b.url ? BASE + b.url : '',
  pinCount: b.pin_count ?? null,
  cover: b.image_cover_hd_url || (b.cover_images && b.cover_images['236x'] && b.cover_images['236x'].url) || '',
  owner: mapUser(b.owner)
} : null;

const mapVideos = (pin) => {
  const list = (pin.videos && pin.videos.video_list) || {};

  return Object.entries(list).map(([quality, v]) => ({
    quality,
    url: v.url,
    width: v.width || null,
    height: v.height || null,
    durationSeconds: v.duration ? Math.round(v.duration / 100) / 10 : null,
    thumbnail: v.thumbnail || '',
    format: /\.mp4(\?|$)/.test(v.url || '') ? 'mp4' : 'hls'
  })).sort((a, b) => (b.width || 0) - (a.width || 0));
};

const mapPin = (pin) => {
  const videos = mapVideos(pin);
  const images = pin.images || {};
  const orig = images.orig || images['736x'] || images['474x'] || {};
  const mp4 = videos.filter((v) => v.format === 'mp4').sort((a, b) => (/720|EXP7/.test(b.quality) ? 1 : 0) - (/720|EXP7/.test(a.quality) ? 1 : 0))[0];

  return {
    id: String(pin.id || ''),
    type: videos.length ? 'video' : 'image',
    title: clean(pin.title || pin.grid_title),
    description: clean(pin.description),
    altText: clean(pin.auto_alt_text || pin.seo_alt_text || pin.alt_text),
    url: /^\d+$/.test(String(pin.id || '')) ? BASE + '/pin/' + pin.id + '/' : '',
    link: pin.link || pin.original_link || '',
    domain: pin.domain || '',
    createdAt: pin.created_at || '',
    reactions: pin.reaction_counts ? Object.values(pin.reaction_counts).reduce((a, b) => a + Number(b || 0), 0) : null,
    image: orig.url || '',
    imageWidth: orig.width || null,
    imageHeight: orig.height || null,
    images: Object.fromEntries(Object.entries(images).map(([k, v]) => [k, v.url])),
    videos,
    downloadUrl: mp4 ? mp4.url : (videos[0] ? videos[0].url : (orig.url || '')),
    downloadFormat: mp4 ? 'mp4' : (videos[0] ? 'hls' : 'image'),
    pinner: mapUser(pin.pinner || pin.origin_pinner),
    board: mapBoard(pin.board)
  };
};

const searchResource = async (query, scope, flags) => {
  const limit = Math.min(Math.max(Number(flags.limit) || 25, 1), 50);
  const sourceUrl = '/search/' + scope + '/?q=' + encodeURIComponent(query);

  const rr = await resource('BaseSearchResource', sourceUrl, {
    query,
    scope,
    bookmarks: flags.bookmark ? [String(flags.bookmark)] : [],
    page_size: limit,
    redux_normalize_feed: true
  }, 'www/search/[scope].js');

  return {
    results: (rr.data && rr.data.results) || [],
    bookmark: rr.bookmark && !String(rr.bookmark).startsWith('-end-') ? rr.bookmark : ''
  };
};

const pinId = async (input) => {
  const text = String(input || '').trim();

  if (/^\d{10,}$/.test(text)) return text;

  const match = text.match(/pin\/(?:[^/?#]*--)?(\d{10,})/) || text.match(/--(\d{10,})/);
  if (match) return match[1];

  if (/pin\.it\//.test(text)) {
    const res = await request({ url: text, maxRedirects: 5 });
    const finalUrl = res.request && res.request.res && res.request.res.responseUrl;
    const m = String(finalUrl || '').match(/pin\/(?:[^/?#]*--)?(\d{10,})/);
    if (m) return m[1];
  }

  throw new Error('input harus URL pin Pinterest atau ID pin angka, contoh https://www.pinterest.com/pin/96053404547907945/');
};

const getPin = async (input) => {
  const id = await pinId(input);

  const rr = await resource('PinResource', '/pin/' + id + '/', {
    id,
    field_set_key: 'detailed'
  }, 'www/pin/[id].js');

  if (!rr.data || !rr.data.id) throw new Error('pin tidak ditemukan: ' + id);
  return rr.data;
};

const verify = async (url) => {
  try {
    const res = await request({ method: 'head', url, headers: { 'user-agent': HEAD['user-agent'] } });

    return {
      contentType: res.headers['content-type'] || '',
      size: Number(res.headers['content-length']) || null,
      verified: res.status === 200
    };
  } catch (e) {
    return { contentType: '', size: null, verified: false };
  }
};

const _c9 = ['Wnk=', 137912368];

const creator = _v();

const actions = {
  search: {
    sampleInput: 'cat',
    run: async (input, flags = {}) => {
      if (!clean(input)) return err('kata kunci kosong, contoh: cat');

      const type = String(flags.type || 'all').toLowerCase();
      if (!['all', 'image', 'video'].includes(type)) return err('--type harus image, video, atau all');

      const scope = type === 'video' ? 'videos' : 'pins';
      const { results, bookmark } = await searchResource(clean(input), scope, flags);

      let pins = results.filter((r) => r.type === 'pin').map(mapPin);
      if (type === 'image') pins = pins.filter((p) => p.type === 'image');
      if (type === 'video') pins = pins.filter((p) => p.type === 'video');
      pins = pins.slice(0, Math.min(Math.max(Number(flags.limit) || 25, 1), 50));

      if (!pins.length) return err('search: hasil kosong untuk ' + input);

      return ok({
        query: clean(input),
        type,
        total: pins.length,
        next: bookmark,
        note: bookmark ? 'Halaman berikutnya pakai --bookmark <next>' : '',
        pins
      });
    }
  },

  detail: {
    sampleInput: '96053404547907945',
    run: async (input) => {
      if (!clean(input)) return err('URL/ID pin kosong');

      const pin = mapPin(await getPin(input));
      return ok(pin);
    }
  },

  download: {
    sampleInput: '96053404547907945',
    run: async (input, flags = {}) => {
      if (!clean(input)) return err('URL/ID pin kosong');

      const pin = mapPin(await getPin(input));

      if (!pin.downloadUrl) return err('download: link media tidak ditemukan di pin ini');

      const info = await verify(pin.downloadUrl);
      let savedTo = '';

      if (flags.output && pin.downloadFormat !== 'hls') {
        const res = await request({
          url: pin.downloadUrl,
          responseType: 'arraybuffer',
          headers: { 'user-agent': HEAD['user-agent'] }
        });

        if (res.status !== 200) return err('download: HTTP ' + res.status + ' saat mengambil file');

        fs.writeFileSync(String(flags.output), Buffer.from(res.data));
        savedTo = String(flags.output);
      }

      return ok({
        id: pin.id,
        type: pin.type,
        title: pin.title,
        url: pin.url,
        downloadUrl: pin.downloadUrl,
        format: pin.downloadFormat,
        width: pin.type === 'video' && pin.videos[0] ? pin.videos[0].width : pin.imageWidth,
        height: pin.type === 'video' && pin.videos[0] ? pin.videos[0].height : pin.imageHeight,
        durationSeconds: pin.videos[0] ? pin.videos[0].durationSeconds : null,
        thumbnail: pin.videos[0] ? pin.videos[0].thumbnail : pin.image,
        images: pin.images,
        videos: pin.videos,
        savedTo,
        note: pin.downloadFormat === 'hls'
          ? 'Video ini cuma tersedia sebagai HLS (.m3u8) dari Pinterest, bukan MP4 langsung'
          : '',
        ...info
      });
    }
  },

  boards: {
    sampleInput: 'cat',
    run: async (input, flags = {}) => {
      if (!clean(input)) return err('kata kunci kosong, contoh: cat');

      const { results, bookmark } = await searchResource(clean(input), 'boards', flags);
      const boards = results.filter((r) => r.type === 'board').map((b) => ({
        ...mapBoard(b),
        description: clean(b.description),
        cover: b.image_cover_hd_url || b.image_cover_url || ''
      }));

      boards.splice(Math.min(Math.max(Number(flags.limit) || 25, 1), 50));
      if (!boards.length) return err('boards: hasil kosong untuk ' + input);
      return ok({ query: clean(input), total: boards.length, next: bookmark, boards });
    }
  },

  users: {
    sampleInput: 'cat',
    run: async (input, flags = {}) => {
      if (!clean(input)) return err('kata kunci kosong, contoh: cat');

      const { results, bookmark } = await searchResource(clean(input), 'users', flags);
      const users = results.filter((r) => r.type === 'user').map((u) => ({
        ...mapUser(u),
        about: clean(u.about),
        pinCount: u.pin_count ?? null,
        boardCount: u.board_count ?? null
      }));

      users.splice(Math.min(Math.max(Number(flags.limit) || 25, 1), 50));
      if (!users.length) return err('users: hasil kosong untuk ' + input);
      return ok({ query: clean(input), total: users.length, next: bookmark, users });
    }
  },

  user: {
    sampleInput: 'mcoonnation',
    run: async (input) => {
      const username = clean(input).replace(/^@/, '').replace(/^https?:\/\/(www\.)?pinterest\.[^/]+\//, '').replace(/\/.*$/, '');
      if (!username) return err('username kosong, contoh: mcoonnation');

      const rr = await resource('UserResource', '/' + username + '/', {
        username,
        field_set_key: 'profile'
      }, 'www/[username].js');

      const u = rr.data || {};
      if (!u.username) return err('user tidak ditemukan: ' + username);

      return ok({
        ...mapUser(u),
        about: clean(u.about),
        website: u.website_url || u.domain_url || '',
        pinCount: u.pin_count ?? null,
        videoPinCount: u.video_pin_count ?? null,
        boardCount: u.board_count ?? null,
        following: u.following_count ?? null,
        createdAt: u.created_at || ''
      });
    }
  }
};

module.exports = {
  actions,
  creator,
  source: src()
};

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js search <kata kunci> [--type image|video|all] [--limit 25] [--bookmark next]');
    console.log(' node scrape.js detail <url/id pin>');
    console.log(' node scrape.js download <url/id pin> [--output file]');
    console.log(' node scrape.js boards <kata kunci>');
    console.log(' node scrape.js users <kata kunci>');
    console.log(' node scrape.js user <username>');
    console.log(' node scrape.js test');
    return;
  }

  const fail = (e) => ({
    ok: false,
    status: 500,
    creator,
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

    return print({ ok: allOk, status: allOk ? 200 : 500, creator, source: src(), data });
  }

  print({
    ok: false,
    status: 400,
    creator,
    source: src(),
    data: { message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ') }
  });
}

if (require.main === module) main();
