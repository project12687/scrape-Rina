# 🎉 YouTubeUltra Downloader

> ✨ Ambil metadata video YouTube (`oEmbed`), thumbnail, dan link unduhan langsung (`MP4`) melalui API `youtubeultra.com` beserta validasi status & `content-type` media.

| Info | Detail |
|---|---|
| 👩‍💻 Creator | Rin imup |
| 🌐 Base | https://youtubeultra.com/id/ |
| 📢 Sumber | https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H |

---

## 💫 Daftar Action

| Action | Input | Hasil |
|---|---|---|
| `info` | URL YouTube (`watch?v=`, `youtu.be/`, `/shorts/`, `/live/`, `/embed/`) atau `videoId` 11 karakter | Metadata video (`videoId`, `url`, `title`, `authorName`, `authorUrl`, `providerName`, `thumbnailUrl`, `thumbnailProxyUrl`, `thumbnailWidth`, `thumbnailHeight`, `embedWidth`, `embedHeight`) |
| `thumbnail` | URL YouTube atau `videoId` (opsional `--size`: `default`, `mqdefault`, `hqdefault`, `sddefault`, `maxresdefault`) | Info thumbnail terverifikasi (`videoId`, `size`, `url`, `contentType`, `bytes`) |
| `download` | URL YouTube atau `videoId` (opsional `--format`: `mp4`, `mp4-fast`, `mp3`, `m4a`, `webm`, `av1`, `video-only`; `--quality`: `144`, `240`, `360`, `480`, `720`, `1080`, `1440`, `2160`, `best`) | Link unduhan langsung terverifikasi (`jobId`, `videoId`, `url`, `title`, `channel`, `duration`, `durationText`, `width`, `height`, `fps`, `requestedFormat`, `requestedQuality`, `actualFormat`, `actualQuality`, `extension`, `directDownload`, `preparationMs`, `contentType`, `downloadUrl`, `proxyUrl`, `message`, dan `note` jika format/kualitas dikembalikan berbeda oleh server) |

---

## 💫 Install

```bash
npm install axios cheerio
```

---

## 💫 Cara Pakai di Terminal

```bash
node scrape.js info "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
node scrape.js thumbnail "https://www.youtube.com/watch?v=dQw4w9WgXcQ" --size hqdefault
node scrape.js download "https://www.youtube.com/watch?v=dQw4w9WgXcQ" --format mp4 --quality best
node scrape.js test
node scrape.js --help
```

---

## 💫 Cara Pakai di Kode

### `info`

```js
const { actions } = require('./scrape');

(async () => {
  const result = await actions.info.run('https://www.youtube.com/watch?v=dQw4w9WgXcQ', {});

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data);
})();
```

### `thumbnail`

```js
const { actions } = require('./scrape');

(async () => {
  const result = await actions.thumbnail.run('https://www.youtube.com/watch?v=dQw4w9WgXcQ', { size: 'hqdefault' });

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data);
})();
```

### `download`

```js
const { actions } = require('./scrape');

(async () => {
  const result = await actions.download.run('https://www.youtube.com/watch?v=dQw4w9WgXcQ', { format: 'mp4', quality: 'best' });

  if (!result.ok) return console.log(result.data.message);

  console.log(result.data);
})();
```

---

## 💫 Endpoint yang Dipakai

| Tahap | Method | Endpoint |
|---|---|---|
| Metadata video (`oEmbed`) | `GET` | `https://youtubeultra.com/api/oembed?url=https://www.youtube.com/watch?v={videoId}` |
| Thumbnail | `GET` | `https://youtubeultra.com/api/thumbnail?id={videoId}&size={size}` |
| Mulai job unduhan | `POST` | `https://youtubeultra.com/api/download/jobs` |
| Polling status job | `GET` | `https://youtubeultra.com/api/download/jobs/{jobId}` |
| Resolusi link file media | `GET` | `https://youtubeultra.com/api/download/jobs/{jobId}/file` |

---

## ✅ Contoh Output Sukses

Hasil asli dari `node scrape.js download "https://www.youtube.com/watch?v=dQw4w9WgXcQ"`:

