/** The last finished task, shown as a short celebration banner. */
export type Done = {
  id: number
  seconds: number
  tools: number
  /** Output tokens the turn reported; null when it reported none. */
  tokens: number | null
}

declare module 'claude-code' {
  interface PluginState {
    'teal-reader': { done: Done | null }
  }
}
