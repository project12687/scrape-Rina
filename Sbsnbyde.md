📚 KonMik Catalog

> ✨ Katalog originals dan novel.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://api.konkon.id |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | - | config, originals, latest, popular |
| `originals` | - | items |
| `genres` | - | genres |
| `latest` | - | items |
| `popular` | - | items |
| `search` | kata kunci | items |
| `sources` | - | source domains |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js home
node scrape.js originals
node scrape.js genres
node scrape.js latest
node scrape.js popular
node scrape.js search lord
node scrape.js sources
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('lord', {});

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
  "data": { "keyword": "lord", "total": 3 }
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
