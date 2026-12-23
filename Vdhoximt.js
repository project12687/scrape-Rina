/**
ᘎ 𝗡𝗮𝗺𝗲 : Genshin Stalker
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://enka(.)network
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://enka.network';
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

const prop = (avatar, id) => {
  const item = avatar.propMap && avatar.propMap[id];
  return item ? Number(item.val || item.ival || 0) : 0;
};

const mapStat = (stat) => stat ? {
  prop: stat.appendPropId || stat.mainPropId || '',
  value: stat.statValue
} : null;

const mapEquip = (equip) => {
  const flat = equip.flat || {};
  const base = {
    itemId: equip.itemId,
    type: flat.itemType || '',
    rarity: flat.rankLevel || 0,
    icon: flat.icon ? BASE + '/ui/' + flat.icon + '.png' : '',
    nameTextMapHash: flat.nameTextMapHash || ''
  };

  if (equip.weapon) {
    const affix = Object.values(equip.weapon.affixMap || {})[0];
    return {
      ...base,
      kind: 'weapon',
      level: equip.weapon.level || 0,
      promoteLevel: equip.weapon.promoteLevel || 0,
      refinement: affix === undefined ? 1 : affix + 1,
      stats: (flat.weaponStats || []).map(mapStat)
    };
  }

  return {
    ...base,
    kind: 'artifact',
    level: equip.reliquary ? Math.max(0, (equip.reliquary.level || 1) - 1) : 0,
    equipType: flat.equipType || '',
    setId: flat.setId || 0,
    setNameTextMapHash: flat.setNameTextMapHash || '',
    mainStat: mapStat(flat.reliquaryMainstat),
    subStats: (flat.reliquarySubstats || []).map(mapStat)
  };
};

const mapAvatar = (avatar) => {
  const equips = (avatar.equipList || []).map(mapEquip);
  return {
    avatarId: avatar.avatarId,
    level: prop(avatar, '4001'),
    ascension: prop(avatar, '1002'),
    xp: prop(avatar, '1001'),
    constellation: (avatar.talentIdList || []).length,
    talentIdList: avatar.talentIdList || [],
    skillDepotId: avatar.skillDepotId || 0,
    skillLevelMap: avatar.skillLevelMap || {},
    inherentProudSkillList: avatar.inherentProudSkillList || [],
    fetterLevel: avatar.fetterInfo ? avatar.fetterInfo.expLevel || 0 : 0,
    fightPropMap: avatar.fightPropMap || {},
    weapon: equips.find((item) => item.kind === 'weapon') || null,
    artifacts: equips.filter((item) => item.kind === 'artifact'),
    equipList: equips
  };
};

const actions = {
  stalker: {
    sampleInput: '800000001',
    run: async (input) => {
      const uid = String(input || '').trim();
      if (!/^\d{9}$/.test(uid)) return err('Isi UID Genshin 9 digit');

      const r = await request({ url: BASE + '/api/uid/' + uid });
      if (r.status === 404) return err('UID tidak ditemukan');
      if (r.status !== 200 || !r.data || !r.data.playerInfo) {
        return err('stalker: HTTP ' + r.status);
      }

      const player = r.data.playerInfo;
      const characters = (r.data.avatarInfoList || []).map(mapAvatar);

      return ok({
        uid: r.data.uid || uid,
        region: r.data.region || '',
        ttl: r.data.ttl || 0,
        nickname: player.nickname || '',
        level: player.level || 0,
        worldLevel: player.worldLevel || 0,
        signature: player.signature || '',
        nameCardId: player.nameCardId || 0,
        finishAchievementNum: player.finishAchievementNum || 0,
        towerFloorIndex: player.towerFloorIndex || 0,
        towerLevelIndex: player.towerLevelIndex || 0,
        fetterCount: player.fetterCount || 0,
        profilePicture: player.profilePicture || {},
        showAvatarInfoList: player.showAvatarInfoList || [],
        showNameCardIdList: player.showNameCardIdList || [],
        playerInfo: player,
        totalCharacters: characters.length,
        characters,
        note: characters.length
          ? ''
          : 'Showcase karakter kosong atau disembunyikan pemilik akun.',
        url: BASE + '/u/' + uid
      });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js stalker 800000001');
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
