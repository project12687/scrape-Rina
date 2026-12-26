📝 MCPEDL Minecraft

> ✨ Mod, map, texture pack, skin, dan script Minecraft PE dari MCPEDL lengkap dengan kategori dan link download.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://mcpedl.com |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `categories` | all/addons/maps/texture-packs/skins/scripts | kategori utama + subkategori |
| `category` | path kategori, `--page`, `--limit`, `--sort` | isi kategori |
| `search` | kata kunci, `--type`, `--sort`, `--page`, `--limit` | hasil pencarian |
| `latest` | type, `--page`, `--limit` | konten terbaru |
| `popular` | type, `--period`, `--page`, `--limit` | konten populer |
| `detail` | slug/link | detail + deskripsi + file + related |
| `download` | slug/link | link file download publik |
| `comments` | slug/link, `--limit` | komentar + balasan |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js categories
node scrape.js categories addons
node scrape.js category addons/horror
node scrape.js category maps/parkour --page 2 --limit 10
node scrape.js search dragon
node scrape.js search castle --type maps --limit 10
node scrape.js latest addons
node scrape.js latest texture-packs --page 2
node scrape.js popular addons
node scrape.js popular maps --period month
node scrape.js detail saiyan-block
node scrape.js detail https://mcpedl.com/saiyan-block/
node scrape.js download saiyan-block
node scrape.js comments saiyan-block --limit 10
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('dragon', { type: 'addons', limit: 10 });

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
    "query": "dragon",
    "sort": "relevance",
    "total": 1915,
    "page": 1,
    "pageCount": 96,
    "ditampilkan": 20,
    "items": [
      {
        "id": 4346001745602,
        "title": "Saiyan Block (Dragon Ball)",
        "slug": "saiyan-block",
        "type": "Add-On",
        "url": "https://mcpedl.com/saiyan-block/",
        "downloads": 155271,
        "rating": 4.29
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
  "data": { "message": "kategori \"survival\" ada di beberapa tempat, pakai path lengkap: addons/survival, maps/survival" }
}

---

💫 Catatan

- Tanpa login, data publik MCPEDL. API-nya kadang lambat, timeout sudah dibuat 40 detik.
- Kategori pakai path lengkap dari action categories, contoh addons/horror, maps/parkour, texture-packs/shaders.
- Type: addons, maps, texture-packs, skins, scripts. Search bisa --type all.
- Sort search/category: relevance, popularity_week, popularity_month, popularity_all, updated_at, created_at.
- Halaman berikutnya pakai --page dari field nextPage, maksimal 20 hasil per halaman.
- Link download file publik dari halaman MCPEDL, bisa redirect ke CDN CurseForge.
- Deskripsi detail dipotong 5000 karakter, field descriptionTruncated muncul kalau kepotong.
