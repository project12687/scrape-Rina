📝 IHSG & Saham IDX

> ✨ Pantau IHSG, indeks IDX, top gainers/losers/volume, sektor, dan detail saham Indonesia.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://finance.yahoo.com/quote/%5EJKSE |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | - | IHSG, indeks, top gainers/losers/volume |
| `ihsg` | - | quote IHSG + grafik intraday |
| `history` | `1d`/`5d`/`1mo`/`3mo`/`6mo`/`ytd`/`1y`/`5y`/`max` | histori IHSG + statistik |
| `top` | `gainers`/`losers`/`volume`/`marketcap`, `--count` | saham teratas IDX |
| `search` | kode / nama perusahaan | daftar saham IDX |
| `stock` | kode saham, contoh `BBCA` | quote, fundamental, profil perusahaan |
| `chart` | `BBCA 1y` | grafik saham per range |
| `indices` | `list` | IHSG, LQ45, Main Board, Development Board |
| `sectors` | `list` / nama sektor | 11 sektor + saham teratasnya |
| `compare` | `BBCA vs BBRI` | banding quote + performa |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js home
node scrape.js ihsg
node scrape.js history 1mo
node scrape.js history 1y
node scrape.js top gainers --count 10
node scrape.js top losers --count 10
node scrape.js top volume --count 10
node scrape.js top marketcap --count 10
node scrape.js search BBCA
node scrape.js search telkom
node scrape.js stock BBCA
node scrape.js chart BBCA 1y
node scrape.js indices
node scrape.js sectors list
node scrape.js sectors energi
node scrape.js compare "BBCA vs BBRI"
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.ihsg.run('', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.price, result.data.changePercent);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "symbol": "^JKSE",
    "name": "IHSG / IDX Composite",
    "price": 5189.205,
    "change": 2.755,
    "changePercent": 0.053,
    "high": 5241.207,
    "low": 5189.205,
    "previousClose": 5186.45,
    "marketState": "CLOSED",
    "delayedByMinutes": 10
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "saham tidak ditemukan: ZZZZ" }
}

---

💫 Catatan

- Data dari Yahoo Finance publik, tanpa akun dan tanpa API key.
- Data bisa delay sekitar 10 menit, bukan data real-time resmi IDX.
- Total saham IDX yang terbaca screener saat dites 842 saham, 11 sektor.
- Indeks yang tersedia di Yahoo cuma IHSG, LQ45, Main Board, dan Development Board.
- `search` paling akurat pakai kode saham atau nama perusahaan lengkap.
- Ini data informasi saja, bukan rekomendasi investasi.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://finance.yahoo.com/quote/%5EJKSE |
| 📢 Sumber | https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m |

---

💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `home` | - | IHSG, indeks, top gainers/losers/volume |
| `ihsg` | - | quote IHSG + grafik intraday |
| `history` | `1d`/`5d`/`1mo`/`3mo`/`6mo`/`ytd`/`1y`/`5y`/`max` | histori IHSG + statistik |
| `top` | `gainers`/`losers`/`volume`/`marketcap`, `--count` | saham teratas IDX |
| `search` | kode / nama perusahaan | daftar saham IDX |
| `stock` | kode saham, contoh `BBCA` | quote, fundamental, profil perusahaan |
| `chart` | `BBCA 1y` | grafik saham per range |
| `indices` | `list` | IHSG, LQ45, Main Board, Development Board |
| `sectors` | `list` / nama sektor | 11 sektor + saham teratasnya |
| `compare` | `BBCA vs BBRI` | banding quote + performa |

---

💫 Install

Di Termux:

pkg update && pkg install nodejs -y
npm init -y
npm i axios cheerio

---

💫 Cara Pakai di Terminal

node scrape.js home
node scrape.js ihsg
node scrape.js history 1mo
node scrape.js history 1y
node scrape.js top gainers --count 10
node scrape.js top losers --count 10
node scrape.js top volume --count 10
node scrape.js top marketcap --count 10
node scrape.js search BBCA
node scrape.js search telkom
node scrape.js stock BBCA
node scrape.js chart BBCA 1y
node scrape.js indices
node scrape.js sectors list
node scrape.js sectors energi
node scrape.js compare "BBCA vs BBRI"
node scrape.js test
node scrape.js --help

---

💫 Cara Pakai di Kode

const { actions } = require('./scrape');

(async () => {
  const result = await actions.ihsg.run('', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data.price, result.data.changePercent);
})();

---

✅ Contoh Output Sukses

{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": {
    "symbol": "^JKSE",
    "name": "IHSG / IDX Composite",
    "price": 5189.205,
    "change": 2.755,
    "changePercent": 0.053,
    "high": 5241.207,
    "low": 5189.205,
    "previousClose": 5186.45,
    "marketState": "CLOSED",
    "delayedByMinutes": 10
  }
}

---

❌ Contoh Output Gagal

{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m",
  "data": { "message": "saham tidak ditemukan: ZZZZ" }
}

---

💫 Catatan

- Data dari Yahoo Finance publik, tanpa akun dan tanpa API key.
- Data bisa delay sekitar 10 menit, bukan data real-time resmi IDX.
- Total saham IDX yang terbaca screener saat dites 842 saham, 11 sektor.
- Indeks yang tersedia di Yahoo cuma IHSG, LQ45, Main Board, dan Development Board.
- `search` paling akurat pakai kode saham atau nama perusahaan lengkap.
- Ini data informasi saja, bukan rekomendasi investasi.
