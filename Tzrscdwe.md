🎧 SoundCloud

> ✨ 21 action: home, search, user, playlist, track, stream, download.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://soundcloud.com |
| 📢 Sumber | https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H |

---

📋 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | - | sections |
| `search` | kata kunci | items lagu |
| `users` | kata kunci | items user |
| `playlists` | kata kunci | items playlist |
| `albums` | kata kunci | items album |
| `user` | username | profil, latestTracks |
| `userplaylists` | username | items |
| `useralbums` | username | items |
| `likes` | username | items |
| `followers` | username | items |
| `following` | username | items |
| `usercomments` | username | items |
| `playlist` | URL playlist | items lagu |
| `track` | URL track | detail |
| `comments` | URL track | items |
| `related` | URL track | items |
| `likers` | URL track | items |
| `reposters` | URL track | items |
| `station` | URL track | items |
| `stream` | URL track | streamUrl m3u8 |
| `download` | URL track | downloadUrl m3u8 |

---

📦 Install

npm i axios cheerio

---

💻 Cara Pakai di Terminal

node scrape.js home
node scrape.js search avenged sevenfold
node scrape.js user avengedsevenfold
node scrape.js download https://soundcloud.com/forss/flickermood
node scrape.js test

---

🧩 Cara Pakai di Kode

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
  "data": { "message": "Stream polos tidak tersedia, track ini cuma encrypted HLS" }
}
