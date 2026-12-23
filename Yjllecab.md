🎮 Roblox Stalker

> ✨ Stalk akun Roblox pakai username.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://roblox.com |
| 📢 Sumber | https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `stalker` | username | profil, followers, following, friends, avatar, groups, games, inventory |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js stalker builderman
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.stalker.run('builderman', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": { "id": 156, "username": "builderman", "followers": 69936983 }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": { "message": "Username tidak ditemukan" }
}
