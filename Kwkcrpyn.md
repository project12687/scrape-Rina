📝 Creen AI

> ✨ Katalog Creen AI plus generate gambar, video, dan audio pakai token akunmu sendiri.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://www.creen.ai |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `models` | image/video/lipsync/motion/talking/edit, `--limit`, `--edit-type` | daftar model + biaya kredit + opsi |
| `explore` | trending/video/image, `--page`, `--limit` | kategori template + template-nya |
| `template` | id template | detail template + prompt + preview |
| `inspiration` | image/video, `--page`, `--limit` | dinding inspirasi + prompt |
| `voices` | all/kata kunci, `--limit` | template voice + bahasa |
| `features` | - | fitur, grup model, banner |
| `account` | token di const kode | profil + saldo kredit akun |
| `generate-image` | prompt, `--model`, `--ratio`, `--resolution`, `--image` | link gambar hasil |
| `generate-video` | prompt, `--model`, `--mode`, `--length`, `--image` | link video hasil |
| `generate-audio` | teks/prompt, `--mode speech/music/sfx`, `--voice` | link audio hasil |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js models image
node scrape.js models video --limit 5
node scrape.js models lipsync
node scrape.js models motion
node scrape.js models talking
node scrape.js models edit --edit-type 1
node scrape.js explore trending
node scrape.js explore video --page 2 --limit 5
node scrape.js explore image
node scrape.js template 551
node scrape.js inspiration image
node scrape.js inspiration video --page 2 --limit 5
node scrape.js voices all
node scrape.js voices english --limit 5
node scrape.js features
node scrape.js account
node scrape.js generate-image a cute cat --model 1 --ratio 1:1 --resolution 1K
node scrape.js generate-image ubah jadi anime --image ./foto.jpg
node scrape.js generate-video a cat running --model 1 --length 5 --resolution 480P --ratio 16:9
node scrape.js generate-video gerakkan gambar ini --image ./foto.jpg --mode standard
node scrape.js generate-audio halo dunia --mode speech --voice 1
node scrape.js generate-audio lagu pop ceria tentang pagi --mode music
node scrape.js generate-audio suara hujan dan petir --mode sfx --length 5
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions['generate-image'].run('a cute cat', { model: 1, ratio: '1:1' });

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.url);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "type": "image",
    "total": 26,
    "ditampilkan": 26,
    "items": [
      {
        "id": 1,
        "title": "Creen AI 2.0",
        "category": "Creen AI",
        "integralFee": 10,
        "supportText": true,
        "supportImage": true,
        "wheel": "1:1",
        "resolutionOptions": ["1K", "2K", "4K"]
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
  "data": { "message": "token Creen belum diisi, isi const CREEN_TOKEN di atas kode dengan x-auth-token akunmu sendiri (jangan kirim token lewat chat)" }
}

---

💫 Catatan

- Katalog tanpa login, sesi guest resmi Creen dibuat otomatis tiap proses.
- Generate butuh token akun login sendiri: login di browser Creen, ambil x-auth-token dari localStorage, isi ke const CREEN_TOKEN di atas kode scrape.js di servermu, bukan di command. Jangan kirim token lewat chat dan jangan sebar file yang sudah berisi token, itu kunci akun.
- Token guest ditolak, saldo dan biaya dicek dulu sebelum generate, kredit kurang langsung batal.
- Input gambar bisa path file lokal atau URL, otomatis diupload ke Creen. Banyak gambar pisahkan koma.
- Mode video: standard, frames, reference. Mode audio: speech, music, sfx. Voice id ambil dari action voices.
- Polling hasil tiap 5 detik, timeout bisa diatur --timeout detik. Kalau timeout, task mungkin masih jalan di Creen dan kredit mungkin sudah terpotong.
- Generate sukses belum teruji dari sini karena tidak ada akun non-guest, tes pertama di servermu pakai yang paling murah, misalnya speech.
