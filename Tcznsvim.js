/**
ᘎ 𝗡𝗮𝗺𝗲 : Magic Arena
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://play(.)google(.)com/store/apps/details?id=com.wizards.mtga
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _d4 = ['fQoZ', 'enMP'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://api.scryfall.com';

const HEAD = {
  'user-agent': 'RinMD/1.0 (WhatsApp bot scraper)',
  accept: 'application/json',
  referer: 'https://scryfall.com/'
};

const FEATURE = 'search,detail,autocomplete,random,sets,set,banlist,format,artist,types,keywords,symbols,topprice,compare,rulings,prints';

const FORMATS = ['standard', 'historic', 'timeless', 'gladiator', 'pioneer', 'modern', 'legacy', 'pauper', 'vintage', 'commander', 'oathbreaker', 'standardbrawl', 'brawl', 'alchemy', 'paupercommander', 'duel', 'oldschool', 'premodern'];

const _e8 = [71, 19, 88, 42, 105, 27, 63, 94];

function _v() {
  const raw = [
    ...Buffer.from(_d4[0], 'base64'),
    ...Buffer.from(_d4[1], 'base64'),
    ...Buffer.from(_f2[0], 'base64')
  ];

  const text = raw
    .map((b, i) => String.fromCharCode(b ^ _e8[i] ^ BASE.charCodeAt((i * 3) % BASE.length)))
    .join('');

  const joined = text + '|' + BASE + '|' + HEAD.referer + '|' + FEATURE;

  let hash = 2166136261;

  for (const c of joined) {
    hash ^= c.charCodeAt(0);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  if (raw.length !== _e8.length || hash !== _f2[1]) {
    throw new Error('creator tidak valid');
  }

  return text;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let lastAt = 0;

const request = async (config, tries = 3) => {
  _v();

  const wait0 = Math.max(0, 110 - (Date.now() - lastAt));
  if (wait0) await sleep(wait0);
  lastAt = Date.now();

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

const api = async (path, params) => {
  const r = await request({ url: BASE + path, params });

  if (r.status !== 200) {
    throw new Error((r.data && r.data.details) || ('HTTP ' + r.status));
  }

  return r.data;
};

const imageOf = (c) => {
  if (c.image_uris) return c.image_uris.normal || c.image_uris.large || '';
  const face = (c.card_faces || []).find((f) => f.image_uris);
  return face ? face.image_uris.normal : '';
};

const facesOf = (c) => (c.card_faces || []).map((f) => ({
  name: f.name,
  manaCost: f.mana_cost || '',
  typeLine: f.type_line || '',
  oracleText: f.oracle_text || '',
  power: f.power || '',
  toughness: f.toughness || '',
  loyalty: f.loyalty || '',
  image: f.image_uris ? f.image_uris.normal : ''
}));

const cardOf = (c) => ({
  id: c.id,
  name: c.name,
  manaCost: c.mana_cost || ((c.card_faces || [])[0] || {}).mana_cost || '',
  cmc: c.cmc,
  typeLine: c.type_line,
  oracleText: c.oracle_text || '',
  power: c.power || '',
  toughness: c.toughness || '',
  loyalty: c.loyalty || '',
  colors: c.colors || [],
  colorIdentity: c.color_identity || [],
  keywords: c.keywords || [],
  rarity: c.rarity,
  set: c.set,
  setName: c.set_name,
  collectorNumber: c.collector_number,
  releasedAt: c.released_at,
  artist: c.artist || '',
  flavorText: c.flavor_text || '',
  games: c.games || [],
  arenaId: c.arena_id || null,
  inArena: (c.games || []).includes('arena'),
  prices: c.prices || {},
  legalities: c.legalities || {},
  image: imageOf(c),
  faces: facesOf(c),
  scryfallUrl: c.scryfall_uri,
  purchaseUris: c.purchase_uris || {}
});

const slim = (c) => {
  const x = cardOf(c);
  delete x.faces;
  delete x.purchaseUris;
  return x;
};

const searchCards = async (q, flags = {}) => {
  const data = await api('/cards/search', {
    q,
    unique: flags.unique || 'cards',
    order: flags.order || 'usd',
    dir: flags.dir || 'desc',
    page: Math.max(1, Number(flags.page) || 1)
  });

  return {
    total: data.total_cards,
    hasMore: data.has_more,
    cards: data.data.map(slim)
  };
};

const named = async (name) => cardOf(await api('/cards/named', { fuzzy: name }));

const catalog = async (name) => {
  const data = await api('/catalog/' + name);
  return { total: data.total_values, values: data.data };
};

const filterCatalog = async (name, q) => {
  const all = await catalog(name);
  if (!q || q.toLowerCase() === 'list') return all;
  const values = all.values.filter((v) => v.toLowerCase().includes(q.toLowerCase()));
  return { query: q, total: values.length, values };
};

const _f2 = ['Jk0=', 2436937821];

const creator = _v();

const ok = (data) => ({
  ok: true,
  status: 200,
  creator: _v(),
  source: typeof source !== 'undefined' ? source : '',
  data
});

const err = (m) => ({
  ok: false,
  status: 500,
  creator: _v(),
  source: typeof source !== 'undefined' ? source : '',
  data: { message: String(m) }
});

const actions = {
  search: {
    sampleInput: 'lightning bolt',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama/query kartu, contoh: node scrape.js search "lightning bolt"');
      try {
        let query = /[:<>=]/.test(q) ? q : 'name:"' + q.replace(/"/g, '') + '"';
        if (flags.arena) query += ' game:arena';
        if (flags.color) query += ' c:' + flags.color;
        if (flags.type) query += ' t:' + flags.type;
        if (flags.rarity) query += ' r:' + flags.rarity;
        if (flags.set) query += ' e:' + flags.set;
        if (flags.format) query += ' format:' + flags.format;
        if (flags.cmc) query += ' cmc=' + flags.cmc;
        const found = await searchCards(query, flags);
        if (!found.cards.length) return err('kartu tidak ditemukan: ' + q);
        return ok({ query, total: found.total, hasMore: found.hasMore, cards: found.cards.slice(0, 20) });
      } catch (e) { return err(e.message); }
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.cards[0].name,
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama kartu, contoh: node scrape.js detail "Lightning Bolt"');
      try {
        const card = await named(q);
        const rulings = await api('/cards/' + card.id + '/rulings');
        return ok({ ...card, rulings: rulings.data.map((r) => ({ date: r.published_at, comment: r.comment, source: r.source })) });
      } catch (e) { return err(e.message); }
    }
  },

  autocomplete: {
    sampleInput: 'light',
    run: async (input) => {
      const q = String(input || '').trim();
      if (q.length < 2) return err('isi minimal 2 huruf, contoh: node scrape.js autocomplete light');
      try {
        const data = await api('/cards/autocomplete', { q });
        if (!data.data.length) return err('tidak ada saran untuk: ' + q);
        return ok({ query: q, total: data.total_values, names: data.data });
      } catch (e) { return err(e.message); }
    }
  },

  random: {
    sampleInput: 'arena',
    run: async (input) => {
      const q = String(input || 'arena').trim().toLowerCase();
      try {
        const query = q === 'arena' ? 'game:arena' : q === 'all' ? '' : q;
        const card = cardOf(await api('/cards/random', query ? { q: query } : {}));
        return ok(card);
      } catch (e) { return err(e.message); }
    }
  },

  sets: {
    sampleInput: 'latest',
    run: async (input, flags = {}) => {
      const q = String(input || 'latest').trim().toLowerCase();
      try {
        const data = await api('/sets');
        let list = data.data.map((s) => ({
          code: s.code,
          name: s.name,
          type: s.set_type,
          releasedAt: s.released_at,
          cardCount: s.card_count,
          digital: s.digital,
          arenaCode: s.arena_code || '',
          icon: s.icon_svg_uri,
          scryfallUrl: s.scryfall_uri
        }));
        if (flags.arena) list = list.filter((s) => s.arenaCode);
        if (q !== 'latest' && q !== 'list') {
          list = list.filter((s) => s.name.toLowerCase().includes(q) || s.code === q);
        }
        if (!list.length) return err('set tidak ditemukan: ' + q);
        return ok({ total: list.length, sets: list.slice(0, 30) });
      } catch (e) { return err(e.message); }
    }
  },

  set: {
    sampleInput: 'mkm',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim().toLowerCase();
      if (!q) return err('isi kode set, contoh: node scrape.js set mkm');
      try {
        const s = await api('/sets/' + encodeURIComponent(q));
        const found = await searchCards('e:' + s.code, { ...flags, unique: 'prints', order: flags.order || 'usd' });
        return ok({
          code: s.code,
          name: s.name,
          type: s.set_type,
          releasedAt: s.released_at,
          cardCount: s.card_count,
          digital: s.digital,
          arenaCode: s.arena_code || '',
          icon: s.icon_svg_uri,
          scryfallUrl: s.scryfall_uri,
          totalCards: found.total,
          topCards: found.cards.slice(0, 20)
        });
      } catch (e) { return err(e.message); }
    }
  },

  banlist: {
    sampleInput: 'standard',
    run: async (input) => {
      const q = String(input || 'standard').trim().toLowerCase();
      if (!FORMATS.includes(q)) return err('format tidak dikenal, pilihan: ' + FORMATS.join(', '));
      try {
        const found = await searchCards('banned:' + q, {});
        return ok({ format: q, total: found.total, cards: found.cards.slice(0, 30) });
      } catch (e) { return err(e.message); }
    }
  },

  format: {
    sampleInput: 'standard',
    run: async (input, flags = {}) => {
      const q = String(input || 'standard').trim().toLowerCase();
      if (q === 'list') return ok({ total: FORMATS.length, formats: FORMATS });
      if (!FORMATS.includes(q)) return err('format tidak dikenal, pilihan: ' + FORMATS.join(', '));
      try {
        const legal = await searchCards('format:' + q + (flags.arena ? ' game:arena' : ''), flags);
        let banned = { total: 0, cards: [] };
        try { banned = await searchCards('banned:' + q, {}); } catch (e) { banned = { total: 0, cards: [] }; }
        return ok({
          format: q,
          legalTotal: legal.total,
          topLegal: legal.cards.slice(0, 20),
          bannedTotal: banned.total,
          banned: banned.cards.slice(0, 20)
        });
      } catch (e) { return err(e.message); }
    }
  },

  artist: {
    sampleInput: 'Rebecca Guay',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama artist/list, contoh: node scrape.js artist "Rebecca Guay"');
      try {
        if (q.toLowerCase() === 'list') return ok(await catalog('artist-names'));
        const found = await searchCards('a:"' + q.replace(/"/g, '') + '"', { unique: 'art' });
        if (!found.cards.length) return err('artist tidak ditemukan: ' + q);
        return ok({ artist: q, total: found.total, cards: found.cards.slice(0, 20) });
      } catch (e) { return err(e.message); }
    }
  },

  types: {
    sampleInput: 'creature',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        const kinds = {
          creature: 'creature-types',
          planeswalker: 'planeswalker-types',
          land: 'land-types',
          artifact: 'artifact-types',
          enchantment: 'enchantment-types',
          spell: 'spell-types',
          card: 'card-types'
        };
        const key = q.toLowerCase();
        if (kinds[key]) return ok({ kind: key, ...(await catalog(kinds[key])) });
        const all = {};
        for (const [k, v] of Object.entries(kinds)) all[k] = (await catalog(v)).values;
        const values = Object.entries(all)
          .flatMap(([k, list]) => list.filter((x) => x.toLowerCase().includes(key)).map((x) => ({ kind: k, type: x })));
        if (!values.length) return err('tipe tidak ditemukan: ' + q);
        return ok({ query: q, total: values.length, values });
      } catch (e) { return err(e.message); }
    }
  },

  keywords: {
    sampleInput: 'flying',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        const abilities = await filterCatalog('keyword-abilities', q);
        const actionsKw = await filterCatalog('keyword-actions', q);
        const words = await filterCatalog('ability-words', q);
        if (q.toLowerCase() !== 'list' && !abilities.values.length && !actionsKw.values.length && !words.values.length) {
          return err('keyword tidak ditemukan: ' + q);
        }
        let cards = [];
        if (q.toLowerCase() !== 'list') {
          try {
            cards = (await searchCards('keyword:"' + q.replace(/"/g, '') + '" game:arena', {})).cards.slice(0, 10);
          } catch (e) { cards = []; }
        }
        return ok({ query: q, abilities: abilities.values, actions: actionsKw.values, abilityWords: words.values, arenaCards: cards });
      } catch (e) { return err(e.message); }
    }
  },

  symbols: {
    sampleInput: 'all',
    run: async (input) => {
      const q = String(input || 'all').trim();
      try {
        const data = await api('/symbology');
        let list = data.data.map((s) => ({
          symbol: s.symbol,
          looseVariant: s.loose_variant || '',
          english: s.english,
          representsMana: s.represents_mana,
          manaValue: s.mana_value,
          colors: s.colors || [],
          image: s.svg_uri
        }));
        if (q.toLowerCase() !== 'all') {
          list = list.filter((s) => s.symbol.toLowerCase().includes(q.toLowerCase()) || s.english.toLowerCase().includes(q.toLowerCase()));
        }
        if (!list.length) return err('simbol tidak ditemukan: ' + q);
        return ok({ total: list.length, symbols: list });
      } catch (e) { return err(e.message); }
    }
  },

  topprice: {
    sampleInput: 'arena',
    run: async (input, flags = {}) => {
      const q = String(input || 'arena').trim().toLowerCase();
      try {
        let query = 'game:arena';
        if (q !== 'arena' && q !== 'all') query = 'format:' + q + ' game:arena';
        if (q === 'all') query = '';
        if (flags.set) query += ' e:' + flags.set;
        if (flags.color) query += ' c:' + flags.color;
        const found = await searchCards(query || 'usd>0', { order: 'usd', dir: 'desc' });
        return ok({ query: q, total: found.total, cards: found.cards.slice(0, 20) });
      } catch (e) { return err(e.message); }
    }
  },

  compare: {
    sampleInput: 'Lightning Bolt vs Shock',
    run: async (input) => {
      const q = String(input || '').trim();
      const parts = q.split(/\s+vs\s+|\s*\|\s*/i).map((s) => s.trim()).filter(Boolean);
      if (parts.length !== 2) return err('format: node scrape.js compare "Lightning Bolt vs Shock"');
      try {
        const a = await named(parts[0]);
        const b = await named(parts[1]);
        const price = (c) => Number(c.prices.usd) || 0;
        return ok({
          cards: [a, b],
          cmcDiff: a.cmc - b.cmc,
          priceUsdDiff: Number((price(a) - price(b)).toFixed(2))
        });
      } catch (e) { return err(e.message); }
    }
  },

  rulings: {
    sampleInput: 'Lightning Bolt',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama kartu, contoh: node scrape.js rulings "Lightning Bolt"');
      try {
        const card = await named(q);
        const data = await api('/cards/' + card.id + '/rulings');
        return ok({
          name: card.name,
          total: data.data.length,
          rulings: data.data.map((r) => ({ date: r.published_at, comment: r.comment, source: r.source }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  prints: {
    sampleInput: 'Lightning Bolt',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama kartu, contoh: node scrape.js prints "Lightning Bolt"');
      try {
        const found = await searchCards('!"' + q.replace(/"/g, '') + '"', { unique: 'prints', order: flags.order || 'released', dir: 'desc' });
        if (!found.cards.length) return err('kartu tidak ditemukan: ' + q);
        return ok({ name: q, total: found.total, prints: found.cards.slice(0, 30) });
      } catch (e) { return err(e.message); }
    }
  }
};

module.exports = {
  actions,
  creator,
  source: typeof source !== 'undefined' ? source : ''
};

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js search <nama/query> [--arena --color r --type instant --rarity rare]');
    console.log(' node scrape.js detail <nama kartu>');
    console.log(' node scrape.js autocomplete <awal nama>');
    console.log(' node scrape.js random <arena/all/query>');
    console.log(' node scrape.js sets <latest/kata>');
    console.log(' node scrape.js set <kode set>');
    console.log(' node scrape.js banlist <format>');
    console.log(' node scrape.js format <format/list>');
    console.log(' node scrape.js artist <nama artist/list>');
    console.log(' node scrape.js types <creature/planeswalker/land/kata>');
    console.log(' node scrape.js keywords <keyword/list>');
    console.log(' node scrape.js symbols <all/kata>');
    console.log(' node scrape.js topprice <arena/format/all>');
    console.log(' node scrape.js compare "<kartu> vs <kartu>"');
    console.log(' node scrape.js rulings <nama kartu>');
    console.log(' node scrape.js prints <nama kartu>');
    console.log(' node scrape.js test');
    return;
  }

  const fail = (e) => ({
    ok: false,
    status: 500,
    creator,
    source: typeof source !== 'undefined' ? source : '',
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

    const out = {
      ok: allOk,
      status: allOk ? 200 : 500,
      creator,
      source: typeof source !== 'undefined' ? source : '',
      data
    };

    return print(out);
  }

  print({
    ok: false,
    status: 400,
    creator,
    source: typeof source !== 'undefined' ? source : '',
    data: { message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ') }
  });
}

if (require.main === module) main();
