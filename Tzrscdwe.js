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
  )].map((match) => match[0]).reverse();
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
  artwork: track.artwork_url || (track.user ? track.user.avatar_url : '') || '',
  url: track.permalink_url
});

const mapUser = (user) => ({
  id: user.id,
  username: user.username,
  permalink: user.permalink,
  followers: user.followers_count || 0,
  following: user.followings_count || 0,
  tracks: user.track_count || 0,
  avatar: user.avatar_url || '',
  url: user.permalink_url
});

const mapPlaylist = (playlist) => ({
  id: playlist.id,
  title: playlist.title,
  artist: playlist.user ? playlist.user.username : '',
  tracks: playlist.track_count || 0,
  isAlbum: Boolean(playlist.is_album),
  artwork: playlist.artwork_url || (playlist.user ? playlist.user.avatar_url : '') || '',
  url: playlist.permalink_url
});

const mapComment = (comment) => ({
  id: comment.id,
  body: comment.body,
  user: comment.user ? comment.user.username : '',
  timestamp: Math.round((comment.timestamp || 0) / 1000),
  createdAt: comment.created_at,
  trackId: comment.track_id
});

const resolveUrl = async (input) => {
  const url = String(input || '').trim();
  if (!url.includes('soundcloud.com/')) throw new Error('Isi URL SoundCloud');
  return apiGet('/resolve', { url });
};

const resolveUser = async (input) => {
  const name = String(input || '').trim().replace(/^@/, '');
  if (!name) throw new Error('Isi username');
  if (name.includes('soundcloud.com/')) return resolveUrl(name);
  return resolveUrl(BASE + '/' + name);
};

const userCollection = async (input, path, mapper, emptyMessage) => {
  const user = await resolveUser(input);
  const data = await apiGet('/users/' + user.id + path, {
    limit: 20,
    linked_partitioning: 1
  });
  const items = (data.collection || []).map(mapper).filter(Boolean);
  if (!items.length) return err(emptyMessage);
  return ok({ username: user.username, total: items.length, items });
};

const trackCollection = async (input, path, mapper, params, emptyMessage) => {
  const track = await resolveUrl(input);
  const data = await apiGet('/tracks/' + track.id + path, {
    limit: 20,
    ...params
  });
  const items = (data.collection || []).map(mapper).filter(Boolean);
  if (!items.length) return err(emptyMessage);
  return ok({ title: track.title, total: items.length, items });
};

const searchCollection = async (input, path, mapper, emptyMessage) => {
  const keyword = String(input || '').trim();
  if (!keyword) return err('Isi kata kunci');
  const data = await apiGet(path, { q: keyword, limit: 20 });
  const items = (data.collection || []).map(mapper);
  if (!items.length) return err(emptyMessage);
  return ok({
    keyword,
    total: items.length,
    totalResults: data.total_results || items.length,
    items
  });
};

const streamData = async (input) => {
  const track = await resolveUrl(input);
  const transcodings = (track.media && track.media.transcodings) || [];
  const usable = transcodings.filter(
    (item) => item.format && item.format.protocol === 'hls'
  );
  const chosen =
    usable.find((item) => item.preset === 'aac_160k') || usable[0];
  if (!chosen) {
    throw new Error(
      'Stream polos tidak tersedia, track ini cuma encrypted HLS'
    );
  }
  const data = await apiGet(chosen.url.replace(API, ''), {
    track_authorization: track.track_authorization || ''
  });
  if (!data.url) throw new Error('URL stream kosong');
  return { track, chosen, url: data.url };
};

