/**
ᘎ 𝗡𝗮𝗺𝗲 : Creen AI
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://www(.)creen(.)ai
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const _a7 = ['aTAg', 'TXoy'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://www.creen.ai';

const CREEN_TOKEN = '';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  referer: BASE + '/'
};

const FEATURE = 'models,explore,template,inspiration,voices,features,account,generate-image,generate-video,generate-audio';

const _b3 = [83, 41, 97, 26, 112, 58, 74, 39];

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

const src = () => (typeof source !== 'undefined' ? source : '');

const ok = (data) => ({
  ok: true,
  status: 200,
  creator: _v(),
  source: src(),
  data
});

const err = (m) => ({
  ok: false,
  status: 500,
  creator: _v(),
  source: src(),
  data: { message: String(m) }
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const request = async (config, tries = 3) => {
  for (let i = 1; ; i++) {
    let res;

    try {
      res = await axios({ timeout: 25000, headers: HEAD, validateStatus: () => true, ...config });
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

let tokenCache = '';

async function guestToken() {
  _v();

  if (tokenCache) return tokenCache;

  const g = await request({
    method: 'post',
    url: BASE + '/api/auth/createGuest',
    data: {},
    headers: { ...HEAD, 'content-type': 'application/json', referer: BASE + '/create' }
  });

  if (!g.data || g.data.code !== '200' || !g.data.data) {
    throw new Error('guest: gagal dibuat, ' + ((g.data && g.data.msg) || ('HTTP ' + g.status)));
  }

  const l = await request({
    method: 'post',
    url: BASE + '/api/auth/loginByGuest',
    data: g.data.data,
    headers: { ...HEAD, 'content-type': 'application/json', referer: BASE + '/create' }
  });

  if (!l.data || l.data.code !== '200' || !l.data.data || !l.data.data.idToken) {
    throw new Error('guest: login gagal, ' + ((l.data && l.data.msg) || ('HTTP ' + l.status)));
  }

  tokenCache = l.data.data.idToken;
  return tokenCache;
}

async function api(path, params) {
  const token = await guestToken();
  const r = await request({
    url: BASE + path,
    params,
    headers: { ...HEAD, 'x-auth-token': token }
  });

  if (r.status !== 200 || !r.data || typeof r.data !== 'object') {
    throw new Error(path + ': HTTP ' + r.status);
  }

  if (r.data.code !== '200') {
    throw new Error(path + ': ' + (r.data.msg || ('code ' + r.data.code)));
  }

  return r.data.data;
}

const clean = (obj) => Object.fromEntries(
  Object.entries(obj).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length))
);

function mapModel(m) {
  return clean({
    id: m.id,
    title: m.title || '',
    category: m.categoryName || '',
    description: m.description || '',
    icon: m.icon || '',
    integralFee: m.integralFee,
    isDefault: m.isDefault || false,
    isFeatured: m.isFeatured || false,
    supportText: m.isSupportText,
    supportImage: m.isSupportImage,
    supportVideo: m.isSupportVideo,
    maxImageInput: m.maxImageInputCount,
    promptLength: m.promptLength,
    radioOptions: m.radioOptions || [],
    resolutionOptions: m.resolutionOptions || m.imageResolutionOptions || [],
    durationOptions: m.durationOptions || [],
    qualityOptions: m.qualityOptions || [],
    tags: m.tags || []
  });
}

function mapTemplate(t) {
  return clean({
    id: t.id,
    title: t.title || t.capTitle || '',
    categoryId: t.categoryId,
    scene: t.scene,
    modelId: t.modelId,
    modelName: t.modelTitle || t.modelName || '',
    prompt: t.prompt || '',
    previewImage: t.previewImage || '',
    resultImage: t.resultImage || '',
    resultVideo: t.resultVideo || '',
    sourceImages: t.sourceImages || [],
    sourceVideos: t.sourceVideos || [],
    width: t.width,
    height: t.height,
    duration: t.duration,
    resolution: t.resolution || '',
    radio: t.radio || ''
  });
}

async function fetchModels(type, flags = {}) {
  _v();

  const paths = {
    image: '/api/aiImage/models/v2',
    video: '/api/aiVideo/models/v2',
    lipsync: '/api/aiVideo/lipSyncModels',
    motion: '/api/aiVideo/motionControlModels',
    talking: '/api/aiVideo/talkingAvatarModels',
    edit: '/api/aiVideo/editModels'
  };

  if (!paths[type]) {
    throw new Error('type tidak dikenal, pilihan: ' + Object.keys(paths).join(', '));
  }

  const params = type === 'edit' ? { editType: Number(flags['edit-type']) || 1 } : undefined;
  const data = await api(paths[type], params);

  let categories = [];
  let items = [];

  if (data && Array.isArray(data.categories)) {
    categories = data.categories.map((c) => clean({
      id: c.id,
      name: c.name || '',
      description: c.description || '',
      icon: c.icon || '',
      totalModels: (c.models || []).length
    }));
    items = data.categories.flatMap((c) => (c.models || []).map(mapModel));
  } else if (Array.isArray(data)) {
    items = data.map(mapModel);
  }

  if (!items.length) throw new Error('models: hasil kosong untuk type ' + type);

  const limit = Math.min(Math.max(Number(flags.limit) || items.length, 1), items.length);
  const out = { type, total: items.length, ditampilkan: limit, items: items.slice(0, limit) };
  if (categories.length) out.categories = categories;
  if (type === 'edit') out.editType = params.editType;

  return out;
}

async function fetchExplore(kind, flags = {}) {
  _v();

  const page = Math.max(Number(flags.page) || 1, 1);
  const limit = Math.min(Math.max(Number(flags.limit) || 10, 1), 50);
  const params = { pageNo: page, pageSize: limit };

  if (kind === 'trending') params.isTrending = true;
  else if (kind === 'video') params.scene = '3';
  else if (kind === 'image') params.scene = '9';
  else throw new Error('kind tidak dikenal, pilihan: trending, video, image');

  const data = await api('/api/aiExplore/categories/page', params);
  const records = (data && data.records) || [];

  const items = records.map((c) => clean({
    id: c.id,
    name: c.name || '',
    scene: c.scene,
    isTrending: c.isTrending || false,
    description: c.description || '',
    icon: c.icon || '',
    templates: (c.templates || []).map(mapTemplate)
  })).filter((x) => x.name);

  if (!items.length) throw new Error('explore: hasil kosong untuk ' + kind + ' halaman ' + page);

  return {
    kind,
    page,
    total: (data && data.total) || items.length,
    ditampilkan: items.length,
    items
  };
}

async function fetchTemplate(input) {
  _v();

  const text = String(input || '').trim();
  const m = text.match(/(\d+)/);
  if (!m) throw new Error('id template tidak valid, ambil dari hasil explore, contoh: 275');

  const data = await api('/api/aiExplore/template/' + m[1]);
  if (!data || !data.id) throw new Error('template: tidak ditemukan: ' + m[1]);

  return mapTemplate(data);
}

async function fetchInspiration(type, flags = {}) {
  _v();

  const paths = {
    image: '/api/home/aiImageInspirationWall',
    video: '/api/home/aiVideoInspirationWall'
  };

  if (!paths[type]) throw new Error('type tidak dikenal, pilihan: image, video');

  const page = Math.max(Number(flags.page) || 1, 1);
  const limit = Math.min(Math.max(Number(flags.limit) || 10, 1), 50);
  const data = await api(paths[type], { pageNo: page, pageSize: limit });
  const records = (data && data.records) || [];
  const items = records.map(mapTemplate).filter((x) => x.previewImage || x.resultVideo || x.resultImage);

  if (!items.length) throw new Error('inspiration: hasil kosong untuk ' + type + ' halaman ' + page);

  return {
    type,
    page,
    total: (data && data.total) || items.length,
    ditampilkan: items.length,
    items
  };
}

async function fetchVoices(input, flags = {}) {
  _v();

  const [templates, languages] = await Promise.all([
    api('/api/audio/voiceTemplates'),
    api('/api/audio/getLanguageForVoice')
  ]);

  let items = (Array.isArray(templates) ? templates : []).map((v) => clean({
    id: v.id,
    name: v.voiceName || v.name || v.title || '',
    gender: v.gender || '',
    language: v.language || '',
    languageCode: v.languageCode || '',
    accent: v.accent || '',
    tone: v.tone || '',
    styleTags: v.styleTags || [],
    demoText: v.demoText || '',
    audio: v.path || v.audioUrl || v.url || ''
  }));

  const keyword = String(input || '').trim().toLowerCase();
  if (keyword && keyword !== 'all') {
    items = items.filter((x) => [x.name, x.language, x.languageCode, x.accent, x.gender]
      .join(' ').toLowerCase().includes(keyword));
  }

  if (!items.length) throw new Error('voices: hasil kosong untuk "' + input + '"');

  const limit = Math.min(Math.max(Number(flags.limit) || 20, 1), items.length);

  return {
    query: keyword || 'all',
    total: items.length,
    ditampilkan: limit,
    items: items.slice(0, limit),
    languages: (Array.isArray(languages) ? languages : []).map((x) => ({
      label: x.label || '',
      value: x.value || ''
    })).filter((x) => x.label)
  };
}

async function fetchFeatures() {
  _v();

  const [features, models, banners] = await Promise.all([
    api('/api/home/getFeaturesByCategory'),
    api('/api/home/getModelsByCategory'),
    api('/api/home/banners')
  ]);

  const mapGroup = (g) => clean({
    id: g.id,
    code: g.code || '',
    name: g.name || '',
    icon: g.icon || '',
    items: (g.featureList || []).map((f) => clean({
      id: f.id,
      code: f.code || '',
      name: f.name || f.title || '',
      description: f.description || '',
      icon: f.icon || '',
      path: f.jumpPath || f.path || f.route || ''
    }))
  });

  const featureItems = (Array.isArray(features) ? features : []).map(mapGroup);
  const modelItems = (Array.isArray(models) ? models : []).map(mapGroup);
  const bannerItems = (Array.isArray(banners) ? banners : []).map((b) => clean({
    id: b.id,
    title: b.title || '',
    previewImage: b.previewImage || '',
    previewVideo: b.previewVideo || '',
    jumpPath: b.jumpPath || '',
    jumpType: b.jumpType
  }));

  if (!featureItems.length && !modelItems.length) throw new Error('features: hasil kosong');

  return {
    totalFeatures: featureItems.reduce((a, g) => a + (g.items || []).length, 0),
    features: featureItems,
    models: modelItems,
    banners: bannerItems,
    note: 'Katalog publik tanpa login. Generate pakai action generate-image/video/audio dengan token akun sendiri (isi const CREEN_TOKEN di kode), guest ditolak server.'
  };
}

function userToken(flags = {}) {
  const token = String(flags.token || CREEN_TOKEN || process.env.CREEN_TOKEN || '').trim();
  if (!token) {
    throw new Error('token Creen belum diisi, isi const CREEN_TOKEN di atas kode dengan x-auth-token akunmu sendiri (jangan kirim token lewat chat)');
  }
  return token;
}

async function apiUser(pathname, token, options = {}) {
  _v();

  const r = await request({
    method: options.method || 'get',
    url: BASE + pathname,
    params: options.params,
    data: options.data,
    headers: {
      ...HEAD,
      'x-auth-token': token,
      'x-platform': 'web',
      'x-version': '999.0.0',
      'x-language': 'id',
      ...(options.data ? { 'content-type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  });

  if (!r.data || typeof r.data !== 'object') throw new Error(pathname + ': HTTP ' + r.status);
  if (r.data.code !== '200') throw new Error(pathname + ': ' + (r.data.msg || ('code ' + r.data.code)));

  return r.data.data;
}

async function fetchAccount(flags = {}) {
  _v();

  const token = userToken(flags);
  let account;

  try {
    account = await apiUser('/api/auth/getAccount', token);
  } catch (e) {
    throw new Error('account: token tidak valid atau kedaluwarsa, login ulang di Creen lalu perbarui const CREEN_TOKEN di kode');
  }

  if (!account || account.isGuest) {
    throw new Error('account: token guest ditolak, generate butuh akun login Creen (bukan guest)');
  }

  return { token, account };
}

function mapAccount(a) {
  return clean({
    id: a.id,
    uid: a.uid || '',
    username: a.username || '',
    nickname: a.nickname || '',
    avatar: a.avatar || '',
    isGuest: false,
    integral: a.integral || 0,
    packageIntegral: a.packageIntegral || 0,
    vipIntegral: a.vipIntegral || 0,
    vipLevel: a.vipLevel,
    canGetDayFreeIntegral: a.canGetDayFreeIntegral || false,
    dayFreeIntegral: a.dayFreeIntegral || 0,
    hasCheckedInToday: a.hasCheckedInToday || false
  });
}

async function checkCost(token, account, costPath, costBody, label) {
  const cost = costBody
    ? await apiUser(costPath, token, { method: 'post', data: costBody })
    : await apiUser(costPath, token);
  const balance = Number(account.integral) || 0;

  if (typeof cost !== 'number') throw new Error(label + ': biaya kredit tidak terbaca, generate dibatalkan');
  if (cost > balance) {
    throw new Error(label + ': kredit kurang, biaya ' + cost + ' saldo ' + balance + ', generate dibatalkan');
  }

  return { cost, balance };
}

async function uploadInput(token, input) {
  const text = String(input || '').trim();
  let buffer;
  let filename = 'input.png';
  let type = 'image/png';

  if (/^https?:\/\//i.test(text)) {
    const r = await request({ url: text, responseType: 'arraybuffer', timeout: 60000 });
    if (r.status !== 200) throw new Error('upload: download input HTTP ' + r.status);
    buffer = Buffer.from(r.data);
    type = String(r.headers['content-type'] || type).split(';')[0];
    const ext = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'video/mp4': '.mp4', 'audio/mpeg': '.mp3' }[type] || '.png';
    filename = 'input' + ext;
  } else {
    if (!fs.existsSync(text)) throw new Error('upload: file tidak ditemukan: ' + text);
    buffer = fs.readFileSync(text);
    filename = path.basename(text);
    const ext = path.extname(text).toLowerCase();
    type = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' }[ext] || 'application/octet-stream';
  }

  const form = new FormData();
  form.append('file', new Blob([buffer], { type }), filename);

  const r = await request({
    method: 'post',
    url: BASE + '/api/upload/uploadTempFile',
    data: form,
    timeout: 120000,
    headers: { ...HEAD, 'x-auth-token': token, 'x-platform': 'web', 'x-version': '999.0.0' }
  });

  if (!r.data || r.data.code !== '200' || typeof r.data.data !== 'string') {
    throw new Error('upload: ' + ((r.data && r.data.msg) || ('HTTP ' + r.status)));
  }

  return r.data.data;
}

async function uploadInputs(token, value) {
  if (!value || value === true) return [];
  const list = String(value).split(',').map((x) => x.trim()).filter(Boolean);
  const urls = [];
  for (const item of list) urls.push(await uploadInput(token, item));
  return urls;
}

function createError(label, data) {
  const code = data && data.code;
  const messages = {
    '-1': 'kredit kurang',
    '-2': (data && data.errorMessage) || 'generate gagal di server',
    '-3': 'konten kena peringatan / job audio lain masih jalan',
    '-4': 'batas job bersamaan tercapai',
    '-5': 'terlalu sering, coba lagi nanti'
  };
  return new Error(label + ': ' + (messages[String(code)] || ('code ' + code)));
}

function collectIds(data) {
  const ids = { resultIds: [], jobIds: [], projectId: '' };

  const walk = (value) => {
    if (!value || typeof value !== 'object') return;
    if (value.resultId) ids.resultIds.push(value.resultId);
    if (value.jobId) ids.jobIds.push(value.jobId);
    if (Array.isArray(value.dataList)) {
      for (const item of value.dataList) {
        if (item && item.id) ids.resultIds.push(item.id);
        if (item && item.jobId) ids.jobIds.push(item.jobId);
      }
    }
    for (const child of Object.values(value)) walk(child);
  };

  walk(data);
  if (data && data.newProjectData && data.newProjectData.id) ids.projectId = String(data.newProjectData.id);
  ids.resultIds = [...new Set(ids.resultIds.map(String))];
  ids.jobIds = [...new Set(ids.jobIds.map(String))];
  return ids;
}

async function pollTask(token, kind, ids, flags, label) {
  const timeoutSec = Math.min(Math.max(Number(flags.timeout) || (kind === 'video' ? 900 : 300), 30), 1800);
  const deadline = Date.now() + timeoutSec * 1000;

  while (Date.now() < deadline) {
    await sleep(5000);

    let rows;
    if (kind === 'video') {
      rows = await apiUser('/api/aiVideo/checkJobStatus', token, {
        method: 'post',
        data: { scene: '6', jobIds: ids.jobIds.length ? ids.jobIds : ids.resultIds }
      });
    } else if (kind === 'image') {
      rows = await apiUser('/api/aiImage/getListTaskStatus', token, {
        method: 'post',
        data: { resultIds: ids.resultIds }
      });
    } else {
      rows = await apiUser('/api/audio/getListTaskStatus', token, {
        method: 'post',
        data: { resultIds: ids.resultIds }
      });
    }

    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) continue;

    const status = String(row.status);
    if (status === '2' || status === 'SUCCESS') {
      const urls = String(row.resultUrl || '').split(',').map((x) => x.trim()).filter(Boolean);
      if (!urls.length) throw new Error(label + ': sukses tapi resultUrl kosong');
      return urls;
    }
    if (status === '3' || status === 'FAILED') {
      throw new Error(label + ': ' + (row.errorMessage || 'generate gagal di server'));
    }
  }

  throw new Error(label + ': polling timeout ' + timeoutSec + ' detik, task mungkin masih jalan di Creen (projectId ' + (ids.projectId || '-') + '), kredit mungkin sudah terpotong');
}

function submitted(label, data, ids, cost, balance) {
  return {
    status: 'submitted',
    projectId: ids.projectId,
    resultIds: ids.resultIds,
    jobIds: ids.jobIds,
    cost,
    balanceBefore: balance,
    note: label + ' terkirim tapi id polling tidak ada di response, cek hasilnya di Creen. Kredit mungkin sudah terpotong.'
  };
}

async function generateImage(prompt, flags = {}) {
  _v();

  const { token, account } = await fetchAccount(flags);
  const modelId = Number(flags.model) || 1;
  const number = Math.min(Math.max(Number(flags.number) || 1, 1), 4);
  const aspectRatio = String(flags.ratio || flags.aspectRatio || '1:1');
  const resolution = String(flags.resolution || '1K');
  const images = await uploadInputs(token, flags.image || flags.images);

  const { cost, balance } = await checkCost(token, account, '/api/aiImage/calculateIntegral', {
    modelId,
    number,
    hasInputImage: images.length > 0,
    resolution,
    quality: flags.quality ? String(flags.quality) : undefined,
    aspectRatio
  }, 'generate-image');

  const data = await apiUser('/api/aiImage/create/v2', token, {
    method: 'post',
    data: clean({
      modelId,
      baseImage: images[0] || '',
      imageUrls: images.slice(1),
      prompt,
      resolution,
      quality: flags.quality ? String(flags.quality) : '',
      aspectRatio,
      number,
      permission: 1,
      projectId: flags.project ? Number(flags.project) : undefined
    })
  });

  if (!data || data.code !== 1) throw createError('generate-image', data);

  const ids = collectIds(data);
  if (!ids.resultIds.length) return submitted('generate-image', data, ids, cost, balance);

  const urls = await pollTask(token, 'image', ids, flags, 'generate-image');
  return { type: 'image', modelId, prompt, cost, balanceBefore: balance, projectId: ids.projectId, resultIds: ids.resultIds, urls, url: urls[0] };
}

async function generateVideo(prompt, flags = {}) {
  _v();

  const { token, account } = await fetchAccount(flags);
  const modelId = Number(flags.model) || 1;
  const number = Math.min(Math.max(Number(flags.number) || 1, 1), 4);
  const length = Number(flags.length || flags.duration) || 5;
  const resolution = String(flags.resolution || '480P');
  const aspectRatio = String(flags.ratio || flags.aspectRatio || '16:9');
  const enableAudio = flags.audio === true || String(flags.audio) === 'true';
  const modeName = String(flags.mode || 'standard').toLowerCase();
  const mode = { standard: '1', frames: '2', reference: '3', '1': '1', '2': '2', '3': '3' }[modeName];
  if (!mode) throw new Error('mode tidak dikenal, pilihan: standard, frames, reference');

  const images = await uploadInputs(token, flags.image || flags.images);
  const videos = await uploadInputs(token, flags.video || flags.videos);

  const { cost, balance } = await checkCost(token, account, '/api/aiVideo/calculateIntegral', {
    modelId,
    length,
    resolution,
    aspectRatio,
    enableAudio,
    number,
    mode
  }, 'generate-video');

  const data = await apiUser('/api/aiVideo/create/v2', token, {
    method: 'post',
    data: clean({
      modelId,
      mode,
      images: images.length ? images : undefined,
      videos: videos.length ? videos : undefined,
      prompt,
      resolution,
      length,
      aspectRatio,
      permission: 1,
      enableAudio,
      projectId: flags.project ? Number(flags.project) : undefined,
      number
    })
  });

  if (!data || data.code !== 1) throw createError('generate-video', data);

  const ids = collectIds(data);
  if (!ids.jobIds.length && !ids.resultIds.length) return submitted('generate-video', data, ids, cost, balance);

  const urls = await pollTask(token, 'video', ids, flags, 'generate-video');
  return { type: 'video', modelId, mode: modeName, prompt, length, resolution, cost, balanceBefore: balance, projectId: ids.projectId, jobIds: ids.jobIds, urls, url: urls[0] };
}

async function generateAudio(text, flags = {}) {
  _v();

  const { token, account } = await fetchAccount(flags);
  const mode = String(flags.mode || 'speech').toLowerCase();
  if (!['speech', 'music', 'sfx'].includes(mode)) {
    throw new Error('mode tidak dikenal, pilihan: speech, music, sfx');
  }

  let costInfo;
  let data;

  if (mode === 'speech') {
    costInfo = await checkCost(token, account, '/api/audio/calculateSpeechIntegral', { speech: text }, 'generate-audio');
    data = await apiUser('/api/audio/createSpeech', token, {
      method: 'post',
      data: clean({
        projectId: flags.project ? Number(flags.project) : undefined,
        audioType: 2,
        audio: String(flags.voice || '1'),
        name: String(flags.name || 'Speech'),
        speech: text
      })
    });
  } else if (mode === 'music') {
    costInfo = await checkCost(token, account, '/api/audio/getCreateMusicIntegral', null, 'generate-audio');
    const images = await uploadInputs(token, flags.image || flags.images);
    data = await apiUser('/api/audio/createMusic', token, {
      method: 'post',
      data: clean({
        projectId: flags.project ? Number(flags.project) : undefined,
        prompt: text,
        speech: String(flags.lyrics || ''),
        name: String(flags.name || 'My Song'),
        enableInstrumental: flags.instrumental === true || String(flags.instrumental) === 'true',
        imageUrls: images
      })
    });
  } else {
    const length = Math.min(Math.max(Number(flags.length) || 5, 1), 30);
    costInfo = await checkCost(token, account, '/api/audio/calculateSoundEffectIntegral', { length }, 'generate-audio');
    data = await apiUser('/api/audio/createSoundEffect', token, {
      method: 'post',
      data: clean({
        projectId: flags.project ? Number(flags.project) : undefined,
        prompt: text,
        name: String(flags.name || 'Sound Effect'),
        length,
        enableLoop: flags.loop === true || String(flags.loop) === 'true'
      })
    });
  }

  if (!data || data.code !== 1) throw createError('generate-audio', data);

  const ids = collectIds(data);
  if (!ids.resultIds.length) return submitted('generate-audio', data, ids, costInfo.cost, costInfo.balance);

  const urls = await pollTask(token, 'audio', ids, flags, 'generate-audio');
  return { type: 'audio', mode, text, cost: costInfo.cost, balanceBefore: costInfo.balance, projectId: ids.projectId, resultIds: ids.resultIds, urls, url: urls[0] };
}

const _c9 = ['XiM=', 598910960];

const actions = {
  models: {
    sampleInput: 'image',
    run: async (input, flags = {}) => {
      const type = String(input || 'image').trim().toLowerCase();
      return ok(await fetchModels(type, flags));
    }
  },

  explore: {
    sampleInput: 'trending',
    run: async (input, flags = {}) => {
      const kind = String(input || 'trending').trim().toLowerCase();
      return ok(await fetchExplore(kind, flags));
    }
  },

  template: {
    needs: ['explore'],
    sampleInput: (c) => String(c.explore.data.items[0].templates[0].id),
    run: async (input) => {
      if (!input) return err('id template kosong, ambil dari hasil explore');
      return ok(await fetchTemplate(input));
    }
  },

  inspiration: {
    sampleInput: 'image',
    run: async (input, flags = {}) => {
      const type = String(input || 'image').trim().toLowerCase();
      return ok(await fetchInspiration(type, flags));
    }
  },

  voices: {
    sampleInput: 'all',
    run: async (input, flags = {}) => ok(await fetchVoices(input || 'all', flags))
  },

  features: {
    sampleInput: '1',
    run: async () => ok(await fetchFeatures())
  },

  account: {
    sampleInput: '1',
    allowEmpty: true,
    run: async (input, flags = {}) => {
      const { account } = await fetchAccount(flags);
      return ok(mapAccount(account));
    }
  },

  'generate-image': {
    sampleInput: 'a cute cat',
    allowEmpty: true,
    run: async (input, flags = {}) => {
      if (!input) return err('prompt kosong, contoh: a cute cat');
      return ok(await generateImage(String(input).trim(), flags));
    }
  },

  'generate-video': {
    sampleInput: 'a cat running',
    allowEmpty: true,
    run: async (input, flags = {}) => {
      if (!input) return err('prompt kosong, contoh: a cat running');
      return ok(await generateVideo(String(input).trim(), flags));
    }
  },

  'generate-audio': {
    sampleInput: 'halo dunia',
    allowEmpty: true,
    run: async (input, flags = {}) => {
      if (!input) return err('teks/prompt kosong, contoh: halo dunia');
      return ok(await generateAudio(String(input).trim(), flags));
    }
  }
};

module.exports = {
  actions,
  creator: _v(),
  source: src()
};

async function main() {
  const argv = process.argv.slice(2);

  if (argv.length === 0 || argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage:');
    console.log(' node scrape.js models [image|video|lipsync|motion|talking|edit] [--limit 10] [--edit-type 1]');
    console.log(' node scrape.js explore [trending|video|image] [--page 1] [--limit 10]');
    console.log(' node scrape.js template <id template>');
    console.log(' node scrape.js inspiration [image|video] [--page 1] [--limit 10]');
    console.log(' node scrape.js voices [all|kata kunci bahasa/nama] [--limit 20]');
    console.log(' node scrape.js features');
    console.log(' node scrape.js account');
    console.log(' node scrape.js generate-image <prompt> [--model 1] [--ratio 1:1] [--resolution 1K] [--number 1] [--image path/url] [--timeout 300]');
    console.log(' node scrape.js generate-video <prompt> [--model 1] [--mode standard|frames|reference] [--length 5] [--resolution 480P] [--ratio 16:9] [--image path/url] [--timeout 900]');
    console.log(' node scrape.js generate-audio <teks/prompt> [--mode speech|music|sfx] [--voice 1] [--length 5] [--name Judul] [--timeout 300]');
    console.log(' node scrape.js test');
    return;
  }

  const fail = (e) => ({
    ok: false,
    status: 500,
    creator: _v(),
    source: src(),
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
      if (actions[name].allowEmpty && !CREEN_TOKEN && !process.env.CREEN_TOKEN) {
        data[name] = { skipped: 'const CREEN_TOKEN belum diisi' };
        continue;
      }

      const r = await runSample(name);

      if (!r || r.ok !== true) {
        allOk = false;
        data[name] = { message: (r && r.data && r.data.message) || 'gagal' };
      } else {
        data[name] = r.data;
      }
    }

    return print({ ok: allOk, status: allOk ? 200 : 500, creator: _v(), source: src(), data });
  }

  print({ ok: false, status: 400, creator: _v(), source: src(), data: { message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ') } });
}

if (require.main === module) main();
