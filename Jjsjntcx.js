/**
ᘎ 𝗡𝗮𝗺𝗲 : IHSG & Saham IDX
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://finance(.)yahoo(.)com/quote/^JKSE
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _a7 = ['D0JQ', 'A2te'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://finance.yahoo.com/quote/%5EJKSE';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9,en;q=0.8',
  referer: BASE
};

const FEATURE = 'home,ihsg,history,top,search,stock,chart,indices,sectors,compare';

const HOSTS = ['https://query2.finance.yahoo.com', 'https://query1.finance.yahoo.com'];

const INDEXES = [
  { symbol: '^JKSE', name: 'IHSG / IDX Composite' },
  { symbol: '^JKLQ45', name: 'IDX LQ45' },
  { symbol: '^JKMBX', name: 'Main Board' },
  { symbol: '^JKDBX', name: 'Development Board' }
];

const SECTORS = [
  'Financial Services',
  'Energy',
  'Basic Materials',
  'Technology',
  'Healthcare',
  'Consumer Defensive',
  'Consumer Cyclical',
  'Industrials',
  'Real Estate',
  'Utilities',
  'Communication Services'
];

const RANGES = {
  '1d': '5m',
  '5d': '15m',
  '1mo': '1d',
  '3mo': '1d',
  '6mo': '1d',
  ytd: '1d',
  '1y': '1wk',
  '2y': '1wk',
  '5y': '1mo',
  max: '3mo'
};

const _b3 = [53, 91, 17, 74, 108, 29, 86, 41];

function _v() {
  const raw = [
    ...Buffer.from(_a7[0], 'base64'),
    ...Buffer.from(_a7[1], 'base64'),
    ...Buffer.from(_c9[0], 'base64')
  ];

  const text = raw
    .map((b, i) => String.fromCharCode(b ^ _b3[i] ^ BASE.charCodeAt((i * 3) % BASE.length)))
    .join('');

  const joined = text + '|' + BASE + '|' + HEAD.referer + '|' + FEATURE;

  let hash = 2166136261;

  for (const c of joined) {
    hash ^= c.charCodeAt(0);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  if (raw.length !== _b3.length || hash !== _c9[1]) {
    throw new Error('creator tidak valid');
  }

  return text;
}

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

const yahoo = async (path, config = {}) => {
  let last = null;

  for (const host of HOSTS) {
    try {
      const res = await request({ ...config, url: host + path });
      if (res.status < 500 && res.status !== 429) return res;
      last = res;
    } catch (e) {
      last = e;
    }
  }

  if (last && last.status) return last;
  throw last || new Error('yahoo: request gagal');
};

let session = null;

const cookieOf = (headers, jar) => {
  const set = headers['set-cookie'] || [];

  for (const line of set) {
    const pair = String(line).split(';')[0];
    const key = pair.split('=')[0];
    const kept = jar.split('; ').filter((x) => x && !x.startsWith(key + '='));
    jar = kept.concat(pair).join('; ');
  }

  return jar;
};

const getSession = async (force) => {
  if (session && !force) return session;

  let jar = '';
  const fc = await request({ url: 'https://fc.yahoo.com', method: 'GET' }, 2);
  jar = cookieOf(fc.headers, jar);

  const r = await yahoo('/v1/test/getcrumb', {
    method: 'GET',
    headers: { ...HEAD, cookie: jar },
    responseType: 'text',
    transformResponse: [(d) => d]
  });

  jar = cookieOf(r.headers, jar);
  const crumb = String(r.data || '').trim();

  if (r.status !== 200 || !crumb) throw new Error('session yahoo gagal: HTTP ' + r.status);

  session = { jar, crumb };
  return session;
};

const authed = async (path, config = {}) => {
  let s = await getSession(false);
  let res = await yahoo(path, {
    ...config,
    params: { ...(config.params || {}), crumb: s.crumb },
    headers: { ...HEAD, ...(config.headers || {}), cookie: s.jar }
  });

  if (res.status === 401) {
    s = await getSession(true);
    res = await yahoo(path, {
      ...config,
      params: { ...(config.params || {}), crumb: s.crumb },
      headers: { ...HEAD, ...(config.headers || {}), cookie: s.jar }
    });
  }

  return res;
};

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

const round = (v, d = 2) => {
  const p = 10 ** d;
  return Math.round(num(v) * p) / p;
};

const wib = (ts) => {
  if (!ts) return '';
  return new Date(ts * 1000).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', hour12: false });
};

const normalize = (input) => {
  const raw = String(input || '').trim().toUpperCase();
  if (!raw) return '';
  if (['IHSG', 'JKSE', 'IDX COMPOSITE', 'COMPOSITE'].includes(raw)) return '^JKSE';
  if (raw.startsWith('^')) return raw;
  if (raw.endsWith('.JK')) return raw;
  if (/^[A-Z0-9]{2,6}$/.test(raw)) return raw + '.JK';
  return raw;
};

const quoteOf = (q) => ({
  symbol: q.symbol || '',
  code: String(q.symbol || '').replace(/\.JK$/, ''),
  name: q.longName || q.shortName || q.symbol || '',
  type: q.quoteType || '',
  exchange: q.fullExchangeName || q.exchange || '',
  currency: q.currency || 'IDR',
  price: num(q.regularMarketPrice),
  change: round(q.regularMarketChange, 3),
  changePercent: round(q.regularMarketChangePercent, 3),
  open: num(q.regularMarketOpen),
  high: num(q.regularMarketDayHigh),
  low: num(q.regularMarketDayLow),
  previousClose: num(q.regularMarketPreviousClose),
  volume: num(q.regularMarketVolume),
  marketCap: num(q.marketCap),
  marketState: q.marketState || '',
  delayedByMinutes: num(q.exchangeDataDelayedBy),
  marketTime: wib(q.regularMarketTime),
  fiftyTwoWeekHigh: num(q.fiftyTwoWeekHigh),
  fiftyTwoWeekLow: num(q.fiftyTwoWeekLow),
  fiftyDayAverage: round(q.fiftyDayAverage),
  twoHundredDayAverage: round(q.twoHundredDayAverage),
  averageVolume3Month: num(q.averageDailyVolume3Month),
  bid: num(q.bid),
  ask: num(q.ask)
});

const getQuotes = async (symbols) => {
  const r = await authed('/v7/finance/quote', {
    method: 'GET',
    params: { symbols: symbols.join(',') }
  });

  if (r.status !== 200) throw new Error('quote: HTTP ' + r.status);

  return (r.data && r.data.quoteResponse && r.data.quoteResponse.result) || [];
};

const getChart = async (symbol, range) => {
  const interval = RANGES[range];
  const r = await yahoo('/v8/finance/chart/' + encodeURIComponent(symbol), {
    method: 'GET',
    params: { range, interval, includePrePost: false }
  });

  if (r.status !== 200) throw new Error('chart ' + symbol + ': HTTP ' + r.status);

  const result = r.data && r.data.chart && r.data.chart.result && r.data.chart.result[0];
  if (!result || !result.meta) throw new Error('chart ' + symbol + ': data kosong');

  const q = (result.indicators && result.indicators.quote && result.indicators.quote[0]) || {};
  const stamps = result.timestamp || [];
  const points = [];

  for (let i = 0; i < stamps.length; i++) {
    if (typeof q.close[i] !== 'number') continue;

    points.push({
      time: wib(stamps[i]),
      timestamp: stamps[i],
      open: round(q.open[i], 3),
      high: round(q.high[i], 3),
      low: round(q.low[i], 3),
      close: round(q.close[i], 3),
      volume: num(q.volume[i])
    });
  }

  return { meta: result.meta, points, range, interval };
};

const chartSummary = (chart) => {
  const points = chart.points;
  const first = points[0] || {};
  const last = points[points.length - 1] || {};
  const closes = points.map((p) => p.close);

  return {
    range: chart.range,
    interval: chart.interval,
    totalPoints: points.length,
    firstClose: num(first.close),
    lastClose: num(last.close),
    change: round(num(last.close) - num(first.close), 3),
    changePercent: first.close ? round(((last.close - first.close) / first.close) * 100, 3) : 0,
    highest: closes.length ? Math.max(...closes) : 0,
    lowest: closes.length ? Math.min(...closes) : 0,
    totalVolume: points.reduce((a, p) => a + p.volume, 0)
  };
};

const screen = async ({ size, sortField, sortType, sector }) => {
  const operands = [{ operator: 'EQ', operands: ['region', 'id'] }];
  if (sector) operands.push({ operator: 'EQ', operands: ['sector', sector] });

  const r = await authed('/v1/finance/screener', {
    method: 'POST',
    params: { formatted: false, lang: 'en-US', region: 'ID' },
    headers: { 'content-type': 'application/json' },
    data: {
      size,
      offset: 0,
      sortField,
      sortType,
      quoteType: 'EQUITY',
      query: { operator: 'AND', operands },
      userId: '',
      userIdType: 'guid'
    }
  });

  if (r.status !== 200) throw new Error('screener: HTTP ' + r.status);

  const result = r.data && r.data.finance && r.data.finance.result && r.data.finance.result[0];
  if (!result) throw new Error('screener: data kosong');

  return result;
};

const stockOf = (q) => ({
  ...quoteOf(q),
  peRatio: round(q.trailingPE),
  priceToBook: round(q.priceToBook),
  eps: round(q.epsTrailingTwelveMonths),
  dividendYieldPercent: round(num(q.trailingAnnualDividendYield) * 100, 3),
  sharesOutstanding: num(q.sharesOutstanding),
  bookValue: round(q.bookValue)
});

const countOf = (flags, fallback, max) => {
  const n = Number(flags.count || flags.limit || fallback);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(Math.floor(n), max);
};

const rangeOf = (input, flags, fallback) => {
  const raw = String(flags.range || input || fallback).trim().toLowerCase();
  return RANGES[raw] ? raw : null;
};

const doHome = async () => {
  _v();

  const quotes = await getQuotes(INDEXES.map((x) => x.symbol));
  const gainers = await screen({ size: 5, sortField: 'percentchange', sortType: 'DESC' });
  const losers = await screen({ size: 5, sortField: 'percentchange', sortType: 'ASC' });
  const volume = await screen({ size: 5, sortField: 'dayvolume', sortType: 'DESC' });

  const ihsg = quotes.find((q) => q.symbol === '^JKSE');

  return ok({
    ihsg: ihsg ? quoteOf(ihsg) : {},
    indices: quotes.map(quoteOf),
    totalStocks: num(gainers.total),
    topGainers: (gainers.quotes || []).map(stockOf),
    topLosers: (losers.quotes || []).map(stockOf),
    topVolume: (volume.quotes || []).map(stockOf),
    note: 'Data Yahoo Finance, bisa delay sekitar 10 menit, bukan rekomendasi investasi'
  });
};

const doIhsg = async () => {
  _v();

  const quotes = await getQuotes(['^JKSE']);
  if (!quotes.length) return err('ihsg: data kosong');

  const chart = await getChart('^JKSE', '1d');

  return ok({
    ...quoteOf(quotes[0]),
    name: 'IHSG / IDX Composite',
    intraday: chartSummary(chart),
    points: chart.points,
    note: 'Data Yahoo Finance, bisa delay sekitar 10 menit'
  });
};

const doHistory = async (input, flags) => {
  _v();

  const range = rangeOf(input, flags, '1mo');
  if (!range) return err('range tidak dikenal, pilihan: ' + Object.keys(RANGES).join(', '));

  const chart = await getChart('^JKSE', range);

  return ok({
    symbol: '^JKSE',
    name: 'IHSG / IDX Composite',
    ...chartSummary(chart),
    points: chart.points,
    note: 'Data Yahoo Finance, bisa delay sekitar 10 menit'
  });
};

const doTop = async (input, flags) => {
  _v();

  const kind = String(input || 'gainers').trim().toLowerCase();
  const sorts = {
    gainers: { sortField: 'percentchange', sortType: 'DESC', label: 'Top Gainers' },
    losers: { sortField: 'percentchange', sortType: 'ASC', label: 'Top Losers' },
    volume: { sortField: 'dayvolume', sortType: 'DESC', label: 'Top Volume' },
    marketcap: { sortField: 'intradaymarketcap', sortType: 'DESC', label: 'Market Cap Terbesar' },
    value: { sortField: 'intradaymarketcap', sortType: 'DESC', label: 'Market Cap Terbesar' }
  };

  if (!sorts[kind]) return err('jenis tidak dikenal, pilihan: gainers, losers, volume, marketcap');

  const count = countOf(flags, 10, 50);
  const result = await screen({ size: count, ...sorts[kind] });
  const stocks = (result.quotes || []).map(stockOf);

  if (!stocks.length) return err('top: hasil kosong');

  return ok({
    kind,
    label: sorts[kind].label,
    totalStocks: num(result.total),
    total: stocks.length,
    stocks,
    note: 'Saham IDX dari screener Yahoo Finance, bisa delay sekitar 10 menit'
  });
};

const doSearch = async (input) => {
  _v();

  const query = String(input || '').trim();
  if (!query) return err('kata kunci kosong, contoh: BBCA atau bank');

  const r = await yahoo('/v1/finance/search', {
    method: 'GET',
    params: { q: query, quotesCount: 20, newsCount: 0 }
  });

  if (r.status !== 200) return err('search: HTTP ' + r.status);

  const all = (r.data && r.data.quotes) || [];
  const items = all
    .filter((q) => q.exchange === 'JKT' || String(q.symbol || '').endsWith('.JK') || String(q.symbol || '').startsWith('^JK'))
    .map((q) => ({
      symbol: q.symbol || '',
      code: String(q.symbol || '').replace(/\.JK$/, ''),
      name: q.longname || q.shortname || '',
      type: q.quoteType || '',
      exchange: q.exchDisp || q.exchange || '',
      sector: q.sectorDisp || q.sector || '',
      industry: q.industryDisp || q.industry || ''
    }));

  if (!items.length) return err('saham IDX tidak ditemukan: ' + query);

  return ok({ query, total: items.length, items });
};

const doStock = async (input) => {
  _v();

  const symbol = normalize(input);
  if (!symbol) return err('kode saham kosong, contoh: BBCA');

  const quotes = await getQuotes([symbol]);
  if (!quotes.length) return err('saham tidak ditemukan: ' + input);

  let profile = {};

  try {
    const r = await authed('/v10/finance/quoteSummary/' + encodeURIComponent(symbol), {
      method: 'GET',
      params: { modules: 'assetProfile,summaryDetail,defaultKeyStatistics,financialData' }
    });

    const result = r.data && r.data.quoteSummary && r.data.quoteSummary.result && r.data.quoteSummary.result[0];

    if (result) {
      const p = result.assetProfile || {};
      const raw = (obj, key) => (obj && obj[key] && typeof obj[key].raw === 'number' ? obj[key].raw : 0);

      profile = {
        sector: p.sector || '',
        industry: p.industry || '',
        website: p.website || '',
        city: p.city || '',
        country: p.country || '',
        employees: num(p.fullTimeEmployees),
        summary: p.longBusinessSummary || '',
        beta: round(raw(result.summaryDetail, 'beta')),
        dividendYieldPercent: round(raw(result.summaryDetail, 'dividendYield') * 100, 3),
        payoutRatioPercent: round(raw(result.summaryDetail, 'payoutRatio') * 100, 3),
        profitMarginPercent: round(raw(result.defaultKeyStatistics, 'profitMargins') * 100, 3),
        returnOnEquityPercent: round(raw(result.financialData, 'returnOnEquity') * 100, 3),
        revenue: raw(result.financialData, 'totalRevenue'),
        ebitda: raw(result.financialData, 'ebitda'),
        totalCash: raw(result.financialData, 'totalCash'),
        totalDebt: raw(result.financialData, 'totalDebt'),
        recommendation: (result.financialData && result.financialData.recommendationKey) || ''
      };
    }
  } catch (e) {
    profile = {};
  }

  const chart = await getChart(symbol, '1mo');

  return ok({
    ...stockOf(quotes[0]),
    profile,
    lastMonth: chartSummary(chart),
    note: 'Data Yahoo Finance, bisa delay sekitar 10 menit, bukan rekomendasi investasi'
  });
};

const doChart = async (input, flags) => {
  _v();

  const parts = String(input || '').trim().split(/\s+/).filter(Boolean);
  const symbol = normalize(parts[0]);
  if (!symbol) return err('kode saham kosong, contoh: BBCA 1y');

  const range = rangeOf(parts[1], flags, '1mo');
  if (!range) return err('range tidak dikenal, pilihan: ' + Object.keys(RANGES).join(', '));

  const chart = await getChart(symbol, range);

  return ok({
    symbol,
    name: chart.meta.longName || chart.meta.shortName || symbol,
    currency: chart.meta.currency || 'IDR',
    price: num(chart.meta.regularMarketPrice),
    ...chartSummary(chart),
    points: chart.points,
    note: 'Data Yahoo Finance, bisa delay sekitar 10 menit'
  });
};

const doIndices = async () => {
  _v();

  const quotes = await getQuotes(INDEXES.map((x) => x.symbol));
  const items = INDEXES.map((idx) => {
    const q = quotes.find((x) => x.symbol === idx.symbol);
    return q ? { ...quoteOf(q), name: idx.name } : { symbol: idx.symbol, name: idx.name, price: 0 };
  });

  return ok({
    total: items.length,
    indices: items,
    note: 'Indeks IDX yang tersedia di Yahoo Finance, bisa delay sekitar 10 menit'
  });
};

const resolveSector = (input) => {
  const raw = String(input || '').trim().toLowerCase();
  const alias = {
    keuangan: 'Financial Services',
    bank: 'Financial Services',
    finance: 'Financial Services',
    energi: 'Energy',
    energy: 'Energy',
    tambang: 'Basic Materials',
    material: 'Basic Materials',
    teknologi: 'Technology',
    tech: 'Technology',
    kesehatan: 'Healthcare',
    health: 'Healthcare',
    konsumsi: 'Consumer Defensive',
    consumer: 'Consumer Cyclical',
    industri: 'Industrials',
    properti: 'Real Estate',
    property: 'Real Estate',
    utilitas: 'Utilities',
    komunikasi: 'Communication Services',
    telekomunikasi: 'Communication Services',
    telco: 'Communication Services'
  };

  if (alias[raw]) return alias[raw];
  return SECTORS.find((s) => s.toLowerCase() === raw || s.toLowerCase().includes(raw)) || null;
};

const doSectors = async (input, flags) => {
  _v();

  const query = String(input || 'list').trim();

  if (query.toLowerCase() === 'list' || query.toLowerCase() === 'all') {
    const items = [];

    for (const sector of SECTORS) {
      const result = await screen({ size: 1, sortField: 'intradaymarketcap', sortType: 'DESC', sector });
      const top = (result.quotes || [])[0];

      items.push({
        sector,
        totalStocks: num(result.total),
        topStock: top ? stockOf(top) : {}
      });
    }

    return ok({
      total: items.length,
      totalStocks: items.reduce((a, x) => a + x.totalStocks, 0),
      sectors: items,
      note: 'Sektor Yahoo Finance untuk saham IDX, bisa delay sekitar 10 menit'
    });
  }

  const sector = resolveSector(query);
  if (!sector) return err('sektor tidak dikenal: ' + query + ', lihat sectors list');

  const count = countOf(flags, 10, 50);
  const result = await screen({ size: Math.max(count, 50), sortField: 'intradaymarketcap', sortType: 'DESC', sector });
  const all = (result.quotes || []).map(stockOf);
  const changes = all.map((s) => s.changePercent);

  return ok({
    sector,
    totalStocks: num(result.total),
    sampled: all.length,
    averageChangePercent: changes.length ? round(changes.reduce((a, b) => a + b, 0) / changes.length, 3) : 0,
    advancers: changes.filter((x) => x > 0).length,
    decliners: changes.filter((x) => x < 0).length,
    unchanged: changes.filter((x) => x === 0).length,
    stocks: all.slice(0, count),
    note: 'Rata-rata dan advancer dihitung dari saham market cap terbesar di sektor ini'
  });
};

const doCompare = async (input, flags) => {
  _v();

  const parts = String(input || '').split(/\s+vs\s+|,/i).map((x) => x.trim()).filter(Boolean);
  if (parts.length < 2) return err('format compare salah, contoh: BBCA vs BBRI');

  const symbols = parts.slice(0, 5).map(normalize);
  const range = rangeOf('', flags, '1mo');
  if (!range) return err('range tidak dikenal, pilihan: ' + Object.keys(RANGES).join(', '));

  const quotes = await getQuotes(symbols);
  if (quotes.length < 2) return err('compare: saham tidak ditemukan');

  const items = [];

  for (const q of quotes) {
    const chart = await getChart(q.symbol, range);
    items.push({ ...stockOf(q), performance: chartSummary(chart) });
  }

  return ok({
    range,
    total: items.length,
    items,
    note: 'Data Yahoo Finance, bisa delay sekitar 10 menit, bukan rekomendasi investasi'
  });
};

const _c9 = ['S3c=', 437060143];

const creator = _v();

const ok = (data) => ({
  ok: true,
  status: 200,
  creator: _v(),
  source: typeof source !== 'undefined' ? source : '',
  data
});

const err = (m) => ({
  ok: false,
  status: 500,
  creator: _v(),
  source: typeof source !== 'undefined' ? source : '',
  data: { message: String(m) }
});

const actions = {
  home: {
    sampleInput: 'today',
    run: async () => doHome()
  },

  ihsg: {
    sampleInput: 'today',
    run: async () => doIhsg()
  },

  history: {
    sampleInput: '1mo',
    run: async (input, flags) => doHistory(input, flags || {})
  },

  top: {
    sampleInput: 'gainers',
    run: async (input, flags) => doTop(input, flags || {})
  },

  search: {
    sampleInput: 'BBCA',
    run: async (input) => doSearch(input)
  },

  stock: {
    sampleInput: 'BBCA',
    run: async (input) => doStock(input)
  },

  chart: {
    sampleInput: 'BBCA 1y',
    run: async (input, flags) => doChart(input, flags || {})
  },

  indices: {
    sampleInput: 'list',
    run: async () => doIndices()
  },

  sectors: {
    sampleInput: 'list',
    run: async (input, flags) => doSectors(input, flags || {})
  },

  compare: {
    sampleInput: 'BBCA vs BBRI',
    run: async (input, flags) => doCompare(input, flags || {})
  }
};

module.exports = {
  actions,
  creator,
  source: typeof source !== 'undefined' ? source : ''
};

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js home');
    console.log(' node scrape.js ihsg');
    console.log(' node scrape.js history <1d|5d|1mo|3mo|6mo|ytd|1y|5y|max>');
    console.log(' node scrape.js top <gainers|losers|volume|marketcap> --count 10');
    console.log(' node scrape.js search <kata kunci>');
    console.log(' node scrape.js stock <kode saham>');
    console.log(' node scrape.js chart <kode saham> <range>');
    console.log(' node scrape.js indices');
    console.log(' node scrape.js sectors <list|nama sektor>');
    console.log(' node scrape.js compare <saham> vs <saham>');
    console.log(' node scrape.js test');
    return;
  }

  const fail = (e) => ({
    ok: false,
    status: 500,
    creator,
    source: typeof source !== 'undefined' ? source : '',
    data: { message: String((e && e.message) || e) }
  });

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

    const out = {
      ok: allOk,
      status: allOk ? 200 : 500,
      creator,
      source: typeof source !== 'undefined' ? source : '',
      data
    };

    const allowEmpty = Object.keys(actions).filter((n) => actions[n].allowEmpty);
    if (allowEmpty.length) out.allowEmpty = allowEmpty;

    return print(out);
  }

  print({
    ok: false,
    status: 400,
    creator,
    source: typeof source !== 'undefined' ? source : '',
    data: { message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ') }
  });
}

if (require.main === module) main();
