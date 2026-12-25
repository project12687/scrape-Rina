/**
ᘎ 𝗡𝗮𝗺𝗲 : Blue Archive
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://play(.)google(.)com/store/apps/details?id=com.nexon.bluearchive
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _d4 = ['fQoZ', 'aWwU'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://schaledb.com';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  referer: BASE + '/student'
};

const FEATURE = 'search,detail,school,club,birthday,top,compare,raid,drill,events,stages,items,equipment,furniture,enemies,gacha,momotalk';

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

const data = async (name) => {
  if (!cache[name]) {
    const r = await request({ url: BASE + '/data/en/' + name + '.json' });
    if (r.status !== 200) throw new Error(name + ': HTTP ' + r.status);
    cache[name] = r.data;
  }

  return cache[name];
};

const loc = async () => data('localization');
const students = async () => Object.values(await data('students'));
const clean = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const match = (list, q, fields) => {
  const s = String(q).toLowerCase();
  return list.find((x) => fields.some((f) => String(x[f] || '').toLowerCase() === s)) ||
    list.find((x) => fields.some((f) => String(x[f] || '').toLowerCase().includes(s)));
};

const slim = (s) => ({
  id: s.Id,
  name: s.Name,
  fullName: ((s.FamilyName || '') + ' ' + (s.PersonalName || '')).trim(),
  school: s.School,
  club: s.Club,
  star: s.StarGrade,
  squad: s.SquadType,
  role: s.TacticRole,
  position: s.Position,
  bullet: s.BulletType,
  armor: s.ArmorType,
  weaponType: s.WeaponType,
  limited: Array.isArray(s.IsLimited) ? s.IsLimited[1] : (s.IsLimited || 0),
  attack100: s.AttackPower100,
  hp100: s.MaxHP100,
  defense100: s.DefensePower100,
  heal100: s.HealPower100,
  icon: BASE + '/images/student/icon/' + s.Id + '.webp',
  image: BASE + '/images/student/collection/' + s.Id + '.webp',
  url: BASE + '/student/' + s.PathName
});

const skillText = (sk) => {
  if (!sk || !sk.Desc) return '';

  return clean(sk.Desc.replace(/<\?(\d+)>/g, (_, n) => {
    const p = (sk.Parameters || [])[Number(n) - 1] || [];
    return p[p.length - 1] || '';
  }));
};

const detailOf = (s) => ({
  ...slim(s),
  age: s.CharacterAge,
  birthday: s.Birthday,
  height: s.CharHeightMetric,
  hobby: s.Hobby,
  voice: s.CharacterVoice,
  illustrator: s.Illustrator,
  profile: s.ProfileIntroduction,
  adaptation: {
    street: s.StreetBattleAdaptation,
    outdoor: s.OutdoorBattleAdaptation,
    indoor: s.IndoorBattleAdaptation
  },
  equipment: s.Equipment,
  stats: {
    attack1: s.AttackPower1,
    attack100: s.AttackPower100,
    hp1: s.MaxHP1,
    hp100: s.MaxHP100,
    defense1: s.DefensePower1,
    defense100: s.DefensePower100,
    heal1: s.HealPower1,
    heal100: s.HealPower100,
    accuracy: s.AccuracyPoint,
    evasion: s.DodgePoint,
    crit: s.CriticalPoint,
    range: s.Range,
    ammo: s.AmmoCount,
    costRegen: s.RegenCost
  },
  skills: Object.entries(s.Skills || {}).map(([type, sk]) => ({
    type,
    name: sk.Name || type,
    desc: skillText(sk),
    cost: sk.Cost ? sk.Cost[sk.Cost.length - 1] : undefined
  })),
  weapon: s.Weapon ? {
    name: s.Weapon.Name,
    desc: s.Weapon.Desc,
    attack100: s.Weapon.AttackPower100,
    hp100: s.Weapon.MaxHP100,
    heal100: s.Weapon.HealPower100,
    adaptation: s.Weapon.AdaptationType + ' +' + s.Weapon.AdaptationValue
  } : null,
  gear: s.Gear ? {
    name: s.Gear.Name,
    desc: s.Gear.Desc,
    statType: s.Gear.StatType,
    statValue: s.Gear.StatValue
  } : null,
  favorItems: s.FavorItemTags || [],
  furnitureInteraction: s.FurnitureInteraction || []
});

const findStudent = async (q) => {
  const list = await students();
  const hit = match(list, q, ['Name', 'PathName', 'PersonalName']) ||
    list.find((x) => String(x.Id) === String(q).trim());

  if (!hit) throw new Error('student tidak ditemukan: ' + q);
  return hit;
};

const _f2 = ['JVo=', 3480785092];

const creator = _v();

const ok = (d) => ({
  ok: true,
  status: 200,
  creator: _v(),
  source: typeof source !== 'undefined' ? source : '',
  data: d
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
    sampleInput: 'Hoshino',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();

      try {
        let list = await students();

        if (q && q !== 'all') {
          list = list.filter((s) => (s.Name + ' ' + s.FamilyName + ' ' + s.PersonalName)
            .toLowerCase().includes(q.toLowerCase()));
        }
        if (flags.school) list = list.filter((s) => s.School.toLowerCase().includes(String(flags.school).toLowerCase()));
        if (flags.role) list = list.filter((s) => s.TacticRole.toLowerCase().includes(String(flags.role).toLowerCase()));
        if (flags.bullet) list = list.filter((s) => s.BulletType.toLowerCase().includes(String(flags.bullet).toLowerCase()));
        if (flags.star) list = list.filter((s) => s.StarGrade === Number(flags.star));
        if (flags.weapon) list = list.filter((s) => s.WeaponType.toLowerCase() === String(flags.weapon).toLowerCase());

        if (!list.length) return err('student tidak ditemukan: ' + q);
        return ok({ query: q, total: list.length, students: list.slice(0, 20).map(slim) });
      } catch (e) { return err(e.message); }
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: 'Hoshino',
    run: async (input) => {
      if (!String(input || '').trim()) return err('isi nama student, contoh: node scrape.js detail Hoshino');

      try {
        return ok(detailOf(await findStudent(input)));
      } catch (e) { return err(e.message); }
    }
  },

  school: {
    sampleInput: 'Abydos',
    run: async (input) => {
      const q = String(input || 'list').trim();

      try {
        const [list, l] = await Promise.all([students(), loc()]);

        if (q.toLowerCase() === 'list') {
          const schools = [...new Set(list.map((s) => s.School))].map((name) => ({
            school: name,
            longName: (l.SchoolLong || {})[name] || name,
            total: list.filter((s) => s.School === name).length
          }));

          return ok({ total: schools.length, schools });
        }

        const hit = list.filter((s) => s.School.toLowerCase().includes(q.toLowerCase()));
        if (!hit.length) return err('sekolah tidak ditemukan: ' + q);

        return ok({
          school: hit[0].School,
          longName: (l.SchoolLong || {})[hit[0].School] || hit[0].School,
          total: hit.length,
          students: hit.slice(0, 30).map(slim)
        });
      } catch (e) { return err(e.message); }
    }
  },

  club: {
    sampleInput: 'Countermeasure',
    run: async (input) => {
      const q = String(input || 'list').trim();

      try {
        const [list, l] = await Promise.all([students(), loc()]);

        if (q.toLowerCase() === 'list') {
          const clubs = [...new Set(list.map((s) => s.Club))].map((name) => ({
            club: name,
            name: (l.Club || {})[name] || name,
            total: list.filter((s) => s.Club === name).length
          }));

          return ok({ total: clubs.length, clubs });
        }

        const hit = list.filter((s) =>
          s.Club.toLowerCase().includes(q.toLowerCase()) ||
          String((l.Club || {})[s.Club] || '').toLowerCase().includes(q.toLowerCase()));

        if (!hit.length) return err('club tidak ditemukan: ' + q);

        return ok({
          club: hit[0].Club,
          name: (l.Club || {})[hit[0].Club] || hit[0].Club,
          school: hit[0].School,
          total: hit.length,
          students: hit.map(slim)
        });
      } catch (e) { return err(e.message); }
    }
  },

  birthday: {
    sampleInput: 'today',
    run: async (input) => {
      const q = String(input || 'today').trim().toLowerCase();

      try {
        const list = await students();
        const now = new Date();
        const key = q === 'today'
          ? (now.getMonth() + 1) + '/' + now.getDate()
          : q.replace('-', '/');

        const hit = list.filter((s) => s.BirthDay === key);
        const upcoming = list
          .map((s) => ({ s, d: (s.BirthDay || '').split('/').map(Number) }))
          .filter((x) => x.d.length === 2)
          .sort((a, b) => (a.d[0] * 100 + a.d[1]) - (b.d[0] * 100 + b.d[1]))
          .filter((x) => (x.d[0] * 100 + x.d[1]) >= ((now.getMonth() + 1) * 100 + now.getDate()))
          .slice(0, 10)
          .map((x) => ({ name: x.s.Name, birthday: x.s.Birthday }));

        return ok({ date: key, total: hit.length, students: hit.map(slim), upcoming });
      } catch (e) { return err(e.message); }
    }
  },

  top: {
    sampleInput: 'attack',
    run: async (input, flags = {}) => {
      const q = String(input || 'attack').trim().toLowerCase();
      const field = {
        attack: 'AttackPower100', hp: 'MaxHP100', defense: 'DefensePower100',
        heal: 'HealPower100', crit: 'CriticalPoint', evasion: 'DodgePoint'
      }[q];

      if (!field) return err('pilihan top: attack, hp, defense, heal, crit, evasion');

      try {
        let list = await students();
        if (flags.school) list = list.filter((s) => s.School.toLowerCase().includes(String(flags.school).toLowerCase()));
        if (flags.role) list = list.filter((s) => s.TacticRole.toLowerCase().includes(String(flags.role).toLowerCase()));

        const sorted = list.sort((a, b) => b[field] - a[field]).slice(0, 15);

        return ok({
          stat: q,
          students: sorted.map((s, i) => ({ rank: i + 1, value: s[field], ...slim(s) }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  compare: {
    sampleInput: 'Hoshino vs Aru',
    run: async (input) => {
      const parts = String(input || '').split(/\s+vs\s+|\s*\|\s*/i).map((s) => s.trim()).filter(Boolean);
      if (parts.length !== 2) return err('format: node scrape.js compare "Hoshino vs Aru"');

      try {
        const a = await findStudent(parts[0]);
        const b = await findStudent(parts[1]);
        const fields = ['AttackPower100', 'MaxHP100', 'DefensePower100', 'HealPower100', 'CriticalPoint', 'DodgePoint', 'AccuracyPoint'];
        const stats = {};

        for (const f of fields) stats[f] = { [a.Name]: a[f], [b.Name]: b[f], diff: a[f] - b[f] };

        return ok({ students: [slim(a), slim(b)], stats });
      } catch (e) { return err(e.message); }
    }
  },

  raid: {
    sampleInput: 'binah',
    run: async (input) => {
      const q = String(input || 'list').trim().toLowerCase();

      try {
        const [r, l] = await Promise.all([data('raids'), loc()]);
        const bosses = r.Raid.map((x) => ({
          id: x.Id,
          name: x.PathName,
          terrain: x.Terrain,
          bullet: x.BulletType,
          bulletInsane: x.BulletTypeInsane,
          armor: x.ArmorType,
          maxDifficulty: x.MaxDifficulty
        }));

        if (q === 'list' || q === 'all') {
          const seasons = (r.RaidSeasons[1] || r.RaidSeasons[0]).Seasons.slice(-5).map((s) => ({
            season: s.SeasonDisplay,
            raidId: s.RaidId,
            terrain: s.Terrain,
            start: new Date(s.Start * 1000).toISOString(),
            end: new Date(s.End * 1000).toISOString()
          }));

          return ok({ total: bosses.length, bosses, recentSeasons: seasons });
        }

        const hit = r.Raid.find((x) => x.PathName.toLowerCase().includes(q));
        if (!hit) return err('raid boss tidak ditemukan: ' + q);

        const skills = [...new Set((hit.RaidSkillList || []).flat())]
          .map((id) => ({ id, ...(r.RaidSkills[id] || {}) }))
          .filter((s) => s.Name)
          .map((s) => ({ name: s.Name, desc: clean(s.Desc), type: s.SkillType }));

        return ok({
          id: hit.Id,
          name: hit.PathName,
          terrain: hit.Terrain,
          bullet: hit.BulletType,
          bulletInsane: hit.BulletTypeInsane,
          armor: hit.ArmorType,
          difficulties: Object.values(l.RaidDifficulty || {}),
          skills
        });
      } catch (e) { return err(e.message); }
    }
  },

  drill: {
    sampleInput: 'list',
    run: async (input) => {
      const q = String(input || 'list').trim().toLowerCase();

      try {
        const r = await data('raids');
        let list = r.TimeAttack;

        if (q !== 'list' && q !== 'all') {
          list = list.filter((x) => x.DungeonType.toLowerCase().includes(q) || x.Terrain.toLowerCase().includes(q));
        }

        if (!list.length) return err('drill tidak ditemukan: ' + q);

        return ok({
          total: list.length,
          drills: list.slice(0, 20).map((x) => ({
            id: x.Id,
            type: x.DungeonType,
            terrain: x.Terrain,
            bullet: x.BulletType,
            armor: x.ArmorType,
            levels: x.Level
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  events: {
    sampleInput: 'list',
    run: async (input) => {
      const q = String(input || 'list').trim().toLowerCase();

      try {
        const [e, l] = await Promise.all([data('events'), loc()]);
        let list = e.Events.map((x) => {
          const v = x.Original || x.Global || {};
          return {
            id: x.Id,
            name: (l.EventName || {})[x.Id] || '',
            openJp: v.EventOpenJp ? new Date(v.EventOpenJp * 1000).toISOString() : '',
            closeJp: v.EventCloseJp ? new Date(v.EventCloseJp * 1000).toISOString() : '',
            stages: Object.values(e.Stages).filter((s) => s.EventId === x.Id).length
          };
        }).filter((x) => x.name);

        if (q !== 'list' && q !== 'all') {
          list = list.filter((x) => x.name.toLowerCase().includes(q) || String(x.id) === q);
        }

        if (!list.length) return err('event tidak ditemukan: ' + q);
        return ok({ total: list.length, events: list.slice(-20) });
      } catch (e) { return err(e.message); }
    }
  },

  stages: {
    sampleInput: 'Abydos',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama stage/event id, contoh: node scrape.js stages Abydos');

      try {
        const e = await data('events');
        const list = Object.values(e.Stages).filter((s) =>
          String(s.Name || '').toLowerCase().includes(q.toLowerCase()) ||
          String(s.EventId) === q);

        if (!list.length) return err('stage tidak ditemukan: ' + q);

        return ok({
          query: q,
          total: list.length,
          stages: list.slice(0, 20).map((s) => ({
            id: s.Id,
            eventId: s.EventId,
            name: s.Name,
            difficulty: s.Difficulty,
            stage: s.Stage,
            level: s.Level,
            terrain: s.Terrain,
            armorTypes: s.ArmorTypes,
            rewards: (s.Rewards || []).slice(0, 8)
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  items: {
    sampleInput: 'Keystone',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();

      try {
        let list = Object.values(await data('items')).filter((x) => x.Name);

        if (q && q !== 'all') list = list.filter((x) => x.Name.toLowerCase().includes(q.toLowerCase()));
        if (flags.category) list = list.filter((x) => String(x.Category).toLowerCase().includes(String(flags.category).toLowerCase()));
        if (flags.rarity) list = list.filter((x) => x.Rarity === String(flags.rarity).toUpperCase());

        if (!list.length) return err('item tidak ditemukan: ' + q);

        return ok({
          query: q,
          total: list.length,
          items: list.slice(0, 20).map((x) => ({
            id: x.Id,
            name: x.Name,
            category: x.Category,
            rarity: x.Rarity,
            desc: clean(x.Desc),
            icon: BASE + '/images/item/icon/' + x.Icon + '.webp'
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  equipment: {
    sampleInput: 'Hat',
    run: async (input) => {
      const q = String(input || '').trim();

      try {
        let list = Object.values(await data('equipment')).filter((x) => x.Name);

        if (q && q !== 'all') {
          list = list.filter((x) =>
            x.Name.toLowerCase().includes(q.toLowerCase()) ||
            String(x.Category).toLowerCase() === q.toLowerCase());
        }

        if (!list.length) return err('equipment tidak ditemukan: ' + q);

        return ok({
          query: q,
          total: list.length,
          equipment: list.slice(0, 20).map((x) => ({
            id: x.Id,
            name: x.Name,
            category: x.Category,
            rarity: x.Rarity,
            tier: x.Tier,
            maxLevel: x.MaxLevel,
            statType: x.StatType,
            statValue: x.StatValue,
            desc: clean(x.Desc),
            icon: BASE + '/images/equipment/icon/' + x.Icon + '.webp'
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  furniture: {
    sampleInput: 'Floor',
    run: async (input) => {
      const q = String(input || '').trim();

      try {
        let list = Object.values(await data('furniture')).filter((x) => x.Name);

        if (q && q !== 'all') {
          list = list.filter((x) =>
            x.Name.toLowerCase().includes(q.toLowerCase()) ||
            String(x.SubCategory).toLowerCase().includes(q.toLowerCase()));
        }

        if (!list.length) return err('furniture tidak ditemukan: ' + q);

        return ok({
          query: q,
          total: list.length,
          furniture: list.slice(0, 20).map((x) => ({
            id: x.Id,
            name: x.Name,
            rarity: x.Rarity,
            category: x.Category,
            subCategory: x.SubCategory,
            comfort: x.ComfortBonus,
            size: x.Size,
            desc: clean(x.Desc),
            icon: BASE + '/images/furniture/icon/' + x.Icon + '.webp'
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  enemies: {
    sampleInput: 'Binah',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama enemy, contoh: node scrape.js enemies Binah');

      try {
        const e = await data('enemies');
        const list = Object.values(e.Enemies).filter((x) =>
          String(x.Name || '').toLowerCase().includes(q.toLowerCase()) ||
          String(x.DevName || '').toLowerCase().includes(q.toLowerCase()));

        if (!list.length) return err('enemy tidak ditemukan: ' + q);

        return ok({
          query: q,
          total: list.length,
          enemies: list.slice(0, 15).map((x) => ({
            id: x.Id,
            name: x.Name,
            rank: x.Rank,
            bullet: x.BulletType,
            armor: x.ArmorType,
            attack100: x.AttackPower100,
            hp100: x.MaxHP100,
            defense100: x.DefensePower100
          }))
        });
      } catch (e) { return err(e.message); }
    }
  },

  gacha: {
    sampleInput: 'limited',
    run: async (input) => {
      const q = String(input || 'limited').trim().toLowerCase();
      const types = { regular: 0, unique: 1, event: 2, fest: 3, archived: 4, limited: null };

      if (!(q in types)) return err('pilihan gacha: limited, regular, unique, event, fest, archived');

      try {
        const list = (await students()).filter((s) =>
          q === 'limited' ? (Array.isArray(s.IsLimited) ? s.IsLimited[1] : s.IsLimited || 0) > 0 : (Array.isArray(s.IsLimited) ? s.IsLimited[1] : s.IsLimited || 0) === types[q]);

        return ok({
          type: q,
          total: list.length,
          note: 'Banner aktif berubah per server, ini daftar student berdasarkan tipe recruitment-nya.',
          students: list.slice(0, 30).map(slim)
        });
      } catch (e) { return err(e.message); }
    }
  },

  momotalk: {
    sampleInput: 'Hoshino',
    run: async (input) => {
      if (!String(input || '').trim()) return err('isi nama student, contoh: node scrape.js momotalk Hoshino');

      try {
        const s = await findStudent(input);
        const talk = s.MomoTalk || [];

        return ok({
          name: s.Name,
          voice: s.CharacterVoice,
          greeting: s.CharacterSSRNew || '',
          total: Array.isArray(talk) ? talk.length : 0,
          momotalk: talk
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
    console.log(' node scrape.js search <nama/all> [--school Abydos --role Tanker --star 3]');
    console.log(' node scrape.js detail <nama student>');
    console.log(' node scrape.js school <nama/list>');
    console.log(' node scrape.js club <nama/list>');
    console.log(' node scrape.js birthday <today/1-2>');
    console.log(' node scrape.js top <attack/hp/defense/heal/crit/evasion>');
    console.log(' node scrape.js compare "<student> vs <student>"');
    console.log(' node scrape.js raid <list/binah>');
    console.log(' node scrape.js drill <list/Shooting>');
    console.log(' node scrape.js events <list/nama event>');
    console.log(' node scrape.js stages <nama stage/event id>');
    console.log(' node scrape.js items <nama item>');
    console.log(' node scrape.js equipment <nama/kategori>');
    console.log(' node scrape.js furniture <nama/kategori>');
    console.log(' node scrape.js enemies <nama enemy>');
    console.log(' node scrape.js gacha <limited/regular/unique/event/fest>');
    console.log(' node scrape.js momotalk <nama student>');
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
