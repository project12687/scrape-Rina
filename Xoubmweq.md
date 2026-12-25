🎉 Lichess

> ✨ Profil pemain, game, leaderboard, turnamen, team, puzzle, TV, dan opening explorer Lichess.
Info	Detail
👩‍💻 Creator	Rin imup
🌐 Base	https://lichess.org
📢 Sumber	https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
---

💫 Daftar Action
Action	Input	Hasil
`stalker`	username	profil, online, rating
`games`	username	riwayat game + opening + moves
`leaderboard`	mode atau `all`	top 10 pemain
`tournaments`	`created` atau id	turnamen/detail
`team`	nama/id team	detail/pencarian team
`puzzle`	`daily` atau id	puzzle, tema, solusi
`tv`	channel atau `all`	game live
`opening`	`start` atau FEN	statistik opening
---

💫 Install
npm i axios cheerio
Di Termux:
pkg install nodejs
npm i axios cheerio
---

💫 Cara Pakai di Terminal
node scrape.js stalker asdert9
node scrape.js games asdert9
node scrape.js leaderboard blitz
node scrape.js tournaments created
node scrape.js team lichess-swiss
node scrape.js puzzle daily
node scrape.js tv best
node scrape.js opening start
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

- API publik Lichess, tanpa akun/key.
- Request serial + jeda biar nggak kena 429.
- Profil penuh bisa 429, otomatis fallback status + perf.
