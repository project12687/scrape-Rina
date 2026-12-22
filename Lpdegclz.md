🎬 PineDrama

> ✨ Drama pendek PineDrama: home, discover, search, detail, episode, rekomendasi, dan download episode gratis.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://play.google.com/store/apps/details?id=com.ss.android.ttmd.video |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

📋 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | - | total, collections |
| `discover` | cursor (opsional) | total, cursor, hasMore, filters, collections |
| `search` | kata kunci | keyword, total, scanned, suggestions, collections |
| `detail` | collection_id | title, author, cover, totalEpisodes, freeEpisodes, paidEpisodes, episodes |
| `episodes` | collection_id | collectionId, total, episodes |
| `recommend` | collection_id | collectionId, total, collections |
| `download` | collection_id episode | title, episode, cover, duration, playUrl, downloadUrl, noWatermarkUrl |

---

📦 Install

npm i axios cheerio

---

💻 Cara Pakai di Terminal

node scrape.js home
node scrape.js discover
node scrape.js search Billionaire
node scrape.js detail 7675701026405733394
node scrape.js episodes 7675701026405733394
node scrape.js recommend 7675701026405733394
node scrape.js download 7675701026405733394 1
node scrape.js test
node scrape.js --help

---

🧩 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('Billionaire', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.collections);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "total": 6,
    "collections": [
      {
        "collectionId": "7675701026405733394",
        "title": "The Baby Came Knocking: CEO Daddy, You're Mine",
        "totalEpisodes": 35
      }
    ]
  }
}

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "Episode 11 berbayar, download tidak diambil" }
}
