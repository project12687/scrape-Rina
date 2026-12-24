🎬 AM Preset Finder

> ✨ Cari preset AM dari link TikTok atau YouTube.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://amfinder.web.id |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `find` | link TikTok/YouTube | found, presetLinks |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js find https://vt.tiktok.com/ZSGokW1Qv/
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.find.run('https://vt.tiktok.com/ZSGokW1Qv/', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.presetLinks);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "found": true, "presetLinks": [{ "type": "5mb", "title": "@danzz [ko masih rindu]#351" }] }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "find: HTTP 403 forbidden" }
}

---

💫 Catatan

- Link TikTok dan YouTube diterima, hasil preset dari server AM Finder.
- Proses pencarian bisa lama, tunggu sampai selesai.
- Kalau preset tidak ditemukan, `found` bernilai false.
