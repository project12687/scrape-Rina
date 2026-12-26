/**
ᘎ 𝗡𝗮𝗺𝗲 : MCPEDL Minecraft
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://mcpedl(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _a7 = ['aTAg', 'WX00'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://mcpedl.com';
const API = 'https://api.mcpedl.com/api';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  accept: 'application/json, text/plain, */*',
  referer: BASE + '/'
};

const FEATURE = 'categories,category,search,latest,popular,detail,download,comments';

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
      res = await axios({ timeout: 40000, headers: HEAD, validateStatus: () => true, ...config });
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

async function api(path, params) {
  _v();

  const r = await request({ url: API + path, params });
  if (r.status !== 200) throw new Error(path + ': HTTP ' + r.status);
  if (!r.data || typeof r.data !== 'object') throw new Error(path + ': response bukan JSON');

  return r.data;
}

const TYPES = {
  addons: 1,
  mods: 1,
  maps: 2,
  worlds: 2,
  'texture-packs': 3,
  textures: 3,
  seeds: 4,
  skins: 6,
  scripts: 9
};

const TYPE_NAMES = {
  1: 'Add-On',
  2: 'World',
  3: 'Texture Pack',
  4: 'Seed',
  5: 'Skin',
  6: 'Skin Pack',
  7: 'Server',
  8: 'ModPE Script',
  9: 'Script'
};

const ROOT_BY_TYPE = { 1: 'addons', 2: 'maps', 3: 'texture-packs', 6: 'skins', 9: 'scripts' };

const clean = (obj) => Object.fromEntries(
  Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length))
);

const textOf = (html) => cheerio.load(String(html || ''))('body').text().replace(/\s+/g, ' ').trim();

function submissionUrl(slug, typeId) {
  if (typeId === 7) return BASE + '/servers/' + slug + '/';
  if (typeId === 5) return BASE + '/skins/' + slug + '/';
  return BASE + '/' + slug + '/';
}

function mapItem(x) {
  return clean({
    id: x.id,
    title: x.title || '',
    slug: x.slug || '',
    type: TYPE_NAMES[x.type_id] || '',
    typeId: x.type_id,
    url: x.slug ? submissionUrl(x.slug, x.type_id) : '',
    summary: (x.summary || '').trim(),
    image: x.image || '',
    author: clean({
      name: x.display_name || '',
      username: x.user_nicename || '',
      avatar: x.user_avatar || ''
    }),
    downloads: x.downloadCount,
    rating: x.average_rating ? Number(Number(x.average_rating).toFixed(2)) : undefined,
    categories: (x.cf_tags || []).map((t) => clean({ name: t.name || '', slug: t.slug || '', path: t.url || '' })),
    createdAt: x.created_at || '',
    updatedAt: x.updated_at || ''
  });
}

function pageParams(flags = {}) {
  return {
    page: Math.max(Number(flags.page) || 1, 1),
    limit: Math.min(Math.max(Number(flags.limit) || 20, 1), 20)
  };
}

async function advanced(params, flags, label) {
  const { page, limit } = pageParams(flags);
  const data = await api('/search/advanced', { ...params, page });
  const results = data.results || [];
  const items = results.slice(0, limit).map(mapItem).filter((x) => x.slug);

  if (!items.length) throw new Error(label + ': hasil kosong halaman ' + page);

  const meta = data.meta || {};
  const out = {
    total: meta.total || items.length,
    page: meta.page || page,
    pageCount: meta.page_count || 1,
    ditampilkan: items.length,
    items
  };

  if (out.page < out.pageCount) out.nextPage = out.page + 1;
  return out;
}

let tagsCache = null;

async function fetchTags() {
  if (!tagsCache) {
    const data = await api('/search/tags');
    tagsCache = data.roots || [];
  }
  return tagsCache;
}

function mapCategory(root, child) {
  const path = child ? root.slug + '/' + child.slug : root.slug;
  return clean({
    name: child ? child.name : root.name,
    slug: child ? child.slug : root.slug,
    path,
    url: BASE + '/' + path + '/',
    icon: (child && child.iconUrl) || root.iconUrl || '',
    typeId: TYPES[root.slug]
  });
}

async function fetchCategories(input) {
  _v();

  const roots = await fetchTags();
  const filter = String(input || '').trim().toLowerCase();
  const selected = filter && filter !== 'all'
    ? roots.filter((r) => r.slug === filter || r.name.toLowerCase() === filter)
    : roots;

  if (!selected.length) {
    throw new Error('kategori utama tidak dikenal, pilihan: ' + roots.map((r) => r.slug).join(', '));
  }

  const items = selected.map((root) => ({
    ...mapCategory(root),
    children: (root.children || []).map((child) => mapCategory(root, child))
  }));

  return {
    total: items.reduce((a, r) => a + 1 + r.children.length, 0),
    items
  };
}

