/**
ᘎ 𝗡𝗮𝗺𝗲 : iHDStats WA HD Video Compressor
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://ihdstats(.)com
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
✎ 𝗖𝗮𝗿𝗮 𝗣𝗮𝗸𝗮𝗶 :
npm i axios cheerio
node scrape.js presets
node scrape.js info ./video.mp4
node scrape.js compress ./video.mp4
node scrape.js compress ./video.mp4 --preset 1080p
node scrape.js compress https://files.catbox.moe/contoh.mp4 --preset jj540p
**/

const axios = require('axios');
const fs = require('fs');
const path = require('path');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';
const BASE = 'https://ihdstats.com';

const PRESETS = {
  '720p': {
    label: '720p HD',
    shortSide: 720,
    maxrateK: 1850,
    crf: '22',
    gop: 45
  },
  'jj540p': {
    label: '540p JJ',
    shortSide: 540,
    maxrateK: 1550,
    crf: '22',
    gop: 30
  },
  '1080p': {
    label: '1080p Lite',
    shortSide: 1080,
    maxrateK: 2150,
    crf: '23',
    gop: 45
  }
};

const ok = (data) => ({ ok: true, status: 200, creator, source, data });
const err = (message) => ({
  ok: false,
  status: 500,
  creator,
  source,
  data: { message: String(message) }
});
const clean = (text) => String(text || '').trim();

const runCommand = (command, args) => {
  const childProcess = require('child_process');
  return new Promise((resolve, reject) => {
    const child = childProcess.spawn(command, args);
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else {
        reject(
          new Error(
            command +
              ' gagal: ' +
              clean(stderr.split('\n').filter(Boolean).pop())
          )
        );
      }
    });
  });
};

const probe = async (file) => {
  const result = await runCommand('ffprobe', [
    '-v',
    'error',
    '-show_streams',
    '-show_format',
    '-of',
    'json',
    file
  ]);
  const data = JSON.parse(result.stdout);
  const video =
    (data.streams || []).find((stream) => stream.codec_type === 'video') ||
    {};
  const audio =
    (data.streams || []).find((stream) => stream.codec_type === 'audio') ||
    {};
  const duration = Number(data.format.duration || video.duration || 0);
  const size = Number(data.format.size || fs.statSync(file).size);
  return {
    file,
    size,
    sizeMB: Number((size / 1024 / 1024).toFixed(2)),
    duration: Number(duration.toFixed(2)),
    width: Number(video.width || 0),
    height: Number(video.height || 0),
    videoCodec: video.codec_name || '',
    audioCodec: audio.codec_name || '',
    bitrateKbps:
      duration > 0 ? Math.round((size * 8) / duration / 1000) : 0
  };
};

const prepareInput = async (input) => {
  const value = clean(input);
  if (!value) throw new Error('Isi path file atau URL video');
  if (!/^https?:\/\//i.test(value)) {
    if (!fs.existsSync(value)) {
      throw new Error('File tidak ditemukan: ' + value);
    }
    return { file: value, temporary: false };
  }
  const response = await axios.get(value, {
    responseType: 'arraybuffer',
    timeout: 60000,
    maxContentLength: 200 * 1024 * 1024,
    validateStatus: () => true
  });
  if (response.status !== 200) {
    throw new Error('Gagal unduh video: HTTP ' + response.status);
  }
  const file = path.join(
    process.cwd(),
    'ihdstats-input-' + Date.now() + '.mp4'
  );
  fs.writeFileSync(file, Buffer.from(response.data));
  return { file, temporary: true };
};

const makePlan = (info, presetName) => {
  const preset = PRESETS[presetName] || PRESETS['720p'];
  const width = info.width || 720;
  const height = info.height || 1280;
  const shortSide = Math.min(width, height);
  let outW = width;
  let outH = height;
  if (shortSide > preset.shortSide) {
    const ratio = preset.shortSide / shortSide;
    outW = Math.max(2, Math.round((width * ratio) / 2) * 2);
    outH = Math.max(2, Math.round((height * ratio) / 2) * 2);
  } else {
    outW = Math.max(2, Math.floor(outW / 2) * 2);
    outH = Math.max(2, Math.floor(outH / 2) * 2);
  }
  const audioKbps =
    info.bitrateKbps > 0 && info.bitrateKbps < 850 ? 96 : 128;
  const safeOrigVideoKbps =
    info.bitrateKbps > 0
      ? Math.max(240, Math.round((info.bitrateKbps - audioKbps) * 0.9))
      : preset.maxrateK;
  const maxVideoKbps = Math.min(safeOrigVideoKbps, preset.maxrateK);
  return {
    preset,
    outW,
    outH,
    audioKbps,
    maxVideoKbps,
    bufsizeKbps: maxVideoKbps * 2
  };
};

