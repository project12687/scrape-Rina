/**
ᘎ 𝗡𝗮𝗺𝗲 : SoundCloud
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://soundcloud(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H';
const BASE = 'https://soundcloud.com';
const API = 'https://api-v2.soundcloud.com';
const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9'
};

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (message) => ({
  ok: false,
  status: 500,
  creator,
  source,
  data: { message: String(message) }
});

let cachedClientId = '';

const clientId = async () => {
  if (cachedClientId) return cachedClientId;
  const home = await axios.get(BASE + '/', {
    headers: HEAD,
    timeout: 30000,
    validateStatus: () => true
  });
  const scripts = [...String(home.data).matchAll(
    /https:\/\/a-v2\.sndcdn\.com\/assets\/[^"]+\.js/g
  )].map((match) => match[0]);
  for (const script of scripts) {
    const js = await axios.get(script, {
      headers: HEAD,
      timeout: 30000,
      validateStatus: () => true
    });
    const match = String(js.data).match(/client_id:"([A-Za-z0-9]+)"/);
    if (match) {
      cachedClientId = match[1];
      return cachedClientId;
    }
  }
  throw new Error('client_id tidak ditemukan');
};

const apiGet = async (path, params) => {
  const response = await axios.get(API + path, {
    params: { ...params, client_id: await clientId() },
    headers: HEAD,
    timeout: 30000,
    validateStatus: () => true
  });
  if (response.status !== 200) throw new Error('HTTP ' + response.status);
  return response.data;
};

const mapTrack = (track) => ({
  id: track.id,
  title: track.title,
  artist: track.user ? track.user.username : '',
  duration: Math.round((track.duration || 0) / 1000),
  genre: track.genre || '',
  plays: track.playback_count || 0,
  likes: track.likes_count || 0,
  artwork: track.artwork_url || '',
  url: track.permalink_url
});

const resolveUrl = async (input) => {
  const url = String(input || '').trim();
  if (!url.includes('soundcloud.com/')) throw new Error('Isi URL SoundCloud');
  return apiGet('/resolve', { url });
};

const actions = {
  search: {
    sampleInput: 'avenged sevenfold',
    run: async (input) => {
      const keyword = String(input || '').trim();
      if (!keyword) return err('Isi kata kunci');
      const data = await apiGet('/search/tracks', { q: keyword, limit: 20 });
      const items = (data.collection || []).map(mapTrack);
      if (!items.length) return err('Hasil pencarian kosong');
      return ok({ keyword, total: items.length, items });
    }
  },

  users: {
    sampleInput: 'avenged sevenfold',
    run: async (input) => {
      const keyword = String(input || '').trim();
      if (!keyword) return err('Isi kata kunci');
      const data = await apiGet('/search/users', { q: keyword, limit: 20 });
      const items = (data.collection || []).map((user) => ({
        id: user.id,
        username: user.username,
        permalink: user.permalink,
        followers: user.followers_count || 0,
        tracks: user.track_count || 0,
        avatar: user.avatar_url || '',
        url: user.permalink_url
      }));
      if (!items.length) return err('User tidak ditemukan');
      return ok({ keyword, total: items.length, items });
    }
  },

  playlists: {
    sampleInput: 'avenged sevenfold',
    run: async (input) => {
      const keyword = String(input || '').trim();
      if (!keyword) return err('Isi kata kunci');
      const data = await apiGet('/search/playlists', { q: keyword, limit: 20 });
      const items = (data.collection || []).map((playlist) => ({
        id: playlist.id,
        title: playlist.title,
        artist: playlist.user ? playlist.user.username : '',
        tracks: playlist.track_count || 0,
        artwork: playlist.artwork_url || '',
        url: playlist.permalink_url
      }));
      if (!items.length) return err('Playlist tidak ditemukan');
      return ok({ keyword, total: items.length, items });
    }
  },

  user: {
    sampleInput: 'avengedsevenfold',
    run: async (input) => {
      const name = String(input || '').trim().replace(/^@/, '');
      if (!name) return err('Isi username');
      const user = await resolveUrl(BASE + '/' + name);
      const tracks = await apiGet('/users/' + user.id + '/tracks', { limit: 20 });
      return ok({
        id: user.id,
        username: user.username,
        permalink: user.permalink,
        description: user.description || '',
        followers: user.followers_count || 0,
        following: user.followings_count || 0,
        tracks: user.track_count || 0,
        avatar: user.avatar_url || '',
        url: user.permalink_url,
        latestTracks: (tracks.collection || []).map(mapTrack)
      });
    }
  },

  track: {
    sampleInput: 'https://soundcloud.com/avengedsevenfold/nightmare',
    run: async (input) => {
      const track = await resolveUrl(input);
      return ok({
        ...mapTrack(track),
        description: track.description || '',
        comments: track.comment_count || 0,
        reposts: track.reposts_count || 0,
        downloadable: Boolean(track.downloadable)
      });
    }
  },

  stream: {
    sampleInput: 'https://soundcloud.com/avengedsevenfold/nightmare',
    run: async (input) => {
      const track = await resolveUrl(input);
      const transcodings =
        (track.media && track.media.transcodings) || [];
      const progressive =
        transcodings.find(
          (item) => item.format && item.format.protocol === 'progressive'
        ) || transcodings[0];
      if (!progressive) return err('Stream tidak tersedia');
      const data = await apiGet(
        progressive.url.replace(API, ''),
        {}
      );
      if (!data.url) return err('URL stream kosong');
      return ok({
        title: track.title,
        artist: track.user ? track.user.username : '',
        duration: Math.round((track.duration || 0) / 1000),
        protocol: progressive.format.protocol,
        streamUrl: data.url,
        url: track.permalink_url
      });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);
  if (
    argv.length === 0 ||
    argv.includes('-h') ||
    argv.includes('--help')
  ) {
    console.log('Usage:');
    console.log(' node scrape.js search avenged sevenfold');
    console.log(' node scrape.js users avenged sevenfold');
    console.log(' node scrape.js playlists avenged sevenfold');
    console.log(' node scrape.js user avengedsevenfold');
    console.log(' node scrape.js track https://soundcloud.com/avengedsevenfold/nightmare');
    console.log(' node scrape.js stream https://soundcloud.com/avengedsevenfold/nightmare');
    console.log(' node scrape.js test');
    return;
  }
  const parseFlags = (arr) => {
    const flags = {};
    const pos = [];
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];
      if (a.startsWith('--')) {
        const key = a.slice(2);
        const next = arr[i + 1];
        if (next !== undefined && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else flags[key] = true;
      } else pos.push(a);
    }
    return { flags, pos };
  };
  const fail = (e) => ({
    ok: false,
    status: 500,
    creator,
    source,
    data: { message: String((e && e.message) || e) }
  });
  const getSample = async (name, cache) => {
    const a = actions[name];
    if (typeof a.sampleInput !== 'function') return a.sampleInput;
    for (const n of a.needs || []) {
      if (!cache[n]) {
        cache[n] = await actions[n]
          .run(await getSample(n, cache), {})
          .catch(fail);
      }
    }
    return a.sampleInput(cache);
  };
  const actionName =
    argv[0] && !argv[0].startsWith('--') ? argv[0] : null;
  const rest = actionName ? argv.slice(1) : argv;
  const { flags, pos } = parseFlags(rest);
  if (actionName && actions[actionName]) {
    const input = pos.length
      ? pos.join(' ')
      : await getSample(actionName, {}).catch(() => '');
    const result = await actions[actionName]
      .run(input, flags)
      .catch(fail);
    console.log(JSON.stringify(result, null, 2));
  } else if (actionName === 'test') {
    const cache = {};
    let allOk = true;
    for (const name of Object.keys(actions)) {
      if (!cache[name]) {
        try {
          const input = await getSample(name, cache);
          cache[name] = await actions[name].run(input, {});
        } catch (e) {
          cache[name] = fail(e);
        }
      }
    }
    const data = {};
    for (const name of Object.keys(actions)) {
      const r = cache[name];
      if (!r || r.ok !== true) {
        allOk = false;
        data[name] = {
          message: (r && r.data && r.data.message) || 'gagal'
        };
      } else data[name] = r.data;
    }
    const allowEmpty = Object.keys(actions).filter(
      (n) => actions[n].allowEmpty
    );
    const out = {
      ok: allOk,
      status: allOk ? 200 : 500,
      creator,
      source,
      data
    };
    if (allowEmpty.length) out.allowEmpty = allowEmpty;
    console.log(JSON.stringify(out, null, 2));
  } else {
    console.log(
      JSON.stringify(
        {
          ok: false,
          status: 400,
          creator,
          source,
          data: {
            message:
              'Action tidak dikenal: ' +
              argv[0] +
              '. Pilihan: ' +
              Object.keys(actions).join(', ')
          }
        },
        null,
        2
      )
    );
  }
}

if (require.main === module) main();
