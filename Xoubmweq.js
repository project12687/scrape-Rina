/**
ᘎ 𝗡𝗮𝗺𝗲 : Lichess
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://lichess(.)org
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _d4 = ['fQoZ', 'Y2VY'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://lichess.org';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  accept: 'application/json',
  referer: BASE + '/api'
};

const PERFS = ['bullet', 'blitz', 'rapid', 'classical', 'puzzle'];

const FEATURE = 'stalker,games,leaderboard,tournaments,team,puzzle,tv,opening';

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

let queue = Promise.resolve();
let lastAt = 0;

const request = (config) => {
  const run = async () => {
    for (let i = 1; i <= 3; i++) {
      const gap = 700 - (Date.now() - lastAt);
      if (gap > 0) await sleep(gap);
      lastAt = Date.now();

      let res;
      try {
        res = await axios({ timeout: 25000, headers: HEAD, validateStatus: () => true, ...config });
      } catch (e) {
        if (i >= 3) throw e;
        await sleep(i * 1500);
        continue;
      }

      if (![429, 502, 503, 504].includes(res.status) || i >= 3) return res;

      const wait = Number(res.headers['retry-after']) * 1000 || i * 3000;
      if (wait > 12000) return res;
      await sleep(wait);
    }
  };

  const result = queue.then(run, run);
  queue = result.then(() => undefined, () => undefined);
  return result;
};

const api = async (path, headers) => {
  _v();
  const r = await request({ url: BASE + path, headers: { ...HEAD, ...(headers || {}) } });
  return r;
};

const apiJson = async (path) => {
  const r = await api(path);
  if (r.status !== 200) throw new Error(path.split('?')[0] + ': HTTP ' + r.status);
  return r.data;
};

const usernameOf = (input) => String(input || '').trim()
  .replace(/^https?:\/\/lichess\.org\/@\//, '')
  .replace(/^@/, '')
  .split(/[/?#]/)[0];

const gameOf = (g) => ({
  id: g.id,
  url: BASE + '/' + g.id,
  rated: g.rated,
  variant: g.variant,
  speed: g.speed,
  perf: g.perf,
  createdAt: g.createdAt,
  status: g.status,
  winner: g.winner || '',
  opening: g.opening || null,
  white: g.players && g.players.white ? {
    name: g.players.white.user ? g.players.white.user.name : '',
    rating: g.players.white.rating,
    ratingDiff: g.players.white.ratingDiff
  } : null,
  black: g.players && g.players.black ? {
    name: g.players.black.user ? g.players.black.user.name : '',
    rating: g.players.black.rating,
    ratingDiff: g.players.black.ratingDiff
  } : null,
  moves: g.moves || ''
});

const _f2 = ['LVo=', 2830819233];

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
  stalker: {
    sampleInput: 'asdert9',
    run: async (input) => {
      const user = usernameOf(input);
      if (!user) return err('isi username, contoh: node scrape.js stalker asdert9');

      try {
        const r = await api('/api/user/' + encodeURIComponent(user));

        if (r.status === 200 && r.data && r.data.username) {
          const p = r.data;
          return ok({
            username: p.username,
            id: p.id,
            title: p.title || '',
            online: !!p.online,
            playing: p.playing || '',
            createdAt: p.createdAt,
            seenAt: p.seenAt,
            playTime: p.playTime || null,
            count: p.count || null,
            perfs: p.perfs || {},
            profile: p.profile || {},
            url: p.url || BASE + '/@/' + p.username
          });
        }

        if (r.status === 404) return err('user tidak ditemukan: ' + user);

        const status = await apiJson('/api/users/status?ids=' + encodeURIComponent(user));
        const me = (status || [])[0];
        if (!me) return err('user tidak ditemukan: ' + user);

        const perfs = {};
        for (const perf of PERFS) {
          try {
            const d = await apiJson('/api/user/' + encodeURIComponent(user) + '/perf/' + perf);
            if (d && d.perf) {
              perfs[perf] = {
                rating: Math.round(d.perf.glicko.rating),
                deviation: Math.round(d.perf.glicko.deviation),
                games: d.perf.nb,
                progress: d.perf.progress,
                rank: d.rank || null,
                percentile: d.percentile || null,
                highest: d.stat && d.stat.highest ? d.stat.highest.int : null
              };
            }
          } catch (_) {}
        }

        if (!Object.keys(perfs).length) {
          return err('stalker: HTTP ' + r.status + ' rate limit Lichess, coba lagi nanti');
        }

        return ok({
          username: me.name,
          id: me.id,
          title: me.title || '',
          online: !!me.online,
          playing: me.playing || '',
          patron: !!me.patron,
          perfs,
          url: BASE + '/@/' + me.id,
          note: 'Profil penuh kena rate limit HTTP ' + r.status + ' dari IP ini, data dari status + perf publik.'
        });
      } catch (e) { return err(e.message); }
    }
  },

  games: {
    sampleInput: 'asdert9',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      if (!q) return err('isi username atau game id, contoh: node scrape.js games asdert9');

      try {
        if (flags.game || q.startsWith('game:')) {
          const id = q.replace(/^game:/, '');
          const data = await apiJson('/game/export/' + encodeURIComponent(id) + '?opening=true');
          return ok({ game: gameOf(data) });
        }

        const user = usernameOf(q);
        const max = Math.min(Math.max(Number(flags.max) || 5, 1), 20);
        const r = await api('/api/games/user/' + encodeURIComponent(user) + '?max=' + max + '&opening=true',
          { accept: 'application/x-ndjson' });

        if (r.status === 200 && typeof r.data === 'string' && r.data.trim()) {
          const games = r.data.trim().split('\n').map((line) => {
            try { return gameOf(JSON.parse(line)); } catch (_) { return null; }
          }).filter(Boolean);
          if (games.length) return ok({ username: user, total: games.length, games });
        }

        const current = await api('/api/user/' + encodeURIComponent(user) + '/current-game?opening=true');
        if (current.status === 200 && current.data && current.data.id) {
          return ok({
            username: user,
            total: 1,
            games: [gameOf(current.data)],
            note: 'Export riwayat game HTTP ' + r.status + ' dari IP ini, yang diambil game terakhir user.'
          });
        }

        return err('games: HTTP ' + r.status + ', user mungkin tidak ada atau belum main');
      } catch (e) { return err(e.message); }
    }
  },

  leaderboard: {
    sampleInput: 'blitz',
    run: async (input) => {
      const perf = String(input || 'blitz').trim().toLowerCase();
      const modes = [...PERFS, 'ultraBullet', 'chess960', 'crazyhouse', 'antichess', 'atomic', 'horde', 'kingOfTheHill', 'racingKings', 'threeCheck'];

      try {
        if (perf === 'all') {
          const data = await apiJson('/api/player');
          const boards = {};
          for (const [mode, users] of Object.entries(data || {})) {
            boards[mode] = (users || []).map((u) => ({
              username: u.username, title: u.title || '',
              rating: u.perfs && u.perfs[mode] ? u.perfs[mode].rating : null,
              progress: u.perfs && u.perfs[mode] ? u.perfs[mode].progress : null
            }));
          }
          return ok({ totalModes: Object.keys(boards).length, boards });
        }

        if (!modes.includes(perf)) return err('mode tidak dikenal, pilihan: all, ' + modes.join(', '));

        const data = await apiJson('/api/player/top/10/' + perf);
        const users = (data.users || []).map((u, i) => ({
          rank: i + 1,
          username: u.username,
          title: u.title || '',
          rating: u.perfs && u.perfs[perf] ? u.perfs[perf].rating : null,
          progress: u.perfs && u.perfs[perf] ? u.perfs[perf].progress : null,
          patron: !!u.patron
        }));

        if (!users.length) return err('leaderboard: hasil kosong');
        return ok({ perf, total: users.length, users });
      } catch (e) { return err(e.message); }
    }
  },

  tournaments: {
    sampleInput: 'created',
    run: async (input) => {
      const q = String(input || 'created').trim();

      try {
        if (/^[A-Za-z0-9]{8}$/.test(q) && !['created', 'started', 'finished'].includes(q)) {
          const d = await apiJson('/api/tournament/' + q);
          return ok({
            id: d.id,
            name: d.fullName,
            url: BASE + '/tournament/' + d.id,
            system: d.system,
            perf: d.perf,
            clock: d.clock,
            variant: d.variant,
            rated: d.rated,
            minutes: d.minutes,
            startsAt: d.startsAt,
            nbPlayers: d.nbPlayers,
            secondsToStart: d.secondsToStart,
            standing: d.standing ? d.standing.players : []
          });
        }

        const data = await apiJson('/api/tournament');
        const pick = (list) => (list || []).slice(0, 10).map((t) => ({
          id: t.id,
          name: t.fullName,
          url: BASE + '/tournament/' + t.id,
          system: t.system,
          perf: t.perf ? t.perf.key : '',
          clock: t.clock,
          rated: t.rated,
          minutes: t.minutes,
          nbPlayers: t.nbPlayers,
          startsAt: t.startsAt,
          secondsToStart: t.secondsToStart
        }));

        const created = pick(data.created);
        const started = pick(data.started);
        const finished = pick(data.finished);

        if (!created.length && !started.length) return err('tournaments: hasil kosong');
        return ok({ totalCreated: created.length, created, totalStarted: started.length, started, totalFinished: finished.length, finished });
      } catch (e) { return err(e.message); }
    }
  },

  team: {
    sampleInput: 'lichess-swiss',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama atau id team, contoh: node scrape.js team lichess-swiss');

      try {
        const detail = await api('/api/team/' + encodeURIComponent(q.toLowerCase().replace(/\s+/g, '-')));

        if (detail.status === 200 && detail.data && detail.data.id) {
          const t = detail.data;
          return ok({
            id: t.id,
            name: t.name,
            url: BASE + '/team/' + t.id,
            description: String(t.description || '').slice(0, 500),
            open: !!t.open,
            nbMembers: t.nbMembers,
            leader: t.leader ? t.leader.name : '',
            leaders: (t.leaders || []).map((l) => l.name)
          });
        }

        const data = await apiJson('/api/team/search?q=' + encodeURIComponent(q));
        const teams = (data.currentPageResults || []).map((t) => ({
          id: t.id,
          name: t.name,
          url: BASE + '/team/' + t.id,
          open: !!t.open,
          nbMembers: t.nbMembers,
          leader: t.leader ? t.leader.name : ''
        }));

        if (!teams.length) return err('team tidak ditemukan: ' + q);
        return ok({ query: q, total: teams.length, teams });
      } catch (e) { return err(e.message); }
    }
  },

  puzzle: {
    sampleInput: 'daily',
    run: async (input) => {
      const q = String(input || 'daily').trim();

      try {
        const data = await apiJson(q === 'daily' ? '/api/puzzle/daily' : '/api/puzzle/' + encodeURIComponent(q));
        const p = data.puzzle || {};
        const g = data.game || {};

        if (!p.id) return err('puzzle tidak ditemukan: ' + q);

        return ok({
          id: p.id,
          url: BASE + '/training/' + p.id,
          rating: p.rating,
          plays: p.plays,
          themes: p.themes || [],
          solution: p.solution || [],
          initialPly: p.initialPly,
          game: {
            id: g.id || '',
            perf: g.perf || null,
            rated: g.rated,
            clock: g.clock || '',
            players: (g.players || []).map((x) => ({ name: x.name, color: x.color, rating: x.rating })),
            pgn: g.pgn || ''
          }
        });
      } catch (e) { return err(e.message); }
    }
  },

  tv: {
    sampleInput: 'best',
    run: async (input) => {
      const q = String(input || 'best').trim().toLowerCase();

      try {
        const data = await apiJson('/api/tv/channels');
        const channels = Object.entries(data || {}).map(([channel, v]) => ({
          channel,
          user: v.user ? v.user.name : '',
          title: v.user ? v.user.title || '' : '',
          rating: v.rating,
          gameId: v.gameId,
          url: BASE + '/' + v.gameId,
          color: v.color
        }));

        if (!channels.length) return err('tv: hasil kosong');

        const picked = q === 'all' ? null : channels.find((c) => c.channel.toLowerCase() === q);
        return ok({ channel: q, picked, total: channels.length, channels });
      } catch (e) { return err(e.message); }
    }
  },

  opening: {
    sampleInput: 'start',
    run: async (input, flags = {}) => {
      const q = String(input || 'start').trim();
      const fen = q === 'start'
        ? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
        : q;
      const db = String(flags.db || 'masters').toLowerCase();

      if (!['masters', 'lichess'].includes(db)) return err('db tidak dikenal, pilihan: masters, lichess');
      if (fen.split(' ').length < 2) return err('isi FEN lengkap atau start, contoh: node scrape.js opening start');

      try {
        _v();
        const url = 'https://explorer.lichess.ovh/' + db
          + '?fen=' + encodeURIComponent(fen) + '&moves=10&topGames=5';
        const r = await request({ url });

        if (r.status !== 200) return err('opening: HTTP ' + r.status);

        const d = r.data || {};
        const total = (d.white || 0) + (d.draws || 0) + (d.black || 0);

        return ok({
          db,
          fen,
          opening: d.opening || null,
          totalGames: total,
          white: d.white,
          draws: d.draws,
          black: d.black,
          moves: (d.moves || []).map((m) => ({
            san: m.san,
            uci: m.uci,
            averageRating: m.averageRating,
            total: m.white + m.draws + m.black,
            white: m.white,
            draws: m.draws,
            black: m.black,
            opening: m.opening || null
          })),
          topGames: (d.topGames || []).map((g) => ({
            id: g.id,
            url: BASE + '/' + g.id,
            winner: g.winner || 'draw',
            white: g.white,
            black: g.black,
            year: g.year,
            month: g.month
          }))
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
    console.log(' node scrape.js stalker <username>');
    console.log(' node scrape.js games <username>');
    console.log(' node scrape.js leaderboard <mode|all>');
    console.log(' node scrape.js tournaments <created|id>');
    console.log(' node scrape.js team <nama/id team>');
    console.log(' node scrape.js puzzle <daily|id>');
    console.log(' node scrape.js tv <channel|all>');
    console.log(' node scrape.js opening <start|fen>');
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
