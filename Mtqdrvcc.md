🎉 Albion Online

> ✨ Profil player, guild, kill, battle, harga market, dan gold Albion Online server Asia.
Info	Detail
👩‍💻 Creator	Rin imup
🌐 Base	https://gameinfo-sgp.albiononline.com
📢 Sumber	https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
---

💫 Daftar Action
Action	Input	Hasil
`search`	nama player/guild	daftar player dan guild
`stalker`	nama player	profil, lifetime fame, kill dan death terakhir + gear
`guild`	nama guild	info guild, alliance, member teratas
`kills`	jumlah atau event id	kill terbaru atau detail satu kill
`battles`	`recent` atau `top`	battle terbaru atau fame terbesar
`rankings`	`top`	kill dan battle fame terbesar terbaru
`market`	item id, contoh `T4_BAG`	harga per kota, termurah, riwayat Caerleon
`gold`	jumlah	harga gold terbaru dan riwayatnya
`item`	item id atau nama	detail item, enchantment, bahan crafting
Semua action bisa `--region asia/europe/americas`. Default Asia.

---

💫 Install
npm i axios cheerio
Di Termux:
pkg install nodejs
npm i axios cheerio
---

💫 Cara Pakai di Terminal
node scrape.js search Robinhoodrs
node scrape.js stalker Robinhoodrs
node scrape.js guild Kamikaze
node scrape.js kills 10
node scrape.js battles top
node scrape.js rankings top
node scrape.js market T4_BAG
node scrape.js gold 10
node scrape.js item T4_BAG
node scrape.js test
node scrape.js --help
---

💫 Cara Pakai di Kode
const { actions } = require('./scrape');

(async () => {
  const result = await actions.stalker.run('Robinhoodrs', {});
  if (!result.ok) return console.log(result.data.message);
  console.log(result.data);
})();
---

❌ Contoh Output Gagal
{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "player tidak ditemukan: nama" }
}
---

💫 Catatan

- Data player/guild/kill/battle dari API gameinfo Albion Asia.
- Harga market/gold dari Albion Online Data Project.
- Inventory, silver, bank tidak publik.
- Ranking dari kill/battle terbaru, bukan leaderboard musim resmi.
