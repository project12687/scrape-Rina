/**
ᘎ 𝗡𝗮𝗺𝗲 : Kick Stalker
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://kick(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://kick.com';
const HEAD = {
  'user-agent': 'Mozilla/5.0',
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

const slugOf = (input) => String(input || '').trim()
  .replace(/^@/, '')
  .replace(/^https?:\/\/(www\.)?kick\.com\//i, '')
  .split(/[/?#]/)[0]
  .toLowerCase();

const api = async (path) => {
  const r = await request({ url: BASE + path });
  if (r.status !== 200) throw new Error(path + ': HTTP ' + r.status);
  return r.data;
};

const mapVideo = (v) => ({
  id: v.id,
  title: v.session_title || '',
  slug: v.slug || '',
  isLive: Boolean(v.is_live),
  startTime: v.start_time || '',
  duration: v.duration || 0,
  language: v.language || '',
  isMature: Boolean(v.is_mature),
  views: v.views || 0,
  viewerCount: v.viewer_count || 0,
  thumbnail: v.thumbnail && v.thumbnail.src ? v.thumbnail.src : '',
  categories: (v.categories || []).map((c) => c.name),
  url: BASE + '/video/' + v.slug
});

const mapChannel = (c) => ({
  id: c.id,
  userId: c.user_id,
  username: c.user ? c.user.username : c.slug,
  slug: c.slug,
  bio: c.user ? c.user.bio || '' : '',
  profilePic: c.user ? c.user.profile_pic || c.user.profilepic || '' : '',
  followers: c.followers_count || 0,
  verified: Boolean(c.verified),
  isBanned: Boolean(c.is_banned),
  isAffiliate: Boolean(c.is_affiliate),
  vodEnabled: Boolean(c.vod_enabled),
  subscriptionEnabled: Boolean(c.subscription_enabled),
  socials: c.user ? {
    instagram: c.user.instagram || '',
    twitter: c.user.twitter || '',
    youtube: c.user.youtube || '',
    discord: c.user.discord || '',
    tiktok: c.user.tiktok || '',
    facebook: c.user.facebook || ''
  } : {},
  recentCategories: (c.recent_categories || []).map((x) => x.name),
  isLive: Boolean(c.livestream),
  livestream: c.livestream ? mapVideo(c.livestream) : null,
  chatroom: c.chatroom || null,
  url: BASE + '/' + c.slug
});

const actions = {
  stalker: {
    sampleInput: 'xqc',
    run: async (input) => {
      const slug = slugOf(input);
      if (!slug) return err('username kosong');

      const [channel, videos, clips] = await Promise.all([
        api('/api/v2/channels/' + slug),
        api('/api/v2/channels/' + slug + '/videos').catch(() => []),
        api('/api/v2/channels/' + slug + '/clips').catch(() => ({ clips: [] }))
      ]);

      if (!channel || !channel.id) return err('stalker: channel tidak ditemukan');

      return ok({
        ...mapChannel(channel),
        videos: (Array.isArray(videos) ? videos : []).slice(0, 10).map(mapVideo),
        clips: clips.clips || []
      });
    }
  },

  search: {
    sampleInput: 'xqc',
    run: async (input) => {
      const keyword = String(input || '').trim();
      if (!keyword) return err('kata kunci kosong');

      const data = await api('/api/search?searched_word=' + encodeURIComponent(keyword));
      const channels = (data.channels || []).map(mapChannel);

      if (!channels.length) return err('search: hasil kosong untuk ' + keyword);

      return ok({
        keyword,
        total: channels.length,
        channels,
        categories: data.categories || [],
        livestreams: (Array.isArray(data.livestreams) ? data.livestreams : []).map(mapVideo)
      });
    }
  },

  videos: {
    sampleInput: 'xqc',
    run: async (input) => {
      const slug = slugOf(input);
      if (!slug) return err('username kosong');

      const data = await api('/api/v2/channels/' + slug + '/videos');
      const items = (Array.isArray(data) ? data : []).map(mapVideo);

      if (!items.length) return err('videos: hasil kosong untuk ' + slug);

      return ok({ username: slug, total: items.length, items });
    }
  },

  clips: {
    sampleInput: 'xqc',
    allowEmpty: true,
    run: async (input) => {
      const slug = slugOf(input);
      if (!slug) return err('username kosong');

      const data = await api('/api/v2/channels/' + slug + '/clips');
      const items = data.clips || [];

      return ok({
        username: slug,
        total: items.length,
        items,
        nextCursor: data.nextCursor || '',
        note: items.length ? '' : 'Channel ini tidak punya clips publik.'
      });
    }
  },

  livestreams: {
    sampleInput: 'en',
    run: async (input) => {
      const lang = String(input || 'en').trim() || 'en';
      const data = await api('/stream/livestreams/' + encodeURIComponent(lang));
      const items = (data.data || []).map((v) => ({
        ...mapVideo(v),
        username: v.channel ? v.channel.slug : '',
        url: v.channel ? BASE + '/' + v.channel.slug : ''
      }));

      if (!items.length) return err('livestreams: hasil kosong');

      return ok({ language: lang, total: items.length, items });
    }
  },

  categories: {
    sampleInput: 'categories',
    run: async () => {
      const data = await api('/api/v1/categories');
      const items = (Array.isArray(data) ? data : []).map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon || ''
      }));

      if (!items.length) return err('categories: hasil kosong');

      return ok({ total: items.length, items });
    }
  },

  livestream: {
    sampleInput: 'xqc',
    allowEmpty: true,
    run: async (input) => {
      const slug = slugOf(input);
      if (!slug) return err('username kosong');

      const data = await api('/api/v2/channels/' + slug + '/livestream');

      if (!data.data) {
        return ok({
          username: slug,
          isLive: false,
          livestream: null,
          note: 'Channel sedang offline.'
        });
      }

      return ok({
        username: slug,
        isLive: true,
        livestream: mapVideo(data.data)
      });
    }
  },

  chatroom: {
    sampleInput: 'xqc',
    run: async (input) => {
      const slug = slugOf(input);
      if (!slug) return err('username kosong');

      const channel = await api('/api/v2/channels/' + slug);
      if (!channel || !channel.chatroom) return err('chatroom: tidak ditemukan untuk ' + slug);

      return ok({
        username: slug,
        chatroom: channel.chatroom,
        url: BASE + '/' + slug
      });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js stalker xqc');
    console.log(' node scrape.js search xqc');
    console.log(' node scrape.js videos xqc');
    console.log(' node scrape.js clips xqc');
    console.log(' node scrape.js livestreams en');
    console.log(' node scrape.js categories');
    console.log(' node scrape.js livestream xqc');
    console.log(' node scrape.js chatroom xqc');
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
