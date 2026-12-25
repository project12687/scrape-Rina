🎉 eFootball

> ✨ Database pemain, kartu, pack, manager, club, liga, skill, style, update, dan pemain authentic eFootball.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://pesdb.net |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | `latest` | pack dan pemain terbaru |
| `search` | nama / `all` + filter | daftar kartu, rating, posisi, pack |
| `detail` | nama / link pemain | stats, skill, physique, booster, versi lain |
| `latest` | `latest` / `trending` | pemain terbaru / kartu trending |
| `random` | `player` | detail pemain acak |
| `packs` | `latest` / nama pack | daftar pack / isi pack |
| `manager` | nama manager / `top` | proficiency, booster |
| `compare` | `pemain vs pemain` | banding rating dan stats |
| `top` | posisi, contoh `CF` | pemain rating tertinggi per posisi |
| `club` | nama club | info club, pemain terbaiknya |
| `nationality` | negara / `list` | pemain terbaik per negara |
| `league` | nama liga / `list` | pemain terbaik per liga |
| `skill` | nama skill / `list` | pemain yang punya skill itu |
| `style` | playing style / `list` | pemain dengan style itu |
| `updates` | `latest` / `6.2.0 new` | versi update, pemain baru/berubah/transfer |
| `authentic` | nama pemain | pemain Authentic Team + detail |

Filter `search`: `--pos CF`, `--club "AC Milan"`, `--nationality Norway`, `--league "English League"`, `--type epic`, `--style "Fox in the Box"`, `--skill "Blitz Curler"`, `--foot left`, `--condition A`, `--age-max 21`, `--height-min 190`, `--overall-min 90`, `--max-min 100`, `--speed-min 95`, `--sort speed`, `--page 2`.

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js home
node scrape.js search Haaland
node scrape.js search all --pos CF --club "AC Milan" --type "big time"
node scrape.js search all --skill "Blitz Curler" --foot left
node scrape.js detail Haaland
node scrape.js latest trending
node scrape.js random
node scrape.js packs latest
node scrape.js packs "Defensive Stalwart"
node scrape.js manager Guardiola
node scrape.js compare "Haaland vs Mbappe"
node scrape.js top CF
node scrape.js club "AC Milan"
node scrape.js nationality Norway
node scrape.js league "English League"
node scrape.js skill "Blitz Curler"
node scrape.js skill list
node scrape.js style "Fox in the Box"
node scrape.js style list
node scrape.js updates latest
node scrape.js updates "6.2.0 new"
node scrape.js authentic Haaland
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.search.run('all', { pos: 'CF', club: 'AC Milan' });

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
    "skill": "Blitz Curler",
    "totalPlayers": 108,
    "players": [
      {
        "name": "Lionel Messi",
        "position": "RWF",
        "overall": 89,
        "maxOverall": 105,
        "cardType": "Big Time"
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
  "data": { "message": "posisi tidak dikenal: XX" }
}

---

💫 Catatan

- Data dari database publik PESDB, tanpa akun dan tanpa API key.
- `search all` buat cari pakai filter saja tanpa nama pemain.
- `detail` bisa pakai link kartu PESDB biar versi kartunya persis.
- `updates` kategori: new, modified, removed, transfers, bisa `--page`.
- `authentic` itu pemain Authentic Team buat mode offline, beda dari Dream Team.
- Profil akun Dream Team tidak publik, jadi tidak diambil.
- Rating, pack, dan update berubah mengikuti database.
