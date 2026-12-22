/**
ᘎ 𝗡𝗮𝗺𝗲 : GhostInbox Temp Gmail
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://ghostinbox(.)net/temporary-gmail
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://ghostinbox.net';
const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9'
};

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (message) => ({
  ok: false,
  status: 500,
  creator,
  source,
  data: { message: String(message) }
});

const agentFor = (flags) => {
  const proxy = (flags && flags.proxy) || process.env.SCRAPER_PROXY || '';
  if (!proxy) return {};
  try {
    const { HttpsProxyAgent } = require('https-proxy-agent');
    return { httpsAgent: new HttpsProxyAgent(proxy), proxy: false };
  } catch (e) {
    return {};
  }
};

const session = async (flags) => {
  const agent = agentFor(flags);
  const home = await axios.get(BASE + '/temporary-gmail', {
    headers: HEAD,
    timeout: 30000,
    validateStatus: () => true,
    ...agent
  });
  const cookies = (home.headers['set-cookie'] || [])
    .map((cookie) => cookie.split(';')[0])
    .join('; ');
  return { cookies, agent };
};

const actions = {
  create: {
    sampleInput: '',
    run: async (input, flags) => {
      const { cookies, agent } = await session(flags);
      const types = (flags && flags.types) || 'dot,plus';
      const query = '?mode=gmail' + (input ? '&shuffle=1' : '') + '&types=' + types;
      const response = await axios.get(BASE + '/test-fast-address' + query, {
        headers: { ...HEAD, accept: 'application/json', cookie: cookies },
        timeout: 30000,
        validateStatus: () => true,
        ...agent
      });
      if (response.status !== 200 || !response.data.email) {
        return err('HTTP ' + response.status);
      }
      return ok({
        email: response.data.email,
        existing: Boolean(response.data.existing),
        types,
        inbox: BASE + '/temporary-gmail/inbox'
      });
    }
  },

  custom: {
    sampleInput: 'rinimup gmail.com',
    run: async (input, flags) => {
      const parts = String(input || '').trim().split(/\s+/);
      const name = (parts[0] || '').replace(/@.*$/, '');
      const domain = parts[1] || 'gmail.com';
      if (!name) return err('Format: custom nama gmail.com');
      const { cookies, agent } = await session(flags);
      const response = await axios.get(
        BASE + '/temporary-gmail/test-custom-create',
        {
          params: { name, domain },
          headers: { ...HEAD, accept: 'application/json', cookie: cookies },
          timeout: 30000,
          validateStatus: () => true,
          ...agent
        }
      );
      if (response.status !== 200) return err('HTTP ' + response.status);
      return ok({
        email: response.data.email || name + '@' + domain,
        name,
        domain,
        inbox: BASE + '/temporary-gmail/inbox'
      });
    }
  },

  inbox: {
    needs: ['create'],
    allowEmpty: true,
    sampleInput: (cache) => cache.create.data.email,
    run: async (input, flags) => {
      const email = String(input || '').trim();
      if (!email.includes('@')) return err('Isi email');
      const { cookies, agent } = await session(flags);
      const response = await axios.get(BASE + '/temporary-gmail/inbox', {
        headers: { ...HEAD, cookie: cookies },
        timeout: 30000,
        validateStatus: () => true,
        ...agent
      });
      if (response.status !== 200) return err('HTTP ' + response.status);
      const $ = cheerio.load(response.data);
      const messages = [];
      $('a[href*="message"], .message, .inbox-item').each((_, el) => {
        const text = $(el).text().replace(/\s+/g, ' ').trim();
        if (text) messages.push({ text, url: $(el).attr('href') || '' });
      });
      return ok({ email, total: messages.length, messages });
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
    console.log(' node scrape.js create --types dot,plus');
    console.log(' node scrape.js custom rinimup gmail.com');
    console.log(' node scrape.js inbox email@gmail.com');
    console.log(' node scrape.js create --proxy http://user:pass@host:port');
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
