/**
ᘎ 𝗡𝗮𝗺𝗲 : Template Viral Scraper & Exporter
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://templateviral(.)web(.)id
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const fs = require('fs');
const path = require('path');
const axios = require('axios');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://templateviral.web.id';

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function req(url, opts = {}) {
  const maxRetries = 3;
  let lastErr = null;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const ua = USER_AGENTS[attempt % USER_AGENTS.length];
      const res = await axios({
        url,
        method: opts.method || 'GET',
        params: opts.params,
        data: opts.data,
        responseType: opts.responseType || 'json',
        timeout: 20000,
        validateStatus: () => true,
        headers: {
          'User-Agent': ua,
          Accept: opts.accept || 'application/json, text/plain, */*',
          'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
          Referer: `${BASE}/`,
          Origin: BASE,
          'Sec-Fetch-Dest': 'empty',
          'Sec-Fetch-Mode': 'cors',
          'Sec-Fetch-Site': 'same-origin',
          ...(opts.headers || {})
        }
      });
      if (res.status >= 200 && res.status < 300) return res;
      lastErr = new Error(`HTTP ${res.status} on ${url}`);
      if (res.status === 403 || res.status === 429 || res.status >= 500) {
        await sleep(500 * (attempt + 1));
        continue;
      }
      throw lastErr;
    } catch (e) {
      lastErr = e;
      if (attempt < maxRetries - 1) await sleep(500 * (attempt + 1));
    }
  }
  throw lastErr || new Error('Request failed');
}

function formatTemplate(item) {
  const id = String(item.id || '');
  const previewQuery = item.preview_v ? `?v=${encodeURIComponent(item.preview_v)}` : '';
  return {
    id,
    title: item.title || '',
    app: item.app || '',
    tier: item.tier || '',
    ai: Boolean(item.ai),
    ratio: item.ratio || '',
    width: item.width || null,
    height: item.height || null,
    duration_s: item.duration_s || null,
    slots: item.slots || null,
    preview_url: id ? `${BASE}/api/t/${encodeURIComponent(id)}/preview.mp4${previewQuery}` : '',
    cover_url: id ? `${BASE}/api/t/${encodeURIComponent(id)}/cover` : '',
    page_url: id ? `${BASE}/t/${encodeURIComponent(id)}` : ''
  };
}

