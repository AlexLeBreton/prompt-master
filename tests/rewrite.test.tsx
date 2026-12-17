import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'prompt-master',
  surface: 'desktop',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 10 }, view: {},
  },
} as const

test('the button rewrites the draft, and Undo puts it back', async ($, on) => {
  let box = 'fix my login bug its broken'
  const asked: string[] = []
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('prompt.fill', (_, e) => {
    box = e.text
    return { isFilled: true, text: e.text, cursor: e.text.length }
  })
  on('model.complete', (_, e) => {
    asked.push(e.prompt)
    return { value: { isAnswered: true, text: 'Find and fix the bug that breaks login.', model: 'x',
      usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } } as never
  })
  on('ui.toast', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))

  const ui = await $.ui.mount(BAND as never)
  await ui.press({ key: 'prompt-master' })
  expect(asked[0]).toContain('fix my login bug its broken')
  expect(box).toBe('Find and fix the bug that breaks login.')

  await ui.press({ key: 'prompt-master-undo' })
  expect(box).toBe('fix my login bug its broken')
  await ui.unmount()
})

test('an empty box is left alone', async ($, on) => {
  let called = false
  on('prompt.read', () => ({ value: { text: '  ', cursor: 0 } }))
  on('model.complete', () => { called = true; return { value: { isAnswered: false, reason: 'empty-reply', usage: {} } } as never })
  on('ui.toast', () => ({ value: undefined }))
  const ui = await $.ui.mount(BAND as never)
  await ui.press({ key: 'prompt-master' })
  expect(called).toBe(false)
  await ui.unmount()
})

test('/prompt-master with text rewrites that text and shows it', async ($, on) => {
  on('command.register', () => ({ value: { command: 'prompt-master' } }))
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'no-surface' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.fill', () => ({ isFilled: false, text: '', cursor: 0, refusal: 'no_composer' }) as never)
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Write a polite email.', model: 'x',
    usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } }) as never)
  on('ui.toast', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true } as never)
  const out = await $.command.run({ command: 'prompt-master', args: 'email landlord heater broke' } as never)
  expect(JSON.stringify(out)).toContain('Write a polite email.')
})

test('/prompt master with a space also rewrites the text after it', async ($, on) => {
  const asked: string[] = []
  on('command.register', (_, e) => ({ value: { command: (e as any).name } }) as never)
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'no-surface' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.fill', () => ({ isFilled: false, text: '', cursor: 0, refusal: 'no_composer' }) as never)
  on('model.complete', (_, e) => {
    asked.push(e.prompt)
    return { value: { isAnswered: true, text: 'Write a polite email.', model: 'x',
      usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } } as never
  })
  on('ui.toast', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true } as never)
  const out = await $.command.run({ command: 'prompt', args: 'master email landlord heater broke' } as never)
  expect(JSON.stringify(out)).toContain('Write a polite email.')
  expect(asked[0]).toContain('<rough_prompt>\nemail landlord heater broke\n</rough_prompt>')
})