async function resolveCategory(input) {
  const text = String(input || '').trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!text) throw new Error('kategori kosong, contoh: addons/horror');

  const roots = await fetchTags();
  const parts = text.split('/').filter(Boolean);

  if (parts.length === 1) {
    const root = roots.find((r) => r.slug === parts[0]);
    if (root) return { root, child: null, path: root.slug };

    const found = [];
    for (const r of roots) {
      const child = (r.children || []).find((c) => c.slug === parts[0]);
      if (child) found.push({ root: r, child, path: r.slug + '/' + child.slug });
    }

    if (found.length === 1) return found[0];
    if (found.length > 1) {
      throw new Error('kategori "' + text + '" ada di beberapa tempat, pakai path lengkap: ' + found.map((x) => x.path).join(', '));
    }
    throw new Error('kategori tidak ditemukan: ' + text + ', lihat action categories');
  }

  const root = roots.find((r) => r.slug === parts[0]);
  const child = root && (root.children || []).find((c) => c.slug === parts[1]);
  if (!root || !child) throw new Error('kategori tidak ditemukan: ' + text + ', lihat action categories');

  return { root, child, path: root.slug + '/' + child.slug };
}

async function fetchCategory(input, flags = {}) {
  _v();

  const { root, child, path } = await resolveCategory(input);
  const sort = String(flags.sort || 'popularity_week');
  const params = { sort, updated_at: '2y', type_id: TYPES[root.slug] };
  if (child) params.cf_tags = path;

  const out = await advanced(params, flags, 'category');
  return { category: mapCategory(root, child), sort, ...out };
}

function typeIdOf(value, allowAll) {
  const text = String(value || '').trim().toLowerCase();
  if (!text || text === 'all') return allowAll ? undefined : 1;
  if (TYPES[text]) return TYPES[text];
  throw new Error('type tidak dikenal, pilihan: ' + Object.keys(TYPES).join(', ') + (allowAll ? ', all' : ''));
}

async function fetchSearch(query, flags = {}) {
  _v();

  const sort = String(flags.sort || 'relevance');
  const params = clean({
    q: query,
    sort,
    type_id: typeIdOf(flags.type, true),
    author: flags.author ? String(flags.author) : undefined
  });

  const out = await advanced(params, flags, 'search');
  return { query, sort, ...out };
}

async function fetchList(kind, input, flags = {}) {
  _v();

  const typeText = String(input || flags.type || 'addons').trim().toLowerCase();
  const typeId = typeIdOf(typeText, false);
  const period = String(flags.period || 'week').toLowerCase();
  const sort = kind === 'latest'
    ? 'created_at'
    : { week: 'popularity_week', month: 'popularity_month', all: 'popularity_all' }[period];

  if (!sort) throw new Error('period tidak dikenal, pilihan: week, month, all');

  const out = await advanced({ sort, type_id: typeId }, flags, kind);
  return clean({ type: ROOT_BY_TYPE[typeId] || typeText, typeId, sort, period: kind === 'popular' ? period : undefined, ...out });
}

function parseSlug(input) {
  const text = String(input || '').trim();
  if (/^[a-z0-9][a-z0-9-]*$/i.test(text)) return text.toLowerCase();

  try {
    const url = new URL(text);
    if (url.origin !== BASE) return '';
    const parts = url.pathname.split('/').filter(Boolean);
    return parts.length ? parts[parts.length - 1].toLowerCase() : '';
  } catch (e) {
    return '';
  }
}

const detailCache = {};

async function fetchDetailRaw(input) {
  _v();

  const slug = parseSlug(input);
  if (!slug) throw new Error('slug/link MCPEDL tidak valid, contoh: saiyan-block');

  if (!detailCache[slug]) {
    const data = await api('/route/slug/' + encodeURIComponent(slug));
    if (!data.data || !data.data.slug) throw new Error('detail: tidak ditemukan: ' + slug);
    detailCache[slug] = data.data;
  }

  return detailCache[slug];
}

function mapDownloads(d) {
  const byFile = new Map();

  for (const file of d.downloads || []) {
    if (!file.file) continue;
    const existing = byFile.get(file.file);
    if (existing) {
      if (!existing.types.includes(file.type)) existing.types.push(file.type);
      continue;
    }

    const label = file.display_name || file.name || '';
    const size = label.match(/\(([^)]+)\)\s*$/);
    byFile.set(file.file, clean({
      name: label.replace(/\s*\([^)]+\)\s*$/, ''),
      size: size ? size[1] : '',
      url: file.file,
      fileDate: file.fileDate || '',
      types: [file.type]
    }));
  }

  return [...byFile.values()];
}

