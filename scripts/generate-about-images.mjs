import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const envFile = readFileSync(join(root, '.env.local'), 'utf8')
const key = envFile.match(/^GEMINI_API_KEY=(.+)$/m)?.[1]?.trim()
if (!key) throw new Error('GEMINI_API_KEY is missing from .env.local')

const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash-image'
const outDir = join(root, 'src', 'assets', 'about')
mkdirSync(outDir, { recursive: true })

const STYLE =
  'Editorial, cinematic, minimal. Colour palette strictly deep ink #1C1217, maroon #5A0030 and warm pearl #F4EFE7, nothing else bright. Soft directional light, generous negative space. No text, no letters, no logos, no people, no faces.'

const SCENES = {
  'who-we-are':
    'A single empty armchair in a dim room, angled toward a tall window, a warm pearl light falling across its seat and leaving a faint maroon glow on the floor. The room feels just left by someone who matters. Presence without a person.',
  proof:
    'A glass-walled model apartment at dusk, its front door left open, warm pearl light spilling out onto a pathway of footprints leading toward the door. Visitors have arrived; the proof is in the steps.',
  'why-different':
    'Two contrasting objects side by side: on the left, a heap of unopened grey envelopes and printed monthly reports on ink; on the right, a single seedling pushing up through a crack in a pearl concrete floor, catching one beam of light. Noise versus growth.',
  founder:
    'A wooden table in an empty room with two chairs facing each other across it, one chair pulled out and warmly lit, the other in shadow. The table holds one small object of tea or a notebook. A conversation about to start, on both sides of the table.',
  vision:
    'A winding path of pale stones climbing a gentle hill toward a rising pearl sun, maroon haze along the horizon, each stone lit a little brighter than the last. A long road taken with intention.',
  values:
    'A clear glass vessel of still water on a deep ink surface, a single drop of maroon ink falling into it and blooming slowly, catching soft light through the glass. Transparency made visible: nothing hidden, everything seen.',
}

const generate = async (name, scene) => {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${scene} ${STYLE}` }] }],
      generationConfig: { responseModalities: ['IMAGE'] },
    }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(`${response.status} ${data?.error?.message ?? 'request failed'}`)
  }

  const part = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data)
  const inline = part?.inlineData ?? part?.inline_data
  if (!inline) throw new Error('no image in response')

  const ext = inline.mimeType?.includes('jpeg') ? 'jpg' : 'png'
  const file = join(outDir, `${name}.${ext}`)
  writeFileSync(file, Buffer.from(inline.data, 'base64'))
  return file
}

for (const [name, scene] of Object.entries(SCENES)) {
  try {
    const file = await generate(name, scene)
    console.log(`ok   ${name} -> ${file}`)
  } catch (error) {
    console.log(`fail ${name}: ${error.message}`)
  }
}
