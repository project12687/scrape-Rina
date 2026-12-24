🛰️ Your Name in Landsat

> ✨ Tulis nama jadi gambar satelit Landsat NASA per huruf.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://science.nasa.gov/specials/your-name-in-landsat/ |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `name` | nama | letters, images, shareUrl |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js name Rina
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.name.run('Rina', {});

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
    "name": "Rina",
    "total": 4,
    "images": [
      "https://science.nasa.gov/specials/your-name-in-landsat/images/r_1.jpg",
      "https://science.nasa.gov/specials/your-name-in-landsat/images/i_2.jpg",
      "https://science.nasa.gov/specials/your-name-in-landsat/images/n_2.jpg",
      "https://science.nasa.gov/specials/your-name-in-landsat/images/a_0.jpg"
    ],
    "shareUrl": "https://science.nasa.gov/specials/your-name-in-landsat/?img1=r_1&img2=i_2&img3=n_2&img4=a_0"
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "nama hanya huruf A-Z, angka, dan spasi" }
}

---

💫 Catatan

- Varian gambar tiap huruf acak seperti situs NASA, hasil bisa beda tiap run.
- Nama hanya huruf A-Z, angka, spasi, maksimal 50 karakter.
- Gambar terpisah per huruf, gabung sendiri kalau mau satu gambar.
