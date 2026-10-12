import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'
import type { Attempt, Drill, Stats } from '../types'

const PANE = 'typing-drill'
const TOOL = 'mcp__typing-drill__queue_snippets'
const LIFETIME_KEY = 'lifetime'
const MAX_QUEUE = 12
const MAX_LINES = 20

const FRESH: Attempt = { line: 0, typed: '', mistakes: 0, chars: 0, startedAt: null }
const ZERO: Stats = { drills: 0, chars: 0, mistakes: 0, ms: 0 }

const queue = atom({ plugin: 'typing-drill', key: 'queue' } as const, [])
const attempt = atom({ plugin: 'typing-drill', key: 'attempt' } as const, FRESH)
const session = atom({ plugin: 'typing-drill', key: 'session' } as const, ZERO)
const lifetime = atom({ plugin: 'typing-drill', key: 'lifetime' } as const, ZERO)
const notice = atom({ plugin: 'typing-drill', key: 'notice' } as const, null)

const DESCRIPTION = `Queue snippets of code you just wrote as typing exercises for the user, who types them in a side pane while you keep working. This helps them follow what you are building and practise the language.

Call it whenever you finish writing a meaningful piece of a feature, library or non-trivial change the user asked you to implement, so they can type while you continue. Skip it for trivial edits, renames, config, lockfiles, generated code and test-only changes.

Pick 1-3 of the most instructive snippets: the core algorithm, an idiomatic use of a language feature, a key API call or type definition. Each snippet must be copied verbatim from the file you wrote, 3-${MAX_LINES} lines, indentation kept, and must not contain secrets. Do not wait for or mention the user's typing; carry on with the task.`

const INPUT_SCHEMA = {
  type: 'object',
  properties: {
    snippets: {
      type: 'array',
      minItems: 1,
      maxItems: 3,
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'A few words naming what the snippet does.' },
          why: {
            type: 'string',
            description: 'One sentence on what is worth noticing while typing it (a language feature, a pattern, an API).',
          },
          file: { type: 'string', description: 'Path of the file the snippet is from, relative to the working directory.' },
          code: { type: 'string', description: `The snippet, verbatim from the file, 3-${MAX_LINES} lines.` },
        },
        required: ['title', 'why', 'file', 'code'],
      },
    },
  },
  required: ['snippets'],
}

type Snippet = { title: string; why: string; file: string; code: string }

// Whitespace differences (indentation, line endings) do not make a snippet
// "not in the file"; anything else does.
const squash = (text: string) => text.replace(/\s+/g, ' ').trim()

// The lines the person types: trailing whitespace dropped, blank lines out,
// and the snippet's common indentation removed so it starts at column 0.
function linesOf(code: string): string[] {
  const lines = code
    .replace(/\t/g, '  ')
    .split(/\r?\n/)
    .map(line => line.trimEnd())
    .filter(line => line !== '')
  const indent = Math.min(...lines.map(line => line.length - line.trimStart().length))
  return lines.map(line => line.slice(indent))
}

const indentOf = (line: string) => line.slice(0, line.length - line.trimStart().length)

// Characters typed wrong: positions that differ, plus any length difference.
function mistakesIn(typed: string, target: string): number {
  let count = Math.abs(typed.length - target.length)
  for (let i = 0; i < Math.min(typed.length, target.length); i++) {
    if (typed[i] !== target[i]) count++
  }
  return count
}

const wpmOf = (stats: Stats) =>
  stats.ms === 0 ? 0 : Math.round(stats.chars / 5 / (stats.ms / 60000))

const accuracyOf = (stats: Stats) =>
  stats.chars === 0
    ? 100
    : Math.max(0, Math.round(100 * (1 - stats.mistakes / (stats.chars + stats.mistakes))))

const add = (a: Stats, b: Stats): Stats => ({
  drills: a.drills + b.drills,
  chars: a.chars + b.chars,
  mistakes: a.mistakes + b.mistakes,
  ms: a.ms + b.ms,
})

