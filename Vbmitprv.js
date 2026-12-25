/**
ᘎ 𝗡𝗮𝗺𝗲 : Pokemon GO
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://pokemon-go-api(.)github(.)io
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _a7 = ['D0JZ', 'Ampm'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://pokemon-go-api.github.io/pokemon-go-api';

const DUCK = 'https://raw.githubusercontent.com/bigfoott/ScrapedDuck/data';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  referer: BASE + '/'
};

const FEATURE = 'search,detail,moves,raid,shadow,eggs,research,events,weather,type,counters,generation,legendary,mega,costume,item,evolution,top';

const _b3 = [53, 91, 24, 77, 110, 38, 66, 99];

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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const request = async (config, tries = 3) => {
  _v();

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

const cache = {};

const getJson = (key, url) => {
  if (!cache[key]) {
    cache[key] = (async () => {
      const r = await request({ url, headers: { ...HEAD, accept: 'application/json' } });

      if (r.status !== 200) throw new Error(key + ': HTTP ' + r.status);
      if (!r.data || typeof r.data !== 'object') throw new Error(key + ': response bukan JSON');

      return r.data;
    })().catch((e) => {
      delete cache[key];
      throw e;
    });
  }

  return cache[key];
};

const pokedex = () => getJson('pokedex', BASE + '/api/pokedex.json');
const typesData = () => getJson('types', BASE + '/api/types.json');
const raidData = () => getJson('raidboss', BASE + '/api/raidboss.json');
const duck = (name) => getJson(name, DUCK + '/' + name + '.json');

const num = (v) => {
  const n = Number(String(v || '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

const typeName = (t) => (t && t.names && t.names.English) || '';

const className = (p) => {
  if (!p.pokemonClass) return '';
  return p.pokemonClass.replace('POKEMON_CLASS_', '').toLowerCase().replace('_', ' ');
};

const maxCp = (stats, cpm) => Math.max(10, Math.floor(
  (stats.attack + 15) * Math.sqrt(stats.defense + 15) * Math.sqrt(stats.stamina + 15) * cpm * cpm / 10
));

const slim = (p) => ({
  dex: p.dexNr,
  name: p.names.English,
  id: p.id,
  formId: p.formId,
  generation: p.generation,
  types: [typeName(p.primaryType), typeName(p.secondaryType)].filter(Boolean),
  class: className(p),
  stats: p.stats,
  maxCp40: maxCp(p.stats, 0.7903),
  maxCp50: maxCp(p.stats, 0.8403),
  image: (p.assets && p.assets.image) || '',
  shinyImage: (p.assets && p.assets.shinyImage) || ''
});

const moveSlim = (m, elite) => ({
  name: m.names.English,
  id: m.id,
  type: typeName(m.type),
  power: m.power,
  energy: m.energy,
  durationMs: m.durationMs,
  elite: !!elite,
  pvp: m.combat ? { power: m.combat.power, energy: m.combat.energy, turns: m.combat.turns } : null
});

const movesOf = (p) => ({
  quick: [
    ...Object.values(p.quickMoves || {}).map((m) => moveSlim(m, false)),
    ...Object.values(p.eliteQuickMoves || {}).map((m) => moveSlim(m, true))
  ],
  charged: [
    ...Object.values(p.cinematicMoves || {}).map((m) => moveSlim(m, false)),
    ...Object.values(p.eliteCinematicMoves || {}).map((m) => moveSlim(m, true))
  ]
});

const findPokemon = (list, q) => {
  const s = String(q).trim().toLowerCase();

  if (/^\d+$/.test(s)) return list.find((p) => p.dexNr === Number(s));

  return list.find((p) => p.names.English.toLowerCase() === s) ||
    list.find((p) => p.id.toLowerCase() === s.replace(/[\s-]/g, '_')) ||
    list.find((p) => p.names.English.toLowerCase().includes(s));
};

const evoSlim = (list, e) => {
  const target = list.find((p) => p.formId === e.formId) || list.find((p) => p.id === e.id);

  return {
    name: target ? target.names.English : e.id,
    dex: target ? target.dexNr : 0,
    candies: e.candies,
    item: e.item ? e.item.names.English : '',
    quests: (e.quests || []).map((x) => x.names.English)
  };
};

const detailOf = (list, p) => ({
  ...slim(p),
  names: p.names,
  moves: movesOf(p),
  evolutions: (p.evolutions || []).map((e) => evoSlim(list, e)),
  megaEvolutions: Object.values(p.megaEvolutions || {}).map((m) => ({
    name: m.names.English,
    types: [typeName(m.primaryType), typeName(m.secondaryType)].filter(Boolean),
    stats: m.stats,
    energyCost: m.energyCost,
    image: (m.assets && m.assets.image) || '',
    shinyImage: (m.assets && m.assets.shinyImage) || ''
  })),
  hasMegaEvolution: !!p.hasMegaEvolution,
  hasGigantamaxEvolution: !!p.hasGigantamaxEvolution,
  regionForms: Object.values(p.regionForms || {}).map((r) => ({
    name: r.names.English,
    formId: r.formId,
    types: [typeName(r.primaryType), typeName(r.secondaryType)].filter(Boolean),
    stats: r.stats,
    image: (r.assets && r.assets.image) || '',
    shinyImage: (r.assets && r.assets.shinyImage) || ''
  })),
  costumes: (p.assetForms || []).filter((a) => a.costume).map((a) => ({
    costume: a.costume,
    form: a.form || '',
    isFemale: !!a.isFemale,
    image: a.image,
    shinyImage: a.shinyImage || ''
  }))
});

const stripHtml = (s) => cheerio.load(String(s || '')).text().replace(/\s+/g, ' ').trim();

const _c9 = ['Gno=', 1485412872];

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
    sampleInput: 'Pikachu',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();

      try {
        const list = await pokedex();
        let found = list;

        if (q && q !== 'all') {
          const s = q.toLowerCase();
          found = found.filter((p) =>
            p.names.English.toLowerCase().includes(s) || String(p.dexNr) === s);
        }

        if (flags.type) {
          const t = String(flags.type).toLowerCase();
          found = found.filter((p) =>
            [typeName(p.primaryType), typeName(p.secondaryType)]
              .some((x) => x.toLowerCase() === t));
        }

        if (flags.gen) found = found.filter((p) => p.generation === num(flags.gen));
        if (flags.class) {
          found = found.filter((p) => className(p).includes(String(flags.class).toLowerCase()));
        }

        if (!found.length) return err('pokemon tidak ditemukan: ' + q);

        return ok({
          query: q,
          total: found.length,
          pokemon: found.slice(0, 20).map(slim)
        });
      } catch (e) { return err(e.message); }
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: 'Pikachu',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama/dex pokemon, contoh: node scrape.js detail Pikachu');

      try {
        const list = await pokedex();
        const p = findPokemon(list, q);

        if (!p) return err('pokemon tidak ditemukan: ' + q);

        return ok(detailOf(list, p));
      } catch (e) { return err(e.message); }
    }
  },

  moves: {
    sampleInput: 'Thunderbolt',
    run: async (input, flags = {}) => {
      const q = String(input || 'list').trim();

      try {
        const list = await pokedex();
        const all = new Map();

        for (const p of list) {
          const mv = movesOf(p);

          for (const kind of ['quick', 'charged']) {
            for (const m of mv[kind]) {
              if (!all.has(m.id)) all.set(m.id, { ...m, kind, users: [] });
              all.get(m.id).users.push(p.names.English);
            }
          }
        }

        let found = [...all.values()];

        if (flags.type) {
          found = found.filter((m) => m.type.toLowerCase() === String(flags.type).toLowerCase());
        }

        if (flags.kind) found = found.filter((m) => m.kind === String(flags.kind).toLowerCase());

        if (q.toLowerCase() !== 'list') {
          const s = q.toLowerCase();
          found = found.filter((m) => m.name.toLowerCase().includes(s));
        }

        if (!found.length) return err('move tidak ditemukan: ' + q);

        found.sort((a, b) => b.power - a.power);

        return ok({
          query: q,
          total: found.length,
          moves: found.slice(0, 20).map((m) => ({
            name: m.name,
            kind: m.kind,
            type: m.type,
            power: m.power,
            energy: m.energy,
            durationMs: m.durationMs,
            elite: m.elite,
            pvp: m.pvp,
            totalUsers: m.users.length,
            users: m.users.slice(0, 10)
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  raid: {
    sampleInput: 'all',
    run: async (input) => {
      const q = String(input || 'all').trim().toLowerCase();

      try {
        const data = await raidData();
        const tiers = {};

        for (const [tier, bosses] of Object.entries(data.currentList || {})) {
          if (tier.startsWith('shadow')) continue;
          if (q !== 'all' && !tier.toLowerCase().includes(q.replace('star', '').trim())) continue;

          tiers[tier] = bosses.map((b) => ({
            name: b.names.English,
            types: b.types,
            shiny: !!b.shiny,
            cpRange: b.cpRange,
            cpRangeBoost: b.cpRangeBoost,
            weatherBoost: b.weather,
            counters: b.counter,
            image: (b.assets && b.assets.image) || '',
            shinyImage: (b.assets && b.assets.shinyImage) || ''
          }));
        }

        if (!Object.keys(tiers).length) return err('tier raid tidak ditemukan, contoh: all, lvl1, lvl3, lvl5, mega');

        return ok({ tiers, note: 'boss raid saat ini, berubah mengikuti rotasi game' });
      } catch (e) { return err(e.message); }
    }
  },

  shadow: {
    sampleInput: 'all',
    run: async () => {
      try {
        const data = await raidData();
        const tiers = {};

        for (const [tier, bosses] of Object.entries(data.currentList || {})) {
          if (!tier.startsWith('shadow')) continue;

          tiers[tier] = bosses.map((b) => ({
            name: b.names.English,
            types: b.types,
            shiny: !!b.shiny,
            cpRange: b.cpRange,
            cpRangeBoost: b.cpRangeBoost,
            weatherBoost: b.weather,
            counters: b.counter,
            image: (b.assets && b.assets.image) || ''
          }));
        }

        if (!Object.keys(tiers).length) return err('shadow raid lagi kosong');

        return ok({ tiers, note: 'shadow raid boss saat ini dari Team GO Rocket' });
      } catch (e) { return err(e.message); }
    }
  },

  eggs: {
    sampleInput: 'all',
    run: async (input) => {
      const q = String(input || 'all').trim().toLowerCase().replace(/\s/g, '');

      try {
        const list = await duck('eggs');
        const found = q === 'all'
          ? list
          : list.filter((e) => e.eggType.replace(/\s/g, '').toLowerCase() === q);

        if (!found.length) return err('egg tidak ditemukan, pilihan: 1km, 2km, 5km, 7km, 10km, 12km, all');

        return ok({
          total: found.length,
          eggs: found.slice(0, 40).map((e) => ({
            name: e.name,
            eggType: e.eggType,
            shiny: !!e.canBeShiny,
            cp: e.combatPower,
            rarity: e.rarity,
            adventureSync: !!e.isAdventureSync,
            giftExchange: !!e.isGiftExchange,
            regional: !!e.isRegional,
            image: e.image
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  research: {
    sampleInput: 'all',
    run: async (input) => {
      const q = String(input || 'all').trim().toLowerCase();

      try {
        const list = await duck('research');
        const tasks = list.map((r) => ({
          task: stripHtml(r.text),
          rewards: (r.rewards || []).map((x) => ({
            name: x.name,
            shiny: !!x.canBeShiny,
            cp: x.combatPower,
            image: x.image
          }))
        }));

        const found = q === 'all'
          ? tasks
          : tasks.filter((t) =>
            t.task.toLowerCase().includes(q) ||
            t.rewards.some((x) => x.name.toLowerCase().includes(q)));

        if (!found.length) return err('research tidak ditemukan: ' + q);

        return ok({ total: found.length, tasks: found.slice(0, 30) });
      } catch (e) { return err(e.message); }
    }
  },

  events: {
    sampleInput: 'upcoming',
    run: async (input) => {
      const q = String(input || 'upcoming').trim().toLowerCase();

      try {
        const list = await duck('events');
        const now = Date.now();

        let found = list.filter((e) => e.start && e.end);

        if (q === 'upcoming') {
          found = found.filter((e) => new Date(e.end).getTime() >= now);
        } else if (q !== 'all') {
          found = found.filter((e) =>
            e.name.toLowerCase().includes(q) || e.eventType.toLowerCase().includes(q));
        }

        found.sort((a, b) => new Date(a.start) - new Date(b.start));

        if (!found.length) return err('event tidak ditemukan: ' + q);

        return ok({
          total: found.length,
          events: found.slice(0, 20).map((e) => ({
            name: e.name,
            type: e.eventType,
            heading: e.heading,
            start: e.start,
            end: e.end,
            image: e.image,
            link: e.link
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  weather: {
    sampleInput: 'all',
    run: async (input) => {
      const q = String(input || 'all').trim().toLowerCase();

      try {
        const list = await typesData();
        const byWeather = {};

        for (const t of list) {
          const w = t.weatherBoost.names.English;
          if (!byWeather[w]) byWeather[w] = [];
          byWeather[w].push(t.type);
        }

        const found = Object.entries(byWeather)
          .filter(([w]) => q === 'all' || w.toLowerCase().includes(q))
          .map(([weather, types]) => ({ weather, boostedTypes: types }));

        if (!found.length) return err('cuaca tidak ditemukan: ' + q);

        return ok({ total: found.length, weather: found });
      } catch (e) { return err(e.message); }
    }
  },

  type: {
    sampleInput: 'Electric',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi tipe, contoh: node scrape.js type Electric');

      try {
        const [types, list] = await Promise.all([typesData(), pokedex()]);
        const t = types.find((x) => x.type.toLowerCase() === q.toLowerCase());

        if (!t) return err('tipe tidak dikenal, pilihan: ' + types.map((x) => x.type).join(', '));

        const pokemon = list.filter((p) =>
          [typeName(p.primaryType), typeName(p.secondaryType)].includes(t.type));

        return ok({
          type: t.type,
          weakTo: t.doubleDamageFrom,
          resistTo: t.halfDamageFrom,
          immuneTo: t.noDamageFrom,
          weatherBoost: t.weatherBoost.names.English,
          totalPokemon: pokemon.length,
          topAttack: pokemon
            .slice()
            .sort((a, b) => b.stats.attack - a.stats.attack)
            .slice(0, 10)
            .map(slim)
        });
      } catch (e) { return err(e.message); }
    }
  },

  counters: {
    sampleInput: 'Pikachu',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama pokemon, contoh: node scrape.js counters Pikachu');

      try {
        const [types, list] = await Promise.all([typesData(), pokedex()]);
        const p = findPokemon(list, q);

        if (!p) return err('pokemon tidak ditemukan: ' + q);

        const myTypes = [typeName(p.primaryType), typeName(p.secondaryType)].filter(Boolean);
        const mult = {};

        for (const t of types) {
          let m = 1;

          for (const mine of myTypes) {
            const def = types.find((x) => x.type === mine);
            if (def.doubleDamageFrom.includes(t.type)) m *= 1.6;
            if (def.halfDamageFrom.includes(t.type)) m *= 0.625;
            if (def.noDamageFrom.includes(t.type)) m *= 0.390625;
          }

          if (m !== 1) mult[t.type] = Math.round(m * 1000) / 1000;
        }

        const weak = Object.entries(mult)
          .filter(([, m]) => m > 1)
          .sort((a, b) => b[1] - a[1]);

        const attackers = weak.slice(0, 3).map(([t, m]) => ({
          type: t,
          multiplier: m,
          pokemon: list
            .filter((x) => [typeName(x.primaryType), typeName(x.secondaryType)].includes(t))
            .sort((a, b) => b.stats.attack - a.stats.attack)
            .slice(0, 5)
            .map(slim)
        }));

        return ok({
          pokemon: slim(p),
          weaknesses: Object.fromEntries(weak),
          resistances: Object.fromEntries(
            Object.entries(mult).filter(([, m]) => m < 1).sort((a, b) => a[1] - b[1])),
          topCounters: attackers
        });
      } catch (e) { return err(e.message); }
    }
  },

  generation: {
    sampleInput: '1',
    run: async (input) => {
      const q = String(input || 'list').trim().toLowerCase();

      try {
        const list = await pokedex();

        if (q === 'list') {
          const gens = {};

          for (const p of list) gens[p.generation] = (gens[p.generation] || 0) + 1;

          return ok({
            generations: Object.entries(gens).map(([generation, total]) => ({
              generation: Number(generation),
              total
            }))
          });
        }

        const gen = num(q);
        const found = list.filter((p) => p.generation === gen);

        if (!found.length) return err('generasi tidak ditemukan, pilihan 1-9 atau list');

        return ok({
          generation: gen,
          total: found.length,
          pokemon: found.slice(0, 30).map(slim)
        });
      } catch (e) { return err(e.message); }
    }
  },

  legendary: {
    sampleInput: 'legendary',
    run: async (input) => {
      const q = String(input || 'legendary').trim().toLowerCase();

      try {
        const list = await pokedex();
        const found = list.filter((p) => className(p).includes(q));

        if (!found.length) {
          return err('class tidak ditemukan, pilihan: legendary, mythic, ultra beast');
        }

        return ok({
          class: q,
          total: found.length,
          pokemon: found.slice(0, 40).map(slim)
        });
      } catch (e) { return err(e.message); }
    }
  },

  mega: {
    sampleInput: 'all',
    run: async (input) => {
      const q = String(input || 'all').trim().toLowerCase();

      try {
        const list = await pokedex();
        const megas = [];

        for (const p of list) {
          for (const m of Object.values(p.megaEvolutions || {})) {
            megas.push({
              name: m.names.English,
              base: p.names.English,
              dex: p.dexNr,
              types: [typeName(m.primaryType), typeName(m.secondaryType)].filter(Boolean),
              stats: m.stats,
              energyCost: m.energyCost,
              image: (m.assets && m.assets.image) || '',
              shinyImage: (m.assets && m.assets.shinyImage) || ''
            });
          }
        }

        const found = q === 'all'
          ? megas
          : megas.filter((m) =>
            m.name.toLowerCase().includes(q) || m.base.toLowerCase().includes(q));

        if (!found.length) return err('mega tidak ditemukan: ' + q);

        return ok({ total: found.length, mega: found.slice(0, 40) });
      } catch (e) { return err(e.message); }
    }
  },

  costume: {
    sampleInput: 'Pikachu',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama pokemon, contoh: node scrape.js costume Pikachu');

      try {
        const list = await pokedex();

        if (q.toLowerCase() === 'all') {
          const found = list
            .map((p) => ({
              name: p.names.English,
              dex: p.dexNr,
              totalCostumes: (p.assetForms || []).filter((a) => a.costume).length
            }))
            .filter((p) => p.totalCostumes > 0)
            .sort((a, b) => b.totalCostumes - a.totalCostumes);

          return ok({ total: found.length, pokemon: found.slice(0, 30) });
        }

        const p = findPokemon(list, q);
        if (!p) return err('pokemon tidak ditemukan: ' + q);

        const costumes = detailOf(list, p).costumes;

        return ok({
          pokemon: p.names.English,
          dex: p.dexNr,
          total: costumes.length,
          costumes
        });
      } catch (e) { return err(e.message); }
    }
  },

  item: {
    sampleInput: 'poke-ball',
    run: async (input) => {
      const q = String(input || '').trim().toLowerCase().replace(/\s+/g, '-');
      if (!q) return err('isi nama item, contoh: node scrape.js item poke-ball');

      try {
        const list = await getJson('items', 'https://pokeapi.co/api/v2/item?limit=3000');
        const hit = list.results.find((x) => x.name === q) ||
          list.results.find((x) => x.name.includes(q));

        if (!hit) return err('item tidak ditemukan: ' + q);

        const d = await getJson('item-' + hit.name, hit.url);
        const en = (arr) => {
          const x = (arr || []).find((y) => y.language && y.language.name === 'en');
          return x ? (x.effect || x.flavor_text || x.name || '') : '';
        };

        return ok({
          name: hit.name,
          id: d.id,
          category: d.category.name,
          cost: d.cost,
          attributes: d.attributes.map((a) => a.name),
          effect: en(d.effect_entries),
          flavorText: en(d.flavor_text_entries),
          sprite: (d.sprites && d.sprites.default) || '',
          note: 'data item dari PokeAPI, sebagian item ini juga ada di Pokemon GO'
        });
      } catch (e) { return err(e.message); }
    }
  },

  evolution: {
    sampleInput: 'Eevee',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama pokemon, contoh: node scrape.js evolution Eevee');

      try {
        const list = await pokedex();
        const p = findPokemon(list, q);

        if (!p) return err('pokemon tidak ditemukan: ' + q);

        const pre = list
          .filter((x) => (x.evolutions || []).some((e) => e.id === p.id))
          .map((x) => ({ name: x.names.English, dex: x.dexNr }));

        const chain = [];
        const walk = (cur, depth) => {
          if (depth > 3) return;

          for (const e of cur.evolutions || []) {
            chain.push({ from: cur.names.English, ...evoSlim(list, e) });

            const next = list.find((x) => x.id === e.id);
            if (next) walk(next, depth + 1);
          }
        };

        walk(p, 0);

        return ok({
          pokemon: p.names.English,
          dex: p.dexNr,
          evolvesFrom: pre,
          evolutions: chain
        });
      } catch (e) { return err(e.message); }
    }
  },

  top: {
    sampleInput: 'attack',
    run: async (input, flags = {}) => {
      const stat = String(input || 'attack').trim().toLowerCase();

      if (!['attack', 'defense', 'stamina'].includes(stat)) {
        return err('stat tidak dikenal, pilihan: attack, defense, stamina');
      }

      try {
        const list = await pokedex();
        let found = list.slice();

        if (flags.type) {
          found = found.filter((p) =>
            [typeName(p.primaryType), typeName(p.secondaryType)]
              .some((x) => x.toLowerCase() === String(flags.type).toLowerCase()));
        }

        if (flags.gen) found = found.filter((p) => p.generation === num(flags.gen));

        found.sort((a, b) => b.stats[stat] - a.stats[stat]);

        return ok({
          stat,
          total: found.length,
          pokemon: found.slice(0, 20).map(slim)
        });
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
    console.log(' node scrape.js search <nama/all> [--type Electric --gen 1]');
    console.log(' node scrape.js detail <nama/dex>');
    console.log(' node scrape.js moves <nama move/list> [--type Electric --kind charged]');
    console.log(' node scrape.js raid <all/lvl1/lvl3/lvl5/mega>');
    console.log(' node scrape.js shadow');
    console.log(' node scrape.js eggs <all/2km/5km/7km/10km/12km>');
    console.log(' node scrape.js research <all/kata>');
    console.log(' node scrape.js events <upcoming/all/kata>');
    console.log(' node scrape.js weather <all/nama cuaca>');
    console.log(' node scrape.js type <tipe>');
    console.log(' node scrape.js counters <nama pokemon>');
    console.log(' node scrape.js generation <1-9/list>');
    console.log(' node scrape.js legendary <legendary/mythic/ultra beast>');
    console.log(' node scrape.js mega <all/nama>');
    console.log(' node scrape.js costume <nama/all>');
    console.log(' node scrape.js item <nama item>');
    console.log(' node scrape.js evolution <nama pokemon>');
    console.log(' node scrape.js top <attack/defense/stamina> [--type Dragon]');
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
  const cache2 = {};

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

      if (!r || r.ok !== true) {
        throw new Error('butuh ' + n + ': ' + ((r && r.data && r.data.message) || 'gagal'));
      }
    }

    return typeof a.sampleInput === 'function' ? a.sampleInput(cache2) : a.sampleInput;
  };

  const runSample = async (name) => {
    if (!cache2[name]) {
      try {
        cache2[name] = await actions[name].run(await getSample(name), {});
      } catch (e) {
        cache2[name] = fail(e);
      }
    }

    return cache2[name];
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

    const allowEmpty = Object.keys(actions).filter((n) => actions[n].allowEmpty);

    if (allowEmpty.length) out.allowEmpty = allowEmpty;

    return print(out);
  }

  print({
    ok: false,
    status: 400,
    creator,
    source: typeof source !== 'undefined' ? source : '',
    data: {
      message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ')
    }
  });
}

if (require.main === module) main();
