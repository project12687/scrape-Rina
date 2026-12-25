📝 Magic Arena

> ✨ Database kartu, set, banlist, format, artist, keyword, simbol, harga, ruling, dan printing Magic Arena.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://play.google.com/store/apps/details?id=com.wizards.mtga |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | nama/query, `--arena`, `--color`, `--type`, `--rarity`, `--set`, `--format` | daftar kartu + harga + legalitas |
| `detail` | nama kartu | detail kartu, oracle, harga, ruling |
| `autocomplete` | awal nama | saran nama kartu |
| `random` | `arena` / `all` / query | kartu acak |
| `sets` | `latest` / kata, `--arena` | daftar set |
| `set` | kode set, contoh `mkm` | info set + kartu termahal |
| `banlist` | format, contoh `standard` | kartu yang diban |
| `format` | format / `list`, `--arena` | kartu legal termahal + banlist |
| `artist` | nama artist / `list` | kartu karya artist |
| `types` | `creature` / `planeswalker` / `land` / kata | daftar tipe |
| `keywords` | keyword / `list` | keyword + kartu Arena |
| `symbols` | `all` / kata | simbol mana + gambar |
| `topprice` | `arena` / format / `all` | kartu termahal |
| `compare` | `kartu vs kartu` | banding CMC dan harga |
| `rulings` | nama kartu | ruling resmi kartu |
| `prints` | nama kartu | semua printing kartu |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js search "lightning bolt"
node scrape.js search "game:arena t:dragon c:r"
node scrape.js search dragon --arena --color r --rarity mythic
node scrape.js detail "Lightning Bolt"
node scrape.js autocomplete light
node scrape.js random arena
node scrape.js sets latest
node scrape.js sets --arena
node scrape.js set mkm
node scrape.js banlist standard
node scrape.js format standard --arena
node scrape.js format list
node scrape.js artist "Rebecca Guay"
node scrape.js types creature
node scrape.js keywords flying
node scrape.js symbols all
node scrape.js topprice arena
node scrape.js compare "Lightning Bolt vs Shock"
node scrape.js rulings "Lightning Bolt"
node scrape.js prints "Lightning Bolt"
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.detail.run('Lightning Bolt', {});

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
    "name": "Lightning Bolt",
    "manaCost": "{R}",
    "cmc": 1,
    "typeLine": "Instant",
    "oracleText": "Lightning Bolt deals 3 damage to any target.",
    "rarity": "uncommon",
    "inArena": true,
    "prices": { "usd": "0.82", "usd_foil": "4.31" }
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "No cards found matching “Zzzqqq”" }
}

---

💫 Catatan

- Data dari Scryfall publik, tanpa akun dan tanpa API key.
- `inArena` dan `arenaId` nunjukin kartu itu ada di Magic Arena atau nggak.
- Harga USD/EUR/TIX itu harga kartu fisik/online, bukan harga wildcard Arena.
- Query `search` bisa pakai sintaks Scryfall, contoh `game:arena t:dragon c:r cmc<=3`.
- Profil akun Arena orang lain tidak publik, jadi tidak diambil.
- Request dikasih jeda kecil ngikutin aturan rate limit Scryfall.
