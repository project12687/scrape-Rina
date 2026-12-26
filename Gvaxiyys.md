📝 Douyin Search

> ✨ Cari video, user, dan gambar Douyin, download tanpa watermark, komentar, profil, dan trending.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://so.douyin.com |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | kata kunci, `--type`, `--limit`, `--offset`, `--search-id` | hasil umum/video/user/gambar |
| `suggest` | kata kunci | saran kata kunci |
| `detail` | id/link video | info video + author + statistik |
| `download` | id/link video | link video + kualitas + cover |
| `comments` | id/link video, `--limit`, `--cursor`, `--replies` | komentar + balasan komentar |
| `profile` | secUid/link profil | profil publik user |
| `hot` | `--limit` | daftar trending Douyin |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js search 猫
node scrape.js search 猫 --type video --limit 5
node scrape.js search 猫 --type user --limit 5
node scrape.js search 猫 --type image --limit 5
node scrape.js search 猫 --offset 10 --search-id 20261226203624B94DBC27A12F35481CD0
node scrape.js suggest 猫
node scrape.js detail 7713951892691165873
node scrape.js detail https://www.douyin.com/video/7713951892691165873
node scrape.js download 7713951892691165873
node scrape.js comments 7713951892691165873
node scrape.js comments 7713951892691165873 --limit 5 --cursor 10
node scrape.js comments 7713951892691165873 --replies 7713992748512854833 --limit 5
node scrape.js profile MS4wLjABAAAAB2GCmTf6pI0A4SDIS9AAIwHzIVmVcL4j3kgI1Q6tBA8
node scrape.js profile https://www.douyin.com/user/MS4wLjABAAAAB2GCmTf6pI0A4SDIS9AAIwHzIVmVcL4j3kgI1Q6tBA8
node scrape.js hot
node scrape.js hot --limit 5
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('猫', { type: 'video', limit: 5 });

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
  "data": {
    "query": "猫",
    "type": "general",
    "total": 9,
    "items": [
      {
        "id": "7713951892691165873",
        "desc": "不是？这个年代的小猫都这么小气吗～ #猫咪 #可爱 #萌宠出道计划 #猫咪日常 #猫咪的迷惑行为",
        "url": "https://www.douyin.com/video/7713951892691165873",
        "durationMs": 17100,
        "width": 1440,
  "height": 1920,
        "stats": { "likes": 6526671, "comments": 44449, "shares": 3320340, "collects": 412164 }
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
  "data": { "message": "id/link video Douyin tidak valid, contoh: 7707371477645277682" }
}

---

💫 Catatan

- Tanpa login, sesi anonim ttwid dibuat otomatis tiap proses.
- Type search: general, video, user, image. Live tidak diambil, kena antispam dari sini.
- Halaman berikutnya pakai offset + searchId dari field next hasil sebelumnya.
- videoUrl dari play_addr Douyin tanpa parameter watermark, link bertanda tangan dan bisa kedaluwarsa.
- Komentar halaman berikutnya pakai --cursor dari field nextCursor, balasan komentar pakai --replies id komentar.
- Profile pakai secUid dari hasil search/detail, bukan username.
- Kadang Douyin balas verify_check/antispam, coba lagi nanti, jangan spam request.
