📝 Blue Archive

> ✨ Database student, skill, weapon, raid, event, stage, item, equipment, dan furniture Blue Archive.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://play.google.com/store/apps/details?id=com.nexon.bluearchive |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `search` | nama / `all`, `--school`, `--role`, `--star` | daftar student + stats |
| `detail` | nama student | skill, weapon, gear, profil, stats |
| `school` | nama sekolah / `list` | student per sekolah |
| `club` | nama club / `list` | anggota club |
| `birthday` | `today` / `1-2` | student ulang tahun + upcoming |
| `top` | `attack` / `hp` / `defense` / `heal` | ranking stats tertinggi |
| `compare` | `student vs student` | banding stats |
| `raid` | `list` / nama boss | Total Assault boss + skill |
| `drill` | `list` / tipe drill | Joint Firing Drill |
| `events` | `list` / nama event | daftar event + jadwal JP |
| `stages` | nama stage / event id | stage, level, reward |
| `items` | nama item | kategori, rarity, deskripsi |
| `equipment` | nama / kategori | tier, stat, deskripsi |
| `furniture` | nama / kategori | comfort, ukuran, deskripsi |
| `enemies` | nama enemy | rank, armor, stats |
| `gacha` | `limited` / `fest` / `event` | student per tipe recruitment |
| `momotalk` | nama student | voice, greeting, MomoTalk |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js search Hoshino
node scrape.js search all --school Abydos --star 3
node scrape.js detail Hoshino
node scrape.js school Abydos
node scrape.js school list
node scrape.js club Countermeasure
node scrape.js birthday today
node scrape.js top attack
node scrape.js compare "Hoshino vs Aru"
node scrape.js raid list
node scrape.js raid binah
node scrape.js drill list
node scrape.js events list
node scrape.js stages Abydos
node scrape.js items Keystone
node scrape.js equipment Hat
node scrape.js furniture Floor
node scrape.js enemies Binah
node scrape.js gacha limited
node scrape.js momotalk Hoshino
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.detail.run('Hoshino', {});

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
    "id": 10005,
    "name": "Hoshino",
    "fullName": "Takanashi Hoshino",
    "school": "Abydos",
    "club": "Countermeasure",
    "star": 3,
    "role": "Tanker",
    "attack100": 1749,
    "hp100": 48880
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "student tidak ditemukan: Zzzqqq" }
}

---

💫 Catatan

- Data dari SchaleDB publik, tanpa akun dan tanpa API key.
- Stats student level 1 dan 100, skill ditampilkan level maksimal.
- `gacha` itu tipe recruitment student, banner aktif berubah per server.
- Jadwal event dari data JP SchaleDB.
- Profil akun Sensei orang lain tidak publik, jadi tidak diambil.
- Database-nya besar, run pertama bisa agak lama, setelah itu ke-cache selama proses jalan.
