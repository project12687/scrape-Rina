🎧 SoundCloud

> ✨ Home, search, stalker, playlist, track, stream, download HLS.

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
| `stalker` | username | profil, tracks, playlists, albums, likes, followersList, followingList, comments |
| `userplaylists` | username | items |
| `useralbums` | username | items |
| `likes` | username | items |
| `followers` | username | items |
| `following` | username | items |
| `usercomments` | username | items |
| `playlist` | URL playlist | items |
| `track` | URL track | detail |
| `comments` | URL track | items |
| `related` | URL track | items |
| `likers` | URL track | items |
| `reposters` | URL track | items |
| `station` | URL track | items |
| `stream` | URL track | streamUrl |
| `download` | URL track | downloadUrl |

---

📦 Install

npm i axios cheerio

---

💻 Cara Pakai di Terminal

node scrape.js home
node scrape.js search avenged sevenfold
node scrape.js users avenged sevenfold
node scrape.js playlists avenged sevenfold
node scrape.js albums avenged sevenfold
node scrape.js user avengedsevenfold
node scrape.js stalker avengedsevenfold
node scrape.js userplaylists avengedsevenfold
node scrape.js useralbums avengedsevenfold
node scrape.js likes forss
node scrape.js followers avengedsevenfold
node scrape.js following avengedsevenfold
node scrape.js usercomments forss
node scrape.js playlist https://soundcloud.com/avengedsevenfold/sets/statica
node scrape.js track https://soundcloud.com/avengedsevenfold/nightmare
node scrape.js comments https://soundcloud.com/avengedsevenfold/nightmare
node scrape.js related https://soundcloud.com/avengedsevenfold/nightmare
node scrape.js likers https://soundcloud.com/avengedsevenfold/nightmare
node scrape.js reposters https://soundcloud.com/avengedsevenfold/nightmare
node scrape.js station https://soundcloud.com/avengedsevenfold/nightmare
node scrape.js stream https://soundcloud.com/forss/flickermood
node scrape.js download https://soundcloud.com/forss/flickermood
node scrape.js test
node scrape.js --help

---

🧩 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.stalker.run('avengedsevenfold', {});
  console.log(result.data);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": { "username": "Avenged Sevenfold", "followers": 2994327 }
}

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": { "message": "Stream polos tidak tersedia, track ini cuma encrypted HLS" }
}
