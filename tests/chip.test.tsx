import { expect, test } from 'claude-code/testing'

test('the chip beside the message box rewrites the draft on desktop', async ($, on) => {
  let box = 'fix my heater email'
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('prompt.fill', (_, e) => { box = e.text; return { isFilled: true, text: e.text, cursor: e.text.length } })
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Better prompt.', model: 'x',
    usage: { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } }) as never)
  on('ui.toast', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))

  const ui = await $.ui.mount({ plugin: 'prompt-master', surface: 'desktop', component: 'BesidePrompt',
    props: { maxColumns: 60, floatRows: 5, floatColumns: 80, isWorking: false, view: {} } } as never)
  expect(await ui.find({ type: 'Client', key: 'pm-chip' } as never)).toBeDefined()
  await (ui as any).pointer({ type: 'down', x: 2, y: 1, button: 'left' })
  await (ui as any).pointer({ type: 'up', x: 2, y: 1, button: 'left' })
  for (let i = 0; i < 20 && box !== 'Better prompt.'; i++) await new Promise(r => (globalThis as any).setTimeout(r, 10))
  expect(box).toBe('Better prompt.')
  await ui.unmount()
})
