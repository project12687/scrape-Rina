🎬 DrakorID Katalog

> ✨ Katalog drama Korea, jadwal, dan artis.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://drakorid.to |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | - | latest, popular |
| `latest` | halaman | items |
| `ongoing` | halaman | items |
| `populer` | halaman | items |
| `trending` | - | items |
| `genres` | - | items |
| `genre` | slug genre | items |
| `search` | kata kunci | items |
| `detail` | slug | detail drama |
| `episodes` | slug | nomor episode |
| `jadwal` | - | jadwal tayang |
| `artis` | - | artis populer |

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
node scrape.js ongoing 1
node scrape.js populer 1
node scrape.js trending
node scrape.js genres
node scrape.js genre romance
node scrape.js search queen
node scrape.js detail queenmaker-2023
node scrape.js episodes queenmaker-2023
node scrape.js jadwal
node scrape.js artis
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('queen', {});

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
  "data": { "query": "queen", "total": 28, "items": [{ "title": "Queenmaker" }] }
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
