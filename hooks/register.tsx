import { atom, read, update } from 'claude-code'
import type { Register, ThemeColors, ThemeSetArgs } from 'claude-code'

import type { Done } from '../types'

import { makeColors } from './make-colors.js'

// Teal Reader: a calm teal theme for long sessions, Arabic included.
// It has a light half and a dark half, and follows the mode the app shows:
// with the app's appearance set to match the system, it switches with Windows.
//
// Light: off-white surfaces over a gentle gradient, deep teal accents.
//   page #edf3f1   cards #f4f8f7 / #fafcfb   text #1c2b2a   muted #56686a
// Dark: teal-tinted near-black, bright teal accents.
//   page #111819   cards #141c1d / #172021   text #e6edec   muted #93a5a4
//
// Style colors below are palette names (such as `border` or `text-accent`), so
// each one takes its light or dark value with the mode. Raw hex in `style`
// would stay the same in both modes.
//
// Links and inline code: this build's theme API has no token or style part for
// either, so they keep the app's own colors (links follow the accent).
const made = makeColors({
  label: 'Teal Reader',
  roles: {
    accent: '#0f766e', // deep teal; the design system keeps the hue and tunes lightness
    pro: '#6d5bd0', // soft violet, for code literals
    success: '#2f855a', // calm green
    warning: '#b7791f', // warm amber
    danger: '#c53030', // muted red
  },
  light: {
    gray: {
      // In light mode the page is the darkest surface and cards sit lighter on it.
      anchors: {
        'surface-0': '#edf3f1',
        'surface-1': '#f4f8f7',
        'surface-2': '#fafcfb',
        'surface-3': '#fafcfb',
        'text-primary': '#1c2b2a',
        'text-secondary': '#3d4f4d',
        'text-muted': '#56686a',
      },
    },
  },
  dark: {
    // Brighter role colors read better on the dark page.
    roles: {
      accent: '#4fd1c5',
      pro: '#8fa8ff',
      success: '#4ade80',
      warning: '#f5b84a',
      danger: '#f87171',
    },
    gray: {
      anchors: {
        'surface-0': '#111819',
        'surface-1': '#141c1d',
        'surface-2': '#172021',
        'surface-3': '#1a2425',
        'text-primary': '#e6edec',
        'text-secondary': '#bccbc9',
        'text-muted': '#93a5a4',
      },
    },
  },
})
const { problems } = made

// The four message colors, one pair per mode. makeColors doesn't take them,
// so they are added to each mode's inputs here; the style names them below.
const theme: ThemeColors = {
  ...made.theme,
  inputs: {
    light: {
      ...made.theme.inputs.light,
      'bg-user-message': '#d8efea',
      'text-user-message': '#0f2e2b',
      'bg-assistant-message': '#fbfdfc',
      'text-assistant-message': '#1c2b2a',
    },
    dark: {
      ...made.theme.inputs.dark,
      'bg-user-message': '#17403d',
      'text-user-message': '#f1fbf9',
      'bg-assistant-message': '#182223',
      'text-assistant-message': '#e6edec',
    },
  },
}

// What the design system says about this palette, for the tests to check.
export const paletteProblems: readonly string[] = problems
export const themeColors: ThemeColors = theme

// A soft shadow that works on both: black at low opacity.
const SHADOW = '#00000022'

