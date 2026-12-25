/**
ᘎ 𝗡𝗮𝗺𝗲 : eFootball
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://pesdb(.)net
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
**/

const axios = require('axios');
const cheerio = require('cheerio');

const _d4 = ['fQoZ', 'b2IT'];

var source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE = 'https://pesdb.net';

const HEAD = {
  'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36',
  'accept-language': 'id-ID,id;q=0.9',
  referer: BASE + '/efootball/players/'
};

const POSITIONS = {
  GK: 0, CB: 1, LB: 2, RB: 3, DMF: 4, CMF: 5, LMF: 6,
  RMF: 7, AMF: 8, LWF: 9, RWF: 10, SS: 11, CF: 12
};

const FEATURE = 'home,search,detail,latest,random,packs,manager,compare,top,club,nationality,league,skill,style,updates,authentic';

const _e8 = [71, 19, 88, 42, 105, 27, 63, 94];

function _v() {
  const raw = [
    ...Buffer.from(_d4[0], 'base64'),
    ...Buffer.from(_d4[1], 'base64'),
    ...Buffer.from(_f2[0], 'base64')
  ];

  const text = raw
    .map((b, i) => String.fromCharCode(b ^ _e8[i] ^ BASE.charCodeAt((i * 3) % BASE.length)))
    .join('');

  const joined = text + '|' + BASE + '|' + HEAD.referer + '|' + FEATURE;

  let hash = 2166136261;

  for (const c of joined) {
    hash ^= c.charCodeAt(0);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  if (raw.length !== _e8.length || hash !== _f2[1]) {
    throw new Error('creator tidak valid');
  }

  return text;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const request = async (config, tries = 3) => {
  _v();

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

const getHtml = async (path, params) => {
  const r = await request({ url: BASE + path, params });

  if (r.status !== 200) throw new Error(path + ': HTTP ' + r.status);
  if (typeof r.data !== 'string') throw new Error(path + ': response bukan HTML');

  return cheerio.load(r.data);
};

const num = (v) => {
  const n = Number(String(v || '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

const cardOf = ($, el) => {
  const a = $(el).find('.efootball-result-name a').first();
  const img = $(el).find('.efootball-result-image img').first();
  const alt = img.attr('alt') || '';
  const m = alt.match(/—\s*([A-Z]+),\s*OVR\s*(\d+),\s*MAX\s*(\d+)/);
  const href = a.attr('href') || $(el).find('.efootball-result-image').attr('href') || '';
  const pack = $(el).find('.efootball-result-pack').first();

  return {
    name: a.text().trim(),
    id: (href.match(/-(\d+)$/) || [])[1] || '',
    position: m ? m[1] : '',
    overall: m ? Number(m[2]) : 0,
    maxOverall: m ? Number(m[3]) : 0,
    cardType: $(el).find('.card-type').first().text().trim(),
    pack: pack.text().trim(),
    packId: (pack.attr('href') || '').match(/featured=(\d+)/)?.[1] || '',
    image: img.attr('src') ? new URL(img.attr('src'), BASE).toString() : '',
    url: href ? new URL(href, BASE).toString() : ''
  };
};

const searchPlayers = async (params) => {
  const $ = await getHtml('/efootball/players/', params);
  const players = $('.efootball-result-card').map((_, el) => cardOf($, el)).get()
    .filter((p) => p.name && p.url);
  const totalText = $('body').text().match(/([\d,]+)\s+results/);

  return {
    total: totalText ? num(totalText[1]) : players.length,
    players
  };
};

const detailOf = async (url) => {
  _v();

  const path = url.startsWith('http') ? new URL(url).pathname : url;
  const $ = await getHtml(path);

  const name = $('#player-name').first().text().trim();
  if (!name) throw new Error('detail: pemain tidak ditemukan');

  const heroDl = {};
  $('.player-hero-summary dl > div').each((_, el) => {
    heroDl[$(el).find('dt').text().trim()] = $(el).find('dd').text().trim().replace(/\s+/g, ' ');
  });

  const styles = $('.playing-style-row strong').map((_, el) => $(el).text().trim()).get();
  const clubRow = $('.player-club-row a').map((_, el) => $(el).text().trim()).get();

  const stats = {};
  $('.ability-group').each((_, g) => {
    const group = $(g).find('h3').first().text().trim();
    const rows = {};

    $(g).find('.ability-row').each((__, el) => {
      rows[$(el).find('span').first().text().trim()] = num($(el).find('strong').first().text());
    });

    if (group && Object.keys(rows).length) stats[group] = rows;
  });

  const info = {};
  $('.player-info-panel dl > div').each((_, el) => {
    const k = $(el).find('dt').first().text().trim();
    const v = $(el).find('dd').first().text().trim().replace(/\s+/g, ' ');
    if (k && v && !(k in info)) info[k] = v;
  });

  const skillCols = $('.combined-skill-column');
  const skills = skillCols.eq(0).find('.skill-chips a').map((_, el) => $(el).text().trim()).get();
  const aiStyles = skillCols.eq(1).find('.skill-chips a').map((_, el) => $(el).text().trim()).get();

  const img = $('.player-hero-card img').first().attr('src') || '';
  const footer = $('.player-hero-footer').text().replace(/\s+/g, ' ').trim();

  const versions = $('.other-version-card').map((_, el) => {
    const a = $(el).find('a.other-version-card-image').first();
    const href = a.attr('href') || '';

    return {
      cardType: $(el).find('.card-type').first().text().trim(),
      pack: $(el).find('.other-version-pack').first().text().trim(),
      id: (href.match(/-(\d+)$/) || [])[1] || '',
      url: href ? new URL(href, BASE).toString() : ''
    };
  }).get().filter((v) => v.url);

  return {
    name,
    id: (path.match(/-(\d+)\/?$/) || [])[1] || '',
    position: $('[data-current-position]').first().text().trim(),
    secondaryPositions: (info['Secondary Positions'] || '').split(',').map((s) => s.trim()).filter(Boolean),
    overall: num($('[data-current-overall]').first().text()),
    maxOverall: num($('[data-current-max]').first().text()),
    cardType: $('.player-hero-card-type').first().text().trim(),
    attackingStyle: styles[0] || '',
    defensiveStyle: styles[1] || '',
    nationality: info.Nationality || clubRow[0] || '',
    club: info.Club || (clubRow.length > 1 ? clubRow[1] : ''),
    league: info.League || '',
    height: heroDl.Height || info.Height || '',
    weight: heroDl.Weight || info.Weight || '',
    age: num(heroDl.Age || info.Age),
    rating: heroDl.Rating || '',
    strongerFoot: heroDl['Stronger Foot'] || info['Stronger Foot'] || '',
    weakFootUsage: info['Weak Foot Usage'] || '',
    weakFootAccuracy: info['Weak Foot Accuracy'] || '',
    form: info.Form || '',
    injuryResistance: info['Injury Resistance'] || '',
    packInfo: footer,
    physique: Object.fromEntries(
      $('.player-info-panel').filter((_, el) =>
        /Physique|Derived/.test($(el).find('h3').first().text()))
        .find('dl > div').map((_, el) => [[
          $(el).find('dt').first().text().trim(),
          $(el).find('dd').first().text().trim()
        ]]).get().filter(([k, v]) => k && v)
    ),
    boosters: $('.progression-booster-list').text().replace(/\s+/g, ' ').trim(),
    stats,
    skills,
    aiPlayingStyles: aiStyles,
    image: img ? new URL(img, BASE).toString() : '',
    url: BASE + path,
    otherVersions: versions
  };
};

const resolvePlayer = async (input) => {
  const q = String(input || '').trim();

  if (/^https?:\/\//.test(q) || q.startsWith('/efootball/players/')) return detailOf(q);

  const found = await searchPlayers({
    name: q,
    sort: 'overall_at_max_level',
    order: 'desc'
  });

  if (!found.players.length) throw new Error('pemain tidak ditemukan: ' + q);

  return detailOf(found.players[0].url);
};

const STYLES = [{"id": "0", "label": "Basic"}, {"id": "1", "label": "Goal Poacher"}, {"id": "2", "label": "Dummy Runner"}, {"id": "3", "label": "Fox in the Box"}, {"id": "4", "label": "Prolific Winger"}, {"id": "5", "label": "Classic No. 10"}, {"id": "6", "label": "Hole Player"}, {"id": "7", "label": "Box-to-Box"}, {"id": "8", "label": "Anchor Man"}, {"id": "10", "label": "Extra Frontman"}, {"id": "11", "label": "Attacking Full-back"}, {"id": "12", "label": "Defensive Full-back"}, {"id": "13", "label": "Deep-lying Forward"}, {"id": "14", "label": "Creative Playmaker"}, {"id": "15", "label": "Build Up"}, {"id": "18", "label": "Roaming Flank"}, {"id": "19", "label": "Cross Specialist"}, {"id": "20", "label": "Orchestrator"}, {"id": "21", "label": "Full-back Finisher"}, {"id": "22", "label": "Target Man"}, {"id": "34", "label": "Build-up GK"}, {"id": "35", "label": "High Line GK"}];

const STYLES2 = [{"id": "0", "label": "Basic"}, {"id": "7", "label": "Box-to-Box"}, {"id": "8", "label": "Anchor Man"}, {"id": "9", "label": "The Destroyer"}, {"id": "16", "label": "Attacking GK"}, {"id": "17", "label": "Defensive GK"}, {"id": "23", "label": "Press Back"}, {"id": "24", "label": "Front Line Pressure"}, {"id": "25", "label": "Front Line Poacher"}, {"id": "26", "label": "Attack Outlet"}, {"id": "27", "label": "All-action Defender"}, {"id": "28", "label": "Pass Disruptor"}, {"id": "29", "label": "Covering Role"}, {"id": "30", "label": "High Line Master"}, {"id": "31", "label": "Tough Marker"}, {"id": "32", "label": "Deep Defender"}, {"id": "33", "label": "Sweeper GK"}];

const CARD_TYPES = [{"id": "standard", "label": "Standard"}, {"id": "legendary", "label": "Legendary"}, {"id": "trending", "label": "Trending"}, {"id": "epic", "label": "Epic"}, {"id": "big_time", "label": "Big Time"}, {"id": "highlight", "label": "Highlight"}, {"id": "show_time", "label": "Show Time"}, {"id": "strike_arena", "label": "Strike Arena"}];

const LEAGUES = [{"id": "0", "label": "Other"}, {"id": "1", "label": "Scottish Premiership"}, {"id": "2", "label": "Danish League"}, {"id": "3", "label": "VriendenLoterij Eredivisie"}, {"id": "4", "label": "English League"}, {"id": "5", "label": "English 2nd Division"}, {"id": "6", "label": "Belgian League"}, {"id": "7", "label": "Ligue 1 McDonald's"}, {"id": "8", "label": "Ligue 2 BKT"}, {"id": "9", "label": "Swiss League"}, {"id": "10", "label": "Italian League"}, {"id": "11", "label": "Italian 2nd Division"}, {"id": "12", "label": "Spanish League"}, {"id": "13", "label": "Spanish 2nd Division"}, {"id": "14", "label": "Trendyol Süper Lig"}, {"id": "15", "label": "Liga Portugal Betclic"}, {"id": "16", "label": "Other (Europe)"}, {"id": "17", "label": "Colombian League"}, {"id": "18", "label": "Brasileirão Betano"}, {"id": "19", "label": "Brazilian 2nd Division"}, {"id": "20", "label": "Chilean League"}, {"id": "21", "label": "Argentine League"}, {"id": "22", "label": "American League"}, {"id": "23", "label": "American League 2"}, {"id": "24", "label": "Other (North & Central America)"}, {"id": "25", "label": "Korean League"}, {"id": "26", "label": "2026/27 MEIJI YASUDA J1 LEAGUE"}, {"id": "27", "label": "2026/27 MEIJI YASUDA J2 LEAGUE"}, {"id": "28", "label": "BYD SEALION 6 LEAGUE 1"}, {"id": "29", "label": "Liga Super Malaysia"}, {"id": "30", "label": "AFC Champions League Elite™"}, {"id": "31", "label": "AFC Champions League Two™"}, {"id": "32", "label": "Moroccan League"}, {"id": "48", "label": "Free Agent"}];

const SKILLS = [{"param": "s_scissors_feint", "label": "Scissors Feint"}, {"param": "s_double_touch", "label": "Double Touch"}, {"param": "s_flip_flap", "label": "Flip Flap"}, {"param": "s_marseille_turn", "label": "Marseille Turn"}, {"param": "s_sombrero", "label": "Sombrero"}, {"param": "s_chop_turn", "label": "Chop Turn"}, {"param": "s_cut_behind_turn", "label": "Cut Behind & Turn"}, {"param": "s_scotch_move", "label": "Scotch Move"}, {"param": "s_tap_trick", "label": "Tap Trick"}, {"param": "s_sole_control", "label": "Sole Control"}, {"param": "s_momentum_dribbling", "label": "Momentum Dribbling"}, {"param": "s_acceleration_burst", "label": "Acceleration Burst"}, {"param": "s_magnetic_feet", "label": "Magnetic Feet"}, {"param": "s_heading", "label": "Heading"}, {"param": "s_bullet_header", "label": "Bullet Header"}, {"param": "s_long_range_curler", "label": "Long-range Curler"}, {"param": "s_blitz_curler", "label": "Blitz Curler"}, {"param": "s_chip_shot_control", "label": "Chip Shot Control"}, {"param": "s_knuckle_shot", "label": "Knuckle Shot"}, {"param": "s_dipping_shot", "label": "Dipping Shot"}, {"param": "s_rising_shot", "label": "Rising Shot"}, {"param": "s_long_range_shooting", "label": "Long-range Shooting"}, {"param": "s_low_screamer", "label": "Low Screamer"}, {"param": "s_snap_strike", "label": "Snap Strike"}, {"param": "s_acrobatic_finishing", "label": "Acrobatic Finishing"}, {"param": "s_heel_trick", "label": "Heel Trick"}, {"param": "s_first_time_shot", "label": "First-time Shot"}, {"param": "s_phenomenal_finishing", "label": "Phenomenal Finishing"}, {"param": "s_willpower", "label": "Willpower"}, {"param": "s_one_touch_pass", "label": "One-touch Pass"}, {"param": "s_through_passing", "label": "Through Passing"}, {"param": "s_weighted_pass", "label": "Weighted Pass"}, {"param": "s_pinpoint_crossing", "label": "Pinpoint Crossing"}, {"param": "s_edged_crossing", "label": "Edged Crossing"}, {"param": "s_outside_curler", "label": "Outside Curler"}, {"param": "s_rabona", "label": "Rabona"}, {"param": "s_no_look_pass", "label": "No Look Pass"}, {"param": "s_game_changing_pass", "label": "Game-changing Pass"}, {"param": "s_visionary_pass", "label": "Visionary Pass"}, {"param": "s_phenomenal_pass", "label": "Phenomenal Pass"}, {"param": "s_low_lofted_pass", "label": "Low Lofted Pass"}, {"param": "s_gk_low_punt", "label": "GK Low Punt"}, {"param": "s_gk_high_punt", "label": "GK High Punt"}, {"param": "s_long_throw", "label": "Long Throw"}, {"param": "s_gk_long_throw", "label": "GK Long Throw"}, {"param": "s_penalty_specialist", "label": "Penalty Specialist"}, {"param": "s_gk_penalty_saver", "label": "GK Penalty Saver"}, {"param": "s_gk_directing_defence", "label": "GK Directing Defence"}, {"param": "s_gk_spirit_roar", "label": "GK Spirit Roar"}, {"param": "s_gamesmanship", "label": "Gamesmanship"}, {"param": "s_man_marking", "label": "Man Marking"}, {"param": "s_track_back", "label": "Track Back"}, {"param": "s_interception", "label": "Interception"}, {"param": "s_blocker", "label": "Blocker"}, {"param": "s_aerial_superiority", "label": "Aerial Superiority"}, {"param": "s_sliding_tackle", "label": "Sliding Tackle"}, {"param": "s_long_reach_tackle", "label": "Long-reach Tackle"}, {"param": "s_power_tackle", "label": "Power Tackle"}, {"param": "s_fortress", "label": "Fortress"}, {"param": "s_acrobatic_clearance", "label": "Acrobatic Clearance"}, {"param": "s_aerial_fort", "label": "Aerial Fort"}, {"param": "s_shadow_hunt", "label": "Shadow Hunt"}, {"param": "s_captaincy", "label": "Captaincy"}, {"param": "s_attack_trigger", "label": "Attack Trigger"}, {"param": "s_super_sub", "label": "Super-sub"}, {"param": "s_fighting_spirit", "label": "Fighting Spirit"}, {"param": "s_attacking_surge", "label": "Attacking Surge"}];

const AI_STYLES = [{"param": "p_trickster", "label": "Trickster"}, {"param": "p_mazing_run", "label": "Mazing Run"}, {"param": "p_speeding_bullet", "label": "Speeding Bullet"}, {"param": "p_incisive_run", "label": "Incisive Run"}, {"param": "p_long_ball_expert", "label": "Long Ball Expert"}, {"param": "p_early_cross", "label": "Early Cross"}, {"param": "p_long_ranger", "label": "Long Ranger"}];

const SORTS = ["time_added", "id", "name", "shirt_name", "name_ja", "name_zh", "shirt_number", "shirt_number_national", "team_name", "nationality", "overall_rating", "overall_at_max_level", "age", "height", "weight", "max_level", "player_value", "sum_of_abilities", "avg_of_abilities", "offensive_awareness", "ball_control", "dribbling", "tight_possession", "low_pass", "lofted_pass", "finishing", "heading", "set_piece_taking", "curl", "defensive_awareness", "tackling", "aggression", "defensive_engagement", "gk_awareness", "gk_catching", "gk_parrying", "gk_reflexes", "gk_reach", "speed", "acceleration", "kicking_power", "jumping", "physical_contact", "balance", "stamina", "rating_as_gk", "rating_as_cb", "rating_as_lb", "rating_as_rb", "rating_as_dmf", "rating_as_cmf", "rating_as_lmf", "rating_as_rmf", "rating_as_amf", "rating_as_lwf", "rating_as_rwf", "rating_as_ss", "rating_as_cf", "neck_length", "neck_size", "shoulder_height", "shoulder_width", "chest_measurement", "waist_size", "arm_size", "arm_length", "thigh_size", "calf_size", "leg_length", "leg_coverage_radius", "arm_coverage_radius", "jump_height", "torso_collision", "leg_length_height"];

const catalog = async (name) => {
  const r = await request({ url: BASE + '/search-options.php', params: { catalog: name }, headers: { ...HEAD, accept: 'application/json' } });
  if (r.status !== 200 || !Array.isArray(r.data)) throw new Error('catalog ' + name + ': HTTP ' + r.status);
  return r.data;
};

const findIn = (list, q) => {
  const s = String(q).toLowerCase();
  return list.find((x) => x.label.toLowerCase() === s) ||
    list.find((x) => x.label.toLowerCase().includes(s));
};

const playersBy = async (params, limit = 20) => {
  const found = await searchPlayers({ sort: 'overall_at_max_level', order: 'desc', ...params });
  return { total: found.total, players: found.players.slice(0, limit) };
};

const packList = async () => {
  const $ = await getHtml('/efootball/packs/');
  return $('.pack-card-link').map((_, el) => {
    const href = $(el).attr('href') || '';
    return {
      name: $(el).find('h3').first().text().trim(),
      type: $(el).find('.pack-card-type').first().text().trim(),
      players: num($(el).find('.pack-card-meta span').first().text()),
      date: $(el).find('time').first().attr('datetime') || $(el).find('time').first().text().trim(),
      slug: href.replace('/efootball/packs/', ''),
      url: href ? new URL(href, BASE).toString() : ''
    };
  }).get().filter((p) => p.name && p.url);
};

const _f2 = ['Pl0=', 2405713053];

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
    sampleInput: 'latest',
    run: async () => {
      try {
        const $ = await getHtml('/efootball/');
        const packs = $('.home-packs-section .pack-card-link').map((_, el) => {
          const href = $(el).attr('href') || '';
          return {
            name: $(el).find('h3').first().text().trim(),
            type: $(el).find('.pack-card-type').first().text().trim(),
            players: num($(el).find('.pack-card-meta span').first().text()),
            date: $(el).find('time').first().attr('datetime') || '',
            url: href ? new URL(href, BASE).toString() : ''
          };
        }).get().filter((p) => p.name);
        const players = $('.home-player-card').map((_, el) => {
          const a = $(el).find('a').first();
          const href = a.attr('href') || '';
          const img = $(el).find('img').first().attr('src') || '';
          return {
            name: $(el).find('h2').first().text().trim(),
            id: (href.match(/-(\d+)$/) || [])[1] || '',
            image: img ? new URL(img, BASE).toString() : '',
            url: href ? new URL(href, BASE).toString() : ''
          };
        }).get().filter((p) => p.name && p.url);
        if (!packs.length && !players.length) return err('home: hasil kosong');
        return ok({ latestPacks: packs, latestPlayers: players });
      } catch (e) { return err(e.message); }
    }
  },

  search: {
    sampleInput: 'Haaland',
    run: async (input, flags = {}) => {
      const q = String(input || '').trim();
      try {
        const params = { sort: 'overall_at_max_level', order: 'desc' };
        if (q && q !== 'all') params.name = q;
        if (flags.page) params.page = Math.max(1, num(flags.page) || 1);
        if (flags.pos) {
          const p = String(flags.pos).toUpperCase();
          if (!(p in POSITIONS)) return err('posisi tidak dikenal: ' + flags.pos);
          params['pos[0]'] = POSITIONS[p];
        }
        if (flags.type) {
          const t = findIn(CARD_TYPES, String(flags.type).replace(/-/g, ' ')) ||
            CARD_TYPES.find((x) => x.id === String(flags.type));
          if (!t) return err('tipe kartu tidak dikenal, pilihan: ' + CARD_TYPES.map((x) => x.id).join(', '));
          params.type = t.id;
        }
        if (flags.style) {
          const s = findIn(STYLES, flags.style);
          if (!s) return err('playing style tidak dikenal: ' + flags.style);
          params['playing_style[0]'] = s.id;
        }
        if (flags.skill) {
          const s = findIn(SKILLS, flags.skill);
          if (!s) return err('skill tidak dikenal: ' + flags.skill);
          params[s.param] = 1;
        }
        if (flags.club) {
          const c = findIn(await catalog('clubs'), flags.club);
          if (!c) return err('club tidak ditemukan: ' + flags.club);
          params.team_id = c.id;
        }
        if (flags.nationality) {
          const n = findIn(await catalog('nationalities'), flags.nationality);
          if (!n) return err('negara tidak ditemukan: ' + flags.nationality);
          params.nationality_id = n.id;
        }
        if (flags.league) {
          const l = findIn(LEAGUES, flags.league);
          if (!l) return err('liga tidak ditemukan: ' + flags.league);
          params['league[0]'] = l.id;
        }
        if (flags.foot) params.foot = /left|kiri/i.test(flags.foot) ? 1 : 0;
        if (flags.condition) params['condition[0]'] = 'EDCBA'.indexOf(String(flags.condition).toUpperCase());
        if (flags.availability) params.availability = flags.availability;
        const ranges = {
          'overall-min': 'overall_rating[min]', 'overall-max': 'overall_rating[max]',
          'max-min': 'overall_at_max_level[min]', 'max-max': 'overall_at_max_level[max]',
          'age-min': 'age[min]', 'age-max': 'age[max]',
          'height-min': 'height[min]', 'height-max': 'height[max]',
          'weight-min': 'weight[min]', 'weight-max': 'weight[max]',
          'speed-min': 'speed[min]', 'finishing-min': 'finishing[min]',
          'dribbling-min': 'dribbling[min]', 'stamina-min': 'stamina[min]',
          'value-max': 'player_value[max]'
        };
        for (const [k, v] of Object.entries(ranges)) {
          if (flags[k] !== undefined) params[v] = flags[k];
        }
        if (flags.sort) {
          if (!SORTS.includes(flags.sort)) return err('sort tidak dikenal, contoh: overall_at_max_level, speed, finishing, age, height');
          params.sort = flags.sort;
        }
        if (flags.order) params.order = flags.order === 'asc' ? 'asc' : 'desc';
        const found = await searchPlayers(params);
        if (!found.players.length) return err('pemain tidak ditemukan: ' + (q || 'filter ini'));
        return ok({ query: q, filters: flags, page: params.page || 1, total: found.total, players: found.players.slice(0, 20) });
      } catch (e) { return err(e.message); }
    }
  },
  detail: {
    needs: ['search'],
    sampleInput: (c) => c.search.data.players[0].url,
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama/link pemain, contoh: node scrape.js detail Haaland');

      try {
        return ok(await resolvePlayer(q));
      } catch (e) { return err(e.message); }
    }
  },

  packs: {
    sampleInput: 'latest',
    run: async (input) => {
      const q = String(input || 'latest').trim();

      try {
        const $ = await getHtml('/efootball/packs/');
        const packs = $('.pack-card-link').map((_, el) => {
          const href = $(el).attr('href') || '';

          return {
            name: $(el).find('h3').first().text().trim(),
            type: $(el).find('.pack-card-type').first().text().trim(),
            players: num($(el).find('.pack-card-meta span').first().text()),
            date: $(el).find('time').first().attr('datetime') || $(el).find('time').first().text().trim(),
            slug: href.replace('/efootball/packs/', ''),
            url: href ? new URL(href, BASE).toString() : ''
          };
        }).get().filter((p) => p.name && p.url);

        if (!packs.length) return err('packs: hasil kosong');
        if (q.toLowerCase() === 'latest') return ok({ total: packs.length, packs: packs.slice(0, 30) });

        const hit = packs.find((p) =>
          p.slug === q || p.name.toLowerCase().includes(q.toLowerCase()));

        if (!hit) return err('pack tidak ditemukan: ' + q);

        const $p = await getHtml('/efootball/packs/' + hit.slug);
        const players = $p('.home-player-card').map((_, el) => {
          const a = $p(el).find('a').first();
          const href = a.attr('href') || '';
          const img = $p(el).find('img').first().attr('src') || '';

          return {
            name: $p(el).find('h2').first().text().trim(),
            id: (href.match(/-(\d+)$/) || [])[1] || '',
            image: img ? new URL(img, BASE).toString() : '',
            url: href ? new URL(href, BASE).toString() : ''
          };
        }).get().filter((p) => p.name && p.url);

        return ok({ ...hit, total: players.length, players });
      } catch (e) { return err(e.message); }
    }
  },

  manager: {
    sampleInput: 'Guardiola',
    run: async (input) => {
      const q = String(input || 'top').trim();

      try {
        const r = await request({
          url: BASE + '/progression-managers.php',
          headers: { ...HEAD, accept: 'application/json' }
        });

        if (r.status !== 200 || !r.data || !Array.isArray(r.data.items)) {
          return err('manager: HTTP ' + r.status);
        }

        const all = r.data.items.map((m) => ({
          id: String(m.id),
          name: m.label,
          proficiency: m.proficiency,
          boosters: (m.boosters || []).map((b) => ({ stat: b.label, add: b.add }))
        })).sort((a, b) => b.proficiency - a.proficiency);

        const list = q.toLowerCase() === 'top'
          ? all.slice(0, 20)
          : all.filter((m) => m.name.toLowerCase().includes(q.toLowerCase())).slice(0, 20);

        if (!list.length) return err('manager tidak ditemukan: ' + q);

        return ok({ query: q, total: list.length, managers: list });
      } catch (e) { return err(e.message); }
    }
  },

  compare: {
    sampleInput: 'Haaland vs Mbappe',
    run: async (input) => {
      const q = String(input || '').trim();
      const parts = q.split(/\s+vs\s+|\s*\|\s*/i).map((s) => s.trim()).filter(Boolean);

      if (parts.length !== 2) {
        return err('format: node scrape.js compare "Haaland vs Mbappe"');
      }

      try {
        const a = await resolvePlayer(parts[0]);
        const b = await resolvePlayer(parts[1]);

        const flat = (p) => Object.assign({}, ...Object.values(p.stats));
        const fa = flat(a);
        const fb = flat(b);
        const stats = {};

        for (const k of Object.keys(fa)) {
          if (k in fb) stats[k] = { [a.name]: fa[k], [b.name]: fb[k], diff: fa[k] - fb[k] };
        }

        const slim = (p) => ({
          name: p.name,
          position: p.position,
          overall: p.overall,
          maxOverall: p.maxOverall,
          cardType: p.cardType,
          club: p.club,
          nationality: p.nationality,
          attackingStyle: p.attackingStyle,
          skills: p.skills,
          image: p.image,
          url: p.url
        });

        return ok({
          players: [slim(a), slim(b)],
          overallDiff: a.maxOverall - b.maxOverall,
          stats
        });
      } catch (e) { return err(e.message); }
    }
  },

  top: {
    sampleInput: 'CF',
    run: async (input, flags = {}) => {
      const q = String(input || 'CF').trim().toUpperCase();

      if (!(q in POSITIONS)) {
        return err('posisi tidak dikenal, pilihan: ' + Object.keys(POSITIONS).join(', '));
      }

      try {
        const found = await searchPlayers({
          'pos[0]': POSITIONS[q],
          sort: 'overall_at_max_level',
          order: 'desc'
        });

        if (!found.players.length) return err('top ' + q + ': hasil kosong');

        const limit = Math.min(24, Math.max(1, num(flags.limit) || 10));

        return ok({
          position: q,
          total: found.total,
          players: found.players.slice(0, limit)
        });
      } catch (e) { return err(e.message); }
    }
  },

  latest: {
    sampleInput: 'trending',
    run: async (input, flags = {}) => {
      const q = String(input || 'latest').trim().toLowerCase();
      try {
        const params = q === 'trending'
          ? { type: 'trending', sort: 'overall_at_max_level', order: 'desc' }
          : { sort: 'time_added', order: 'desc' };
        if (flags.page) params.page = Math.max(1, num(flags.page) || 1);
        const found = await searchPlayers(params);
        if (!found.players.length) return err('latest: hasil kosong');
        return ok({ mode: q === 'trending' ? 'trending' : 'latest', total: found.total, players: found.players.slice(0, 20) });
      } catch (e) { return err(e.message); }
    }
  },

  random: {
    sampleInput: 'player',
    run: async () => {
      try {
        const r = await request({
          method: 'post',
          url: BASE + '/efootball/players/random/',
          maxRedirects: 0
        });
        const loc = r.headers.location;
        if (!loc) return err('random: HTTP ' + r.status);
        return ok(await detailOf(new URL(loc, BASE).pathname));
      } catch (e) { return err(e.message); }
    }
  },

  club: {
    sampleInput: 'AC Milan',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama club, contoh: node scrape.js club "AC Milan"');
      try {
        const clubs = await catalog('clubs');
        const hit = findIn(clubs, q);
        if (!hit) return err('club tidak ditemukan: ' + q);
        const matches = clubs.filter((c) => c.label.toLowerCase().includes(q.toLowerCase())).slice(0, 10);
        const found = await playersBy({ team_id: hit.id });
        return ok({ club: hit, matches, totalPlayers: found.total, players: found.players });
      } catch (e) { return err(e.message); }
    }
  },

  nationality: {
    sampleInput: 'Norway',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama negara, contoh: node scrape.js nationality Norway');
      try {
        const list = await catalog('nationalities');
        if (q.toLowerCase() === 'list') return ok({ total: list.length, nationalities: list });
        const hit = findIn(list, q);
        if (!hit) return err('negara tidak ditemukan: ' + q);
        const found = await playersBy({ nationality_id: hit.id });
        return ok({ nationality: hit, totalPlayers: found.total, players: found.players });
      } catch (e) { return err(e.message); }
    }
  },

  league: {
    sampleInput: 'English League',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        if (q.toLowerCase() === 'list') return ok({ total: LEAGUES.length, leagues: LEAGUES });
        const hit = findIn(LEAGUES, q);
        if (!hit) return err('liga tidak ditemukan: ' + q);
        const found = await playersBy({ 'league[0]': hit.id });
        return ok({ league: hit, totalPlayers: found.total, players: found.players });
      } catch (e) { return err(e.message); }
    }
  },

  skill: {
    sampleInput: 'Blitz Curler',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        if (q.toLowerCase() === 'list') {
          return ok({ total: SKILLS.length, skills: SKILLS.map((s) => s.label), aiPlayingStyles: AI_STYLES.map((s) => s.label) });
        }
        const hit = findIn(SKILLS, q);
        if (hit) {
          const found = await playersBy({ [hit.param]: 1 });
          return ok({ skill: hit.label, totalPlayers: found.total, players: found.players });
        }
        const ai = findIn(AI_STYLES, q);
        if (ai) {
          const found = await playersBy({ [ai.param]: 1 });
          return ok({ aiPlayingStyle: ai.label, totalPlayers: found.total, players: found.players });
        }
        return err('skill tidak ditemukan: ' + q + ', lihat: node scrape.js skill list');
      } catch (e) { return err(e.message); }
    }
  },

  style: {
    sampleInput: 'Fox in the Box',
    run: async (input) => {
      const q = String(input || 'list').trim();
      try {
        if (q.toLowerCase() === 'list') {
          return ok({
            playingStyles: STYLES.map((s) => s.label),
            defensiveStyles: STYLES2.map((s) => s.label),
            cardTypes: CARD_TYPES
          });
        }
        const hit = findIn(STYLES, q);
        if (hit) {
          const found = await playersBy({ 'playing_style[0]': hit.id });
          return ok({ playingStyle: hit.label, totalPlayers: found.total, players: found.players });
        }
        const hit2 = findIn(STYLES2, q);
        if (hit2) {
          const found = await playersBy({ 'playing_style_2[0]': hit2.id });
          return ok({ defensiveStyle: hit2.label, totalPlayers: found.total, players: found.players });
        }
        return err('style tidak ditemukan: ' + q + ', lihat: node scrape.js style list');
      } catch (e) { return err(e.message); }
    }
  },

  updates: {
    sampleInput: 'latest',
    run: async (input, flags = {}) => {
      const q = String(input || 'latest').trim();
      try {
        const $ = await getHtml('/efootball/updates/');
        const versions = $('.update-release-card').map((_, el) => ({
          version: $(el).find('h2,h3').first().text().trim().replace(/^Version\s*/i, ''),
          categories: $(el).find('a[href*="/updates/"]').map((__, a) => ({
            name: $(a).text().trim().replace(/\s+/g, ' '),
            url: new URL($(a).attr('href'), BASE).toString()
          })).get()
        })).get().filter((v) => v.version);
        if (!versions.length) return err('updates: hasil kosong');
        if (q.toLowerCase() === 'latest' || q.toLowerCase() === 'list') {
          return ok({ total: versions.length, versions: versions.slice(0, 10) });
        }
        const parts = q.split(/\s+/);
        const version = parts[0].replace(/^v/i, '');
        const category = (parts[1] || 'new').toLowerCase();
        if (!['new', 'modified', 'removed', 'transfers'].includes(category)) {
          return err('kategori: new, modified, removed, transfers');
        }
        const page = Math.max(1, num(flags.page) || 1);
        const $u = await getHtml('/efootball/updates/' + version + '/' + category, { page });
        const players = $u('.player-results-table tbody tr').map((_, el) => {
          const cells = $u(el).find('td').map((__, c) => $u(c).text().trim()).get();
          const href = $u(el).find('a').first().attr('href') || '';
          return {
            position: cells[0] || '',
            name: cells[1] || '',
            club: cells[2] || '',
            nationality: cells[3] || '',
            overall: num(cells[4]),
            url: href ? new URL(href, BASE).toString() : ''
          };
        }).get().filter((p) => p.name);
        if (!players.length) return err('updates ' + version + ' ' + category + ': hasil kosong');
        const meta = $u('.update-detail-meta').text().replace(/\s+/g, ' ').trim();
        return ok({ version, category, page, meta, total: players.length, players });
      } catch (e) { return err(e.message); }
    }
  },

  authentic: {
    sampleInput: 'Haaland',
    run: async (input) => {
      const q = String(input || '').trim();
      if (!q) return err('isi nama pemain, contoh: node scrape.js authentic Haaland');
      try {
        if (/^https?:\/\//.test(q) || q.startsWith('/efootball/authentic/')) {
          return ok(await detailOf(q));
        }
        const $ = await getHtml('/efootball/authentic/players/', { name: q });
        const players = $('.efootball-result-card').map((_, el) => cardOf($, el)).get()
          .filter((p) => p.name && p.url);
        if (!players.length) return err('pemain authentic tidak ditemukan: ' + q);
        const detail = await detailOf(new URL(players[0].url).pathname);
        return ok({ query: q, total: players.length, players, detail });
      } catch (e) { return err(e.message); }
    }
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
    console.log(' node scrape.js search <nama> [--pos CF --club "AC Milan" --type epic --skill "Blitz Curler"]');
    console.log(' node scrape.js detail <nama/link pemain>');
    console.log(' node scrape.js latest <latest/trending>');
    console.log(' node scrape.js random');
    console.log(' node scrape.js packs <latest/nama pack>');
    console.log(' node scrape.js manager <nama/top>');
    console.log(' node scrape.js compare "<pemain> vs <pemain>"');
    console.log(' node scrape.js top <posisi>');
    console.log(' node scrape.js club <nama club>');
    console.log(' node scrape.js nationality <negara/list>');
    console.log(' node scrape.js league <nama liga/list>');
    console.log(' node scrape.js skill <nama skill/list>');
    console.log(' node scrape.js style <playing style/list>');
    console.log(' node scrape.js updates <latest/"6.2.0 new">');
    console.log(' node scrape.js authentic <nama pemain>');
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

      if (!r || r.ok !== true) {
        throw new Error('butuh ' + n + ': ' + ((r && r.data && r.data.message) || 'gagal'));
      }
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
    data: {
      message: 'Action tidak dikenal: ' + argv[0] + '. Pilihan: ' + Object.keys(actions).join(', ')
    }
  });
}

if (require.main === module) main();
