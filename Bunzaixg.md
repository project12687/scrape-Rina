🎵 YouTube MP3

> ✨ Ubah link YouTube jadi MP3 sampai 320 kbps.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://toolsforfree.app |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `mp3` | link YouTube, `--quality` 128/192/256/320 | title, author, quality, size, downloadUrl |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js mp3 https://www.youtube.com/watch?v=jNQXAC9IVRw
node scrape.js mp3 https://www.youtube.com/watch?v=jNQXAC9IVRw --quality 128
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.mp3.run('https://www.youtube.com/watch?v=jNQXAC9IVRw', { quality: 320 });

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.downloadUrl);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "title": "Me at the zoo",
    "author": "jawed",
    "videoId": "jNQXAC9IVRw",
    "format": "mp3",
    "quality": 320,
    "size": 764908,
    "downloadUrl": "https://toolsforfree.app/api/youtube/jobs/6fe0c83010e57979d26f573e49fb3eb0/download"
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "Isi link YouTube yang valid" }
}

---

💫 Catatan

- Video publik dan Shorts, maksimal sekitar 20 menit.
- Link download berlaku sekitar 15 menit, kalau balas 404 buka ulang linknya.
- Ada limit sekitar 6 video per jam per IP.
