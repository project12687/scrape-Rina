🎬 CineVibes Catalog

> ✨ Katalog film dan series CineVibes.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://cinevibes.lk |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | - | items, trending, genres |
| `latest` | halaman | items |
| `recent` | - | items kosong |
| `genres` | - | genres, languages |
| `genre` | nama genre | items |
| `search` | kata kunci | items |
| `detail` | URL/slug | title, year, description |
| `watchlist` | - | items kosong |
| `community` | - | items kosong, wajib login |
| `subcredits` | - | providers |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js home
node scrape.js latest 1
node scrape.js recent
node scrape.js genres
node scrape.js genre Action
node scrape.js search Maaran
node scrape.js detail https://cinevibes.lk/movie/maaran-2022
node scrape.js watchlist
node scrape.js community
node scrape.js subcredits
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('Maaran', {});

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
  "data": { "keyword": "Maaran", "total": 1 }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "kata kunci kosong" }
}
