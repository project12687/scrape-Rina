/**
ᘎ 𝗡𝗮𝗺𝗲 : Melolo
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://melolo(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://melolo.com';
const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9,en;q=0.8'
};
const CATEGORIES = ['romance', 'ceo', 'billionaire', 'revenge', 'counterattack', 'fantasy', 'urban', 'rebirth', 'suspense', 'thriller'];

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (message) => ({
  ok: false,
  status: 500,
  creator,
  source,
  data: { message: String(message) }
});

const fetchPage = async (path) => {
  const response = await axios.get(BASE + path, {
    headers: HEAD,
    timeout: 30000,
    validateStatus: () => true
  });
  if (response.status !== 200) throw new Error('HTTP ' + response.status);
  return response.data;
};

const slugTitle = (slug) =>
  slug.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

const parseDramas = (html) => {
  const $ = cheerio.load(html);
  const seen = new Set();
  const items = [];

  $('a[href*="/dramas/"]').each((_, el) => {
    const href = $(el).attr('href') || '';
    const match = href.match(/\/dramas\/([a-z0-9-]+)(?:\/(ep\d+))?/);
    if (!match || match[2] || seen.has(match[1])) return;
    seen.add(match[1]);
    const img = $(el).find('img').first();
    items.push({
      slug: match[1],
      title: $(el).attr('title') || img.attr('alt') || slugTitle(match[1]),
      cover: img.attr('src') || '',
      url: BASE + '/dramas/' + match[1]
    });
  });

  return items;
};

const parseDetail = async (slug) => {
  const html = await fetchPage('/dramas/' + slug);
  const $ = cheerio.load(html);
  const episodes = [];
  const seen = new Set();

  $('a[href*="/ep"]').each((_, el) => {
    const href = $(el).attr('href') || '';
    const match = href.match(new RegExp('/dramas/' + slug + '/ep(\\d+)'));
    if (!match || seen.has(match[1])) return;
    seen.add(match[1]);
    episodes.push({
      episode: Number(match[1]),
      url: BASE + '/dramas/' + slug + '/ep' + match[1]
    });
  });
  episodes.sort((a, b) => a.episode - b.episode);

  const videos = [];
  const videoSeen = new Set();
  const matches = String(html).match(/https:\/\/[^"\\ ]+\.mp4[^"\\ ]*/g) || [];
  for (const video of matches) {
    const clean = video.replace(/&amp;/g, '&');
    if (!videoSeen.has(clean)) {
      videoSeen.add(clean);
      videos.push(clean);
    }
  }

  return {
    slug,
    title: $('meta[property="og:title"]').attr('content') || slugTitle(slug),
    description: $('meta[property="og:description"]').attr('content') || '',
    cover: $('meta[property="og:image"]').attr('content') || '',
    url: BASE + '/dramas/' + slug,
    totalEpisodes: episodes.length,
    episodes,
    videos
  };
};

