📝 Pokemon GO

> ✨ Database Pokemon, move, raid, egg, research, event, cuaca, counter, mega, dan costume Pokemon GO.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://pokemon-go-api.github.io/pokemon-go-api |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | nama / `all`, `--type`, `--gen`, `--class` | daftar pokemon, stats, max CP |
| `detail` | nama / dex | stats, move, evolusi, mega, costume, shiny |
| `moves` | nama move / `list`, `--type`, `--kind` | power, energy, PvP, pemakai move |
| `raid` | `all` / `lvl1` / `lvl3` / `lvl5` / `mega` | raid boss, CP, counter, cuaca |
| `shadow` | `all` | shadow raid boss saat ini |
| `eggs` | `all` / `2km` / `5km` / `7km` / `10km` / `12km` | isi egg, CP, shiny, rarity |
| `research` | `all` / kata | field research + reward |
| `events` | `upcoming` / `all` / kata | event, jadwal mulai-selesai |
| `weather` | `all` / nama cuaca | tipe yang kena weather boost |
| `type` | nama tipe | kelemahan, resist, top attack |
| `counters` | nama pokemon | weakness + counter terbaik |
| `generation` | `1`-`9` / `list` | pokemon per generasi |
| `legendary` | `legendary` / `mythic` / `ultra beast` | daftar pokemon class itu |
| `mega` | `all` / nama | mega evolution, stats, energy |
| `costume` | nama pokemon / `all` | costume + gambar shiny |
| `item` | nama item | kategori, efek, sprite item |
| `evolution` | nama pokemon | rantai evolusi + candy/item/quest |
| `top` | `attack` / `defense` / `stamina`, `--type`, `--gen` | ranking stats tertinggi |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js search Pikachu
node scrape.js search all --type Electric --gen 1
node scrape.js detail Pikachu
node scrape.js moves Thunderbolt
node scrape.js moves list --type Electric --kind charged
node scrape.js raid all
node scrape.js shadow
node scrape.js eggs 10km
node scrape.js research all
node scrape.js events upcoming
node scrape.js weather all
node scrape.js type Electric
node scrape.js counters Charizard
node scrape.js generation 1
node scrape.js legendary legendary
node scrape.js mega all
node scrape.js costume Pikachu
node scrape.js item poke-ball
node scrape.js evolution Eevee
node scrape.js top attack --type Dragon
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.detail.run('Pikachu', {});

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
    "dex": 25,
    "name": "Pikachu",
    "generation": 1,
    "types": ["Electric"],
    "stats": { "stamina": 111, "attack": 112, "defense": 96 },
    "maxCp40": 938,
    "maxCp50": 1060
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "pokemon tidak ditemukan: Zzzqqq" }
}

---

💫 Catatan

- Data pokemon, raid, dan tipe dari Pokemon GO API publik, tanpa akun dan tanpa API key.
- Egg, research, dan event dari data LeekDuck, berubah mengikuti rotasi game.
- Item dari PokeAPI, sebagian itemnya juga ada di Pokemon GO.
- Profil trainer orang lain tidak publik, jadi tidak diambil.
- Pokedex-nya besar, run pertama bisa agak lama, setelah itu ke-cache selama proses jalan.
- Max CP dihitung level 40 dan 50 dengan IV 15/15/15.
