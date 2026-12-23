🖼️ Remove Background

> ✨ Hapus background gambar dari file lokal atau URL.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://www.removingbackground.io |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `removebg` | file lokal / URL gambar | output, bytes, width, height |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js removebg ./foto.jpg
node scrape.js removebg https://image-upscaling.net/assets/images/test_image.jpg
node scrape.js removebg ./foto.jpg --output hasil.png
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.removebg.run('./foto.jpg', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data);
})();

---

💫 Upload Gambar / Foto

Dari file lokal:

node scrape.js removebg ./foto.jpg

Dari URL gambar:

node scrape.js removebg https://image-upscaling.net/assets/images/test_image.jpg

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "output": "removebg.png", "bytes": 134169, "width": 512, "height": 512 }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "File tidak ditemukan: /tidak/ada.jpg" }
}
