/**
ᘎ 𝗡𝗮𝗺𝗲 : Remove Background
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://www.removingbackground(.)io
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://www.removingbackground.io';
const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9'
};

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (m) => ({ ok: false, status: 500, creator, source, data: { message: String(m) } });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const request = async (config, tries = 3) => {
  for (let i = 1; ; i++) {
    let res;

    try {
      res = await axios({ timeout: 20000, headers: HEAD, validateStatus: () => true, ...config });
    } catch (e) {
      if (i >= tries) throw e;
      await sleep(i * 1000);
      continue;
    }

    if (![429, 502, 503, 504].includes(res.status) || i >= tries) return res;

    const wait = Number(res.headers['retry-after']) * 1000 || i * 1500;
    if (wait > 10000) return res;
    await sleep(wait);
  }
};

const actions = {
  removebg: {
    sampleInput: 'https://image-upscaling.net/assets/images/test_image.jpg',
    run: async (input, flags) => {
      const sourceInput = String(input || '').trim();
      if (!sourceInput) return err('Isi path file atau URL gambar');

      const size = String((flags && flags.size) || 'preview');
      const type = String((flags && flags.type) || 'auto');
      const output = String((flags && flags.output) || 'removebg.png');

      const form = new FormData();

      if (/^https?:\/\//.test(sourceInput)) {
        form.append('image_url', sourceInput);
      } else {
        const fs = require('fs');
        if (!fs.existsSync(sourceInput)) return err('File tidak ditemukan: ' + sourceInput);
        const buffer = fs.readFileSync(sourceInput);
        const filename = sourceInput.split('/').pop() || 'image.png';
        form.append('image_file', new Blob([buffer]), filename);
      }

      form.append('size', size);
      form.append('type', type);

      const r = await request({
        method: 'post',
        url: BASE + '/api/remove-bg',
        data: form,
        responseType: 'arraybuffer',
        timeout: 90000,
        headers: {
          ...HEAD,
          'x-requested-with': 'rbg',
          referer: BASE + '/'
        }
      }, 2);

      const contentType = String(r.headers['content-type'] || '');

      if (r.status !== 200 || !contentType.includes('image')) {
        let message = 'removebg: HTTP ' + r.status;
        try {
          const parsed = JSON.parse(Buffer.from(r.data).toString());
          if (parsed.error && parsed.error.message) message = parsed.error.message;
        } catch (e) {}
        return err(message);
      }

      const buffer = Buffer.from(r.data);
      if (!buffer.length) return err('removebg: hasil kosong');

      const fs = require('fs');
      fs.writeFileSync(output, buffer);

      return ok({
        input: sourceInput,
        size,
        type,
        output,
        bytes: buffer.length,
        format: contentType,
        width: Number(r.headers['x-width']) || 0,
        height: Number(r.headers['x-height']) || 0,
        imageId: r.headers['x-image-id'] || '',
        creditsLeft: r.headers['x-credits-remaining'] === undefined
          ? null
          : Number(r.headers['x-credits-remaining']),
        note: 'Preview gratis anonim. Full resolution wajib login di situsnya.'
      });
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js removebg https://image-upscaling.net/assets/images/test_image.jpg');
    console.log(' node scrape.js test');
    return;
  }

  const fail = (e) => ({ ok: false, status: 500, creator, source, data: { message: String((e && e.message) || e) } });
  const has = (name) => Object.prototype.hasOwnProperty.call(actions, name);
  const cache = {};

  const parseFlags = (arr) => {
    const flags = {};
    const pos = [];

    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];

      if (!a.startsWith('--')) {
        pos.push(a);
        continue;
      }

      const eq = a.indexOf('=');
      const next = arr[i + 1];

      if (eq > -1) flags[a.slice(2, eq)] = a.slice(eq + 1);
      else if (next !== undefined && !next.startsWith('--')) flags[a.slice(2)] = arr[++i];
      else flags[a.slice(2)] = true;
    }

    return { flags, pos };
  };

  const getSample = async (name) => {
    const a = actions[name];

    for (const n of (a.needs || [])) {
      const r = await runSample(n);
      if (!r || r.ok !== true) throw new Error('butuh ' + n + ': ' + ((r && r.data && r.data.message) || 'gagal'));
    }

    return typeof a.sampleInput === 'function' ? a.sampleInput(cache) : a.sampleInput;
  };

  const runSample = async (name) => {
    if (!cache[name]) {
      try {
        cache[name] = await actions[name].run(await getSample(name), {});
      } catch (e) {
        cache[name] = fail(e);
      }
    }

    return cache[name];
  };

  const print = (out) => {
    console.log(JSON.stringify(out, null, 2));
    if (!out.ok) process.exitCode = 1;
  };

  const command = argv[0].startsWith('--') ? null : argv[0];
  const { flags, pos } = parseFlags(command ? argv.slice(1) : argv);

  if (command && has(command)) {
    let result;

    try {
      const input = pos.length ? pos.join(' ') : await getSample(command);
      result = await actions[command].run(input, flags);
    } catch (e) {
      result = fail(e);
    }

    return print(result);
  }

  if (command === 'test') {
    const data = {};
    let allOk = true;

    for (const name of Object.keys(actions)) {
      const r = await runSample(name);

      if (!r || r.ok !== true) {
        allOk = false;
        data[name] = { message: (r && r.data && r.data.message) || 'gagal' };
      } else {
        data[name] = r.data;
      }
    }

    const out = { ok: allOk, status: allOk ? 200 : 500, creator, source, data };
    const allowEmpty = Object.keys(actions).filter((n) => actions[n].allowEmpty);
    if (allowEmpty.length) out.allowEmpty = allowEmpty;

    return print(out);
  }

  print({ ok: false, status: 400, creator, source, data: { message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ') } });
}

if (require.main === module) main();
