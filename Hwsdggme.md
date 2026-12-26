📝 Google Lens

> ✨ Cari gambar pakai Google Lens dari link atau upload file.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://lens.google.com |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | link gambar, `--limit`, `--link` | hasil visual Lens / link hasil |
| `upload` | path file gambar, `--limit`, `--link` | hasil visual Lens / link hasil |
| `results` | link hasil Lens, `--limit` | daftar match dari halaman hasil |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio puppeteer-core

Render hasil butuh Chromium, set PUPPETEER_EXECUTABLE_PATH ke path chromium kamu. Tanpa Chromium pakai --link.

---

💫 Cara Pakai di Terminal

node scrape.js search https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/320px-Cat03.jpg
node scrape.js search https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/320px-Cat03.jpg --link
node scrape.js upload ./foto.jpg
node scrape.js upload ./foto.jpg --link
node scrape.js results "https://www.google.com/search?vsrid=...&udm=26"
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/320px-Cat03.jpg', { link: true });

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.resultsUrl);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "input": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Cat03.jpg/320px-Cat03.jpg",
    "resultsUrl": "https://www.google.com/search?vsrid=...&udm=26&lns_mode=un&source=lns.web.ukn&lns_surface=26&lns_vfs=d",
    "note": "Buka link ini buat lihat hasil Google Lens."
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "link gambar kosong, contoh: https://.../foto.jpg" }
}

---

💫 Catatan

- Tanpa akun dan tanpa login.
- Halaman hasil Lens dirender JavaScript, jadi daftar match diambil pakai Chromium (puppeteer-core).
- Tanpa Chromium, --link tetap jalan dan ngasih link hasil Lens asli.
- Upload file lokal pakai endpoint resmi Lens v3/upload.
- Kalau kena consent/captcha dari IP server, error-nya jelas plus link hasilnya.
- Hasil milik Google dan pemilik halaman masing-masing, pakai seperlunya ya.
