/**
ᘎ 𝗡𝗮𝗺𝗲 : Douyin Search
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://so(.)douyin(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _a7 = ['aTAg', 'VXY+'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://so.douyin.com';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'zh-CN,zh;q=0.9,id;q=0.8',
  referer: BASE + '/'
};

const FEATURE = 'search,suggest,detail,download,comments,profile,hot';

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

let cookieCache = '';

async function sessionCookie() {
  _v();

  if (cookieCache) return cookieCache;

  const jar = {};

  const collect = (res) => {
    for (const line of [].concat(res.headers['set-cookie'] || [])) {
      const pair = String(line).split(';')[0];
      const at = pair.indexOf('=');
      if (at > 0) jar[pair.slice(0, at).trim()] = pair.slice(at + 1).trim();
    }
  };

  const reg = await request({
    method: 'post',
    url: 'https://ttwid.bytedance.com/ttwid/union/register/',
    data: { aid: 581610, service: 'so.douyin.com', unionHost: 'https://ttwid.bytedance.com', union: true, needFid: true, fid: '' },
    headers: { ...HEAD, 'content-type': 'application/json' }
  });

  collect(reg);

  const redirect = reg.data && reg.data.redirect_url;
  if (!redirect) throw new Error('ttwid: register gagal HTTP ' + reg.status);

  const cb = await request({
    url: redirect,
    headers: { ...HEAD, cookie: Object.entries(jar).map(([k, v]) => k + '=' + v).join('; ') }
  });

  collect(cb);

  if (!jar.ttwid) throw new Error('ttwid: cookie tidak didapat');

  cookieCache = Object.entries(jar).map(([k, v]) => k + '=' + v).join('; ');
  return cookieCache;
}

function baseParams(keyword, flags = {}) {
  return {
    aid: '581610',
    device_platform: 'webapp',
    offset: String(Math.max(Number(flags.offset) || 0, 0)),
    count: String(Math.min(Math.max(Number(flags.limit) || 10, 1), 20)),
    search_source: 'normal_search',
    need_filter_settings: '1',
    app_version: '290000',
    version_code: '290000',
    version_name: '29.0.0',
    location_access: '0',
    appTheme: 'light',
    webapp_platform: 'android',
    webapp_platform_version: '10.0.0',
    keyword
  };
}

async function api(path, params, keyword, host, referer) {
  const cookie = await sessionCookie();
  const r = await request({
    url: (host || BASE) + path,
    params,
    headers: {
      ...HEAD,
      cookie,
      referer: referer || BASE + '/s?keyword=' + encodeURIComponent(keyword || '')
    }
  });

  if (r.status !== 200) throw new Error(path + ': HTTP ' + r.status);
  if (!r.data || typeof r.data !== 'object') throw new Error(path + ': response bukan JSON');

  const nil = r.data.business_config && r.data.business_config.search_nil_info;
  if (nil && nil.search_nil_type) {
    throw new Error('search: kena ' + nil.search_nil_type + ' dari Douyin, coba lagi nanti');
  }

  return r.data;
}

const firstUrl = (x) => (x && Array.isArray(x.url_list) && x.url_list[0]) || '';

function mapAuthor(a) {
  if (!a) return null;

  const out = {
    uid: a.uid || '',
    username: a.unique_id || a.short_id || '',
    nickname: a.nickname || '',
    secUid: a.sec_uid || '',
    avatar: firstUrl(a.avatar_thumb) || firstUrl(a.avatar_medium) || firstUrl(a.avatar_large),
    url: a.sec_uid ? 'https://www.douyin.com/user/' + a.sec_uid : ''
  };

  if (a.signature) out.signature = a.signature;
  if (a.follower_count) out.followers = a.follower_count;
  if (a.following_count) out.following = a.following_count;
  if (a.aweme_count) out.totalVideo = a.aweme_count;
  if (a.total_favorited) out.totalLikes = a.total_favorited;

  return out;
}

function mapAweme(ai) {
  const v = ai.video || {};
  const st = ai.statistics || {};
  const qualities = (v.bit_rate || [])
    .map((b) => ({
      quality: b.gear_name || '',
      bitrate: b.bit_rate || 0,
      url: firstUrl(b.play_addr)
    }))
    .filter((x) => x.url)
    .sort((a, b) => b.bitrate - a.bitrate);

  const images = (ai.images || ai.image_list || [])
    .map((x) => firstUrl(x) || firstUrl(x && x.url_list ? x : null) || (x && x.url_list && x.url_list[0]) || '')
    .filter(Boolean);

  const out = {
    id: ai.aweme_id || '',
    desc: ai.desc || '',
    url: 'https://www.douyin.com/video/' + ai.aweme_id,
    createdAt: ai.create_time ? new Date(ai.create_time * 1000).toISOString() : '',
    durationMs: v.duration || ai.duration || 0,
    width: v.width || 0,
    height: v.height || 0,
    cover: firstUrl(v.cover) || firstUrl(v.origin_cover),
    videoUrl: firstUrl(v.play_addr_h264) || firstUrl(v.play_addr) || (qualities[0] && qualities[0].url) || '',
    qualities,
    author: mapAuthor(ai.author),
    stats: {
      likes: st.digg_count || 0,
      comments: st.comment_count || 0,
      shares: st.share_count || 0,
      collects: st.collect_count || 0
    },
    music: ai.music ? {
      id: String(ai.music.id || ''),
      title: ai.music.title || '',
      author: ai.music.author || '',
      url: firstUrl(ai.music.play_url)
    } : null
  };

  if (images.length) out.images = images;
  return out;
}

function cardsAweme(data) {
  const items = [];

  for (const card of data.business_data || []) {
    const d = card.data || {};
    let ai = d.aweme_info;

    if (!ai && d.raw_data) {
      try {
        ai = (JSON.parse(d.raw_data) || {}).aweme_info;
      } catch (e) {}
    }

    if (ai && ai.aweme_id && !items.some((x) => x.id === ai.aweme_id)) items.push(mapAweme(ai));
  }

  return items;
}

function parseStream(text) {
  const frames = String(text).split(/\r\n[0-9a-f]+\r\n/i);
  const items = [];
  let config = null;

  for (const frame of frames) {
    const body = frame.replace(/^[0-9a-f]+\r\n/i, '').trim();
    if (!body.startsWith('{')) continue;

    try {
      const json = JSON.parse(body);
      if (json.business_config) config = json.business_config;
      for (const item of cardsAweme(json)) {
        if (!items.some((x) => x.id === item.id)) items.push(item);
      }
    } catch (e) {}
  }

  return { items, config };
}

async function searchVideo(keyword, flags) {
  const cookie = await sessionCookie();
  const params = {
    ...baseParams(keyword, flags),
    count: String(Math.min(Math.max(Number(flags.limit) || 20, 1), 20)),
    video_tab_waterfall: 'true'
  };

  if (flags['search-id']) {
    params.search_id = flags['search-id'];
    params.search_request_id = flags['search-id'];
    params.cursor = params.offset;
  }

  const r = await request({
    url: BASE + '/aweme/v2/search/msite/item/stream/',
    params,
    responseType: 'text',
    headers: { ...HEAD, cookie, referer: BASE + '/s?keyword=' + encodeURIComponent(keyword) + '&pd=video' }
  });

  if (r.status !== 200 || typeof r.data !== 'string') throw new Error('search video: HTTP ' + r.status);

  const { items, config } = parseStream(r.data);
  return { items, config };
}

async function fetchSearch(keyword, flags = {}) {
  _v();

  const type = String(flags.type || 'general').toLowerCase();
  if (!['general', 'video', 'user', 'image'].includes(type)) {
    throw new Error('type tidak dikenal, pilihan: general, video, user, image');
  }

  const limit = Math.min(Math.max(Number(flags.limit) || 10, 1), 20);
  let items = [];
  let config = null;

  if (type === 'video') {
    const got = await searchVideo(keyword, flags);
    items = got.items;
    config = got.config;
  } else {
    const paths = {
      general: '/aweme/v2/search/msite/general/search/single/',
      user: '/aweme/v2/search/msite/discover/single/',
      image: '/aweme/v2/search/msite/pic/'
    };
    const params = baseParams(keyword, flags);
    if (type === 'user') params.type = '1';
    if (flags['search-id']) {
      params.search_id = flags['search-id'];
      params.search_request_id = flags['search-id'];
      params.cursor = params.offset;
    }

    const data = await api(paths[type], params, keyword);
    config = data.business_config || null;

    if (type === 'general') {
      items = cardsAweme(data);
    } else if (type === 'user') {
      for (const card of data.business_data || []) {
        const raw = card.data && card.data.raw_data;
        if (!raw) continue;
        try {
          const user = mapAuthor((JSON.parse(raw) || {}).user_info);
          if (user && user.uid) items.push(user);
        } catch (e) {}
      }
    } else {
      for (const card of data.business_data || []) {
        const g = card.data && card.data.gallery_summary;
        if (!g) continue;
        items.push({
          id: g.id || '',
          title: g.title || '',
          image: g.image_url || '',
          thumb: g.thumb_url || '',
          downloadUrl: g.download_url || g.original_image_url || '',
          originalUrl: g.original_image_url || '',
          pageUrl: g.original_page_url || '',
          width: g.width || 0,
          height: g.height || 0
        });
      }
    }
  }

  items = items.slice(0, limit);
  if (!items.length) throw new Error('search: hasil kosong untuk "' + keyword + '"');

  const nextPage = (config && config.next_page) || {};
  const out = { query: keyword, type, total: items.length, items };

  if (config && (config.has_more === 1 || config.has_more === true)) {
    out.next = {
      offset: nextPage.cursor || (Number(flags.offset) || 0) + items.length,
      searchId: nextPage.search_id || ''
    };
  }

  return out;
}

function parseAwemeId(input) {
  const text = String(input || '').trim();
  if (/^\d{10,}$/.test(text)) return text;

  const m = text.match(/(?:video|note|share\/video)\/(\d{10,})/) || text.match(/aweme_id=(\d{10,})/);
  return m ? m[1] : '';
}

async function resolveAwemeId(input) {
  let id = parseAwemeId(input);

  if (!id && /^https?:\/\//i.test(String(input))) {
    const r = await request({ url: String(input).trim(), maxRedirects: 5 });
    id = parseAwemeId(String(r.request && r.request.res && r.request.res.responseUrl || ''))
      || parseAwemeId(typeof r.data === 'string' ? r.data.slice(0, 200000) : '');
  }

  if (!id) throw new Error('id/link video Douyin tidak valid, contoh: 7707371477645277682');
  return id;
}

async function fetchDetail(input) {
  _v();

  const id = await resolveAwemeId(input);

  const data = await api('/aweme/v1/web/multi/aweme/detail/', {
    aweme_ids: '[' + id + ']',
    request_source: '450'
  }, '');

  const ai = (data.aweme_details || [])[0];
  if (!ai) throw new Error('detail: video tidak ditemukan: ' + id);

  return mapAweme(ai);
}

function mapComment(c) {
  const out = {
    id: c.cid || '',
    text: c.text || '',
    likes: c.digg_count || 0,
    replies: c.reply_comment_total || 0,
    createdAt: c.create_time ? new Date(c.create_time * 1000).toISOString() : '',
    author: mapAuthor(c.user)
  };

  if (c.reply_id && c.reply_id !== '0') out.replyTo = c.reply_id;
  if (c.is_author_digged) out.likedByAuthor = true;
  const images = (c.image_list || []).map((x) => firstUrl(x)).filter(Boolean);
  if (images.length) out.images = images;

  return out;
}

async function fetchComments(input, flags = {}) {
  _v();

  const id = await resolveAwemeId(input);
  const commentId = String(flags.replies || flags['comment-id'] || '').trim();
  const cursor = Math.max(Number(flags.cursor) || 0, 0);
  const limit = Math.min(Math.max(Number(flags.limit) || 20, 1), 50);

  if (commentId && !/^\d{10,}$/.test(commentId)) {
    throw new Error('id komentar tidak valid, ambil dari field id hasil comments');
  }

  const data = commentId
    ? await api('/aweme/v1/web/comment/list/reply/', {
      item_id: id,
      comment_id: commentId,
      cursor,
      count: limit,
      item_type: 0
    }, '')
    : await api('/aweme/v1/web/comment/list/', {
      aweme_id: id,
      cursor,
      count: limit,
      item_type: 0
    }, '');

  const items = (data.comments || []).map(mapComment).filter((x) => x.id);
  if (!items.length) throw new Error('comments: hasil kosong untuk video ' + id);

  const out = {
    videoId: id,
    url: 'https://www.douyin.com/video/' + id,
    total: data.total || items.length,
    ditampilkan: items.length,
    items
  };

  if (commentId) out.commentId = commentId;
  if (data.has_more === 1 || data.has_more === true) out.nextCursor = data.cursor;

  return out;
}

function parseSecUid(input) {
  const text = String(input || '').trim();
  const m = text.match(/\/user\/([A-Za-z0-9_-]{10,})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{20,}$/.test(text) ? text : '';
}

async function fetchProfile(input) {
  _v();

  const secUid = parseSecUid(input);
  if (!secUid) {
    throw new Error('secUid/link profil tidak valid, ambil secUid dari hasil search/detail, contoh: https://www.douyin.com/user/MS4wLjABAAAA...');
  }

  const data = await api('/aweme/v1/web/user/profile/other/', {
    sec_user_id: secUid
  }, '', 'https://www.douyin.com', 'https://www.douyin.com/user/' + secUid);

  const u = data.user;
  if (!u || !u.nickname) throw new Error('profile: user tidak ditemukan: ' + secUid);

  const out = {
    ...mapAuthor(u),
    avatar: firstUrl(u.avatar_medium) || firstUrl(u.avatar_thumb) || firstUrl(u.avatar_larger),
    cover: firstUrl(u.cover_url),
    favoriting: u.favoriting_count || 0
  };

  const verified = u.custom_verify || u.enterprise_verify_reason;
  if (verified) out.verified = verified;
  const location = [u.city, u.province, u.country].filter(Boolean).join(', ');
  if (location) out.location = location;

  return out;
}

async function fetchHot(flags = {}) {
  _v();

  const limit = Math.min(Math.max(Number(flags.limit) || 20, 1), 50);
  const data = await api('/aweme/v1/web/hot/search/list/', {
    detail_list: 1,
    source: 6,
    board_type: 0
  }, '', 'https://www.douyin.com', 'https://www.douyin.com/');

  const list = (data.data && data.data.word_list) || [];
  const items = list.slice(0, limit).map((x, i) => ({
    rank: x.position || i + 1,
    keyword: x.word || '',
    hotValue: x.hot_value || 0,
    label: x.label || 0,
    videoCount: x.video_count || 0,
    cover: firstUrl(x.word_cover),
    url: BASE + '/s?keyword=' + encodeURIComponent(x.word || '')
  })).filter((x) => x.keyword);

  if (!items.length) throw new Error('hot: hasil kosong');

  return {
    updatedAt: (data.data && data.data.active_time) || '',
    total: list.length,
    ditampilkan: items.length,
    items
  };
}

const _c9 = ['XD8=', 3901767597];

const actions = {
  search: {
    sampleInput: '猫',
    run: async (input, flags = {}) => {
      if (!input) return err('kata kunci kosong, contoh: 猫');
      return ok(await fetchSearch(String(input).trim(), flags));
    }
  },

  suggest: {
    sampleInput: '猫',
    run: async (input) => {
      if (!input) return err('kata kunci kosong, contoh: 猫');

      const keyword = String(input).trim();
      const data = await api('/aweme/v1/m_web/search/sug/', {
        keyword,
        source: 'm_general',
        aid: '581610',
        app_name: 'aweme',
        device_brand: '',
        in_tfs: ''
      }, keyword);

      const items = (data.sug_list || [])
        .map((x) => ({ keyword: x.content || '', url: BASE + '/s?keyword=' + encodeURIComponent(x.content || '') }))
        .filter((x) => x.keyword);

      if (!items.length) return err('suggest: saran kosong untuk "' + keyword + '"');
      return ok({ query: keyword, total: items.length, items });
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].id,
    run: async (input) => {
      if (!input) return err('id/link video kosong, contoh: 7707371477645277682');
      return ok(await fetchDetail(input));
    }
  },

  download: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].id,
    run: async (input) => {
      if (!input) return err('id/link video kosong, contoh: 7707371477645277682');

      const d = await fetchDetail(input);
      if (!d.videoUrl && !(d.images && d.images.length)) return err('download: link media kosong');

      return ok({
        id: d.id,
        desc: d.desc,
        url: d.url,
        cover: d.cover,
        durationMs: d.durationMs,
        videoUrl: d.videoUrl,
        qualities: d.qualities,
        images: d.images || [],
        music: d.music,
        note: 'videoUrl dari play_addr Douyin (tanpa parameter watermark), link bertanda tangan dan bisa kedaluwarsa.'
      });
    }
  },

  comments: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].id,
    run: async (input, flags = {}) => {
      if (!input) return err('id/link video kosong, contoh: 7707371477645277682');
      return ok(await fetchComments(input, flags));
    }
  },

  profile: {
    needs: ['detail'],
    sampleInput: (c) => c.detail.data.author.secUid,
    run: async (input) => {
      if (!input) return err('secUid/link profil kosong, ambil secUid dari hasil search/detail');
      return ok(await fetchProfile(input));
    }
  },

  hot: {
    sampleInput: '1',
    run: async (input, flags = {}) => ok(await fetchHot(flags))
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
    console.log(' node scrape.js search <kata kunci> [--type general|video|user|image] [--limit 10] [--offset 0] [--search-id ID]');
    console.log(' node scrape.js suggest <kata kunci>');
    console.log(' node scrape.js detail <id/link video>');
    console.log(' node scrape.js download <id/link video>');
    console.log(' node scrape.js comments <id/link video> [--limit 20] [--cursor 0] [--replies <id komentar>]');
    console.log(' node scrape.js profile <secUid/link profil>');
    console.log(' node scrape.js hot [--limit 20]');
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
