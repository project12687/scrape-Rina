📝 Pinterest Search & Download

> ✨ Cari pin gambar dan video Pinterest, download media, board, dan user.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://www.pinterest.com |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | kata kunci, `--type image/video/all`, `--limit`, `--bookmark` | daftar pin + link download |
| `detail` | URL / ID pin | detail pin, gambar, video, pinner, board |
| `download` | URL / ID pin, `--output file` | link download gambar/video + verifikasi |
| `boards` | kata kunci | daftar board |
| `users` | kata kunci | daftar user |
| `user` | username | profil user |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js search cat
node scrape.js search cat --type image --limit 10
node scrape.js search cat --type video --limit 10
node scrape.js detail https://www.pinterest.com/pin/96053404547907945/
node scrape.js download https://www.pinterest.com/pin/96053404547907945/
node scrape.js download https://www.pinterest.com/pin/96053404547907945/ --output ./pin.jpg
node scrape.js boards cat
node scrape.js users cat
node scrape.js user mcoonnation
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('cat', { type: 'video', limit: 10 });

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.pins[0].downloadUrl);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "id": "96053404547907945",
    "type": "image",
    "title": "Choco Tent . Soft Pink",
    "url": "https://www.pinterest.com/pin/96053404547907945/",
    "downloadUrl": "https://i.pinimg.com/originals/8c/7d/50/8c7d50e94a5b534482926ef5d5708bbf.jpg",
    "format": "image",
    "width": 1080,
    "height": 1350,
    "contentType": "image/jpeg",
    "verified": true
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "kata kunci kosong, contoh: cat" }
}

---

💫 Catatan

- Tanpa akun dan tanpa login, session guest diambil otomatis.
- `search --type image` khusus gambar, `--type video` khusus video.
- Video ada yang MP4 langsung, ada yang cuma HLS (.m3u8) dari Pinterest, formatnya ditandai di hasil.
- `download --output` menyimpan file gambar/MP4, HLS tidak disimpan sebagai file.
- Halaman berikutnya pakai `--bookmark` dari field `next` hasil search.
- Media milik pemilik pin masing-masing, pakai seperlunya ya.
