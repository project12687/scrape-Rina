🎬 Template Viral Scraper & Exporter

> ✨ Search, detail, export template viral.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://templateviral.web.id |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | kata kunci / `--app` | items |
| `detail` | ID template | detail, songs, related |
| `export` | ID, foto, output | preview_url, inputs, output |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios

---

💫 Cara Pakai di Terminal

node templateviral.js search 208
node templateviral.js search --app capcut
node templateviral.js detail 208
node templateviral.js export 208 foto1.jpg,foto2.jpg,foto3.jpg out.mp4 --res 1080 --fps 60
node templateviral.js

---

💫 Cara Pakai di Kode

const { actions } = require('./templateviral');

(async () => {
  const result = await actions.search.run('208', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.items);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "query": "208", "total": 1, "items": [{ "id": "208" }] }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "HTTP 403 on https://templateviral.web.id/api/templates" }
}
