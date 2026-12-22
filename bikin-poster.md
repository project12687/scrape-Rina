🎬 Posterify AI Movie Poster

> ✨ Generate poster film AI dari deskripsi teks — bisa pilih **style**, **ratio**, **jumlah gambar**, dan **nama film**. Gratis, tanpa login!

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://posterifyai.com |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

📋 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `styles` | - | total, styles, ratios, numbers |
| `generate` | deskripsi poster | prompt, style, ratio, number, name, taskId, total, images |

🎨 Pilihan Style
`default` • `Mystery` • `Action` • `Romance` • `Science Fiction` • `Horror` • `Adventure` • `Comedy` • `Drama` • `Crime` • `History` • `Fantasy` • `Animation` • `Biography` • `Family` • `War` • `Western` • `Documentary` • `Disaster` • `Ghibli`

📐 Pilihan Ratio
`2:3` • `1:1` • `3:2` • `9:16`

---

📦 Install

npm i axios cheerio

---

💻 Cara Pakai di Terminal

node scrape.js styles
node scrape.js generate a brave astronaut cat on mars --style "Science Fiction" --ratio 2:3 --number 1 --name "Mars Cat"
node scrape.js test
node scrape.js --help

---

🧩 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.generate.run(
    'a brave astronaut cat on mars, cinematic',
    { style: 'Science Fiction', ratio: '2:3', number: 1, name: 'Mars Cat' }
  );

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.images);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "prompt": "a brave astronaut cat on mars, cinematic",
    "style": "default",
    "ratio": "2:3",
    "number": 1,
    "name": "",
    "total": 1,
    "images": [
      "https://posterifyai-oss-us.oss-us-west-1.aliyuncs.com/generate/default/389f47df-2115-47c4-b578-58f6636169d5-0-0.png"
    ]
  }
}

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "Style tidak dikenal" }
}

---

> 🎀 Dibuat oleh **Rin imup** — plis jangan hapus WM ya
