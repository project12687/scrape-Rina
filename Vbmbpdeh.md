🎬 Melolo Drama Search & Download

> ✨ Home, trending, kategori, search, detail, episode, novel, ranking, related, download.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://melolo.com |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

📋 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | - | total, items |
| `trending` | - | total, items |
| `categories` | - | total, categories |
| `category` | kategori | category, total, items |
| `search` | kata kunci | keyword, total, items |
| `detail` | slug | title, cover, episodes, videos |
| `episodes` | slug | total, episodes |
| `novels` | - | total, items |
| `rankings` | - | total, items |
| `related` | slug | total, items |
| `download` | slug episode | video, videos |

---

📦 Install

npm i axios cheerio

---

💻 Cara Pakai di Terminal

node scrape.js home
node scrape.js trending
node scrape.js categories
node scrape.js category romance
node scrape.js search alpha
node scrape.js detail alpha-king-this-time-i-reject-you
node scrape.js episodes alpha-king-this-time-i-reject-you
node scrape.js novels
node scrape.js rankings
node scrape.js related alpha-king-this-time-i-reject-you
node scrape.js download alpha-king-this-time-i-reject-you 1
node scrape.js test

---

🧩 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.download.run(
    'alpha-king-this-time-i-reject-you 1',
    {}
  );
  console.log(result.data.video);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "total": 42, "items": [] }
}

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "Hasil pencarian kosong" }
}