const actions = {
  home: {
    sampleInput: 'home',
    run: async () => {
      const data = await apiGet('/mixed-selections', { limit: 6 });
      const sections = (data.collection || []).map((section) => ({
        title: section.title,
        items: ((section.items && section.items.collection) || []).map(
          (item) => ({
            id: item.id,
            title: item.title,
            kind: item.kind,
            tracks: item.track_count || 0,
            artwork: item.artwork_url || '',
            url: item.permalink_url || ''
          })
        )
      })).filter((section) => section.items.length);
      if (!sections.length) return err('Home kosong');
      return ok({ total: sections.length, sections });
    }
  },

  search: {
    sampleInput: 'avenged sevenfold',
    run: async (input) =>
      searchCollection(input, '/search/tracks', mapTrack, 'Hasil pencarian kosong')
  },

  users: {
    sampleInput: 'avenged sevenfold',
    run: async (input) =>
      searchCollection(input, '/search/users', mapUser, 'User tidak ditemukan')
  },

  playlists: {
    sampleInput: 'avenged sevenfold',
    run: async (input) =>
      searchCollection(input, '/search/playlists', mapPlaylist, 'Playlist tidak ditemukan')
  },

  albums: {
    sampleInput: 'avenged sevenfold',
    run: async (input) =>
      searchCollection(input, '/search/albums', mapPlaylist, 'Album tidak ditemukan')
  },

  user: {
    sampleInput: 'avengedsevenfold',
    run: async (input) => {
      const user = await resolveUser(input);
      const tracks = await apiGet('/users/' + user.id + '/tracks', { limit: 20 });
      return ok({
        ...mapUser(user),
        description: user.description || '',
        latestTracks: (tracks.collection || []).map(mapTrack)
      });
    }
  },

  stalker: {
    sampleInput: 'avengedsevenfold',
    run: async (input) => {
      const user = await resolveUser(input);
      const get = async (path, mapper) => {
        const data = await apiGet('/users/' + user.id + path, {
          limit: 20,
          linked_partitioning: 1
        });
        return (data.collection || []).map(mapper).filter(Boolean);
      };
      const tracksData = await apiGet('/users/' + user.id + '/tracks', { limit: 20 });
      const [playlists, albums, likes, followers, following, comments] =
        await Promise.all([
          get('/playlists', mapPlaylist),
          get('/albums', mapPlaylist),
          get('/likes', (item) => (item.track ? mapTrack(item.track) : null)),
          get('/followers', mapUser),
          get('/followings', mapUser),
          get('/comments', mapComment)
        ]);
      return ok({
        ...mapUser(user),
        description: user.description || '',
        latestTracks: (tracksData.collection || []).map(mapTrack),
        playlists,
        albums,
        likes,
        followersList: followers,
        followingList: following,
        comments
      });
    }
  },

  userplaylists: {
    sampleInput: 'avengedsevenfold',
    run: async (input) =>
      userCollection(input, '/playlists', mapPlaylist, 'Playlist user kosong')
  },

  useralbums: {
    sampleInput: 'avengedsevenfold',
    run: async (input) =>
      userCollection(input, '/albums', mapPlaylist, 'Album user kosong')
  },

  likes: {
    sampleInput: 'forss',
    run: async (input) =>
      userCollection(
        input,
        '/likes',
        (item) => (item.track ? mapTrack(item.track) : null),
        'Likes user kosong'
      )
  },

  followers: {
    sampleInput: 'avengedsevenfold',
    run: async (input) =>
      userCollection(input, '/followers', mapUser, 'Followers kosong')
  },

  following: {
    sampleInput: 'avengedsevenfold',
    run: async (input) =>
      userCollection(input, '/followings', mapUser, 'Following kosong')
  },

  usercomments: {
    sampleInput: 'forss',
    run: async (input) =>
      userCollection(input, '/comments', mapComment, 'Komentar user kosong')
  },

  playlist: {
    sampleInput: 'https://soundcloud.com/avengedsevenfold/sets/statica',
    run: async (input) => {
      const resolved = await resolveUrl(input);
      const playlist = await apiGet('/playlists/' + resolved.id, {
        representation: 'full'
      });
      const stubs = (playlist.tracks || []).slice(0, 100);
      const full = stubs.filter((track) => track.title);
      const missing = stubs.filter((track) => !track.title).map((t) => t.id);
      const hydrated = [...full];
      for (let i = 0; i < missing.length; i += 50) {
        const batch = await apiGet('/tracks', {
          ids: missing.slice(i, i + 50).join(',')
        });
        hydrated.push(...(Array.isArray(batch) ? batch : batch.collection || []));
      }
      const order = new Map(stubs.map((track, index) => [track.id, index]));
      const items = hydrated
        .sort((a, b) => order.get(a.id) - order.get(b.id))
        .map(mapTrack);
      if (!items.length) return err('Playlist kosong');
      return ok({
        ...mapPlaylist(playlist),
        totalTracks: playlist.track_count || items.length,
        shownTracks: items.length,
        items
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

  comments: {
    sampleInput: 'https://soundcloud.com/avengedsevenfold/nightmare',
    run: async (input) =>
      trackCollection(
        input,
        '/comments',
        mapComment,
        { threaded: 1, linked_partitioning: 1 },
        'Komentar kosong'
      )
  },

  related: {
    sampleInput: 'https://soundcloud.com/avengedsevenfold/nightmare',
    run: async (input) =>
      trackCollection(input, '/related', mapTrack, {}, 'Related kosong')
  },

  likers: {
    sampleInput: 'https://soundcloud.com/avengedsevenfold/nightmare',
    run: async (input) =>
      trackCollection(
        input,
        '/likers',
        mapUser,
        { linked_partitioning: 1 },
        'Likers kosong'
      )
  },

  reposters: {
    sampleInput: 'https://soundcloud.com/avengedsevenfold/nightmare',
    run: async (input) =>
      trackCollection(
        input,
        '/reposters',
        mapUser,
        { linked_partitioning: 1 },
        'Reposters kosong'
      )
  },

  station: {
    sampleInput: 'https://soundcloud.com/avengedsevenfold/nightmare',
    run: async (input) => {
      const track = await resolveUrl(input);
      const data = await apiGet(
        '/stations/soundcloud:track-stations:' + track.id + '/tracks',
        { limit: 20 }
      );
      const items = (data.collection || [])
        .filter((item) => item.title)
        .map(mapTrack)
        .slice(0, 20);
      if (!items.length) return err('Station kosong');
      return ok({ title: track.title, total: items.length, items });
    }
  },

  stream: {
    sampleInput: 'https://soundcloud.com/forss/flickermood',
    run: async (input) => {
      const { track, chosen, url } = await streamData(input);
      return ok({
        title: track.title,
        artist: track.user ? track.user.username : '',
        duration: Math.round((track.duration || 0) / 1000),
        protocol: chosen.format.protocol,
        preset: chosen.preset,
        streamUrl: url,
        url: track.permalink_url
      });
    }
  },

  download: {
    sampleInput: 'https://soundcloud.com/forss/flickermood',
    run: async (input) => {
      const { track, chosen, url } = await streamData(input);
      return ok({
        title: track.title,
        artist: track.user ? track.user.username : '',
        duration: Math.round((track.duration || 0) / 1000),
        format: 'm3u8',
        preset: chosen.preset,
        downloadUrl: url,
        note: 'URL HLS m3u8, unduh pakai ffmpeg atau yt-dlp',
        url: track.permalink_url
      });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js home');
    console.log(' node scrape.js search avenged sevenfold');
    console.log(' node scrape.js users avenged sevenfold');
    console.log(' node scrape.js playlists avenged sevenfold');
    console.log(' node scrape.js albums avenged sevenfold');
    console.log(' node scrape.js user avengedsevenfold');
    console.log(' node scrape.js stalker avengedsevenfold');
    console.log(' node scrape.js userplaylists avengedsevenfold');
    console.log(' node scrape.js useralbums avengedsevenfold');
    console.log(' node scrape.js likes forss');
    console.log(' node scrape.js followers avengedsevenfold');
    console.log(' node scrape.js following avengedsevenfold');
    console.log(' node scrape.js usercomments forss');
    console.log(' node scrape.js playlist https://soundcloud.com/avengedsevenfold/sets/statica');
    console.log(' node scrape.js track https://soundcloud.com/avengedsevenfold/nightmare');
    console.log(' node scrape.js comments https://soundcloud.com/avengedsevenfold/nightmare');
    console.log(' node scrape.js related https://soundcloud.com/avengedsevenfold/nightmare');
    console.log(' node scrape.js likers https://soundcloud.com/avengedsevenfold/nightmare');
    console.log(' node scrape.js reposters https://soundcloud.com/avengedsevenfold/nightmare');
    console.log(' node scrape.js station https://soundcloud.com/avengedsevenfold/nightmare');
    console.log(' node scrape.js stream https://soundcloud.com/forss/flickermood');
    console.log(' node scrape.js download https://soundcloud.com/forss/flickermood');
    console.log(' node scrape.js test');
    return;
  }
  const parseFlags = (arr) => {
    const flags = {}; const pos = [];
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];
      if (a.startsWith('--')) {
        const key = a.slice(2);
        const next = arr[i + 1];
        if (next !== undefined && !next.startsWith('--')) { flags[key] = next; i++; }
        else flags[key] = true;
      } else pos.push(a);
    }
    return { flags, pos };
  };
  const fail = (e) => ({ ok: false, status: 500, creator, source, data: { message: String((e && e.message) || e) } });
  const getSample = async (name, cache) => {
    const a = actions[name];
    if (typeof a.sampleInput !== 'function') return a.sampleInput;
    for (const n of (a.needs || [])) {
      if (!cache[n]) cache[n] = await actions[n].run(await getSample(n, cache), {}).catch(fail);
    }
    return a.sampleInput(cache);
  };
  const actionName = argv[0] && !argv[0].startsWith('--') ? argv[0] : null;
  const rest = actionName ? argv.slice(1) : argv;
  const { flags, pos } = parseFlags(rest);
  if (actionName && actions[actionName]) {
    const input = pos.length ? pos.join(' ') : await getSample(actionName, {}).catch(() => '');
    const result = await actions[actionName].run(input, flags).catch(fail);
    console.log(JSON.stringify(result, null, 2));
  } else if (actionName === 'test') {
    const cache = {};
    let allOk = true;
    for (const name of Object.keys(actions)) {
      if (!cache[name]) {
        try {
          const input = await getSample(name, cache);
          cache[name] = await actions[name].run(input, {});
        } catch (e) { cache[name] = fail(e); }
      }
    }
    const data = {};
    for (const name of Object.keys(actions)) {
      const r = cache[name];
      if (!r || r.ok !== true) {
        allOk = false;
        data[name] = { message: (r && r.data && r.data.message) || 'gagal' };
      } else data[name] = r.data;
    }
    const allowEmpty = Object.keys(actions).filter((n) => actions[n].allowEmpty);
    const out = { ok: allOk, status: allOk ? 200 : 500, creator, source, data };
    if (allowEmpty.length) out.allowEmpty = allowEmpty;
    console.log(JSON.stringify(out, null, 2));
  } else {
    console.log(JSON.stringify({ ok: false, status: 400, creator, source, data: { message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ') } }, null, 2));
  }
}

if (require.main === module) main();
