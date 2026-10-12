import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

// Placeholder: a /mod-template command that toasts once per session.
// Replace it with the mod's own hooks.

const greeted = atom({ plugin: 'mod-template', key: 'greeted' } as const, false)

// Helpers that take $ must be top-level functions: `claude plugin validate`
// reads this file's source to learn what the mod hooks and calls.
async function greet($: EngineInterface) {
  if (await read($, greeted)) {
    return
  }
  $.ui.toast('mod-template is loaded.')
  await update($, greeted, () => true)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'mod-template', description: 'TODO: what the command does' })
    return next(e)
  })

  on('command.run', { command: 'mod-template' }, async $ => {
    await greet($)
    return { text: 'mod-template ran.' }
  })
}