async function queueSnippets($: EngineInterface, snippets: Snippet[]) {
  const accepted: Drill[] = []
  const refused: string[] = []
  const now = await $.clock.now()
  for (const [index, snippet] of snippets.entries()) {
    const lines = linesOf(snippet.code)
    if (lines.length === 0 || lines.length > MAX_LINES) {
      refused.push(`"${snippet.title}": has ${lines.length} non-blank lines; send 3-${MAX_LINES}`)
      continue
    }
    const file = await $.fs.read(snippet.file).catch(() => null)
    if (typeof file !== 'string' || !squash(file).includes(squash(snippet.code))) {
      refused.push(`"${snippet.title}": not found verbatim in ${snippet.file}`)
      continue
    }
    accepted.push({ id: `${now}-${index}`, title: snippet.title, why: snippet.why, file: snippet.file, lines })
  }
  if (accepted.length > 0) {
    await update($, queue, list => [...list, ...accepted].slice(-MAX_QUEUE))
    await update($, notice, () => null)
    const opened = await $.ui.open({ id: PANE, title: 'Typing drill' })
    if (!opened.isPlaced) {
      $.ui.toast(`Typing drill: ${accepted.length} new snippet(s). Run /typing to practise.`)
    }
  }
  const parts = [`Queued ${accepted.length} snippet(s) for the user to type.`]
  if (refused.length > 0) {
    parts.push(`Not queued: ${refused.join('; ')}.`)
  }
  parts.push('Continue with the task; do not wait for the user.')
  return parts.join(' ')
}

async function finishDrill($: EngineInterface, done: Attempt, skipped: boolean) {
  const now = await $.clock.now()
  const result: Stats = {
    drills: skipped ? 0 : 1,
    chars: done.chars,
    mistakes: done.mistakes,
    ms: done.startedAt === null ? 0 : now - done.startedAt,
  }
  await update($, queue, list => list.slice(1))
  await update($, attempt, () => FRESH)
  if (skipped) {
    await update($, notice, () => 'Skipped.')
    return
  }
  await update($, session, total => add(total, result))
  const saved = (await $.store.get(LIFETIME_KEY)) as Stats | undefined
  const total = add(saved ?? ZERO, result)
  await $.store.set(LIFETIME_KEY, total)
  await update($, lifetime, () => total)
  await update($, notice, () => `Done: ${wpmOf(result)} wpm, ${accuracyOf(result)}% accuracy.`)
}

async function submitLine($: EngineInterface, value: string) {
  const [drill] = await read($, queue)
  if (drill === undefined) {
    return
  }
  const current = await read($, attempt)
  const target = drill.lines[current.line] ?? ''
  const expected = target.trimStart()
  const typed = value.trimStart()
  const now = await $.clock.now()
  const startedAt = current.startedAt ?? now
  if (typed !== expected) {
    await update($, attempt, a => ({ ...a, typed, startedAt, mistakes: a.mistakes + mistakesIn(typed, expected) }))
    await update($, notice, () => 'Not quite: fix the red characters and press Enter again.')
    return
  }
  const next: Attempt = { ...current, startedAt, typed: '', line: current.line + 1, chars: current.chars + expected.length + 1 }
  await update($, notice, () => null)
  if (next.line >= drill.lines.length) {
    await finishDrill($, next, false)
  } else {
    await update($, attempt, () => next)
  }
}

