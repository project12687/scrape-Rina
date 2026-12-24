/**
 * Scraper  : TubePilot
 * Base URL : https://tubepilot.ai
 * creator  : hilman
 * channel  : https://whatsapp.com/channel/0029VbAYjQgKrWQulDTYcg2K
 * Engine   : Node.js Native ESM (No external dependencies)
 *
 * Fitur:
 * - getVideoInfo(ytUrl)
 * - getImages(ytUrl)
 * - getCommunityImages(postUrl)
 * - getTags(ytUrl)
 */

const BASE_URL = 'https://tubepilot.ai';
const AJAX_URL = `${BASE_URL}/wp-admin/admin-ajax.php`;

const DEFAULT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
  'Origin': BASE_URL,
  'X-Requested-With': 'XMLHttpRequest'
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
    .replace(/&times;/g, '×')
    .replace(/&hellip;/g, '...')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripTags(html) {
  return decodeHtmlEntities(String(html || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

async function postAjax(slug, action, fields = {}) {
  const res = await fetch(AJAX_URL, {
    method: 'POST',
    headers: {
      ...DEFAULT_HEADERS,
      Referer: `${BASE_URL}/tools/${slug}/`
    },
    body: new URLSearchParams({ action, ...fields }).toString()
  });

  if (!res.ok) {
    throw new Error(`TubePilot HTTP ${res.status} (${action})`);
  }

  return await res.text();
}

/**
 * Ambil info dasar video YouTube via noembed (dipakai frontend TubePilot).
 */
export async function getVideoInfo(ytUrl) {
  const cleanUrl = String(ytUrl || '').trim();
  if (!cleanUrl) throw new Error('URL YouTube wajib diisi.');

  const res = await fetch(
    `https://noembed.com/embed?url=${encodeURIComponent(cleanUrl)}`,
    { headers: { 'User-Agent': DEFAULT_HEADERS['User-Agent'] } }
  );

  if (!res.ok) {
    throw new Error(`noembed HTTP ${res.status}`);
  }

  const data = await res.json();
  if (data?.error) throw new Error(data.error);

  return {
    title: data.title || '',
    author: data.author_name || '',
    authorUrl: data.author_url || '',
    thumbnail: data.thumbnail_url || '',
    width: data.width || null,
    height: data.height || null,
    url: data.url || cleanUrl
  };
}

/**
 * Ambil gambar dari URL video, channel, atau community post YouTube.
 * - Video   : daftar thumbnail berbagai resolusi (1280x720 s/d low)
 * - Channel : foto profil/logo berbagai ukuran (900x900 s/d 88x88)
 * - Post    : gambar dari community post
 */
export async function getImages(ytUrl) {
  const cleanUrl = String(ytUrl || '').trim();
  if (!cleanUrl) throw new Error('URL YouTube wajib diisi.');

  const html = await postAjax('youtube-image-downloader', 'yt_img_download', {
    yt_url: cleanUrl
  });

  const headingMatch = html.match(/<h6[^>]*>([\s\S]*?)<\/h6>/i);
  const title = headingMatch
    ? stripTags(headingMatch[1]).replace(/^[✦\s]*(Thumbnails|Logo\/Profile Picture)\s*:\s*/i, '')
    : '';

  const type = /Thumbnails:/i.test(html)
    ? 'video'
    : /Logo\/Profile Picture/i.test(html)
      ? 'channel'
      : 'community';

  const items = [];
  const seen = new Set();

  if (type === 'video') {
    const itemRe = /<div class=['"]ytimg-item['"]>([\s\S]*?)<\/div>\s*<\/div>/gi;
    let m;
    while ((m = itemRe.exec(html)) !== null) {
      const block = m[1];
      const label = stripTags((block.match(/<span[^>]*>([\s\S]*?)<\/span>/i) || [])[1] || '').replace(/^[✦\s]+/, '');
      const url = decodeHtmlEntities((block.match(/href=['"]([^'"]+)['"]/i) || [])[1] || '');
      const size = stripTags((block.match(/class=['"]size-link['"][^>]*>([\s\S]*?)<\/a>/i) || [])[1] || '');
      if (url && !seen.has(url)) {
        seen.add(url);
        items.push({ label: label || 'Thumbnail', size, url });
      }
    }
  }

  // Fallback / channel & community size links
  if (!items.length || type !== 'video') {
    const sizeRe = /<a[^>]*class=['"][^'"]*size-link[^'"]*['"][^>]*href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = sizeRe.exec(html)) !== null) {
      const url = decodeHtmlEntities(m[1]);
      const size = stripTags(m[2]);
      if (url && !seen.has(url)) {
        seen.add(url);
        items.push({
          label: type === 'channel' ? 'Profile Picture' : 'Image',
          size,
          url
        });
      }
    }
  }

  // Generic image fallback if HTML markup lacks size-link
  if (!items.length) {
    const imgRe = /<img[^>]*src=['"](https?:\/\/[^'"]+)['"]/gi;
    let m;
    while ((m = imgRe.exec(html)) !== null) {
      const url = decodeHtmlEntities(m[1]);
      if (url && !seen.has(url)) {
        seen.add(url);
        items.push({ label: 'Image', size: '', url });
      }
    }
  }

  if (!items.length) {
    throw new Error('Tidak ada gambar ditemukan dari URL tersebut.');
  }

  return {
    type,
    title,
    url: cleanUrl,
    images: items
  };
}

/**
 * Ambil gambar khusus dari YouTube Community Post.
 * Mengambil langsung dari halaman YouTube (ytInitialData -> backstageImageRenderer)
 * agar cepat & bebas timeout HTTP 524, dengan fallback ke TubePilot.
 */
export async function getCommunityImages(postUrl) {
  const cleanInput = String(postUrl || '').trim();
  if (!cleanInput) throw new Error('URL community post YouTube wajib diisi.');

  const postMatch = cleanInput.match(/youtube\.com\/post\/([A-Za-z0-9_-]+)/i);
  const directPostUrl = postMatch
    ? `https://www.youtube.com/post/${postMatch[1]}`
    : cleanInput;

  // 1) Fast direct fetch from YouTube
  try {
    const res = await fetch(directPostUrl, {
      headers: {
        'User-Agent': DEFAULT_HEADERS['User-Agent'],
        'Accept-Language': 'en-US,en;q=0.9'
      },
      signal: AbortSignal.timeout(15000)
    });
    if (res.ok) {
      const html = await res.text();
      const dataMatch = html.match(/ytInitialData\s*=\s*(\{[\s\S]*?\});<\/script>/);
      if (dataMatch) {
        const data = JSON.parse(dataMatch[1]);
        const images = [];
        const seen = new Set();
        const walk = (node) => {
          if (!node || typeof node !== 'object') return;
          const thumbs = node.backstageImageRenderer?.image?.thumbnails;
          if (Array.isArray(thumbs) && thumbs.length) {
            const best = thumbs[thumbs.length - 1]?.url || '';
            const fullUrl = best.replace(/=s\d+[^?]*$/, '=s0');
            if (fullUrl && !seen.has(fullUrl)) {
              seen.add(fullUrl);
              images.push(fullUrl);
            }
          }
          for (const val of Object.values(node)) walk(val);
        };
        walk(data);
        if (images.length) {
          return { url: directPostUrl, images };
        }
      }
    }
  } catch {}

  // 2) Fallback ke TubePilot AJAX
  const html = await postAjax('youtube-community-post-image-downloader', 'community_post_image', {
    yt_url: directPostUrl
  });

  const images = [];
  const seen = new Set();
  const re = /(?:href|src)=['"](https?:\/\/yt3\.(?:googleusercontent|ggpht)\.com\/[^'"]+)['"]/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const url = decodeHtmlEntities(m[1]);
    if (url && !seen.has(url)) {
      seen.add(url);
      images.push(url);
    }
  }

  if (!images.length) {
    throw new Error('Tidak ada gambar ditemukan di community post tersebut.');
  }

  return {
    url: directPostUrl,
    images
  };
}

/**
 * Ekstrak tag dan keyword teratas dari video YouTube.
 */
export async function getTags(ytUrl) {
  const cleanUrl = String(ytUrl || '').trim();
  if (!cleanUrl) throw new Error('URL YouTube wajib diisi.');

  const html = await postAjax('youtube-tag-extractor', 'yt_tags_extract', {
    yt_url: cleanUrl
  });

  const topKeywords = [];
  const kwRe = /<b>\s*([^<]+?)\s*<span[^>]*>\((\d+)\s*times?\)<\/span>\s*<\/b>/gi;
  let m;
  while ((m = kwRe.exec(html)) !== null) {
    topKeywords.push({
      keyword: stripTags(m[1]),
      count: Number(m[2])
    });
  }

  const tags = [];
  const seen = new Set();
  const tagRe = /class=['"]tag-checkbox['"][^>]*value=['"]([^'"]*)['"]/gi;
  while ((m = tagRe.exec(html)) !== null) {
    const tag = decodeHtmlEntities(m[1]).trim();
    if (tag && !seen.has(tag)) {
      seen.add(tag);
      tags.push(tag);
    }
  }

  if (!tags.length && !topKeywords.length) {
    throw new Error('Tidak ada tag/keyword ditemukan dari video tersebut.');
  }

  return {
    url: cleanUrl,
    topKeywords,
    tags
  };
}

export default {
  getVideoInfo,
  getImages,
  getCommunityImages,
  getTags
};
