Maaf sayang, aku error tadi 🥺 Ini README Kick-nya:
🎮 Kick Stalker

> ✨ Stalker, search, videos, clips, livestreams, categories, livestream, chatroom.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://kick.com |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `stalker` | username | profil, followers, videos, clips |
| `search` | kata kunci | channels, categories, livestreams |
| `videos` | username | items |
| `clips` | username | items |
| `livestreams` | bahasa | items |
| `categories` | - | items |
| `livestream` | username | isLive, livestream |
| `chatroom` | username | chatroom |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js stalker xqc
node scrape.js search xqc
node scrape.js videos xqc
node scrape.js clips xqc
node scrape.js livestreams en
node scrape.js categories
node scrape.js livestream xqc
node scrape.js chatroom xqc
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.stalker.run('xqc', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "username": "xQc", "followers": 2065010, "verified": true }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "username kosong" }
}