// One call carries the whole look: colors, background, message styling and sound.
// No letterSpacing and no italic: both break or blur joined Arabic letters.
// No overrideColorScheme, so the app's own mode (and Windows', when it follows it) decides.
const LOOK: ThemeSetArgs = {
  colors: theme,
  // A soft gradient across the page and card greys, light or dark with the mode.
  backdrop: { gradient: { stops: ['surface-0', 'surface-1', 'surface-0'], angle: 160 } },
  style: {
    Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
    Heading: { color: 'text-accent', fontSize: 17, fontWeight: 'semibold' },
    // Your messages: a teal bubble, tail corner at bottom right.
    UserMessage: {
      color: 'text-user-message',
      backgroundColor: 'bg-user-message',
      borderColor: 'border',
      borderWidth: 1,
      radius: [16, 16, 4, 16],
      padding: 10,
      shadow: { y: 2, blur: 8, color: SHADOW },
    },
    // Claude's replies: a card, tail corner at bottom left.
    AssistantMessage: {
      color: 'text-assistant-message',
      backgroundColor: 'bg-assistant-message',
      borderColor: 'border',
      borderWidth: 1,
      radius: [16, 16, 16, 4],
      padding: 14,
      shadow: { y: 2, blur: 10, color: SHADOW },
    },
    // Tool rows: slim and quiet.
    ToolUse: {
      color: 'text-secondary',
      backgroundColor: 'surface-1',
      borderColor: 'border',
      borderWidth: 1,
      radius: 8,
      padding: 6,
    },
  },
  // A soft three-note chime the app plays by itself when Claude finishes a turn.
  // It plays once the speaker button in the session's title bar is turned on.
  sound: {
    cues: {
      done: {
        layers: [{ wave: 'bell', notes: ['E5', 'G5', 'C6'], step: 0.09, gain: 0.35 }],
        reverb: 0.25,
      },
    },
  },
}

// Show only the folder's name, e.g. "📁 Claude-Projects".
function folderLabel(path: string): string {
  const parts = path.split(/[\\/]+/).filter(part => part.length > 0)

  return `📁 ${parts[parts.length - 1] ?? path}`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      const set = await $.theme.set(LOOK)

      if (!set.isDrawn) {
        $.ui.log(`teal-reader: theme not drawn here (${set.reason})`, { to: 'debug' })
      }
    } catch (error) {
      // A value out of range: say so instead of setting a partial look.
      $.ui.toast(`teal-reader: ${String(error)}`)
    }
    $.ui.status(folderLabel(await $.session.root()))

    return next(e)
  })

  // Track the current task: how many tools it used.
  on('prompt.submit', ($, e, next) => {
    tools = 0

    return next(e)
  }).catch(($, e, next) => next(e)) // never block a prompt or tool over a counter

  on('tool.call', ($, e, next) => {
    tools += 1

    return next(e)
  }).catch(($, e, next) => next(e)) // never block a prompt or tool over a counter

  // A task finished: refresh the status line, and celebrate if real work was done.
  on('turn.complete', async ($, e, next) => {
    if (e.agentId !== undefined) {
      return next(e)
    }
    $.ui.status(folderLabel(await $.session.root()))

    // Only a finished answer that used at least one tool counts as a task,
    // so a quick chat reply stays quiet.
    if (e.reason === 'answer' && tools > 0) {
      const seconds = Math.max(1, Math.round(e.durationMs / 1000))
      // Output tokens only: what Claude wrote in this task.
      const tokens = e.usage === undefined ? null : e.usage.output_tokens
      const id = ++celebrations
      await update($, done, () => ({ id, seconds, tools, tokens }))
      $.ui.toast(`✅ Task complete in ${formatTime(seconds)}`)

      // The mod's own chime, played with the banner. Not awaited, so the turn
      // never waits on it; a surface that can't play it is noted in the debug log.
      $.audio.play({ asset: 'sounds/done.wav' }).catch(error => {
        $.ui.log(`teal-reader: chime not played (${String(error)})`, { to: 'debug' })
      })

      // Hide the banner after a few seconds, unless a newer one replaced it.
      $.clock.after(BANNER_MS, () => {
        void update($, done, current => (current?.id === id ? null : current))
      })
    }

    return next(e)
  })

  // The banner above the message box.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const shown = await read($, done)

    if (shown === null || e.props.hasSurvey) {
      return next(e)
    }

    const line = bannerLine(shown)

    // The terminal and editors draw no vector art: a plain colored line there.
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      const { Box, Text } = $.ui.resolve(e)

      return (
        <Box>
          <Text color="yellow">✔ {line}</Text>
        </Box>
      )
    }

    const { Box, Svg } = $.ui.resolve(e)

    return (
      // Centered across the band.
      <Box width="100%" flexDirection="row" justifyContent="center">
        <Svg source={bannerSvg(line)} alt={`✔ ${line}`} width={BANNER_W} height={56} isInteractive />
      </Box>
    )
  })
}