async function typeInto($: EngineInterface, value: string) {
  const now = await $.clock.now()
  await update($, attempt, a => ({ ...a, typed: value.trimStart(), startedAt: a.startedAt ?? now }))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const saved = (await $.store.get(LIFETIME_KEY)) as Stats | undefined
    await update($, lifetime, () => saved ?? ZERO)
    await $.tool.register({ name: 'queue_snippets', description: DESCRIPTION, inputSchema: INPUT_SCHEMA, isDeferred: false })
    await $.command.register({ name: 'typing', description: 'Open the typing drill pane', immediate: true })
    return next(e)
  })

  on('command.run', { command: 'typing' }, async $ => {
    await $.ui.open({ id: PANE, title: 'Typing drill', focus: true, closeOnEscape: true })
    const waiting = (await read($, queue)).length
    return { text: waiting === 0 ? 'Typing drill opened. No snippets queued yet.' : `Typing drill opened: ${waiting} snippet(s) queued.` }
  })

  on('tool.call', { tool: TOOL }, async ($, e) => {
    const snippets = (e as unknown as { snippets?: Snippet[] }).snippets ?? []
    return { result: await queueSnippets($, snippets) }
  }).catch(() => ({ result: 'The typing drill could not queue these snippets. Continue with the task.' }))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    // The mobile app draws no text field, so there is nothing to type into.
    if (e.surface === 'mobile') {
      const { Text } = $.ui.resolve(e)
      return <Text dimColor>Typing drills need a keyboard: open this session in the terminal or desktop app.</Text>
    }
    const { Box, Button, Input, Text } = $.ui.resolve(e)
    const [drill, ...rest] = await read($, queue)
    const current = await read($, attempt)
    const mine = await read($, session)
    const ever = await read($, lifetime)
    const message = await read($, notice)
    const footer = (
      <Text dimColor>
        Session: {mine.drills} drills, {wpmOf(mine)} wpm, {accuracyOf(mine)}% · All time: {ever.drills} drills, {wpmOf(ever)} wpm
      </Text>
    )
    if (drill === undefined) {
      return (
        <Box flexDirection="column">
          {message !== null && <Text color="success">{message}</Text>}
          <Text dimColor>No snippets queued. When Claude implements something, the interesting parts show up here to type.</Text>
          {footer}
        </Box>
      )
    }
    const room = Math.max(3, (e.viewport?.rows ?? 24) - 8)
    const first = Math.max(0, Math.min(current.line - Math.floor(room / 2), drill.lines.length - room))
    const shown = drill.lines.slice(first, first + room)
    const target = (drill.lines[current.line] ?? '').trimStart()
    return (
      <Box flexDirection="column">
        <Text bold>
          {drill.title} <Text dimColor>· {drill.file} · line {current.line + 1}/{drill.lines.length}{rest.length > 0 ? ` · ${rest.length} more queued` : ''}</Text>
        </Text>
        <Text italic dimColor>{drill.why}</Text>
        <Box flexDirection="column" marginY={1}>
          {shown.map((line, offset) => {
            const index = first + offset
            if (index < current.line) {
              return <Text key={`l${index}`} color="success">{line}</Text>
            }
            if (index > current.line) {
              return <Text key={`l${index}`} dimColor>{line}</Text>
            }
            const typed = current.typed
            const chars = target.split('').map((char, i) =>
              i >= typed.length ? (
                <Text key={`c${i}`}>{char}</Text>
              ) : typed[i] === char ? (
                <Text key={`c${i}`} color="success">{char}</Text>
              ) : (
                <Text key={`c${i}`} backgroundColor="error">{char === ' ' ? '·' : char}</Text>
              ),
            )
            const extra = typed.length > target.length ? typed.slice(target.length) : ''
            return (
              <Text key={`l${index}`} bold>
                {indentOf(line)}
                {chars}
                {extra !== '' && <Text backgroundColor="error">{extra}</Text>}
              </Text>
            )
          })}
        </Box>
        <Input
          key={`drill-${drill.id}-${current.line}`}
          label="› "
          placeholder="type the bold line, then Enter (indentation is optional)"
          submitLabel="next line"
          autoFocus
          onInput={(value: string) => typeInto($, value)}
          onSubmit={(value: string) => submitLine($, value)}
        />
        <Box gap={2}>
          {message !== null && <Text color="warning">{message}</Text>}
          <Button key="skip" label="Skip snippet" onPress={() => finishDrill($, current, true)} />
        </Box>
        {footer}
      </Box>
    )
  })
}
