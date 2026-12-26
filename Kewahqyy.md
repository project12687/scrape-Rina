📝 Chord Indonesia

> ✨ Chord gitar dan lirik lagu Indonesia, lengkap dengan transpose nada.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://www.chordindonesia.com |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `latest` | - | chord terbaru |
| `popular` | - | rekomendasi Mainkan Juga |
| `search` | artis + judul, `--limit` | hasil pencarian lagu |
| `artist` | nama artis, `--limit` | daftar lagu artis |
| `detail` | url chord, `--transpose` | chord + lirik lengkap |
| `transpose` | chord, `--steps` | chord hasil transpose |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js latest
node scrape.js popular
node scrape.js search ungu tercipta untukku
node scrape.js search hindia --limit 3
node scrape.js artist ungu
node scrape.js artist hindia --limit 10
node scrape.js detail https://www.chordindonesia.com/chord-ungu-tercipta-untukku
node scrape.js detail https://www.chordindonesia.com/chord-ungu-tercipta-untukku --transpose 2
node scrape.js transpose C Am F G --steps 2
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('ungu tercipta untukku', {});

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
    "query": "hindia",
    "artist": "Hindia",
    "artistUrl": "https://www.chordindonesia.com/chord/hindia",
    "total": 3,
    "items": [
      {
        "title": "Dipha Barus feat Hindia - Nafas",
        "url": "https://www.chordindonesia.com/dipha-barus-feat-hindia-nafas"
      },
      {
        "title": "Hindia feat. Rara Sekar - Membasuh",
        "url": "https://www.chordindonesia.com/hindia-feat-rara-sekar-membasuh"
      },
      {
        "title": "Hindia - semua lagu cinta terdengar sama",
        "url": "https://www.chordindonesia.com/hindia-semua-lagu-cinta-terdengar-sama"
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
  "data": { "message": "search: artis tidak ditemukan untuk \"zzzqqq\", coba format artis + judul, contoh: ungu tercipta untukku" }
}

---

💫 Catatan

- Search pakai format artis + judul, contoh: ungu tercipta untukku.
- Search situs aslinya pakai Google CSE yang menolak request otomatis, jadi search lewat indeks artis A-Z ChordIndonesia.
- Transpose detail pakai --transpose -11 sampai 11, positif naik nada, negatif turun nada.
- Popular adalah widget rekomendasi "Mainkan Juga" di beranda situs.
- Artist mengambil semua halaman lagu artis, ditampilkan sesuai --limit.
