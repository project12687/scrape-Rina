📝 Komik Vyntex

> ✨ Katalog komik Vyntex: populer, terbaru, search, detail, chapter, leaderboard, komunitas, dan profil.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://komik.vyntex.my.id |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `popular` | - | komik populer |
| `latest` | - | komik terbaru |
| `search` | kata kunci, `--limit` | hasil pencarian |
| `detail` | slug/url komik | info + sinopsis komik |
| `chapters` | slug/url komik, `--limit` | daftar chapter |
| `leaderboard` | `xp`/`read`/`level` + `today`/`week`/`month`/`all` | peringkat pembaca |
| `community` | slug/url komik | rating + komentar komik |
| `profile` | id user dari leaderboard | profil publik user |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js popular
node scrape.js latest
node scrape.js search solo leveling
node scrape.js search dragon --limit 5
node scrape.js detail ss-solo-leveling-ragnarok
node scrape.js detail https://komik.vyntex.my.id/komik/kei-solo-leveling
node scrape.js chapters ss-solo-leveling-ragnarok
node scrape.js chapters ss-solo-leveling-ragnarok --limit 10
node scrape.js leaderboard xp all
node scrape.js leaderboard read today
node scrape.js leaderboard level all
node scrape.js community ss-solo-leveling-ragnarok
node scrape.js profile 00001
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('solo leveling', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.items);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "title": "Solo Leveling : Ragnarok",
    "slug": "ss-solo-leveling-ragnarok",
    "url": "https://komik.vyntex.my.id/komik/ss-solo-leveling-ragnarok",
    "totalChapter": 80,
    "latestChapter": "Chapter 78",
    "source": "soulscans"
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "search: tidak ditemukan: zzzqqqxyz" }
}

---

💫 Catatan

- Katalog saja, tidak mengambil gambar isi chapter.
- Pakai katalog aman Vyntex, konten 18+ disaring keluar.
- Slug dari hasil search bisa langsung dipakai di detail dan chapters.
- Genre tidak ada: endpoint genre situs isinya katalog 18+, jadi tidak diambil.
- Komentar/rating bisa kosong kalau komiknya belum ada yang menilai.
- Profile pakai id angka dari leaderboard, bukan username.