// ---------------------------------------------------------------------------
// Celebration banner

// Kept in step with the exit animation, which ends at 5.8s.
const BANNER_MS = 6000
const BANNER_W = 420

const done = atom({ plugin: 'teal-reader', key: 'done' } as const, null)

let tools = 0
let celebrations = 0

function formatTime(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`
  }

  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

function formatTokens(tokens: number): string {
  if (tokens < 1000) {
    return `${tokens}`
  }
  if (tokens < 1_000_000) {
    return `${(tokens / 1000).toFixed(tokens < 10_000 ? 1 : 0)}k`
  }

  return `${(tokens / 1_000_000).toFixed(1)}M`
}

// "Task complete · 12s · 2 tools · 1.2k output tokens"
function bannerLine(shown: Done): string {
  const parts = [
    'Task complete',
    formatTime(shown.seconds),
    `${shown.tools} ${shown.tools === 1 ? 'tool' : 'tools'}`,
  ]

  // A banner stored by an earlier version has no token count.
  if (typeof shown.tokens === 'number') {
    parts.push(`${formatTokens(shown.tokens)} output tokens`)
  }

  return parts.join(' · ')
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// Confetti in violet, teal and blue: it pops against the warm pill and shows on the light band.
const CONFETTI = [
  { x: 120, c: '#8b5cf6', d: 0 },
  { x: 170, c: '#0f766e', d: 0.15 },
  { x: 220, c: '#3b82f6', d: 0.3 },
  { x: 300, c: '#8b5cf6', d: 0.1 },
  { x: 350, c: '#0f766e', d: 0.25 },
  { x: 395, c: '#3b82f6', d: 0.4 },
]
  .map(
    ({ x, c, d }) =>
      `<circle class="dot" cx="${x}" cy="44" r="3" fill="${c}" style="animation-delay:${d}s"/>`,
  )
  .join('')

// A warm amber-to-coral pill, unlike the teal chat bubbles: it slides up into view,
// a check mark draws itself, confetti rises once, and it slides back down and fades
// just before BANNER_MS removes it.
// Each moving part also has a resting state, so reduced motion still reads well.
function bannerSvg(line: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BANNER_W} 56" width="${BANNER_W}" height="56">
<defs>
<linearGradient id="warm" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#fcd34d"/>
<stop offset="1" stop-color="#fb923c"/>
</linearGradient>
</defs>
<style>
.card { animation: rise 0.5s ease-out both, leave 0.5s 5.3s ease-in forwards; }
.tick { stroke-dasharray: 20; animation: draw 0.35s 0.5s ease-out both; }
.label { animation: fade 0.5s 0.4s ease-out both; }
.dot { opacity: 0; animation: pop 1.4s ease-out both; }
@keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes leave { from { opacity: 1; transform: none; } to { opacity: 0; transform: translateY(12px); } }
@keyframes draw { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes pop { 0% { opacity: 0; transform: translateY(0); } 30% { opacity: 1; } 100% { opacity: 0; transform: translateY(-34px); } }
</style>
<g class="card">
<rect x="1" y="4" width="${BANNER_W - 2}" height="48" rx="24" fill="url(#warm)"/>
<circle cx="28" cy="28" r="14" fill="#2a1606"/>
<path class="tick" d="M21.5 28.5 L26 33 L34 24" fill="none" stroke="#fde68a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
<text class="label" x="52" y="33" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="14" font-weight="600" fill="#2a1606">${escapeXml(line)}</text>
</g>
${CONFETTI}
</svg>`
}
