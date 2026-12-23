/**
ᘎ 𝗡𝗮𝗺𝗲 : Spotify
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://open.spotify(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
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

const parseId = (input, type) => {
  const text = String(input || '').trim();
  const match = text.match(new RegExp(type + '[/:]([A-Za-z0-9]+)'));
  if (match) return match[1];
  return /^[A-Za-z0-9]{22}$/.test(text) ? text : '';
};

const embed = async (type, input) => {
  const id = parseId(input, type);
  if (!id) throw new Error('Isi URL Spotify ' + type);
  const r = await request({ url: 'https://open.spotify.com/embed/' + type + '/' + id });
  if (r.status !== 200) throw new Error(type + ': HTTP ' + r.status);
  const $ = cheerio.load(r.data);
  const raw = $('#__NEXT_DATA__').html();
  if (!raw) throw new Error(type + ': data kosong');
  const entity = JSON.parse(raw).props.pageProps.state.data.entity;
  return { id, entity };
};

const mapEntity = (entity, id) => ({
  id: entity.id || id,
  type: entity.type,
  title: entity.title || entity.name,
  subtitle: entity.subtitle || '',
  artists: (entity.artists || []).map((artist) => artist.name),
  releaseDate: entity.releaseDate ? entity.releaseDate.isoString : '',
  duration: Math.round((entity.duration || 0) / 1000),
  isExplicit: Boolean(entity.isExplicit),
  previewUrl: entity.audioPreview ? entity.audioPreview.url : '',
  cover: entity.visualIdentity && entity.visualIdentity.image
    ? entity.visualIdentity.image[0].url
    : '',
  trackList: (entity.trackList || []).map((track) => ({
    id: track.id || '',
    title: track.title,
    subtitle: track.subtitle || '',
    duration: Math.round((track.duration || 0) / 1000),
    previewUrl: track.audioPreview ? track.audioPreview.url : '',
    url: track.uri ? 'https://open.spotify.com/track/' + track.uri.split(':').pop() : ''
  })),
  url: 'https://open.spotify.com/' + entity.type + '/' + (entity.id || id)
});

const detail = (type) => async (input) => {
  const { id, entity } = await embed(type, input);
  return ok(mapEntity(entity, id));
};

const token = async () => {
  const r = await request({
    url: 'https://open.spotify.com/embed/track/11dFghVXANMlKmJXsNCbNl'
  });
  const $ = cheerio.load(r.data);
  const raw = $('#__NEXT_DATA__').html();
  return JSON.parse(raw).props.pageProps.state.settings.session.accessToken;
};

const spotifySearch = async (keyword) => {
  const r = await request({
    method: 'post',
    url: 'https://api-partner.spotify.com/pathfinder/v2/query',
    headers: {
      ...HEAD,
      authorization: 'Bearer ' + await token(),
      'app-platform': 'WebPlayer'
    },
    data: {
      variables: {
        searchTerm: keyword,
        offset: 0,
        limit: 10,
        numberOfTopResults: 5,
        includeAudiobooks: false,
        includeArtistHasConcertsField: false,
        includePreReleases: false
      },
      operationName: 'searchDesktop',
      extensions: {
        persistedQuery: {
          version: 1,
          sha256Hash: 'eef7cc54888d91bdd6802623477873caa3948ae173a0c34fd86827b267e94c03'
        }
      }
    }
  });
  if (r.status !== 200 || !r.data.data) throw new Error('search: HTTP ' + r.status);
  return r.data.data.searchV2;
};

const mapSearch = (section) => ((section && section.items) || [])
  .map((item) => (item.item && item.item.data) || item.data || item)
  .filter(Boolean)
  .map((item) => ({
    title: item.name || (item.profile && item.profile.name) || '',
    uri: item.uri || '',
    url: item.uri
      ? 'https://open.spotify.com/' + item.uri.split(':')[1] + '/' + item.uri.split(':')[2]
      : ''
  }))
  .filter((item) => item.title);

const actions = {
  search: {
    sampleInput: 'avenged sevenfold',
    run: async (input) => {
      const keyword = String(input || '').trim();
      if (!keyword) return err('Isi kata kunci');
      const data = await spotifySearch(keyword);
      return ok({
        keyword,
        tracks: mapSearch(data.tracksV2),
        artists: mapSearch(data.artists),
        albums: mapSearch(data.albumsV2),
        playlists: mapSearch(data.playlists)
      });
    }
  },

  track: {
    sampleInput: 'https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl',
    run: detail('track')
  },

  album: {
    sampleInput: 'https://open.spotify.com/album/1ATL5GLyefJaxhQzSPVrLX',
    run: detail('album')
  },

  playlist: {
    sampleInput: 'https://open.spotify.com/playlist/37i9dQZEVXbMDoHDwVN2tF',
    run: detail('playlist')
  },

  artist: {
    sampleInput: 'https://open.spotify.com/artist/6sFIWsNpZYqfjUpaCgueju',
    run: detail('artist')
  },

  stream: {
    sampleInput: 'https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl',
    run: async (input) => {
      const { id, entity } = await embed('track', input);
      const data = mapEntity(entity, id);
      if (!data.previewUrl) return err('Preview tidak tersedia');
      return ok({
        title: data.title,
        artists: data.artists,
        duration: data.duration,
        streamUrl: data.previewUrl,
        note: 'Preview 30 detik',
        url: data.url
      });
    }
  },

  download: {
    sampleInput: 'https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl',
    run: async (input) => {
      const { id, entity } = await embed('track', input);
      const data = mapEntity(entity, id);
      if (!data.previewUrl) return err('Preview tidak tersedia');
      return ok({
        title: data.title,
        artists: data.artists,
        format: 'mp3',
        downloadUrl: data.previewUrl,
        note: 'Preview 30 detik',
        url: data.url
      });
    }
  },

  charts: {
    sampleInput: 'https://open.spotify.com/playlist/37i9dQZEVXbMDoHDwVN2tF',
    run: detail('playlist')
  },

  newreleases: {
    sampleInput: 'new music',
    run: async () => {
      const data = await spotifySearch('new music');
      const items = mapSearch(data.albumsV2);
      if (!items.length) return err('New releases kosong');
      return ok({ total: items.length, items });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js search avenged sevenfold');
    console.log(' node scrape.js track https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl');
    console.log(' node scrape.js album https://open.spotify.com/album/1ATL5GLyefJaxhQzSPVrLX');
    console.log(' node scrape.js playlist https://open.spotify.com/playlist/37i9dQZEVXbMDoHDwVN2tF');
    console.log(' node scrape.js artist https://open.spotify.com/artist/6sFIWsNpZYqfjUpaCgueju');
    console.log(' node scrape.js stream https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl');
    console.log(' node scrape.js download https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl');
    console.log(' node scrape.js charts');
    console.log(' node scrape.js newreleases');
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
