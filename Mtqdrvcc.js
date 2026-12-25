/**
ᘎ 𝗡𝗮𝗺𝗲 : Albion Online
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://gameinfo-sgp(.)albiononline(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _d4 = ['fQoZ', 'a2kZ'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://gameinfo-sgp.albiononline.com';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  referer: BASE + '/api/gameinfo'
};

const REGIONS = {
  asia: { game: 'https://gameinfo-sgp.albiononline.com', market: 'https://east.albion-online-data.com' },
  europe: { game: 'https://gameinfo-ams.albiononline.com', market: 'https://europe.albion-online-data.com' },
  americas: { game: 'https://gameinfo.albiononline.com', market: 'https://west.albion-online-data.com' }
};

const CITIES = 'Caerleon,Bridgewatch,Lymhurst,Martlock,Thetford,Fort Sterling,Brecilien,Black Market';

const FEATURE = 'search,stalker,guild,kills,battles,rankings,market,gold,item';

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

const request = async (config, tries = 3) => {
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

const regionOf = (flags = {}) => {
  const name = String(flags.region || 'asia').toLowerCase();
  if (!REGIONS[name]) throw new Error('region tidak dikenal, pilihan: asia, europe, americas');
  return { name, ...REGIONS[name] };
};

const game = async (flags, path) => {
  _v();
  const region = regionOf(flags);
  const r = await request({ url: region.game + '/api/gameinfo' + path });
  if (r.status !== 200) throw new Error(path.split('?')[0] + ': HTTP ' + r.status);
  return r.data;
};

const marketApi = async (flags, path) => {
  _v();
  const region = regionOf(flags);
  const r = await request({ url: region.market + '/api/v2/stats' + path });
  if (r.status !== 200) throw new Error('market: HTTP ' + r.status);
  return r.data;
};

const gear = (equipment) => Object.fromEntries(
  Object.entries(equipment || {})
    .filter(([, v]) => v && v.Type)
    .map(([slot, v]) => [slot, {
      item: v.Type,
      count: v.Count,
      quality: v.Quality,
      image: 'https://render.albiononline.com/v1/item/' + encodeURIComponent(v.Type) + '.png'
    }])
);

const eventOf = (e) => ({
  eventId: e.EventId,
  time: e.TimeStamp,
  participants: e.numberOfParticipants,
  groupMembers: e.groupMemberCount,
  killFame: e.Killer && e.Killer.KillFame,
  killer: {
    name: e.Killer.Name,
    id: e.Killer.Id,
    guild: e.Killer.GuildName || '',
    alliance: e.Killer.AllianceName || '',
    itemPower: Math.round(e.Killer.AverageItemPower || 0),
    gear: gear(e.Killer.Equipment)
  },
  victim: {
    name: e.Victim.Name,
    id: e.Victim.Id,
    guild: e.Victim.GuildName || '',
    alliance: e.Victim.AllianceName || '',
    itemPower: Math.round(e.Victim.AverageItemPower || 0),
    deathFame: e.Victim.DeathFame,
    gear: gear(e.Victim.Equipment),
    inventory: (e.Victim.Inventory || []).filter(Boolean).map((v) => ({ item: v.Type, count: v.Count, quality: v.Quality }))
  }
});

const playerOf = (p) => ({
  name: p.Name,
  id: p.Id,
  guild: p.GuildName || '',
  guildId: p.GuildId || '',
  alliance: p.AllianceName || '',
  allianceId: p.AllianceId || '',
  avatar: p.Avatar || '',
  killFame: p.KillFame,
  deathFame: p.DeathFame,
  fameRatio: p.FameRatio
});

const findPlayer = async (flags, input) => {
  if (/^[A-Za-z0-9_-]{20,}$/.test(input)) return { Id: input, Name: input };
  const data = await game(flags, '/search?q=' + encodeURIComponent(input));
  const exact = (data.players || []).find((p) => p.Name.toLowerCase() === input.toLowerCase());
  const picked = exact || (data.players || [])[0];
  if (!picked) throw new Error('player tidak ditemukan: ' + input);
  return picked;
};

const findGuild = async (flags, input) => {
  if (/^[A-Za-z0-9_-]{20,}$/.test(input)) return { Id: input, Name: input };
  const data = await game(flags, '/search?q=' + encodeURIComponent(input));
  const exact = (data.guilds || []).find((g) => g.Name.toLowerCase() === input.toLowerCase());
  const picked = exact || (data.guilds || [])[0];
  if (!picked) throw new Error('guild tidak ditemukan: ' + input);
  return picked;
};

const _f2 = ['LU8=', 3436433710];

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
    sampleInput: 'Robinhoodrs',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama player atau guild, contoh: node scrape.js search Robinhoodrs');
      try {
        const data = await game(flags, '/search?q=' + encodeURIComponent(q));
        const players = (data.players || []).map(playerOf);
        const guilds = (data.guilds || []).map((g) => ({
          name: g.Name, id: g.Id, allianceId: g.AllianceId || '', deathFame: g.DeathFame
        }));
        if (!players.length && !guilds.length) return err('search: hasil kosong untuk ' + q);
        return ok({ region: regionOf(flags).name, query: q, totalPlayers: players.length, players, totalGuilds: guilds.length, guilds });
      } catch (e) { return err(e.message); }
    }
  },

  stalker: {
    sampleInput: 'Robinhoodrs',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama player, contoh: node scrape.js stalker Robinhoodrs');
      try {
        const found = await findPlayer(flags, q);
        const [profile, kills, deaths] = await Promise.all([
          game(flags, '/players/' + found.Id),
          game(flags, '/players/' + found.Id + '/kills'),
          game(flags, '/players/' + found.Id + '/deaths')
        ]);
        return ok({
          region: regionOf(flags).name,
          ...playerOf(profile),
          lifetime: profile.LifetimeStatistics,
          recentKills: (kills || []).slice(0, 10).map(eventOf),
          recentDeaths: (deaths || []).slice(0, 10).map(eventOf),
          note: 'Inventory, silver, dan bank player tidak publik.'
        });
      } catch (e) { return err(e.message); }
    }
  },

  guild: {
    sampleInput: 'Kamikaze',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama guild, contoh: node scrape.js guild Kamikaze');
      try {
        const found = await findGuild(flags, q);
        const [info, members] = await Promise.all([
          game(flags, '/guilds/' + found.Id),
          game(flags, '/guilds/' + found.Id + '/members')
        ]);
        let alliance = null;
        if (info.AllianceId) {
          try { alliance = await game(flags, '/alliances/' + info.AllianceId); } catch (_) {}
        }
        const sorted = (members || []).map(playerOf).sort((a, b) => b.killFame - a.killFame);
        return ok({
          region: regionOf(flags).name,
          name: info.Name,
          id: info.Id,
          founder: info.FounderName,
          founded: info.Founded,
          memberCount: info.MemberCount,
          killFame: info.killFame,
          deathFame: info.DeathFame,
          alliance: alliance ? {
            name: alliance.AllianceName, tag: alliance.AllianceTag, id: alliance.AllianceId,
            founder: alliance.FounderName, totalPlayers: alliance.NumPlayers,
            guilds: (alliance.Guilds || []).map((g) => ({ name: g.Name, id: g.Id }))
          } : null,
          topMembers: sorted.slice(0, 20),
          totalMembers: sorted.length
        });
      } catch (e) { return err(e.message); }
    }
  },

  kills: {
    sampleInput: '10',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      try {
        if (/^\d{6,}$/.test(q)) {
          const data = await game(flags, '/events/' + q);
          return ok({ region: regionOf(flags).name, event: eventOf(data) });
        }
        const limit = Math.min(Math.max(Number(q) || 10, 1), 51);
        const data = await game(flags, '/events?limit=' + limit + '&offset=0');
        if (!data.length) return err('kills: hasil kosong');
        return ok({ region: regionOf(flags).name, total: data.length, kills: data.map(eventOf) });
      } catch (e) { return err(e.message); }
    }
  },

  battles: {
    sampleInput: '5',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim().toLowerCase();
      const sort = q === 'top' ? 'totalFame' : 'recent';
      const limit = Math.min(Math.max(Number(flags.limit) || 5, 1), 20);
      try {
        const data = await game(flags, '/battles?limit=' + limit + '&offset=0&sort=' + sort);
        if (!data.length) return err('battles: hasil kosong');
        return ok({
          region: regionOf(flags).name,
          sort,
          total: data.length,
          battles: data.map((b) => ({
            id: b.id,
            startTime: b.startTime,
            endTime: b.endTime,
            totalFame: b.totalFame,
            totalKills: b.totalKills,
            totalPlayers: Object.keys(b.players || {}).length,
            topPlayers: Object.values(b.players || {})
              .sort((a, c) => c.killFame - a.killFame).slice(0, 10)
              .map((p) => ({ name: p.name, id: p.id, kills: p.kills, deaths: p.deaths, killFame: p.killFame, guild: p.guildName || '', alliance: p.allianceName || '' })),
            guilds: Object.values(b.guilds || {}).map((g) => ({ name: g.name, kills: g.kills, deaths: g.deaths, killFame: g.killFame })),
            alliances: Object.values(b.alliances || {}).map((a) => ({ name: a.name, kills: a.kills, deaths: a.deaths, killFame: a.killFame }))
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  rankings: {
    sampleInput: 'top',
    run: async (input, flags = {}) => {
      try {
        const [events, battles] = await Promise.all([
          game(flags, '/events?limit=51&offset=0'),
          game(flags, '/battles?limit=10&offset=0&sort=totalFame')
        ]);
        const topKills = [...events]
          .sort((a, b) => (b.Killer.KillFame || 0) - (a.Killer.KillFame || 0))
          .slice(0, 10).map(eventOf);
        return ok({
          region: regionOf(flags).name,
          topKills,
          topBattles: battles.map((b) => ({
            id: b.id, startTime: b.startTime, totalFame: b.totalFame,
            totalKills: b.totalKills, totalPlayers: Object.keys(b.players || {}).length
          })),
          note: 'Ranking dari kill dan battle terbaru server, bukan leaderboard musim resmi.'
        });
      } catch (e) { return err(e.message); }
    }
  },

  market: {
    sampleInput: 'T4_BAG',
    run: async (input, flags = {}) => {
      const item = String(input || '').trim().toUpperCase();
      if (!/^[A-Z0-9_@]+$/.test(item)) return err('isi item id, contoh: node scrape.js market T4_BAG');
      try {
        const locations = String(flags.city || CITIES);
        const [prices, history] = await Promise.all([
          marketApi(flags, '/prices/' + encodeURIComponent(item) + '?locations=' + encodeURIComponent(locations)),
          marketApi(flags, '/history/' + encodeURIComponent(item) + '?locations=Caerleon&time-scale=24').catch(() => [])
        ]);
        const rows = (prices || []).filter((p) => p.sell_price_min > 0 || p.buy_price_max > 0);
        if (!rows.length) return err('market: tidak ada harga untuk ' + item);
        const cheapest = [...rows].filter((p) => p.sell_price_min > 0)
          .sort((a, b) => a.sell_price_min - b.sell_price_min)[0];
        return ok({
          region: regionOf(flags).name,
          item,
          image: 'https://render.albiononline.com/v1/item/' + encodeURIComponent(item) + '.png',
          cheapest: cheapest ? { city: cheapest.city, quality: cheapest.quality, sellPrice: cheapest.sell_price_min, date: cheapest.sell_price_min_date } : null,
          prices: rows.map((p) => ({
            city: p.city, quality: p.quality,
            sellMin: p.sell_price_min, sellMinDate: p.sell_price_min_date,
            sellMax: p.sell_price_max, buyMax: p.buy_price_max, buyMaxDate: p.buy_price_max_date
          })),
          historyCaerleon: (history || []).map((h) => ({
            quality: h.quality,
            data: (h.data || []).slice(-14).map((d) => ({ date: d.timestamp, avgPrice: d.avg_price, itemCount: d.item_count }))
          })),
          note: 'Harga dari Albion Online Data Project, tergantung data yang diupload pemain.'
        });
      } catch (e) { return err(e.message); }
    }
  },

  gold: {
    sampleInput: '10',
    run: async (input, flags = {}) => {
      const count = Math.min(Math.max(Number(input) || 10, 1), 100);
      try {
        const data = await marketApi(flags, '/gold?count=' + count);
        if (!data.length) return err('gold: hasil kosong');
        const prices = data.map((d) => d.price);
        return ok({
          region: regionOf(flags).name,
          latest: data[0],
          highest: Math.max(...prices),
          lowest: Math.min(...prices),
          total: data.length,
          history: data
        });
      } catch (e) { return err(e.message); }
    }
  },

  item: {
    sampleInput: 'T4_BAG',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      if (!q) return err('isi item id atau nama, contoh: node scrape.js item T4_BAG');
      try {
        let id = q.toUpperCase();
        let found = null;
        if (!/^[A-Z0-9_@]+$/.test(id) || !id.includes('_')) {
          const results = await game(flags, '/items/search?q=' + encodeURIComponent(q) + '&limit=10');
          if (!results.length) return err('item tidak ditemukan: ' + q);
          found = results;
          id = results[0].uniqueName;
        }
        const data = await game(flags, '/items/' + encodeURIComponent(id) + '/data');
        const names = data.localizedNames || {};
        return ok({
          region: regionOf(flags).name,
          id: data.uniqueName,
          name: names['EN-US'] || data.uniqueName,
          nameId: names['ID-ID'] || '',
          tier: data.tier,
          category: data.categoryId,
          itemType: data.itemType,
          enchantmentLevel: data.enchantmentLevel,
          image: 'https://render.albiononline.com/v1/item/' + encodeURIComponent(data.uniqueName) + '.png',
          enchantments: data.enchantments && data.enchantments.enchantments
            ? data.enchantments.enchantments.map((e) => ({
              level: e.enchantmentLevel, itemPower: e.itemPower, durability: e.durability,
              crafting: e.craftingRequirements ? {
                focus: e.craftingRequirements.craftingFocus,
                resources: (e.craftingRequirements.craftResourceList || []).map((r) => ({ item: r.uniqueName, count: r.count }))
              } : null
            })) : [],
          searchResults: found ? found.map((r) => ({ id: r.uniqueName, tier: r.tier, category: r.categoryId })) : []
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
    console.log(' node scrape.js search <nama player/guild>');
    console.log(' node scrape.js stalker <nama player>');
    console.log(' node scrape.js guild <nama guild>');
    console.log(' node scrape.js kills <jumlah|event id>');
    console.log(' node scrape.js battles <recent|top>');
    console.log(' node scrape.js rankings top');
    console.log(' node scrape.js market <item id>');
    console.log(' node scrape.js gold <jumlah>');
    console.log(' node scrape.js item <item id/nama>');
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

      if (!r || r.ok !== true) {
        throw new Error('butuh ' + n + ': ' + ((r && r.data && r.data.message) || 'gagal'));
      }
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
