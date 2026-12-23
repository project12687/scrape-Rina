🎧 Spotify

> ✨ Search, track, album, playlist, artist, stream, download, charts, new releases.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://open.spotify.com |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | kata kunci | tracks, artists, albums, playlists |
| `track` | URL track | detail, previewUrl |
| `album` | URL album | detail, trackList |
| `playlist` | URL playlist | detail, trackList |
| `artist` | URL artist | detail, trackList |
| `stream` | URL track | streamUrl preview |
| `download` | URL track | downloadUrl preview |
| `charts` | - | Top 50 Global |
| `newreleases` | - | items |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js search avenged sevenfold
node scrape.js track https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl
node scrape.js album https://open.spotify.com/album/1ATL5GLyefJaxhQzSPVrLX
node scrape.js playlist https://open.spotify.com/playlist/37i9dQZEVXbMDoHDwVN2tF
node scrape.js artist https://open.spotify.com/artist/6sFIWsNpZYqfjUpaCgueju
node scrape.js stream https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl
node scrape.js download https://open.spotify.com/track/11dFghVXANMlKmJXsNCbNl
node scrape.js charts
node scrape.js newreleases
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('avenged sevenfold', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.tracks);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "keyword": "avenged sevenfold", "tracks": [{ "title": "Hail to the King", "url": "https://open.spotify.com/track/5anCkDvJ17aznvK5TED5uo" }] }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "Isi kata kunci" }
}
