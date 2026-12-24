/**
 * Scraper  : Samehadaku
 * Base URL : https://samehadaku.li
 * creator  : hilman 
 * channel  : https://whatsapp.com/channel/0029VbAYjQgKrWQulDTYcg2K
 * Engine   : Node.js Native ESM (No external dependencies)
 * 
 * Fitur:
 * - searchAnime(query)
 * - getAnimeDetail(url)
 * - getEpisodeList(url)
 * - getEpisodeDetail(url)
 */

const BASE_URL = 'https://samehadaku.li';

const DEFAULT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  'Referer': `${BASE_URL}/`
};

function decodeHtmlEntities(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&hellip;/g, '...')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function cleanText(str) {
  if (!str || typeof str !== 'string') return '';
  return decodeHtmlEntities(str.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function normalizeUrl(input, defaultPrefix = '') {
  if (!input || typeof input !== 'string') {
    throw new Error('Parameter URL atau slug harus berupa string non-kosong.');
  }

  const trimmed = input.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  const cleanPrefix = defaultPrefix ? `/${defaultPrefix.replace(/^\/|\/$/g, '')}` : '';
  const cleanPath = trimmed.startsWith('/') ? trimmed : `${cleanPrefix}/${trimmed}`;
  const finalPath = cleanPath.endsWith('/') ? cleanPath : `${cleanPath}/`;
  return `${BASE_URL}${finalPath}`.replace(/([^:]\/)\/+/g, '$1');
}

export async function searchAnime(query) {
  if (!query || typeof query !== 'string' || !query.trim()) {
    throw new Error('Parameter query pencarian tidak boleh kosong.');
  }

  const keyword = query.trim();

  try {
    const ajaxRes = await fetch(`${BASE_URL}/wp-admin/admin-ajax.php`, {
      method: 'POST',
      headers: {
        ...DEFAULT_HEADERS,
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: `action=ts_ac_do_search&ts_ac_query=${encodeURIComponent(keyword)}`
    });

    if (ajaxRes.ok) {
      const data = await ajaxRes.json().catch(() => null);
      if (data && Array.isArray(data.anime) && data.anime[0] && Array.isArray(data.anime[0].all) && data.anime[0].all.length > 0) {
        return data.anime[0].all.map(item => ({
          id: item.ID || null,
          title: decodeHtmlEntities(item.post_title || ''),
          url: item.post_link || '',
          thumbnail: item.post_image || '',
          type: item.post_type || 'TV',
          genres: item.post_genres ? item.post_genres.split(',').map(g => g.trim()).filter(Boolean) : [],
          latestEpisode: String(item.post_latest || '').trim(),
          sub: item.post_sub || 'Sub'
        }));
      }
    }
  } catch {}

  const searchPageRes = await fetch(`${BASE_URL}/?s=${encodeURIComponent(keyword)}`, {
    headers: DEFAULT_HEADERS
  });

  if (!searchPageRes.ok) {
    throw new Error(`Gagal mencari anime. Status HTTP: ${searchPageRes.status}`);
  }

  const html = await searchPageRes.text();
  const results = [];
  const articleRegex = /<article[^>]*class=["']([^"']*)["'][^>]*>([\s\S]*?)<\/article>/gi;

  for (const match of html.matchAll(articleRegex)) {
    const articleHtml = match[2];
    const linkMatch = articleHtml.match(/<a[^>]+href=["'](https?:\/\/samehadaku\.li\/anime\/[^"']+)["'][^>]*title=["']([^"']*)["'][^>]*rel=["']?(\d+)?["']?/i) ||
      articleHtml.match(/<a[^>]+href=["'](https?:\/\/samehadaku\.li\/anime\/[^"']+)["'][^>]*>/i);

    if (!linkMatch) continue;

    const url = linkMatch[1];
    const id = linkMatch[3] ? Number(linkMatch[3]) : null;
    const title = linkMatch[2] ? decodeHtmlEntities(linkMatch[2]) : cleanText(articleHtml.match(/<h2[^>]*class=["']entry-title["'][^>]*>(.*?)<\/h2>/i)?.[1] || '');

    const thumbnail = articleHtml.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] || '';
    const type = articleHtml.match(/<div[^>]*class=["']typez\s*([^"']*)["']/i)?.[1]?.trim() || 'TV';
    const latestEpisode = cleanText(articleHtml.match(/<span[^>]*class=["']epx["'][^>]*>([\s\S]*?)<\/span>/i)?.[1] || '');

    results.push({
      id,
      title,
      url,
      thumbnail,
      type,
      genres: [],
      latestEpisode,
      sub: 'Sub'
    });
  }

  return results;
}

export async function getAnimeDetail(url) {
  const targetUrl = normalizeUrl(url, 'anime');

  const res = await fetch(targetUrl, { headers: DEFAULT_HEADERS });
  if (!res.ok) {
    throw new Error(`Gagal memuat detail anime dari ${targetUrl}. Status HTTP: ${res.status}`);
  }

  const html = await res.text();

  const title = cleanText(html.match(/<h1[^>]*class=["']entry-title["'][^>]*>(.*?)<\/h1>/i)?.[1] || '');
  if (!title) {
    throw new Error(`Halaman tidak valid atau format anime tidak ditemukan pada ${targetUrl}`);
  }

  const thumbnail = html.match(/class=["']thumb["'][^>]*>\s*<img[^>]*src=["']([^"']+)["']/i)?.[1] || '';

  const synMatch = html.match(/<div[^>]*class=["']entry-content[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
  const synopsis = synMatch ? cleanText(synMatch[1]) : '';

  const speBlock = html.match(/<div[^>]*class=["']spe["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] || '';
  const metadata = {};
  for (const m of speBlock.matchAll(/<span>\s*<b>([^<]+)<\/b>\s*([\s\S]*?)<\/span>/gi)) {
    const rawKey = m[1].replace(/[:\s]+$/, '').trim().toLowerCase();
    const rawVal = cleanText(m[2]).replace(/^[:\s]+/, '');
    if (rawKey && rawVal) {
      metadata[rawKey] = rawVal;
    }
  }

  const genBlock = html.match(/<div[^>]*class=["']genxed["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] || speBlock;
  const genres = Array.from(genBlock.matchAll(/<a[^>]+href=["'][^"']*\/genres\/[^"']*["'][^>]*>([^<]+)<\/a>/gi))
    .map(m => cleanText(m[1]))
    .filter(Boolean);
  const uniqueGenres = [...new Set(genres)];

  const rawRating = html.match(/itemprop=["']ratingValue["'][^>]*>([^<]+)<\/span>/i)?.[1] ||
    html.match(/class=["']rating["'][^>]*>\s*<strong>([^<]+)<\/strong>/i)?.[1] || null;
  const rating = rawRating ? cleanText(rawRating).replace(/^Rating\s*/i, '') : null;

  const episodes = [];
  const epItemRegex = /<li[^>]*data-index=["']?(\d+)["']?[^>]*>[\s\S]*?<a[^>]+href=["']([^"']+)["'][^>]*>[\s\S]*?<div[^>]*class=["']epl-num["'][^>]*>([^<]+)<\/div>[\s\S]*?<div[^>]*class=["']epl-title["'][^>]*>([^<]+)<\/div>[\s\S]*?<div[^>]*class=["']epl-sub["'][^>]*>([\s\S]*?)<\/div>[\s\S]*?<div[^>]*class=["']epl-date["'][^>]*>([^<]+)<\/div>/gi;

  for (const m of html.matchAll(epItemRegex)) {
    episodes.push({
      episode: cleanText(m[3]),
      title: cleanText(m[4]),
      url: m[2].trim(),
      sub: cleanText(m[5]),
      releaseDate: cleanText(m[6])
    });
  }

  return {
    title,
    url: targetUrl,
    thumbnail,
    synopsis,
    metadata,
    rating,
    genres: uniqueGenres,
    totalEpisodes: episodes.length,
    episodes
  };
}

export async function getEpisodeList(url) {
  let targetUrl = normalizeUrl(url, 'anime');

  const res = await fetch(targetUrl, { headers: DEFAULT_HEADERS });
  if (!res.ok) {
    throw new Error(`Gagal mengambil data episode dari ${targetUrl}. Status HTTP: ${res.status}`);
  }

  let html = await res.text();

  if (!html.includes('class="eplister"')) {
    const parentAnimeUrl = html.match(/<div[^>]*class=["']nvs nvsc["'][^>]*>\s*<a[^>]+href=["']([^"']+)["']/i)?.[1] ||
      html.match(/<a[^>]+href=["'](https?:\/\/samehadaku\.li\/anime\/[^"']+)["'][^>]*>[\s\S]*?All Episodes[\s\S]*?<\/a>/i)?.[1];

    if (parentAnimeUrl) {
      targetUrl = parentAnimeUrl;
      const parentRes = await fetch(targetUrl, { headers: DEFAULT_HEADERS });
      if (parentRes.ok) {
        html = await parentRes.text();
      }
    }
  }

  const episodes = [];
  const epItemRegex = /<li[^>]*data-index=["']?(\d+)["']?[^>]*>[\s\S]*?<a[^>]+href=["']([^"']+)["'][^>]*>[\s\S]*?<div[^>]*class=["']epl-num["'][^>]*>([^<]+)<\/div>[\s\S]*?<div[^>]*class=["']epl-title["'][^>]*>([^<]+)<\/div>[\s\S]*?<div[^>]*class=["']epl-sub["'][^>]*>([\s\S]*?)<\/div>[\s\S]*?<div[^>]*class=["']epl-date["'][^>]*>([^<]+)<\/div>/gi;

  for (const m of html.matchAll(epItemRegex)) {
    episodes.push({
      episode: cleanText(m[3]),
      title: cleanText(m[4]),
      url: m[2].trim(),
      sub: cleanText(m[5]),
      releaseDate: cleanText(m[6])
    });
  }

  return episodes;
}

export async function getEpisodeDetail(url) {
  const targetUrl = normalizeUrl(url);

  const res = await fetch(targetUrl, { headers: DEFAULT_HEADERS });
  if (!res.ok) {
    throw new Error(`Gagal memuat detail episode dari ${targetUrl}. Status HTTP: ${res.status}`);
  }

  const html = await res.text();

  const title = cleanText(html.match(/<h1[^>]*class=["']entry-title["'][^>]*>(.*?)<\/h1>/i)?.[1] || '');
  if (!title) {
    throw new Error(`Halaman episode tidak valid pada ${targetUrl}`);
  }

  const thumbnail = html.match(/class=["']tb["'][^>]*>[\s\S]*?<img[^>]+(?:data-src|src)=["']([^"']+)["']/i)?.[1] ||
    html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)?.[1] || '';

  const episodeNumberMatch = html.match(/itemprop=["']episodeNumber["'][^>]*content=["']([^"']+)["']/i)?.[1] ||
    title.match(/Episode\s+(\d+)/i)?.[1] || null;

  const prev = html.match(/<a[^>]+href=["']([^"']+)["'][^>]*rel=["']prev["']/i)?.[1] || null;
  const next = html.match(/<a[^>]+href=["']([^"']+)["'][^>]*rel=["']next["']/i)?.[1] || null;
  const allAnimeUrl = html.match(/<div[^>]*class=["']nvs nvsc["'][^>]*>\s*<a[^>]+href=["']([^"']+)["']/i)?.[1] ||
    html.match(/<a[^>]+href=["'](https?:\/\/samehadaku\.li\/anime\/[^"']+)["'][^>]*>[\s\S]*?All Episodes[\s\S]*?<\/a>/i)?.[1] || null;

  let animeTitle = title.replace(/\s+Episode\s+[\s\S]*$/i, '').trim();
  if (!animeTitle && allAnimeUrl) {
    const slug = allAnimeUrl.replace(/\/$/, '').split('/').pop() || '';
    animeTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  const servers = [];
  const serverButtonRegex = /<button[^>]+class=["'][^"']*aspd-server[^"']*["'][^>]*data-label=["']([^"']+)["'][^>]*data-url=["']([^"']+)["'][^>]*data-embed=["']([^"']+)["']/gi;

  for (const m of html.matchAll(serverButtonRegex)) {
    let embedHtml = '';
    let embedUrl = '';

    try {
      embedHtml = Buffer.from(m[3], 'base64').toString('utf8');
      embedUrl = embedHtml.match(/src=["']([^"']+)["']/i)?.[1] || '';
    } catch {
      embedHtml = '';
    }

    servers.push({
      name: cleanText(m[1]),
      url: m[2].trim(),
      embedUrl: embedUrl.trim(),
      embedHtml
    });
  }

  if (servers.length === 0) {
    const directIframeSrc = html.match(/<iframe[^>]+src=["'](https?:\/\/[^"']+)["'][^>]*>/i)?.[1];
    if (directIframeSrc) {
      servers.push({
        name: 'Default Player',
        url: directIframeSrc,
        embedUrl: directIframeSrc,
        embedHtml: `<iframe src="${directIframeSrc}" frameborder="0" allowfullscreen></iframe>`
      });
    }
  }

  const downloads = [];
  const downloadButtonRegex = /<a[^>]+class=["'][^"']*aspd-download[^"']*["'][^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;

  for (const m of html.matchAll(downloadButtonRegex)) {
    const downloadUrl = m[1].trim();
    const quality = cleanText(m[2]);
    let host = '';

    try {
      host = new URL(downloadUrl).hostname.replace(/^www\./, '');
    } catch {
      host = '';
    }

    downloads.push({
      quality,
      host,
      url: downloadUrl
    });
  }

  return {
    title,
    episode: episodeNumberMatch,
    url: targetUrl,
    thumbnail,
    anime: {
      title: animeTitle,
      url: allAnimeUrl
    },
    navigation: {
      prev,
      next,
      all: allAnimeUrl
    },
    servers,
    downloads
  };
}

export default {
  searchAnime,
  getAnimeDetail,
  getEpisodeList,
  getEpisodeDetail
};
