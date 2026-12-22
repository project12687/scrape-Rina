📧 GhostInbox Temp Gmail

> ✨ Gmail sementara dot/plus, custom, inbox, proxy.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://ghostinbox.net/temporary-gmail |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

📋 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `create` | --types dot,plus | email |
| `custom` | nama gmail.com | email |
| `inbox` | email | total, messages |

---

📦 Install

npm i axios cheerio https-proxy-agent

---

💻 Cara Pakai di Terminal

node scrape.js create --types dot,plus
node scrape.js custom rinimup gmail.com
node scrape.js inbox sahroc.h.iquillo@gmail.com
node scrape.js test

---

🧩 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.create.run('', {
    types: 'dot,plus'
  });
  console.log(result.data.email);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "email": "sahroc.h.iquillo@gmail.com" }
}

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "HTTP 404" }
}