const actions = {
  search: {
    sampleInput: '208',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      const params = {};
      if (q) params.q = q;
      if (flags.app) params.app = String(flags.app).trim();
      if (!params.q && !params.app) {
        return { ok: false, status: 500, creator, source, data: { message: 'Query pencarian atau --app wajib diisi.' } };
      }
      const res = await req(`${BASE}/api/templates`, { params });
      const rawItems = Array.isArray(res.data && res.data.items) ? res.data.items : [];
      const items = rawItems.map(formatTemplate);
      if (!items.length) {
        return { ok: false, status: 500, creator, source, data: { message: 'Template tidak ditemukan.' } };
      }
      const nextVal = res.data.next != null ? res.data.next : (items[items.length - 1] ? items[items.length - 1].id : '');
      return {
        ok: true,
        status: 200,
        creator,
        source,
        data: {
          query: q,
          app: params.app || 'all',
          total: items.length,
          next: nextVal,
          items
        }
      };
    }
  },

  detail: {
    needs: ['search'],
    sampleInput: (cache) => {
      const first = cache.search && cache.search.ok && cache.search.data && cache.search.data.items && cache.search.data.items[0];
      return first ? first.id : '208';
    },
    run: async (input) => {
      const id = String(input || '').trim().replace(/^.*\/t\//, '').split(/[/?#]/)[0];
      if (!id) {
        return { ok: false, status: 500, creator, source, data: { message: 'ID template wajib diisi.' } };
      }
      const res = await req(`${BASE}/api/t/${encodeURIComponent(id)}`);
      const item = res.data;
      if (!item || !item.id) {
        return { ok: false, status: 500, creator, source, data: { message: 'Detail template tidak valid.' } };
      }
      const base = formatTemplate(item);
      const authorVal = item.author || item.tiktokUsername || 'templateviral';
      return {
        ok: true,
        status: 200,
        creator,
        source,
        data: {
          ...base,
          tiktok_username: item.tiktokUsername || null,
          author: authorVal,
          songs: Array.isArray(item.songs) ? item.songs : [],
          related: Array.isArray(item.related) ? item.related.map(formatTemplate) : []
        }
      };
    }
  },

  export: {
    needs: ['detail'],
    sampleInput: (cache) => {
      const id = (cache.detail && cache.detail.ok && cache.detail.data && cache.detail.data.id) || '208';
      return `${id} foto1.jpg,foto2.jpg,foto3.jpg out.mp4`;
    },
    run: async (input, flags = {}) => {
      const parts = String(input || '').trim().split(/\s+/).filter(Boolean);
      const id = (parts[0] || '').replace(/^.*\/t\//, '').split(/[/?#]/)[0];
      if (!id) {
        return { ok: false, status: 500, creator, source, data: { message: 'ID template wajib diisi.' } };
      }

      const mediaArg = parts[1] || '';
      const outArg = parts[2] || '';
      const mediaInputs = mediaArg ? mediaArg.split(',').map((s) => s.trim()).filter(Boolean) : [];

      const detailRes = await req(`${BASE}/api/t/${encodeURIComponent(id)}`);
      const tpl = detailRes.data;
      if (!tpl || !tpl.id) {
        return { ok: false, status: 500, creator, source, data: { message: 'Template tidak ditemukan untuk export.' } };
      }

      const resolvedRes = flags.res ? String(flags.res) : (tpl.height ? String(tpl.height) : '1080');
      const resolvedFps = flags.fps ? Number(flags.fps) : 60;

      const previewQuery = tpl.preview_v ? `?v=${encodeURIComponent(tpl.preview_v)}` : '';
      const previewUrl = `${BASE}/api/t/${encodeURIComponent(tpl.id)}/preview.mp4${previewQuery}`;
      const mediaRes = await req(previewUrl, {
        responseType: 'arraybuffer',
        accept: 'video/mp4,video/*,*/*'
      });
      const buf = Buffer.from(mediaRes.data);
      if (!buf.length) {
        return { ok: false, status: 500, creator, source, data: { message: 'File video preview kosong.' } };
      }

      const checkedInputs = mediaInputs.map((entry) => {
        if (/^https?:\/\//i.test(entry)) {
          return { source: entry, type: 'url', exists: true };
        }
        const resolved = path.resolve(process.cwd(), entry);
        let exists = false;
        let size_bytes = 0;
        try {
          const st = fs.statSync(resolved);
          exists = st.isFile();
          size_bytes = st.size;
        } catch {
          exists = false;
        }
        return { source: entry, type: 'file', exists, size_bytes };
      });

      const resolvedOut = outArg ? path.resolve(process.cwd(), outArg) : null;
      const outputInfo = resolvedOut
        ? {
            requested_path: outArg,
            resolved_path: resolvedOut,
            bytes: buf.length,
            mime: mediaRes.headers['content-type'] || 'video/mp4'
          }
        : null;

      return {
        ok: true,
        status: 200,
        creator,
        source,
        data: {
          id: String(tpl.id),
          title: tpl.title || '',
          app: tpl.app || '',
          slots_required: tpl.slots || null,
          template_resolution: tpl.width && tpl.height ? `${tpl.width}x${tpl.height}` : tpl.ratio || null,
          requested_res: resolvedRes,
          requested_fps: resolvedFps,
          preview_url: previewUrl,
          inputs: checkedInputs,
          output: outputInfo,
          note: 'Server tidak mengekspos endpoint render kustom; mengembalikan detail template & stream video preview asli.'
        }
      };
    }
  }
};

module.exports = { actions, creator, source };

if (require.main === module) {
  const argv = process.argv.slice(2);
  const parseFlags = (arr) => {
    const flags = {};
    const pos = [];
    for (let i = 0; i < arr.length; i++) {
      const a = arr[i];
      if (a.startsWith('--')) {
        const key = a.slice(2);
        const next = arr[i + 1];
        if (next !== undefined && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      } else {
        pos.push(a);
      }
    }
    return { flags, pos };
  };
  const fail = (e) => ({ ok: false, status: 500, creator, source, data: { message: String((e && e.message) || e) } });
  const getSample = async (name, cache) => {
    const a = actions[name];
    if (typeof a.sampleInput !== 'function') return a.sampleInput;
    for (const n of (a.needs || [])) {
      if (!cache[n]) cache[n] = await actions[n].run(await getSample(n, cache), {}).catch(fail);
    }
    return a.sampleInput(cache);
  };
  const actionName = argv[0] && !argv[0].startsWith('--') ? argv[0] : null;
  const rest = actionName ? argv.slice(1) : argv;
  const { flags, pos } = parseFlags(rest);
  (async () => {
    if (actionName && actions[actionName]) {
      const input = pos.length ? pos.join(' ') : await getSample(actionName, {}).catch(() => '');
      const result = await actions[actionName].run(input, flags).catch(fail);
      console.log(JSON.stringify(result, null, 2));
    } else if (!actionName) {
      const data = {};
      let allOk = true;
      for (const name of Object.keys(actions)) {
        if (!data[name]) {
          try {
            const input = await getSample(name, data);
            data[name] = await actions[name].run(input, {});
          } catch (e) {
            data[name] = fail(e);
          }
        }
        if (!data[name] || data[name].ok !== true) allOk = false;
      }
      const allowEmpty = Object.keys(actions).filter((n) => actions[n].allowEmpty);
      const out = { ok: allOk, status: allOk ? 200 : 500, creator, source, data };
      if (allowEmpty.length) out.allowEmpty = allowEmpty;
      console.log(JSON.stringify(out, null, 2));
    } else {
      console.log(JSON.stringify({ ok: false, status: 400, creator, source, data: { message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ') } }, null, 2));
    }
  })();
}
