/**
ᘎ 𝗡𝗮𝗺𝗲 : Sokuja Anime Catalog
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://x6(.)sokuja(.)uk
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H';
const BASE = 'https://x6.sokuja.uk';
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
  slug.replace(/-subtitle-indonesia$/, '').split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

const parseAnime = (html) => {
  const $ = cheerio.load(html);
  const seen = new Set();
  const items = [];
  $('a[href^="/anime/"]').each((_, el) => {
    const href = $(el).attr('href') || '';
    const match = href.match(/^\/anime\/([a-z0-9-]+)\/?$/);
    if (!match || seen.has(match[1])) return;
    seen.add(match[1]);
    const img = $(el).find('img').first();
    items.push({
      slug: match[1],
      title: img.attr('alt') || slugTitle(match[1]),
      cover: img.attr('src') || '',
      url: BASE + '/anime/' + match[1] + '/'
    });
  });
  return items;
};

const listAction = (path) => async () => {
  const items = parseAnime(await fetchPage(path));
  if (!items.length) return err('Daftar kosong');
  return ok({ total: items.length, items });
};

const parseDetail = async (slug) => {
  const html = await fetchPage('/anime/' + slug + '/');
  const $ = cheerio.load(html);
  const episodes = [];
  const seen = new Set();
  $('a[href*="episode"]').each((_, el) => {
    const href = $(el).attr('href') || '';
    const match = href.match(/episode-(\d+)/);
    if (!match || seen.has(href)) return;
    const base = slug.replace(/-subtitle-indonesia$/, '');
    if (!href.includes(base)) return;
    seen.add(href);
    episodes.push({
      episode: Number(match[1]),
      title: $(el).text().replace(/\s+/g, ' ').trim(),
      url: new URL(href, BASE).toString()
    });
  });
  episodes.sort((a, b) => a.episode - b.episode);
  return {
    slug,
    title: $('meta[property="og:title"]').attr('content') || slugTitle(slug),
    description: $('meta[property="og:description"]').attr('content') || '',
    cover: $('meta[property="og:image"]').attr('content') || '',
    url: BASE + '/anime/' + slug + '/',
    totalEpisodes: episodes.length,
    episodes
  };
};

const actions = {
  home: { sampleInput: '', run: listAction('/') },
  ongoing: { sampleInput: '', run: listAction('/anime/?status=ongoing&order=update') },
  completed: { sampleInput: '', run: listAction('/anime/?status=completed&order=update') },
  movie: { sampleInput: '', run: listAction('/anime/?type=movie&order=update') },

  search: {
    sampleInput: 'one piece',
    run: async (input) => {
      const keyword = String(input || '').trim();
      if (!keyword) return err('Isi kata kunci');
      const items = parseAnime(
        await fetchPage('/?s=' + encodeURIComponent(keyword))
      );
      const filtered = items.filter((item) =>
        item.title.toLowerCase().includes(keyword.toLowerCase()) ||
        item.slug.includes(keyword.toLowerCase().replace(/\s+/g, '-'))
      );
      const result = filtered.length ? filtered : items;
      if (!result.length) return err('Hasil pencarian kosong');
      return ok({ keyword, total: result.length, items: result });
    }
  },

  detail: {
    sampleInput: 'one-piece-subtitle-indonesia',
    run: async (input) => {
      const slug = String(input || '').trim().split('/').filter(Boolean).pop();
      if (!slug) return err('Isi slug anime');
      return ok(await parseDetail(slug));
    }
  },

  episodes: {
    sampleInput: 'one-piece-subtitle-indonesia',
    run: async (input) => {
      const slug = String(input || '').trim().split('/').filter(Boolean).pop();
      if (!slug) return err('Isi slug anime');
      const detail = await parseDetail(slug);
      if (!detail.episodes.length) return err('Episode kosong');
      return ok({
        slug,
        title: detail.title,
        total: detail.episodes.length,
        episodes: detail.episodes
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
    console.log(' node scrape.js ongoing');
    console.log(' node scrape.js completed');
    console.log(' node scrape.js movie');
    console.log(' node scrape.js search one piece');
    console.log(' node scrape.js detail one-piece-subtitle-indonesia');
    console.log(' node scrape.js episodes one-piece-subtitle-indonesia');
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
