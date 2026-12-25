📝 BanG Dream

> ✨ Database card, member, band, lagu, event, gacha, stamp, costume, comic, dan mission BanG Dream.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://play.google.com/store/apps/details?id=com.bushiroad.en.bangdreamgbp |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | nama / `all`, `--rarity`, `--attribute`, `--type`, `--band` | daftar card + stats + skill |
| `detail` | id / nama card | detail card + episode + card lain |
| `member` | nama / `list`, `--band` | member, band, total card, top card |
| `band` | nama band / `list` | member + lagu band |
| `song` | judul / `list`, `--band`, `--level` | level, notes, BPM, durasi |
| `event` | `current` / `upcoming` / `list`, `--server` | event, bonus member, reward card |
| `gacha` | `current` / `upcoming` / `list`, `--server` | gacha + card baru |
| `stamp` | nama member / `list` | stamp + gambar |
| `costume` | nama member / `list` | costume member |
| `comics` | judul / `list` | comic + member + gambar |
| `login` | `current` / `list`, `--server` | login campaign |
| `mission` | kata / `list`, `--type` | mission |
| `skill` | kata / `list` | skill + durasi + total card |
| `degree` | kata / `list` | degree/title |
| `top` | `total` / `performance` / `technique` / `visual` | card stats tertinggi |
| `compare` | `card vs card` | banding stats card |
| `cutoff` | `current` / event id, `--server` | cutoff ranking event |

Server `--server`: `jp`, `en`, `tw`, `cn`, `kr`. Default `en`.

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js search Kasumi
node scrape.js search all --rarity 5 --attribute pure
node scrape.js detail Kasumi
node scrape.js member Kasumi
node scrape.js member list --band Roselia
node scrape.js band "Poppin'Party"
node scrape.js song "Yes! BanG_Dream!"
node scrape.js song list --band Roselia --level 28
node scrape.js event current
node scrape.js event upcoming --server jp
node scrape.js gacha current
node scrape.js stamp Kasumi
node scrape.js costume Kasumi
node scrape.js comics Kasumi
node scrape.js login current
node scrape.js mission "Multi Live"
node scrape.js skill "Score Boost"
node scrape.js degree "TOP 100"
node scrape.js top total
node scrape.js compare "Kasumi vs Yukina"
node scrape.js cutoff current
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('Kasumi', {});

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
  "data": {
    "query": "Kasumi",
    "total": 90,
    "cards": [
      {
        "id": 1475,
        "title": "Bonds and Gifts",
        "member": { "id": 1, "name": "Kasumi Toyama", "band": "Poppin'Party" },
        "rarity": 5,
        "attribute": "cool",
        "type": "kirafes"
      }
    ]
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "card tidak ditemukan: Zzzqqq" }
}

---

💫 Catatan

- Data dari Bestdori publik, tanpa akun dan tanpa API key.
- Nama dan jadwal default server EN, bisa ganti pakai `--server jp/tw/cn/kr`.
- Stats card level maksimal + bonus episode.
- `cutoff current` mengambil data cutoff terakhir yang tersedia di server itu.
- Profil akun player orang lain tidak publik, jadi tidak diambil.
- Database-nya besar, run pertama bisa agak lama, setelah itu ke-cache selama proses jalan.
