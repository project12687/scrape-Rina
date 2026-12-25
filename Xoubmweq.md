🎉 Lichess

> ✨ Profil pemain, game, leaderboard, turnamen, team, puzzle, TV, dan opening explorer Lichess.
Info	Detail
👩‍💻 Creator	Rin imup
🌐 Base	https://lichess.org
📢 Sumber	https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
---

💫 Daftar Action
Action	Input	Hasil
`stalker`	username, contoh `asdert9`	username, id, title, online, playing, createdAt, seenAt, playTime, count, perfs, profile, url
`games`	username, `--max` opsional (1-20, default 5)	username, total, games berisi id, url, rated, variant, speed, perf, status, winner, opening, white, black, moves
`leaderboard`	mode atau `all`, contoh `blitz`	perf, total, users berisi rank, username, title, rating, progress, patron
`tournaments`	`created` atau id turnamen 8 karakter	daftar created/started/finished, atau detail turnamen
`team`	nama atau id team, contoh `lichess-swiss`	detail team atau hasil pencarian
`puzzle`	`daily` atau id puzzle	id, url, rating, plays, themes, solution, game asal
`tv`	channel atau `all`, contoh `best`	channel, picked, total, channels
`opening`	`start` atau FEN, `--db masters/lichess`	statistik opening, moves populer, topGames
Mode leaderboard: `bullet`, `blitz`, `rapid`, `classical`, `puzzle`, `ultraBullet`, `chess960`, `crazyhouse`, `antichess`, `atomic`, `horde`, `kingOfTheHill`, `racingKings`, `threeCheck`, `all`.

---

💫 Install
npm i axios cheerio
Di Termux:
pkg update
pkg install nodejs
npm i axios cheerio
---

💫 Cara Pakai di Terminal
node scrape.js stalker asdert9
node scrape.js games asdert9
node scrape.js games asdert9 --max 10
node scrape.js leaderboard blitz
node scrape.js leaderboard all
node scrape.js tournaments created
node scrape.js team lichess-swiss
node scrape.js puzzle daily
node scrape.js tv best
node scrape.js tv all
node scrape.js opening start
node scrape.js opening start --db lichess
node scrape.js test
node scrape.js --help
---

💫 Cara Pakai di Kode
const { actions } = require('./scrape');

(async () => {
  const result = await actions.stalker.run('asdert9', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data);
})();
Action lain:
const { actions } = require('./scrape');

(async () => {
  console.log(await actions.games.run('asdert9', { max: 10 }));
  console.log(await actions.leaderboard.run('blitz', {}));
  console.log(await actions.tournaments.run('created', {}));
  console.log(await actions.team.run('lichess-swiss', {}));
  console.log(await actions.puzzle.run('daily', {}));
  console.log(await actions.tv.run('best', {}));
  console.log(await actions.opening.run('start', { db: 'masters' }));
})();
---

✅ Contoh Output Sukses

Hasil asli `node scrape.js leaderboard blitz`:
{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "perf": "blitz",
    "total": 10,
    "users": [
      { "rank": 1, "username": "asdert9", "title": "", "rating": 3038, "progress": 12, "patron": false },
      { "rank": 2, "username": "higuruma_j", "title": "", "rating": 2979, "progress": -4, "patron": false },
      { "rank": 3, "username": "Yarebore", "title": "GM", "rating": 2970, "progress": 17, "patron": false }
    ]
  }
}
---

❌ Contoh Output Gagal
{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "isi username, contoh: node scrape.js stalker asdert9" }
}
---

💫 Catatan

- Semua data dari API publik Lichess, tanpa akun dan tanpa API key.
- Request dibuat serial dengan jeda 700 ms dan retry backoff supaya tidak kena rate limit 429.
- Profil penuh `stalker` bisa kena 429 dari IP tertentu; kalau begitu otomatis pakai status + perf publik dan dicatat di field `note`.
- Riwayat `games` bisa kena 429; kalau begitu otomatis diambil game terakhir user.
- `opening` memakai database explorer Lichess, pilih `--db masters` atau `--db lichess`.
- Rating dan leaderboard berubah terus mengikuti data Lichess saat dijalankan.
