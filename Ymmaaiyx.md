📝 Fizzo Novel

> ✨ Katalog novel Fizzo: detail buku, sinopsis, kategori, dan daftar bab preview dari link share.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://www.fizzo.org |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `detail` | book_id/link share | judul, penulis, sinopsis, cover, kategori |
| `chapters` | book_id/link share, `--limit` | daftar bab preview (maks 23) |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js detail 7334240270306753786
node scrape.js detail https://www.fizzo.org/page/share/?bid=7334240270306753786
node scrape.js chapters 7334240270306753786
node scrape.js chapters 7334240270306753786 --limit 5
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.detail.run('7334240270306753786', {});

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
    "bookId": "7334240270306753786",
    "title": "KUHAPUS DERITAMU DENGAN KASIH SAYANGKU",
    "author": "Atik Huriati",
    "language": "id",
    "category": "Romance, Teen Fic",
    "totalChaptersPreview": 23,
    "url": "https://www.fizzo.org/page/share/?bid=7334240270306753786&isNew=1&language=id&region=ID"
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "book_id/link share Fizzo tidak valid, contoh: https://www.fizzo.org/page/share/?bid=7334240270306753786" }
}

---

💫 Catatan

- Input book_id atau link share Fizzo, ambil dari tombol bagikan di aplikasi.
- Daftar bab dari web share maksimal 23 bab pertama, bukan semua bab.
- Isi bab tidak diambil, baca lengkapnya di aplikasi Fizzo lewat field url.
- Search dan ranking populer hanya ada di aplikasi, endpoint web populer balas kosong dari sini.
- Tanpa login, data katalog publik Fizzo.
