🎉 SoundCloud

> ✨ Search lagu, user, playlist, profil, track, stream.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://soundcloud.com |
| 📢 Sumber | https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | kata kunci | total, items |
| `users` | kata kunci | total, items |
| `playlists` | kata kunci | total, items |
| `user` | username | profil, latestTracks |
| `track` | URL track | detail lagu |
| `stream` | URL track | streamUrl |

---

💫 Install

npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js search avenged sevenfold
node scrape.js users avenged sevenfold
node scrape.js playlists avenged sevenfold
node scrape.js user avengedsevenfold
node scrape.js track https://soundcloud.com/avengedsevenfold/nightmare
node scrape.js stream https://soundcloud.com/avengedsevenfold/nightmare
node scrape.js test

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('avenged sevenfold', {});
  console.log(result.data.items);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": { "keyword": "avenged sevenfold", "total": 20 }
}

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": { "message": "Hasil pencarian kosong" }
}