async function fetchDetail(input) {
  const d = await fetchDetailRaw(input);
  const description = textOf(d.description);
  const downloads = mapDownloads(d);

  return clean({
    id: d.id,
    title: d.title || '',
    slug: d.slug,
    type: TYPE_NAMES[d.type_id] || '',
    typeId: d.type_id,
    url: submissionUrl(d.slug, d.type_id),
    summary: (d.short_description || d.introduction || '').trim(),
    description: description.slice(0, 5000),
    descriptionTruncated: description.length > 5000 || undefined,
    changelog: textOf(d.changelog),
    image: d.image || (d.thumbnails && d.thumbnails.large) || '',
    screenshots: d.submission_images || [],
    videos: d.submission_videos || [],
    author: d.user ? clean({
      name: d.user.display_name || d.user.username || '',
      username: d.user.user_nicename || '',
      avatar: d.user.avatar || ''
    }) : undefined,
    downloads: d.download_count,
    rating: d.average_rating ? Number(Number(d.average_rating).toFixed(2)) : undefined,
    commentsTotal: d.comments_total,
    categories: (d.cf_tags || []).map((t) => clean({ name: t.name || '', slug: t.slug || '', path: t.url || '' })),
    minecraftVersions: d.minecraft_versions || [],
    files: downloads,
    related: (d.related || []).map((x) => clean({
      id: x.id,
      title: x.title || '',
      slug: x.slug || '',
      type: TYPE_NAMES[x.type_id] || '',
      url: x.slug ? submissionUrl(x.slug, x.type_id) : '',
      image: x.image || ''
    })),
    curseforgeUrl: d.cf_link || '',
    createdAt: d.created_at || '',
    updatedAt: d.updated_at || ''
  });
}

async function fetchDownload(input) {
  const d = await fetchDetailRaw(input);
  const files = mapDownloads(d);
  if (!files.length) throw new Error('download: file publik kosong untuk ' + d.slug);

  return {
    title: d.title || '',
    slug: d.slug,
    url: submissionUrl(d.slug, d.type_id),
    total: files.length,
    files,
    note: 'Link file publik dari halaman MCPEDL, bisa redirect ke CDN CurseForge.'
  };
}

function mapComment(c) {
  return clean({
    id: c.id,
    author: c.author || (c.user && (c.user.display_name || c.user.username)) || '',
    username: c.user ? c.user.user_nicename || '' : '',
    avatar: c.avatar || (c.user && c.user.avatar) || '',
    text: textOf(c.text),
    likes: c.likes_count || 0,
    rating: c.rating ? Number(c.rating) : undefined,
    createdAt: c.created_at || '',
    replies: (c.children || []).map(mapComment)
  });
}

async function fetchComments(input, flags = {}) {
  const d = await fetchDetailRaw(input);
  const limit = Math.min(Math.max(Number(flags.limit) || 20, 1), 50);
  const items = (d.comments || []).slice(0, limit).map(mapComment).filter((x) => x.text);

  return {
    title: d.title || '',
    slug: d.slug,
    url: submissionUrl(d.slug, d.type_id),
    total: d.comments_total || items.length,
    ditampilkan: items.length,
    items
  };
}

const _c9 = ['Vyc=', 2624505049];

const actions = {
  categories: {
    sampleInput: 'addons',
    run: async (input) => ok(await fetchCategories(input || 'all'))
  },

  category: {
    sampleInput: 'addons/horror',
    run: async (input, flags = {}) => {
      if (!input) return err('kategori kosong, contoh: addons/horror');
      return ok(await fetchCategory(input, flags));
    }
  },

  search: {
    sampleInput: 'dragon',
    run: async (input, flags = {}) => {
      if (!input) return err('kata kunci kosong, contoh: dragon');
      return ok(await fetchSearch(String(input).trim(), flags));
    }
  },

  latest: {
    sampleInput: 'addons',
    run: async (input, flags = {}) => ok(await fetchList('latest', input, flags))
  },

  popular: {
    sampleInput: 'addons',
    run: async (input, flags = {}) => ok(await fetchList('popular', input, flags))
  },

  detail: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].slug,
    run: async (input) => {
      if (!input) return err('slug/link kosong, contoh: saiyan-block');
      return ok(await fetchDetail(input));
    }
  },

  download: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].slug,
    run: async (input) => {
      if (!input) return err('slug/link kosong, contoh: saiyan-block');
      return ok(await fetchDownload(input));
    }
  },

  comments: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.items[0].slug,
    allowEmpty: true,
    run: async (input, flags = {}) => {
      if (!input) return err('slug/link kosong, contoh: saiyan-block');
      return ok(await fetchComments(input, flags));
    }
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
    console.log(' node scrape.js categories [all|addons|maps|texture-packs|skins|scripts]');
    console.log(' node scrape.js category <path kategori> [--page 1] [--limit 20] [--sort popularity_week]');
    console.log(' node scrape.js search <kata kunci> [--type addons] [--sort relevance] [--page 1] [--limit 20]');
    console.log(' node scrape.js latest [addons|maps|texture-packs|skins|scripts] [--page 1] [--limit 20]');
    console.log(' node scrape.js popular [addons|maps|texture-packs|skins|scripts] [--period week|month|all] [--page 1]');
    console.log(' node scrape.js detail <slug/link>');
    console.log(' node scrape.js download <slug/link>');
    console.log(' node scrape.js comments <slug/link> [--limit 20]');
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
    if (out.ok === false) process.exitCode = 1;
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
