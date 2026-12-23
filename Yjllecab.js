/**
ᘎ 𝗡𝗮𝗺𝗲 : Roblox Stalker
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://roblox(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H';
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

const get = async (url, params) => {
  const r = await request({ url, params });
  if (r.status !== 200) return null;
  return r.data;
};

const actions = {
  stalker: {
    sampleInput: 'builderman',
    run: async (input) => {
      const username = String(input || '').trim().replace(/^@/, '');
      if (!username) return err('Isi username Roblox');

      const found = await request({
        method: 'post',
        url: 'https://users.roblox.com/v1/usernames/users',
        data: { usernames: [username], excludeBannedUsers: true }
      });
      const hit = found.data && found.data.data && found.data.data[0];
      if (!hit) return err('Username tidak ditemukan');
      const id = hit.id;

      const [profile, followers, following, friends, groups, games, inventory, avatar, headshot, presence] =
        await Promise.all([
          get('https://users.roblox.com/v1/users/' + id),
          get('https://friends.roblox.com/v1/users/' + id + '/followers/count'),
          get('https://friends.roblox.com/v1/users/' + id + '/followings/count'),
          get('https://friends.roblox.com/v1/users/' + id + '/friends/count'),
          get('https://groups.roblox.com/v2/users/' + id + '/groups/roles'),
          get('https://games.roblox.com/v2/users/' + id + '/games', { limit: 10 }),
          get('https://inventory.roblox.com/v2/users/' + id + '/inventory', { limit: 10 }),
          get('https://thumbnails.roblox.com/v1/users/avatar', { userIds: id, size: '420x420', format: 'Png' }),
          get('https://thumbnails.roblox.com/v1/users/avatar-headshot', { userIds: id, size: '420x420', format: 'Png' }),
          request({
            method: 'post',
            url: 'https://presence.roblox.com/v1/presence/users',
            data: { userIds: [id] }
          }).then((r) => (r.status === 200 ? r.data : null))
        ]);

      if (!profile) return err('Profil tidak ditemukan');

      const thumb = (data) =>
        data && data.data && data.data[0] ? data.data[0].imageUrl : '';

      return ok({
        id: profile.id,
        username: profile.name,
        displayName: profile.displayName,
        description: profile.description || '',
        createdAt: profile.created,
        isBanned: Boolean(profile.isBanned),
        hasVerifiedBadge: Boolean(profile.hasVerifiedBadge),
        followers: followers ? followers.count : 0,
        following: following ? following.count : 0,
        friends: friends ? friends.count : 0,
        avatar: thumb(avatar),
        headshot: thumb(headshot),
        presence: presence && presence.userPresences ? presence.userPresences[0] : null,
        groups: ((groups && groups.data) || []).map((item) => ({
          id: item.group.id,
          name: item.group.name,
          memberCount: item.group.memberCount,
          role: item.role.name,
          rank: item.role.rank
        })),
        games: ((games && games.data) || []).map((game) => ({
          id: game.id,
          name: game.name,
          description: game.description || '',
          creator: game.creator ? game.creator.name : '',
          placeVisits: game.placeVisits || 0,
          createdAt: game.created,
          updatedAt: game.updated
        })),
        inventory: ((inventory && inventory.data) || []).map((item) => ({
          assetId: item.assetId,
          name: item.name,
          assetType: item.assetType
        })),
        url: 'https://www.roblox.com/users/' + id + '/profile'
      });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js stalker builderman');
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
