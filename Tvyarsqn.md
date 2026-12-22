ᥫ᭡ Sokuja Anime Catalog

> ✎ Home, ongoing, completed, movie, search, detail, episodes.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://x6.sokuja.uk |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

ꕥ Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | - | total, items |
| `ongoing` | - | total, items |
| `completed` | - | total, items |
| `movie` | - | total, items |
| `search` | kata kunci | total, items |
| `detail` | slug | title, cover, episodes |
| `episodes` | slug | total, episodes |

---

ꕥ Install

npm i axios cheerio

---

ꕥ Cara Pakai di Terminal

node scrape.js home
node scrape.js ongoing
node scrape.js completed
node scrape.js movie
node scrape.js search one piece
node scrape.js detail one-piece-subtitle-indonesia
node scrape.js episodes one-piece-subtitle-indonesia
node scrape.js test

---

ꕥ Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('one piece', {});
  console.log(result.data.items);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "total": 48, "items": [] }
}

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "Daftar kosong" }
}