const actions = {
  presets: {
    sampleInput: '',
    run: async () => {
      return ok({
        base: BASE,
        total: Object.keys(PRESETS).length,
        presets: Object.keys(PRESETS).map((name) => ({
          name,
          label: PRESETS[name].label,
          shortSide: PRESETS[name].shortSide,
          maxrateKbps: PRESETS[name].maxrateK,
          crf: Number(PRESETS[name].crf),
          gop: PRESETS[name].gop
        }))
      });
    }
  },

  info: {
    sampleInput: './video.mp4',
    run: async (input) => {
      const prepared = await prepareInput(input);
      try {
        return ok(await probe(prepared.file));
      } finally {
        if (prepared.temporary) fs.unlinkSync(prepared.file);
      }
    }
  },

  compress: {
    sampleInput: './video.mp4',
    run: async (input, flags) => {
      const presetName = clean(flags && flags.preset) || '720p';
      if (!PRESETS[presetName]) {
        return err(
          'Preset tidak dikenal: ' +
            presetName +
            '. Pilihan: ' +
            Object.keys(PRESETS).join(', ')
        );
      }
      const prepared = await prepareInput(input);
      try {
        const before = await probe(prepared.file);
        if (!before.width || !before.height) {
          return err('File input bukan video yang valid');
        }
        const plan = makePlan(before, presetName);
        const output = path.join(
          path.dirname(path.resolve(prepared.file)),
          path.basename(prepared.file, path.extname(prepared.file)) +
            '_HD_' +
            presetName +
            '.mp4'
        );
        const args = [
          '-err_detect',
          'ignore_err',
          '-i',
          prepared.file
        ];
        const durationCap = Number(flags && flags.duration);
        if (durationCap > 0) args.push('-t', String(durationCap));
        args.push(
          '-map',
          '0:v:0',
          '-map',
          '0:a:0?',
          '-vf',
          'scale=' +
            plan.outW +
            ':' +
            plan.outH +
            ':flags=lanczos,format=yuv420p',
          '-r',
          '30',
          '-c:v',
          'libx264',
          '-preset',
          clean(flags && flags.x264) || 'veryfast',
          '-crf',
          plan.preset.crf,
          '-maxrate',
          plan.maxVideoKbps + 'k',
          '-bufsize',
          plan.bufsizeKbps + 'k',
          '-g',
          String(plan.preset.gop),
          '-profile:v',
          'high',
          '-level',
          '4.0',
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-b:a',
          plan.audioKbps + 'k',
          '-ar',
          '44100',
          '-ac',
          '2',
          '-max_muxing_queue_size',
          '1024',
          '-movflags',
          '+faststart',
          '-y',
          output
        );
        await runCommand('ffmpeg', args);
        const after = await probe(output);
        const savedPercent =
          before.size > 0
            ? Math.max(
                0,
                Math.round((1 - after.size / before.size) * 100)
              )
            : 0;
        return ok({
          preset: presetName,
          label: plan.preset.label,
          output,
          before,
          after,
          savedPercent
        });
      } finally {
        if (prepared.temporary && fs.existsSync(prepared.file)) {
          fs.unlinkSync(prepared.file);
        }
      }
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
      const arg = arr[i];
      if (arg.startsWith('--')) {
        const key = arg.slice(2);
        const next = arr[i + 1];
        if (next !== undefined && !next.startsWith('--')) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      } else {
        pos.push(arg);
      }
    }
    return { flags, pos };
  };

  const fail = (error) => ({
    ok: false,
    status: 500,
    creator,
    source,
    data: { message: String((error && error.message) || error) }
  });

  const getSample = async (name, cache) => {
    const action = actions[name];
    if (typeof action.sampleInput !== 'function') {
      return action.sampleInput;
    }
    for (const need of action.needs || []) {
      if (!cache[need]) {
        cache[need] = await actions[need]
          .run(await getSample(need, cache), {})
          .catch(fail);
      }
    }
    return action.sampleInput(cache);
  };

  const actionName =
    argv[0] && !argv[0].startsWith('--') ? argv[0] : null;
  const rest = actionName ? argv.slice(1) : argv;
  const { flags, pos } = parseFlags(rest);

  (async () => {
    if (actionName && actions[actionName]) {
      const input = pos.length
        ? pos.join(' ')
        : await getSample(actionName, {}).catch(() => '');
      const result = await actions[actionName]
        .run(input, flags)
        .catch(fail);
      console.log(JSON.stringify(result, null, 2));
    } else if (!actionName) {
      const cache = {};
      let allOk = true;

      for (const name of Object.keys(actions)) {
        if (!cache[name]) {
          try {
            const input = await getSample(name, cache);
            cache[name] = await actions[name].run(input, {});
          } catch (error) {
            cache[name] = fail(error);
          }
        }
      }

      const data = {};
      for (const name of Object.keys(actions)) {
        const result = cache[name];
        if (!result || result.ok !== true) {
          allOk = false;
          data[name] = {
            message:
              (result && result.data && result.data.message) || 'gagal'
          };
        } else {
          data[name] = result.data;
        }
      }

      const allowEmpty = Object.keys(actions).filter(
        (name) => actions[name].allowEmpty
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
                actionName +
                '. Pilihan: ' +
                Object.keys(actions).join(', ')
            }
          },
          null,
          2
        )
      );
    }
  })();
}
