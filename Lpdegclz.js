/**
ᘎ 𝗡𝗮𝗺𝗲 : PineDrama Home, Search, Detail & Download
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://play(.)google(.)com/store/apps/details?id=com.ss.android.ttmd.video
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://api.tiktokv.com';
const HEAD = {
  'user-agent': 'com.ss.android.ttmd.video/482040 (Linux; U; Android 13; en_US; Pixel 7; Build/TQ3A; Cronet/TTNetVersion:abc)',
  accept: 'application/json',
  'accept-language': 'en-US,en;q=0.9'
};

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (message) => ({
  ok: false,
  status: 500,
  creator,
  source,
  data: { message: String(message) }
});

const commonParams = (flags) => ({
  aid: 1233,
  app_name: 'musical_ly',
  version_name: '48.2.4',
  version_code: 482040,
  device_platform: 'android',
  os_version: 13,
  language: (flags && flags.lang) || 'en',
  region: (flags && flags.region) || 'US',
  sys_region: (flags && flags.region) || 'US',
  app_language: (flags && flags.lang) || 'en',
  channel: 'googleplay'
});

const parseJson = (text) => {
  const raw = String(text);
  let safe = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < raw.length; i++) {
    const char = raw[i];

    if (inString) {
      safe += char;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }

    if (char === '"') {
      inString = true;
      safe += char;
      continue;
    }

    if (/[0-9]/.test(char)) {
      let end = i;
      while (end < raw.length && /[0-9]/.test(raw[end])) end++;
      const number = raw.slice(i, end);
      safe += number.length >= 16 ? '"' + number + '"' : number;
      i = end - 1;
      continue;
    }

    safe += char;
  }

  return JSON.parse(safe);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const requestJson = async (method, path, flags, extraParams, body) => {
  let response = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    response = await axios({
      method,
      url: BASE + path,
      params: Object.assign(commonParams(flags), extraParams || {}),
      data: body,
      headers: Object.assign(
        {},
        HEAD,
        body ? { 'content-type': 'application/json' } : {}
      ),
      timeout: 25000,
      responseType: 'text',
      transformResponse: [(data) => data],
      validateStatus: () => true
    });

    if (response.status !== 503) break;
    await sleep(800 * (attempt + 1));
  }

  if (response.status !== 200) {
    throw new Error('HTTP ' + response.status + ' dari PineDrama');
  }
  if (!response.data) {
    throw new Error('Response PineDrama kosong');
  }

  const data = parseJson(response.data);
  if (data.status_code !== 0 || data.status_msg === "url doesn't match") {
    throw new Error(data.status_msg || 'Request PineDrama gagal');
  }
  return data;
};

const getJson = (path, flags, params) =>
  requestJson('get', path, flags, params);

const postJson = (path, flags, body) =>
  requestJson(
    'post',
    path,
    flags,
    null,
    typeof body === 'string' ? body : JSON.stringify(body || {})
  );

const firstUrl = (obj) => {
  const list = obj && Array.isArray(obj.url_list) ? obj.url_list : [];
  return list[0] || '';
};

const mapCollection = (item) => {
  const tags = (item.theme_tag_list || [])
    .map((tag) => tag.name)
    .filter(Boolean);
  const out = {
    collectionId: String(item.collection_id_str || item.collection_id || ''),
    title: item.title || item.name || '',
    cover: firstUrl(item.cover),
    totalEpisodes: item.num_videos || 0,
    watched: item.num_watched || 0,
    limitedFree: Boolean(item.is_limited_free)
  };
  if (tags.length) out.tags = tags;
  if (item.categories) out.categories = item.categories;
  if (Array.isArray(item.full_video_ids) && item.full_video_ids.length) {
    out.firstVideoId = String(item.full_video_ids[0]);
    out.videoIds = item.full_video_ids.map(String);
  }
  return out;
};

const fetchHome = async (flags) => {
  const data = await getJson(
    '/tiktok/v1/paid_content/mini_drama/guest_landing',
    flags
  );
  return (data.collections || []).map(mapCollection);
};

const fetchDiscover = async (cursor, flags) => {
  const body = cursor ? { cursor } : {};
  const data = await postJson(
    '/tiktok/md/mini_drama/category_filter/v1/',
    flags,
    body
  );
  return data;
};

const fetchEpisodes = async (collectionId, flags) => {
  const data = await getJson(
    '/tiktok/md/collection/episode_panel/v1/',
    flags,
    { collection_id: collectionId }
  );
  return data;
};

const fetchVideo = async (videoId, flags) => {
  const body = '{"video_ids":[' + videoId + ']}';
  const data = await postJson(
    '/tiktok/v1/paid_content/mini_drama/video_by_ids',
    flags,
    body
  );
  const item = (data.video_list || [])[0];
  if (!item || !item.video || !item.video.aweme) {
    throw new Error('Video tidak ditemukan');
  }
  return item;
};

const parseCollectionId = (input) => {
  const id = String(input || '').trim().split(/\s+/)[0];
  return /^\d{10,}$/.test(id) ? id : '';
};

const actions = {
  home: {
    sampleInput: '',
    run: async (input, flags) => {
      const collections = await fetchHome(flags || {});
      if (!collections.length) return err('Home PineDrama kosong');
      return ok({ total: collections.length, collections });
    }
  },

  discover: {
    sampleInput: '',
    run: async (input, flags) => {
      const cursor = String(input || '').trim();
      const data = await fetchDiscover(cursor, flags || {});
      const collections = (data.collections || []).map(mapCollection);
      if (!collections.length) return err('Discover PineDrama kosong');
      const filters = (data.category_filter_lists || []).map((group) =>
        (group.category_filters || []).map((filter) => ({
          id: String(filter.category_id),
          name: filter.name,
          nameEn: filter.name_en
        }))
      );
      return ok({
        total: collections.length,
        cursor: data.cursor || '',
        hasMore: Boolean(data.has_more),
        filters,
        collections
      });
    }
  },

  search: {
    sampleInput: 'Billionaire',
    run: async (input, flags) => {
      const keyword = String(input || '').trim();
      if (!keyword) return err('Isi kata kunci pencarian');
      const maxPages = Math.min(
        Math.max(parseInt((flags && flags.pages) || '8', 10) || 8, 1),
        20
      );
      const needle = keyword.toLowerCase();
      const seen = new Set();
      const collections = [];
      let cursor = '';
      let scanned = 0;

      for (let page = 0; page < maxPages; page++) {
        const data = await fetchDiscover(cursor, flags || {});
        const items = (data.collections || []).map(mapCollection);
        scanned += items.length;
        for (const item of items) {
          const haystack = [item.title, item.categories]
            .concat(item.tags || [])
            .join(' ')
            .toLowerCase();
          if (haystack.includes(needle) && !seen.has(item.collectionId)) {
            seen.add(item.collectionId);
            collections.push(item);
          }
        }
        cursor = data.cursor || '';
        if (!data.has_more || !cursor) break;
      }

      const sug = await getJson('/aweme/v1/search/sug/', flags || {}, {
        keyword
      }).catch(() => ({}));
      const suggestions = (sug.sug_list || [])
        .map((item) => item.content)
        .filter(Boolean);

      return ok({
        keyword,
        total: collections.length,
        scanned,
        suggestions,
        collections
      });
    }
  },

  detail: {
    needs: ['home'],
    sampleInput: (cache) => cache.home.data.collections[0].collectionId,
    run: async (input, flags) => {
      const collectionId = parseCollectionId(input);
      if (!collectionId) return err('Isi collection_id yang valid');
      const panel = await fetchEpisodes(collectionId, flags || {});
      const episodes = panel.episode_list || [];
      if (!episodes.length) return err('Episode tidak ditemukan');
      const first = await fetchVideo(
        String(episodes[0].video_id),
        flags || {}
      );
      const aweme = first.video.aweme;
      const paidInfo = aweme.paid_content_info || {};
      return ok({
        collectionId,
        title: paidInfo.collection_name || aweme.desc || '',
        author: (aweme.author && aweme.author.nickname) || '',
        username: (aweme.author && aweme.author.unique_id) || '',
        cover: firstUrl(aweme.video && aweme.video.cover),
        totalEpisodes: episodes.length,
        freeEpisodes: episodes.filter((episode) => !episode.is_paid).length,
        paidEpisodes: episodes.filter((episode) => episode.is_paid).length,
        statistics: aweme.statistics || {},
        episodes: episodes.map((episode) => ({
          episode: episode.num,
          videoId: String(episode.video_id),
          paid: Boolean(episode.is_paid),
          limitedFree: Boolean(episode.is_limited_free)
        }))
      });
    }
  },

  episodes: {
    needs: ['home'],
    sampleInput: (cache) => cache.home.data.collections[0].collectionId,
    run: async (input, flags) => {
      const collectionId = parseCollectionId(input);
      if (!collectionId) return err('Isi collection_id yang valid');
      const panel = await fetchEpisodes(collectionId, flags || {});
      const episodes = (panel.episode_list || []).map((episode) => ({
        episode: episode.num,
        videoId: String(episode.video_id),
        paid: Boolean(episode.is_paid),
        limitedFree: Boolean(episode.is_limited_free),
        intro: Boolean(episode.is_intro)
      }));
      if (!episodes.length) return err('Episode tidak ditemukan');
      return ok({ collectionId, total: episodes.length, episodes });
    }
  },

  recommend: {
    needs: ['home'],
    sampleInput: (cache) => cache.home.data.collections[0].collectionId,
    run: async (input, flags) => {
      const collectionId = parseCollectionId(input);
      if (!collectionId) return err('Isi collection_id yang valid');
      const data = await getJson(
        '/tiktok/md/collection/recommend/v1/',
        flags || {},
        { collection_id: collectionId }
      );
      const collections = (data.recommend_list || []).map(mapCollection);
      if (!collections.length) return err('Rekomendasi kosong');
      return ok({ collectionId, total: collections.length, collections });
    }
  },

  download: {
    needs: ['home'],
    sampleInput: (cache) =>
      cache.home.data.collections[0].collectionId + ' 1',
    run: async (input, flags) => {
      const parts = String(input || '')
        .trim()
        .split(/[\s|]+/)
        .filter(Boolean);
      const collectionId = parseCollectionId(parts[0]);
      const episodeNum = parseInt(parts[1] || '1', 10);
      if (!collectionId || !episodeNum) {
        return err('Format: download collection_id nomor_episode');
      }

      const panel = await fetchEpisodes(collectionId, flags || {});
      const episode = (panel.episode_list || []).find(
        (item) => item.num === episodeNum
      );
      if (!episode) return err('Episode ' + episodeNum + ' tidak ditemukan');
      if (episode.is_paid) {
        return err(
          'Episode ' + episodeNum + ' berbayar, download tidak diambil'
        );
      }

      const item = await fetchVideo(String(episode.video_id), flags || {});
      const aweme = item.video.aweme;
      const video = aweme.video || {};
      const paidInfo = aweme.paid_content_info || {};
      const playUrl = firstUrl(video.play_addr);
      const downloadUrl = firstUrl(video.download_addr);
      const noWatermarkUrl = firstUrl(video.download_no_watermark_addr);
      if (!playUrl && !downloadUrl) return err('URL video kosong');

      return ok({
        collectionId,
        title: paidInfo.collection_name || aweme.desc || '',
        episode: episodeNum,
        videoId: String(episode.video_id),
        author: (aweme.author && aweme.author.nickname) || '',
        username: (aweme.author && aweme.author.unique_id) || '',
        cover: firstUrl(video.cover),
        duration: video.duration || item.video.video_duration || 0,
        width: video.width || 0,
        height: video.height || 0,
        ratio: video.ratio || '',
        playUrl,
        downloadUrl,
        noWatermarkUrl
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
    console.log(' node scrape.js home');
    console.log(' node scrape.js discover');
    console.log(' node scrape.js search Billionaire');
    console.log(' node scrape.js detail 7675701026405733394');
    console.log(' node scrape.js episodes 7675701026405733394');
    console.log(' node scrape.js recommend 7675701026405733394');
    console.log(' node scrape.js download 7675701026405733394 1');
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
