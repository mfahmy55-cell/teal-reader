import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const BAND = {
  plugin: 'teal-reader',
  component: 'AbovePrompt',
  // Only the props the banner reads; the rest of the band's props don't matter here.
  props: { hasSurvey: false, isCollapsed: false, isWorking: false } as never,
} as const

const USAGE = {
  input_tokens: 1_200,
  output_tokens: 900,
  cache_read_input_tokens: 15_000,
  cache_creation_input_tokens: 1_300,
  model: 'claude-opus-5-5',
}

const TURN = { answer: 'done', durationMs: 12_400, isAborted: false, turnId: 't1', reason: 'answer', usage: USAGE } as const

// The engine beneath the mod, as far as these tests need it.
function engine(on: On) {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.root', () => ({ value: '/home/me/my-project' }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('tool.call', () => ({ result: {} }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('audio.play', () => ({ value: undefined }))
}

test('a finished task shows the animated banner on desktop', async ($, on) => {
  engine(on)
  await $.prompt.submit({ text: 'rename the sheets' } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.tool.call({ tool: 'Bash', command: 'ls -la' })
  await $.turn.complete(TURN)

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const banner = await ui.find({ type: 'Svg' })

  expect(banner?.props.alt).toBe('✔ Task complete · 12s · 2 tools · 900 output tokens')
  await ui.unmount()
})

test('the terminal gets a plain line instead', async ($, on) => {
  engine(on)
  await $.prompt.submit({ text: 'rename the sheets' } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete(TURN)

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })

  expect((await ui.find({ type: 'Text' }))?.text).toBe('✔ Task complete · 12s · 1 tool · 900 output tokens')
  await ui.unmount()
})

test('a plain chat reply with no tools stays quiet', async ($, on) => {
  engine(on)
  await $.prompt.submit({ text: 'hello' } as never)
  await $.turn.complete(TURN)

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect(await ui.find({ type: 'Svg' })).toBeUndefined()
  await ui.unmount()
})

test('a turn with no usage leaves the token count out', async ($, on) => {
  engine(on)
  await $.prompt.submit({ text: 'rename the sheets' } as never)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete({ ...TURN, usage: undefined })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })

  expect((await ui.find({ type: 'Text' }))?.text).toBe('✔ Task complete · 12s · 1 tool')
  await ui.unmount()
})
