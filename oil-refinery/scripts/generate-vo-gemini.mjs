import * as fs from 'node:fs';
import * as path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {GoogleGenAI} from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const rawVal = trimmed.slice(eqIdx + 1).trim();
    const val = rawVal.replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(projectRoot, '.env'));
loadEnvFile(path.resolve(projectRoot, '..', '.env'));

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
if (!apiKey) {
  console.error(
    'ERROR: GEMINI_API_KEY is not set. Add GEMINI_API_KEY=... to oil-refinery/.env and re-run: npm run generate:vo',
  );
  process.exit(1);
}

const VOICE = process.env.GEMINI_TTS_VOICE || 'Puck';
const MODEL = 'gemini-3.8-flash-tts';

const VO_LINES = [
  {
    file: 'vo-1.wav',
    maxDurSec: 3.85,
    style:
      'energetic, punchy engineering short-form narrator, curious hook delivery, brisk pace',
    text: 'How does an oil refinery turn black crude into five fuels—at two hundred fifty-six liters a second?',
  },
  {
    file: 'vo-2.wav',
    maxDurSec: 2.95,
    style:
      'dramatic, crisp engineering narrator, slowing down slightly with suspense',
    text: "Let's brake a thousand times slower and slice open the steel.",
  },
  {
    file: 'vo-3.wav',
    maxDurSec: 4.9,
    style: 'clear, engaging engineering explainer narrator, steady brisk pace',
    text: 'Crude oil is a tangled mix of molecules. A heavy pump drives it straight toward the furnace.',
  },
  {
    file: 'vo-4.wav',
    maxDurSec: 5.15,
    style:
      'intense, vivid engineering narrator emphasizing heat and power, brisk pace',
    text: 'Inside a four-hundred-degree furnace, roaring burners superheat the pipe—flashing dark liquid into boiling vapor.',
  },
  {
    file: 'vo-5.wav',
    maxDurSec: 5.95,
    style:
      'clear, curious engineering narrator explaining a clever mechanism, brisk pace',
    text: 'That vapor rises up a cooling tower. Bubble-cap trays trap heavy liquids low, while lighter vapors climb higher.',
  },
  {
    file: 'vo-6.wav',
    maxDurSec: 5.55,
    style:
      'rhythmic, crisp engineering narrator listing five outputs cleanly, brisk pace',
    text: 'Each height taps off a fuel: asphalt at the bottom, diesel, jet fuel, gasoline, and gas out the top.',
  },
  {
    file: 'vo-7.wav',
    maxDurSec: 3.8,
    style:
      'building excitement and momentum, energetic engineering narrator, fast pace',
    text: 'Now put it all together—and ramp back up to full speed!',
  },
  {
    file: 'vo-8.wav',
    maxDurSec: 2.7,
    style: 'confident, punchy finale payoff and call to action, brisk pace',
    text: 'Two hundred fifty-six liters every second. Follow for more!',
  },
];

function getWavDurationSec(wavPath) {
  const out = execFileSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      wavPath,
    ],
    {encoding: 'utf8'},
  );
  return parseFloat(out.trim());
}

function fitWavToSceneWindow(wavPath, maxDurSec) {
  const trimmedPath = `${wavPath}.trim.wav`;
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    wavPath,
    '-af',
    'silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,areverse',
    trimmedPath,
  ]);
  const dur = getWavDurationSec(trimmedPath);
  if (dur > maxDurSec) {
    const tempo = Math.min(1.35, (dur / maxDurSec) * 1.03);
    const fittedPath = `${wavPath}.fit.wav`;
    execFileSync('ffmpeg', [
      '-y',
      '-loglevel',
      'error',
      '-i',
      trimmedPath,
      '-af',
      `atempo=${tempo.toFixed(3)}`,
      fittedPath,
    ]);
    fs.renameSync(fittedPath, wavPath);
    fs.unlinkSync(trimmedPath);
  } else {
    fs.renameSync(trimmedPath, wavPath);
  }
}

async function main() {
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: {apiVersion: 'v1beta'},
  });

  const outDir = path.join(projectRoot, 'public', 'audio');
  fs.mkdirSync(outDir, {recursive: true});

  console.log(`Generating ${VO_LINES.length} VO clips with ${MODEL} (voice: ${VOICE})...`);

  for (const item of VO_LINES) {
    const outPath = path.join(outDir, item.file);
    console.log(`  -> ${item.file}: "${item.text}"`);
    const interaction = await client.interactions.create({
      model: MODEL,
      input: [
        {
          type: 'user_input',
          content: [
            {
              type: 'text',
              text: item.text,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: item.style,
                },
              ],
            },
          ],
        },
      ],
      response_format: {type: 'audio'},
      generation_config: {
        speech_config: [{voice: VOICE}],
      },
      store: false,
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      throw new Error(`No audio returned for ${item.file}`);
    }
    fs.writeFileSync(outPath, Buffer.from(audioData, 'base64'));
    fitWavToSceneWindow(outPath, item.maxDurSec);
    console.log(`     saved ${outPath}`);
  }

  fs.writeFileSync(
    path.join(outDir, 'vo-source.json'),
    JSON.stringify({provider: 'gemini-3.8-flash-tts', voice: VOICE, updatedAt: new Date().toISOString()}, null, 2),
  );
  console.log('All Gemini 3.8 TTS voice-over clips generated successfully!');
}

main().catch((err) => {
  console.error('Gemini TTS generation failed:', err);
  process.exit(1);
});