const actions = {
  home: {
    sampleInput: '',
    run: async () => {
      const items = parseDramas(await fetchPage('/category/romance'));
      if (!items.length) return err('Home kosong');
      return ok({ total: items.length, items });
    }
  },

  trending: {
    sampleInput: '',
    run: async () => {
      const items = parseDramas(await fetchPage('/search'));
      if (!items.length) return err('Trending kosong');
      return ok({ total: items.length, items });
    }
  },

  categories: {
    sampleInput: '',
    run: async () => ok({ total: CATEGORIES.length, categories: CATEGORIES })
  },

  category: {
    sampleInput: 'romance',
    run: async (input) => {
      const category = String(input || 'romance').trim().toLowerCase();
      const items = parseDramas(await fetchPage('/category/' + category));
      if (!items.length) return err('Kategori kosong');
      return ok({ category, total: items.length, items });
    }
  },

  search: {
    sampleInput: 'alpha',
    run: async (input) => {
      const keyword = String(input || '').trim().toLowerCase();
      if (!keyword) return err('Isi kata kunci');
      const pages = ['/', '/search', '/category/romance', '/category/revenge', '/category/fantasy'];
      const seen = new Set();
      const items = [];

      for (const path of pages) {
        const found = parseDramas(await fetchPage(path).catch(() => ''));
        for (const item of found) {
          if (seen.has(item.slug)) continue;
          seen.add(item.slug);
          if (item.slug.includes(keyword.replace(/\s+/g, '-')) || item.title.toLowerCase().includes(keyword)) {
            items.push(item);
          }
        }
      }

      if (!items.length) return err('Hasil pencarian kosong');
      return ok({ keyword, total: items.length, items });
    }
  },

  detail: {
    needs: ['trending'],
    sampleInput: (cache) => cache.trending.data.items[0].slug,
    run: async (input) => {
      const slug = String(input || '').trim().replace(/^https?:\/\/melolo\.com\/dramas\//, '').split('/')[0];
      if (!slug) return err('Isi slug drama');
      const detail = await parseDetail(slug);
      return ok(detail);
    }
  },

  episodes: {
    needs: ['trending'],
    sampleInput: (cache) => cache.trending.data.items[0].slug,
    run: async (input) => {
      const slug = String(input || '').trim().replace(/^https?:\/\/melolo\.com\/dramas\//, '').split('/')[0];
      if (!slug) return err('Isi slug drama');
      const detail = await parseDetail(slug);
      if (!detail.episodes.length) return err('Episode kosong');
      return ok({
        slug,
        title: detail.title,
        total: detail.episodes.length,
        episodes: detail.episodes
      });
    }
  },

  novels: {
    sampleInput: '',
    run: async () => {
      const html = await fetchPage('/novels');
      const $ = cheerio.load(html);
      const seen = new Set();
      const items = [];
      $('a[href*="/novels/"]').each((_, el) => {
        const href = $(el).attr('href') || '';
        const match = href.match(/\/novels\/([a-z0-9-]+)/);
        if (!match || seen.has(match[1])) return;
        seen.add(match[1]);
        items.push({ slug: match[1], title: slugTitle(match[1]), url: BASE + '/novels/' + match[1] });
      });
      if (!items.length) return err('Novel kosong');
      return ok({ total: items.length, items });
    }
  },

  rankings: {
    sampleInput: '',
    run: async () => {
      const items = parseDramas(await fetchPage('/guides'));
      if (!items.length) return err('Ranking kosong');
      return ok({ total: items.length, items });
    }
  },

  related: {
    needs: ['trending'],
    sampleInput: (cache) => cache.trending.data.items[0].slug,
    run: async (input) => {
      const slug = String(input || '').trim().split('/').pop();
      const items = parseDramas(await fetchPage('/dramas/' + slug)).filter((item) => item.slug !== slug);
      if (!items.length) return err('Related kosong');
      return ok({ slug, total: items.length, items });
    }
  },

  download: {
    needs: ['trending'],
    sampleInput: (cache) => cache.trending.data.items[0].slug + ' 1',
    run: async (input) => {
      const parts = String(input || '').trim().split(/\s+/);
      const slug = (parts[0] || '').replace(/^https?:\/\/melolo\.com\/dramas\//, '').split('/')[0];
      const episode = Number(parts[1] || 1);
      if (!slug) return err('Format: download slug episode');
      const html = await fetchPage('/dramas/' + slug + '/ep' + episode).catch(() => '');
      const detail = await parseDetail(slug);
      const matches = String(html).match(/https:\/\/[^"\\ ]+\.mp4[^"\\ ]*/g) || [];
      const videos = [...new Set(matches.map((v) => v.replace(/&amp;/g, '&')))];
      const video = videos[0] || detail.videos[episode - 1] || detail.videos[0] || '';
      if (!video) return err('URL video kosong');
      return ok({
        slug,
        title: detail.title,
        episode,
        cover: detail.cover,
        video,
        videos: videos.length ? videos : detail.videos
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
    console.log(' node scrape.js trending');
    console.log(' node scrape.js categories');
    console.log(' node scrape.js category romance');
    console.log(' node scrape.js search alpha');
    console.log(' node scrape.js detail alpha-king-this-time-i-reject-you');
    console.log(' node scrape.js episodes alpha-king-this-time-i-reject-you');
    console.log(' node scrape.js novels');
    console.log(' node scrape.js rankings');
    console.log(' node scrape.js related alpha-king-this-time-i-reject-you');
    console.log(' node scrape.js download alpha-king-this-time-i-reject-you 1');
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
