📝 Lichess

> ✨ Profil pemain, game, leaderboard, turnamen, team, puzzle, TV, dan opening explorer Lichess.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://lichess.org |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `stalker` | username | profil, online, rating |
| `games` | username, `--max` | riwayat game, opening, moves |
| `leaderboard` | mode / `all` | top pemain |
| `tournaments` | `created` / id turnamen | daftar / detail turnamen |
| `team` | nama / id team | detail / pencarian team |
| `puzzle` | `daily` / id puzzle | puzzle, tema, solusi |
| `tv` | channel / `all` | game live |
| `opening` | `start` / FEN, `--db` | statistik opening, top games |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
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

✅ Contoh Output Sukses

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
- Request dibuat serial dengan jeda supaya tidak kena rate limit 429.
- Profil penuh bisa kena 429 dari IP tertentu, otomatis pakai status + perf publik.
- Riwayat game bisa kena 429, otomatis diambil game terakhir user.
- `opening` bisa pakai `--db masters` atau `--db lichess`.
- Rating dan leaderboard berubah mengikuti data Lichess saat dijalankan.
