export type Drill = {
  id: string
  title: string
  why: string
  file: string
  lines: string[]
}

export type Attempt = {
  line: number
  typed: string
  mistakes: number
  chars: number
  startedAt: number | null
}

export type Stats = {
  drills: number
  chars: number
  mistakes: number
  ms: number
}

declare module 'claude-code' {
  interface PluginState {
    'typing-drill': {
      queue: Drill[]
      attempt: Attempt
      session: Stats
      lifetime: Stats
      notice: string | null
    }
  }
}
