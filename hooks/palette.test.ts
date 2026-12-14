import { expect, test } from 'claude-code/testing'

import { checkColors } from './make-colors.js'
import { paletteProblems, themeColors } from './register'

test('Desktop will paint the palette in both modes', () => {
  const blocking = paletteProblems.filter(line => line.startsWith("Desktop won't paint"))

  expect(blocking).toEqual([])
})

test('the message colors added per mode are names the app knows', () => {
  const names = ['bg-user-message', 'text-user-message', 'bg-assistant-message', 'text-assistant-message']
  const flagged = checkColors(themeColors).filter(line => names.some(name => line.includes(name)))

  expect(flagged).toEqual([])
})