```json
{
  "ok": true,
  "status": 200,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": {
    "jobId": "v18-dQw4w9WgXcQ",
    "videoId": "dQw4w9WgXcQ",
    "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "title": "Rick Astley - Never Gonna Give You Up (Official Video) (4K Remaster)",
    "channel": "Rick Astley",
    "duration": 213,
    "durationText": "3:33",
    "width": 640,
    "height": 360,
    "fps": 25,
    "requestedFormat": "mp4",
    "requestedQuality": "best",
    "actualFormat": "video",
    "actualQuality": "360",
    "extension": "mp4",
    "directDownload": true,
    "preparationMs": 97,
    "contentType": "video/mp4",
    "downloadUrl": "https://rr3---sn-2ovgq5-5i.googlevideo.com/videoplayback?expire=1798118268&ei=HMcsa8G2IMjkir4PvJDX0A8&ip=104.22.64.80&id=o-AO8fDoucFKL1UucxVMmgXnLEgyuK-B7__-audOiGVF-o&itag=18&source=youtube&requiressl=yes&xpc=EgVo2aDSNQ%3D%3D&cps=1252&met=1798096668%2C&mh=7c&mm=18%2C29&mn=sn-2ovgq5-5i%2Csn-vgqsknde&ms=aub%2Crdu&mv=m&mvi=3&pl=24&rms=aub%2Caub&pcm2=no&initcwndbps=3437625&bui=AZIlyCigOO_u5FBrSNuSQ9L5ix--bkdcDRN8--nDSmU0PmzeeRL5s8376BZCV_3U4UM0_dNHNvnFRqCk&spc=nfZ8Zn3XR9-nlEJ720BhRA&vprv=1&svpuc=1&mime=video%2Fmp4&rqh=1&cnr=14&ratebypass=yes&dur=213.089&lmt=1766960953317159&mt=1798096161&fvip=4&epbp=1&fexp=51565115%2C52227521%2C52338434&c=ANDROID_VR&txp=5538534&sparams=expire%2Cei%2Cip%2Cid%2Citag%2Csource%2Crequiressl%2Cxpc%2Cpcm2%2Cbui%2Cspc%2Cvprv%2Csvpuc%2Cmime%2Crqh%2Ccnr%2Cratebypass%2Cdur%2Clmt&sig=AE0s2JYwRQIgTpDiRrY6oh7aOwCRIU_DJrpu6MOD3EllN3EUFhWSaIwCIQD3m8lCX6txCbtctmCcuvZLhIzlGwblwI0_M-B8vyIMtA%3D%3D&lsparams=cps%2Cmet%2Cmh%2Cmm%2Cmn%2Cms%2Cmv%2Cmvi%2Cpl%2Crms%2Cinitcwndbps&lsig=APaTxxMwRgIhAP4-JD33x8Rd4DL-LKotqiPE5FyVE30J9nzl4VZJ_h6aAiEAuu5XW7hqBOOVum82mQZKPQ0o9tx114e0btRNedQaQNM%3D&title=Rick+Astley+-+Never+Gonna+Give+You+Up+%28Official+Video%29+%284K+Remaster%29",
    "proxyUrl": "https://youtubeultra.com/api/download/jobs/v18-dQw4w9WgXcQ/file",
    "message": "360p MP4 link ready. Your browser downloads it directly."
  }
}
```

---

## ❌ Contoh Output Gagal

Hasil asli dari `node scrape.js download "https://google.com"`:

```json
{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": {
    "message": "url youtube tidak valid"
  }
}
```

Hasil asli saat CDN media menolak link (`node scrape.js download "https://youtu.be/jNQXAC9IVRw"`):

```json
{
  "ok": false,
  "status": 500,
  "creator": "Rin imup",
  "source": "https://whatsapp.com/channel/0029VbFJGhCF6sn1Y9DlT01H",
  "data": {
    "message": "media: HTTP 403"
  }
}
```

---

## 💫 Catatan

- Pada pengujian langsung, backend `youtubeultra.com` saat ini selalu mengembalikan job `v18-{videoId}` (`360p MP4`, `itag=18`) meskipun parameter `format`/`quality` dikirim lain (seperti `mp3` atau `720`). Jika berbeda, field `note` akan ikut ditampilkan.
- Pada beberapa video, redirect dari `googlevideo.com` dapat mengembalikan `403` atau halaman HTML tergantung klien/IP (`c=TVHTML5_SIMPLY` vs `c=ANDROID_VR`). Scraper otomatis menolak respons HTML dan link yang gagal diverifikasi.
- `downloadUrl` adalah link CDN sementara (memiliki parameter `expire`), jadi jalankan ulang jika sudah kedaluwarsa.
