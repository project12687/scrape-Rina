/**
ᘎ 𝗡𝗮𝗺𝗲 : Posterify AI Movie Poster
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://posterifyai(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://posterifyai.com';

const HEAD = {
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ' +
    'AppleWebKit/537.36 (KHTML, like Gecko) ' +
    'Chrome/131.0.0.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9,en;q=0.8',
  referer: BASE + '/ai-movie-poster-generator'
};

const STYLES = [
  'default',
  'Mystery',
  'Action',
  'Romance',
  'Science Fiction',
  'Horror',
  'Adventure',
  'Comedy',
  'Drama',
  'Crime',
  'History',
  'Fantasy',
  'Animation',
  'Biography',
  'Family',
  'War',
  'Western',
  'Documentary',
  'Disaster',
  'Ghibli'
];
const RATIOS = ['2:3', '1:1', '3:2', '9:16'];

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (message) => ({
  ok: false,
  status: 500,
  creator,
  source,
  data: { message: String(message) }
});
const clean = (text) => String(text || '').trim();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const actions = {
  styles: {
    sampleInput: '',
    run: async () =>
      ok({
        total: STYLES.length,
        styles: STYLES,
        ratios: RATIOS,
        numbers: [1, 2]
      })
  },

  generate: {
    sampleInput: 'a brave astronaut cat on mars, cinematic',
    run: async (input, flags) => {
      const prompt = clean(input);
      if (!prompt) return err('Isi deskripsi poster');
      const style = clean(flags && flags.style) || 'default';
      const ratio = clean(flags && flags.ratio) || '2:3';
      const number = Number((flags && flags.number) || 1);
      const name = clean(flags && flags.name);
      if (!STYLES.includes(style)) {
        return err(
          'Style tidak dikenal: ' +
            style +
            '. Pilihan: ' +
            STYLES.join(', ')
        );
      }
      if (!RATIOS.includes(ratio)) {
        return err(
          'Ratio tidak dikenal: ' +
            ratio +
            '. Pilihan: ' +
            RATIOS.join(', ')
        );
      }
      const submit = await axios.post(
        BASE + '/api/posterify/generate-image',
        {
          prompts: prompt,
          image_style: style,
          aspect_ratio: ratio,
          number,
          poster_name: name
        },
        {
          headers: { ...HEAD, 'content-type': 'application/json' },
          timeout: 60000,
          validateStatus: () => true
        }
      );
      const taskId =
        submit.data && submit.data.data && submit.data.data.task_id;
      if (!taskId) {
        return err(
          (submit.data && submit.data.msg) ||
            'Generate gagal, HTTP ' + submit.status
        );
      }
      for (let attempt = 0; attempt < 24; attempt++) {
        await sleep(5000);
        const status = await axios.get(
          BASE + '/api/dash/task-status',
          {
            params: {
              task_id: taskId,
              project_name: 'posterifyai'
            },
            headers: HEAD,
            timeout: 30000,
            validateStatus: () => true
          }
        );
        const data = status.data || {};
        if (data.status === 100000 && data.data) {
          const images = data.data.result || [];
          if (images.length) {
            return ok({
              prompt,
              style,
              ratio,
              number,
              name,
              taskId,
              total: images.length,
              images
            });
          }
        }
        if (data.status === 40001 || data.status === 40006) {
          return err('Generate gagal di server');
        }
      }
      return err('Generate timeout, coba lagi');
    }
  }
};

module.exports = { actions, creator, source };

async function main() {
  const argv = process.argv.slice(2);
  if (
    argv.length === 0 ||
    argv.includes('-h') ||
    argv.includes('--help')
  ) {
    console.log('Usage:');
    console.log(' node scrape.js styles');
    console.log(
      ' node scrape.js generate <deskripsi> --style Action --ratio 2:3 --number 1 --name Judul'
    );
    console.log(' node scrape.js test');
    return;
  }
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
        } else flags[key] = true;
      } else pos.push(a);
    }
    return { flags, pos };
  };
  const fail = (e) => ({
    ok: false,
    status: 500,
    creator,
    source,
    data: { message: String((e && e.message) || e) }
  });
  const getSample = async (name, cache) => {
    const a = actions[name];
    if (typeof a.sampleInput !== 'function') return a.sampleInput;
    for (const n of a.needs || []) {
      if (!cache[n]) {
        cache[n] = await actions[n]
          .run(await getSample(n, cache), {})
          .catch(fail);
      }
    }
    return a.sampleInput(cache);
  };
  const actionName =
    argv[0] && !argv[0].startsWith('--') ? argv[0] : null;
  const rest = actionName ? argv.slice(1) : argv;
  const { flags, pos } = parseFlags(rest);
  if (actionName && actions[actionName]) {
    const input = pos.length
      ? pos.join(' ')
      : await getSample(actionName, {}).catch(() => '');
    const result = await actions[actionName]
      .run(input, flags)
      .catch(fail);
    console.log(JSON.stringify(result, null, 2));
  } else if (actionName === 'test') {
    const cache = {};
    let allOk = true;
    for (const name of Object.keys(actions)) {
      if (!cache[name]) {
        try {
          const input = await getSample(name, cache);
          cache[name] = await actions[name].run(input, {});
        } catch (e) {
          cache[name] = fail(e);
        }
      }
    }
    const data = {};
    for (const name of Object.keys(actions)) {
      const r = cache[name];
      if (!r || r.ok !== true) {
        allOk = false;
        data[name] = {
          message: (r && r.data && r.data.message) || 'gagal'
        };
      } else data[name] = r.data;
    }
    const allowEmpty = Object.keys(actions).filter(
      (n) => actions[n].allowEmpty
    );
    const out = {
      ok: allOk,
      status: allOk ? 200 : 500,
      creator,
      source,
      data
    };
    if (allowEmpty.length) out.allowEmpty = allowEmpty;
    console.log(JSON.stringify(out, null, 2));
  } else {
    console.log(
      JSON.stringify(
        {
          ok: false,
          status: 400,
          creator,
          source,
          data: {
            message:
              'Action tidak dikenal: ' +
              argv[0] +
              '. Pilihan: ' +
              Object.keys(actions).join(', ')
          }
        },
        null,
        2
      )
    );
  }
}

if (require.main === module) main();
