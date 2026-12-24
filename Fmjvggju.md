📝 YouTube Transcript

> ✨ Transkrip video YouTube lengkap dengan timestamp per baris.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://youtube-transcript.ai |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `transcript` | link YouTube / link youtube-transcript.ai / video ID, `--lang`, `--format` | segments, text, transcript |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js transcript https://youtube-transcript.ai/transcript?v=YpZqsoy9u9A
node scrape.js transcript https://www.youtube.com/watch?v=YpZqsoy9u9A --format srt
node scrape.js transcript YpZqsoy9u9A --lang id --format txt
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.transcript.run('https://www.youtube.com/watch?v=YpZqsoy9u9A', { format: 'txt' });

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.transcript);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "videoId": "YpZqsoy9u9A",
    "title": "SALTING KO PALING MANIS - RENDY DA SILVA ( COVER REMIX BY BOCIL)",
    "language": "id",
    "total": 55,
    "segments": [
      { "start": 4.759, "end": 11.799, "timestamp": "00:04", "text": "Kau bilang kau tuh paling manis aduh" }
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
  "data": { "message": "bahasa \"en\" tidak ada, tersedia: id" }
}

---

💫 Catatan

- Input bisa link YouTube, link youtube-transcript.ai, atau video ID saja.
- `--format` pilihan: txt, srt, vtt, json. Default txt dengan timestamp [menit:detik].
- `--lang` memilih bahasa caption yang tersedia, daftarnya ada di field `languages`.
- Video tanpa caption akan error jujur.
- API situs kena verifikasi Turnstile, jadi caption diambil langsung dari YouTube, datanya sama.
