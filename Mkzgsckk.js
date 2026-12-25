/**
ᘎ 𝗡𝗮𝗺𝗲 : BanG Dream
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://play(.)google(.)com/store/apps/details?id=com.bushiroad.en.bangdreamgbp
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _d4 = ['fQoZ', 'b2Qf'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://bestdori.com';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  referer: BASE + '/info/cards'
};

const FEATURE = 'search,detail,member,band,song,event,gacha,stamp,costume,comics,login,mission,skill,degree,top,compare,cutoff';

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
const cache = {};

const request = async (config, tries = 3) => {
  _v();

  for (let i = 1; ; i++) {
    let res;

    try {
      res = await axios({ timeout: 30000, headers: HEAD, validateStatus: () => true, ...config });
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

const SPEC = {
  cards: 5, characters: 5, bands: 1, songs: 7, events: 6, gacha: 5,
  stamps: 2, costumes: 5, comics: 5, loginCampaigns: 5, missions: 5,
  skills: 5, degrees: 1, archives: 5
};

const data = async (name) => {
  if (!cache[name]) {
    const r = await request({ url: BASE + '/api/' + name + '/all.' + SPEC[name] + '.json' });
    if (r.status !== 200) throw new Error(name + ': HTTP ' + r.status);
    cache[name] = r.data;
  }

  return cache[name];
};

const entries = async (name) =>
  Object.entries(await data(name)).map(([id, v]) => ({ id: Number(id), ...v }));

const en = (arr) => (Array.isArray(arr) ? (arr[1] || arr[0] || '') : (arr || ''));
const jp = (arr) => (Array.isArray(arr) ? (arr[0] || '') : (arr || ''));
const date = (arr, server = 1) => {
  const t = Array.isArray(arr) ? Number(arr[server]) : Number(arr);
  return t > 100000000000 ? new Date(t).toISOString() : '';
};
const has = (text, q) => String(text || '').toLowerCase().includes(String(q).toLowerCase());

const bandName = async (id) => {
  const bands = await data('bands');
  return bands[id] ? en(bands[id].bandName) : '';
};

const charOf = async (id) => {
  const chars = await data('characters');
  const c = chars[id];
  if (!c) return { id: Number(id), name: '' };
  return {
    id: Number(id),
    name: en(c.characterName),
    nameJp: jp(c.characterName),
    nickname: en(c.nickname),
    bandId: c.bandId || null,
    band: c.bandId ? await bandName(c.bandId) : '',
    color: c.colorCode || '',
    type: c.characterType
  };
};

const skillOf = async (id) => {
  const skills = await data('skills');
  const s = skills[id];
  if (!s) return null;
  return {
    id: Number(id),
    name: en(s.simpleDescription),
    description: en(s.description),
    duration: s.duration
  };
};

const maxStat = (card) => {
  const levels = Object.keys(card.stat || {}).filter((k) => /^\d+$/.test(k)).map(Number);
  const level = levels.length ? Math.max(...levels) : 0;
  const s = (card.stat || {})[level] || {};
  const ep = ((card.stat || {}).episodes || []).reduce((a, e) => ({
    performance: a.performance + (e.performance || 0),
    technique: a.technique + (e.technique || 0),
    visual: a.visual + (e.visual || 0)
  }), { performance: 0, technique: 0, visual: 0 });
  const total = (s.performance || 0) + (s.technique || 0) + (s.visual || 0) +
    ep.performance + ep.technique + ep.visual;
  return { level, ...s, episodeBonus: ep, total };
};

const slimCard = async (card) => ({
  id: card.id,
  title: en(card.prefix),
  titleJp: jp(card.prefix),
  member: await charOf(card.characterId),
  rarity: card.rarity,
  attribute: card.attribute,
  type: card.type,
  skill: await skillOf(card.skillId),
  stat: maxStat(card),
  releasedAtEn: date(card.releasedAt, 1),
  releasedAtJp: date(card.releasedAt, 0),
  image: BASE + '/assets/en/characters/resourceset/' + card.resourceSetName + '_rip/card_' + (card.rarity >= 5 ? 'after_training' : 'normal') + '.png',
  trainedImage: BASE + '/assets/en/characters/resourceset/' + card.resourceSetName + '_rip/card_after_training.png',
  url: BASE + '/info/cards/' + card.id
});

const findCards = async (q, flags = {}) => {
  let list = await entries('cards');
  const chars = await data('characters');

  if (q && q !== 'all') {
    list = list.filter((c) =>
      has(en(c.prefix), q) || has(jp(c.prefix), q) ||
      has(chars[c.characterId] && en(chars[c.characterId].characterName), q) ||
      String(c.id) === String(q));
  }
  if (flags.rarity) list = list.filter((c) => c.rarity === Number(flags.rarity));
  if (flags.attribute) list = list.filter((c) => c.attribute === String(flags.attribute).toLowerCase());
  if (flags.type) list = list.filter((c) => has(c.type, flags.type));
  if (flags.band) {
    const bands = await entries('bands');
    const hit = bands.find((b) => has(en(b.bandName), flags.band));
    if (hit) list = list.filter((c) => chars[c.characterId] && chars[c.characterId].bandId === hit.id);
  }

  return list.sort((a, b) => b.rarity - a.rarity || maxStat(b).total - maxStat(a).total);
};

const slimSong = async (s) => ({
  id: s.id,
  title: en(s.musicTitle),
  titleJp: jp(s.musicTitle),
  band: await bandName(s.bandId),
  bandId: s.bandId,
  tag: s.tag,
  length: s.length,
  difficulties: Object.entries(s.difficulty || {}).map(([k, v]) => ({
    difficulty: ['easy', 'normal', 'hard', 'expert', 'special'][Number(k)] || k,
    level: v.playLevel,
    notes: (s.notes || {})[k] || null
  })),
  bpm: s.bpm && s.bpm[3] ? s.bpm[3][0].bpm : null,
  jacketImage: (s.jacketImage || [''])[0],
  publishedAtEn: date(s.publishedAt, 1),
  url: BASE + '/info/songs/' + s.id
});

const serverIndex = (flags = {}) =>
  ({ jp: 0, en: 1, tw: 2, cn: 3, kr: 4 })[String(flags.server || 'en').toLowerCase()] ?? 1;

const timed = async (name, nameField, startField, endField, q, flags) => {
  const server = serverIndex(flags);
  const now = Date.now();
  let list = (await entries(name)).filter((x) => x[startField] && x[startField][server]);

  if (q === 'current') {
    list = list.filter((x) => Number(x[startField][server]) <= now && now <= Number(x[endField][server]));
  } else if (q === 'upcoming') {
    list = list.filter((x) => Number(x[startField][server]) > now)
      .sort((a, b) => Number(a[startField][server]) - Number(b[startField][server]));
  } else if (q !== 'list' && q !== 'all') {
    list = list.filter((x) => has(en(x[nameField]), q) || has(jp(x[nameField]), q) || String(x.id) === q);
  }

  if (q === 'current' || q === 'list' || q === 'all') {
    list.sort((a, b) => Number(b[startField][server]) - Number(a[startField][server]));
  }

  return { list, server };
};

const _f2 = ['JVo=', 2956013981];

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
    sampleInput: 'Kasumi',
    run: async (input, flags = {}) => {
      const q = String(input || 'all').trim();
      try {
        const list = await findCards(q, flags);
        if (!list.length) return err('card tidak ditemukan: ' + q);
        return ok({
          query: q, filters: flags, total: list.length,
          cards: await Promise.all(list.slice(0, 20).map(slimCard))
        });
      } catch (e) { return err(e.message); }
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: (c) => String(c.search.data.cards[0].id),
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi id/nama card, contoh: node scrape.js detail Kasumi');
      try {
        const list = await findCards(q);
        if (!list.length) return err('card tidak ditemukan: ' + q);
        const card = /^\d+$/.test(q) ? list.find((c) => c.id === Number(q)) || list[0] : list[0];
        const r = await request({ url: BASE + '/api/cards/' + card.id + '.json' });
        const full = r.status === 200 ? r.data : {};
        return ok({
          ...(await slimCard(card)),
          episodes: full.episodes && full.episodes.entries
            ? full.episodes.entries.map((e) => ({
              title: en(e.title), type: e.episodeType, releaseLevel: e.releaseLevel,
              bonus: { performance: e.appendPerformance, technique: e.appendTechnique, visual: e.appendVisual }
            })) : [],
          otherCards: await Promise.all(list.slice(0, 10).map(slimCard))
        });
      } catch (e) { return err(e.message); }
    }
  },

  member: {
    sampleInput: 'Kasumi',
    run: async (input, flags = {}) => {
      const q = String(input || 'list').trim();
      try {
        let list = await entries('characters');
        if (flags.band) {
          const bands = await entries('bands');
          const hit = bands.find((b) => has(en(b.bandName), flags.band));
          if (hit) list = list.filter((c) => c.bandId === hit.id);
        }
        if (q !== 'list' && q !== 'all') {
          list = list.filter((c) => has(en(c.characterName), q) || has(jp(c.characterName), q) || String(c.id) === q);
        }
        if (!list.length) return err('member tidak ditemukan: ' + q);
        const members = [];
        for (const c of list.slice(0, 40)) {
          const cards = (await entries('cards')).filter((x) => x.characterId === c.id);
          members.push({
            ...(await charOf(c.id)),
            totalCards: cards.length,
            topCard: cards.length
              ? await slimCard(cards.sort((a, b) => maxStat(b).total - maxStat(a).total)[0]) : null
          });
        }
        return ok({ query: q, total: list.length, members });
      } catch (e) { return err(e.message); }
    }
  },

  band: {
    sampleInput: "Poppin'Party",
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        let list = await entries('bands');
        if (q !== 'list' && q !== 'all') {
          list = list.filter((b) => has(en(b.bandName), q) || String(b.id) === q)
            .sort((a, b) => (en(b.bandName).toLowerCase() === q.toLowerCase()) -
              (en(a.bandName).toLowerCase() === q.toLowerCase()) || a.id - b.id);
        }
        if (!list.length) return err('band tidak ditemukan: ' + q);
        const bands = [];
        for (const b of list.slice(0, 20)) {
          const members = (await entries('characters')).filter((c) => c.bandId === b.id);
          const songs = (await entries('songs')).filter((s) => s.bandId === b.id);
          bands.push({
            id: b.id, name: en(b.bandName),
            members: await Promise.all(members.map((m) => charOf(m.id))),
            totalSongs: songs.length,
            songs: await Promise.all(songs.slice(0, 10).map(slimSong)),
            url: BASE + '/info/bands/' + b.id
          });
        }
        return ok({ query: q, total: list.length, bands });
      } catch (e) { return err(e.message); }
    }
  },

  song: {
    sampleInput: 'Yes! BanG_Dream!',
    run: async (input, flags = {}) => {
      const q = String(input || 'list').trim();
      try {
        let list = await entries('songs');
        if (flags.band) {
          const bands = await entries('bands');
          const hit = bands.find((b) => has(en(b.bandName), flags.band));
          if (hit) list = list.filter((s) => s.bandId === hit.id);
        }
        if (flags.level) {
          list = list.filter((s) => Object.values(s.difficulty || {})
            .some((d) => d.playLevel === Number(flags.level)));
        }
        if (q !== 'list' && q !== 'all') {
          list = list.filter((s) => has(en(s.musicTitle), q) || has(jp(s.musicTitle), q) || String(s.id) === q);
        }
        if (!list.length) return err('lagu tidak ditemukan: ' + q);
        list.sort((a, b) => b.id - a.id);
        return ok({
          query: q, total: list.length,
          songs: await Promise.all(list.slice(0, 20).map(slimSong))
        });
      } catch (e) { return err(e.message); }
    }
  },

  event: {
    sampleInput: 'current',
    run: async (input, flags = {}) => {
      const q = String(input || 'current').trim().toLowerCase();
      try {
        const { list, server } = await timed('events', 'eventName', 'startAt', 'endAt', q, flags);
        if (!list.length) return err('event tidak ditemukan: ' + q);
        const events = [];
        for (const e of list.slice(0, 15)) {
          events.push({
            id: e.id, name: en(e.eventName), nameJp: jp(e.eventName), type: e.eventType,
            startAt: date(e.startAt, server), endAt: date(e.endAt, server),
            attributes: e.attributes || [],
            bonusMembers: await Promise.all((e.characters || []).map(async (c) => ({
              member: await charOf(c.characterId), percent: c.percent
            }))),
            rewardCards: await Promise.all((e.rewardCards || []).map(async (id) => {
              const cards = await data('cards');
              return cards[id] ? slimCard({ id, ...cards[id] }) : { id };
            })),
            banner: BASE + '/assets/en/homebanner_rip/' + e.bannerAssetBundleName + '.png',
            url: BASE + '/info/events/' + e.id
          });
        }
        return ok({ mode: q, server: flags.server || 'en', total: list.length, events });
      } catch (e) { return err(e.message); }
    }
  },

  gacha: {
    sampleInput: 'current',
    run: async (input, flags = {}) => {
      const q = String(input || 'current').trim().toLowerCase();
      try {
        const { list, server } = await timed('gacha', 'gachaName', 'publishedAt', 'closedAt', q, flags);
        if (!list.length) return err('gacha tidak ditemukan: ' + q);
        const cards = await data('cards');
        const gachas = [];
        for (const g of list.slice(0, 10)) {
          gachas.push({
            id: g.id, name: en(g.gachaName), nameJp: jp(g.gachaName), type: g.type,
            startAt: date(g.publishedAt, server), endAt: date(g.closedAt, server),
            newCards: await Promise.all((g.newCards || []).slice(0, 20).map(async (id) =>
              cards[id] ? slimCard({ id, ...cards[id] }) : { id })),
            banner: BASE + '/assets/en/homebanner_rip/' + g.bannerAssetBundleName + '.png',
            url: BASE + '/info/gacha/' + g.id
          });
        }
        return ok({ mode: q, server: flags.server || 'en', total: list.length, gachas });
      } catch (e) { return err(e.message); }
    }
  },

  stamp: {
    sampleInput: 'Kasumi',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        let list = await entries('stamps');
        if (q !== 'list' && q !== 'all') {
          const chars = await entries('characters');
          const hit = chars.find((c) => has(en(c.characterName), q));
          if (hit) {
            const prefix = 'stamp_' + String(hit.id).padStart(3, '0');
            list = list.filter((s) => en(s.imageName).startsWith(prefix));
          } else {
            list = list.filter((s) => has(en(s.imageName), q) || String(s.id) === q);
          }
        }
        if (!list.length) return err('stamp tidak ditemukan: ' + q);
        return ok({
          query: q, total: list.length,
          stamps: list.slice(0, 30).map((s) => ({
            id: s.id, imageName: en(s.imageName),
            image: BASE + '/assets/en/stamp/01_rip/' + en(s.imageName) + '.png',
            url: BASE + '/info/stamps/' + s.id
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  costume: {
    sampleInput: 'Kasumi',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        let list = await entries('costumes');
        if (q !== 'list' && q !== 'all') {
          const chars = await entries('characters');
          const hit = chars.find((c) => has(en(c.characterName), q));
          list = hit
            ? list.filter((c) => c.characterId === hit.id)
            : list.filter((c) => has(en(c.description), q) || String(c.id) === q);
        }
        if (!list.length) return err('costume tidak ditemukan: ' + q);
        const costumes = [];
        for (const c of list.slice(0, 30)) {
          costumes.push({
            id: c.id, member: await charOf(c.characterId),
            description: en(c.description), asset: c.assetBundleName,
            publishedAtEn: date(c.publishedAt, 1),
            url: BASE + '/info/costumes/' + c.id
          });
        }
        return ok({ query: q, total: list.length, costumes });
      } catch (e) { return err(e.message); }
    }
  },

  comics: {
    sampleInput: 'Kasumi',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        let list = await entries('comics');
        if (q !== 'list' && q !== 'all') {
          list = list.filter((c) => has(en(c.title), q) || has(jp(c.title), q) || String(c.id) === q);
        }
        if (!list.length) return err('comic tidak ditemukan: ' + q);
        const comics = [];
        for (const c of list.slice(0, 20)) {
          comics.push({
            id: c.id, title: en(c.title), titleJp: jp(c.title), subTitle: en(c.subTitle),
            members: await Promise.all((c.characterId || []).map(charOf)),
            image: BASE + '/assets/jp/comic/comic_singleframe_thumbnail/' + c.assetBundleName + '_rip/' + c.assetBundleName + '.png',
            url: BASE + '/info/comics/' + c.id
          });
        }
        return ok({ query: q, total: list.length, comics });
      } catch (e) { return err(e.message); }
    }
  },

  login: {
    sampleInput: 'current',
    run: async (input, flags = {}) => {
      const q = String(input || 'current').trim().toLowerCase();
      try {
        const { list, server } = await timed('loginCampaigns', 'caption', 'publishedAt', 'closedAt', q, flags);
        if (!list.length) return err('login campaign tidak ditemukan: ' + q);
        return ok({
          mode: q, server: flags.server || 'en', total: list.length,
          campaigns: list.slice(0, 20).map((c) => ({
            id: c.id, name: en(c.caption), nameJp: jp(c.caption), type: c.loginBonusType,
            startAt: date(c.publishedAt, server), endAt: date(c.closedAt, server)
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  mission: {
    sampleInput: 'Multi Live',
    run: async (input, flags = {}) => {
      const q = String(input || 'list').trim();
      try {
        let list = await entries('missions');
        if (flags.type) list = list.filter((m) => has(m.type, flags.type));
        if (q !== 'list' && q !== 'all') {
          list = list.filter((m) => has(en(m.title), q) || has(jp(m.title), q) || String(m.id) === q);
        }
        if (!list.length) return err('mission tidak ditemukan: ' + q);
        return ok({
          query: q, total: list.length,
          missions: list.slice(0, 30).map((m) => ({
            id: m.id, title: en(m.title), titleJp: jp(m.title), type: m.type,
            startAtEn: date(m.startAt, 1), endAtEn: date(m.endAt, 1)
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  skill: {
    sampleInput: 'Score Boost',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        let list = await entries('skills');
        if (q !== 'list' && q !== 'all') {
          list = list.filter((s) => has(en(s.simpleDescription), q) ||
            has(en(s.description), q) || String(s.id) === q);
        }
        if (!list.length) return err('skill tidak ditemukan: ' + q);
        const cards = await entries('cards');
        return ok({
          query: q, total: list.length,
          skills: list.slice(0, 30).map((s) => ({
            id: s.id, name: en(s.simpleDescription), description: en(s.description),
            duration: s.duration,
            totalCards: cards.filter((c) => c.skillId === s.id).length
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  degree: {
    sampleInput: 'TOP 100',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        let list = await entries('degrees');
        if (q !== 'list' && q !== 'all') {
          list = list.filter((d) => has(en(d.degreeName), q) || has(jp(d.degreeName), q) || String(d.id) === q);
        }
        if (!list.length) return err('degree tidak ditemukan: ' + q);
        return ok({
          query: q, total: list.length,
          degrees: list.slice(0, 30).map((d) => ({
            id: d.id, name: en(d.degreeName), nameJp: jp(d.degreeName),
            url: BASE + '/info/degrees/' + d.id
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  top: {
    sampleInput: 'total',
    run: async (input, flags = {}) => {
      const q = String(input || 'total').trim().toLowerCase();
      if (!['total', 'performance', 'technique', 'visual'].includes(q)) {
        return err('pilihan top: total, performance, technique, visual');
      }
      try {
        const list = await findCards('all', flags);
        const value = (c) => q === 'total' ? maxStat(c).total : (maxStat(c)[q] || 0);
        list.sort((a, b) => value(b) - value(a));
        return ok({
          stat: q, filters: flags, total: list.length,
          cards: await Promise.all(list.slice(0, 20).map(async (c) => ({
            ...(await slimCard(c)), value: value(c)
          })))
        });
      } catch (e) { return err(e.message); }
    }
  },

  compare: {
    sampleInput: 'Kasumi vs Yukina',
    run: async (input) => {
      const parts = String(input || '').split(/\s+vs\s+|\s*\|\s*/i).map((s) => s.trim()).filter(Boolean);
      if (parts.length !== 2) return err('format: node scrape.js compare "Kasumi vs Yukina"');
      try {
        const a = (await findCards(parts[0]))[0];
        const b = (await findCards(parts[1]))[0];
        if (!a || !b) return err('card tidak ditemukan: ' + (!a ? parts[0] : parts[1]));
        const sa = maxStat(a);
        const sb = maxStat(b);
        return ok({
          cards: [await slimCard(a), await slimCard(b)],
          diff: {
            performance: sa.performance - sb.performance,
            technique: sa.technique - sb.technique,
            visual: sa.visual - sb.visual,
            total: sa.total - sb.total
          }
        });
      } catch (e) { return err(e.message); }
    }
  },

  cutoff: {
    sampleInput: 'current',
    run: async (input, flags = {}) => {
      const q = String(input || 'current').trim().toLowerCase();
      try {
        const archives = await data('archives');
        const server = serverIndex(flags);
        let eventId = q;
        if (q === 'current' || q === 'latest') {
          const { list } = await timed('events', 'eventName', 'startAt', 'endAt', 'current', flags);
          const hasCutoff = (e) => archives[e.id] && archives[e.id].cutoff &&
            archives[e.id].cutoff[server] && Object.keys(archives[e.id].cutoff[server]).length;
          const withArchive = list.find(hasCutoff) ||
            (await entries('events')).reverse().find(hasCutoff);
          eventId = withArchive ? String(withArchive.id) : '';
        }
        const archive = archives[eventId];
        if (!archive) return err('cutoff event tidak ditemukan: ' + q);
        const events = await data('events');
        return ok({
          eventId: Number(eventId),
          event: events[eventId] ? en(events[eventId].eventName) : '',
          server: flags.server || 'en',
          cutoff: (archive.cutoff || [])[server] || {},
          allServers: archive.cutoff || []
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
    console.log(' node scrape.js search <nama/all> [--rarity 5 --attribute pure]');
    console.log(' node scrape.js detail <id/nama card>');
    console.log(' node scrape.js member <nama/list> [--band Roselia]');
    console.log(' node scrape.js band <nama/list>');
    console.log(' node scrape.js song <judul/list> [--band Roselia --level 28]');
    console.log(' node scrape.js event <current/upcoming/list> [--server en]');
    console.log(' node scrape.js gacha <current/upcoming/list> [--server en]');
    console.log(' node scrape.js stamp <member/list>');
    console.log(' node scrape.js costume <member/list>');
    console.log(' node scrape.js comics <judul/list>');
    console.log(' node scrape.js login <current/list>');
    console.log(' node scrape.js mission <kata/list>');
    console.log(' node scrape.js skill <kata/list>');
    console.log(' node scrape.js degree <kata/list>');
    console.log(' node scrape.js top <total/performance/technique/visual>');
    console.log(' node scrape.js compare "<card> vs <card>"');
    console.log(' node scrape.js cutoff <current/event id>');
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
      if (!r || r.ok !== true) throw new Error('butuh ' + n + ': ' + ((r && r.data && r.data.message) || 'gagal'));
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
    const dataOut = {};
    let allOk = true;

    for (const name of Object.keys(actions)) {
      const r = await runSample(name);

      if (!r || r.ok !== true) {
        allOk = false;
        dataOut[name] = { message: (r && r.data && r.data.message) || 'gagal' };
      } else {
        dataOut[name] = r.data;
      }
    }

    const out = {
      ok: allOk,
      status: allOk ? 200 : 500,
      creator,
      source: typeof source !== 'undefined' ? source : '',
      data: dataOut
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
