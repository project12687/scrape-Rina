🎧 SoundCloud

> ✨ Home, search, stalker, playlist, album, track, download.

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
| `search` | kata kunci | tracks, users, playlists, albums |
| `stalker` | username | profil, tracks, playlists, albums, likes, followers, following, comments |
| `playlist` | URL playlist | items |
| `album` | URL album | items |
| `track` | URL track | detail, comments, related, likers, reposters, station |
| `download` | URL track | streamUrl, downloadUrl |

---

📦 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💻 Cara Pakai di Terminal

node scrape.js home
node scrape.js search avenged sevenfold
node scrape.js stalker avengedsevenfold
node scrape.js playlist https://soundcloud.com/avengedsevenfold/sets/statica
node scrape.js album https://soundcloud.com/avengedsevenfold/sets/statica
node scrape.js track https://soundcloud.com/avengedsevenfold/nightmare
node scrape.js download https://soundcloud.com/forss/flickermood
node scrape.js test
node scrape.js --help

---

🧩 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.album.run('https://soundcloud.com/avengedsevenfold/sets/statica', {});
  console.log(result.data.items);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": { "title": "STATICA", "isAlbum": true, "totalTracks": 4 }
}

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": { "message": "Stream polos tidak tersedia, track ini cuma encrypted HLS" }
}
