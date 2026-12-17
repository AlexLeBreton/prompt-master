import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { PromptMasterOriginal } from '../types'

const busy = atom({ plugin: 'prompt-master', key: 'busy' } as const, false)
// The draft as it was before the last rewrite, for Undo.
const original = atom({ plugin: 'prompt-master', key: 'original' } as const, null as PromptMasterOriginal)

const SYSTEM = `You are Prompt Master. You rewrite a person's rough prompt to an AI assistant into a better one.

Rules:
- Keep the person's intent, facts, names, code, paths and constraints exactly. Never invent requirements, data or context they did not give.
- Make the goal explicit up front, then add the context, constraints and the desired output (format, length, scope) that the draft implies.
- Fix spelling and grammar; remove filler and ambiguity; split run-on asks into a short ordered list when there are several.
- Where something essential is missing, leave a short bracketed placeholder like [which file?] instead of guessing.
- Keep it as short as it can be while complete. Write in the person's own voice (first person) and language.
- Output ONLY the rewritten prompt text: no preamble, no quotes, no explanation.`

type Dollar = EngineInterface

async function rewrite($: Dollar, given?: string): Promise<string> {
  if (await read($, busy)) return 'Prompt Master is already working.'
  const text = given?.trim() ? given : (await $.prompt.read()).text
  const draft = text.trim()
  if (!draft) {
    $.ui.toast('Prompt Master: type a rough prompt first')
    return 'Nothing to rewrite. Type /prompt-master followed by your rough prompt.'
  }

  await update($, busy, () => true)
  $.ui.status('✨ Prompt Master: rewriting…')
  try {
    const answer = await $.model.complete({
      model: 'sonnet',
      system: SYSTEM,
      prompt: `Rewrite this rough prompt:\n\n<rough_prompt>\n${draft}\n</rough_prompt>`,
      maxTokens: 2048,
      timeoutMs: 60_000,
    })
    if (!answer.isAnswered || !answer.text?.trim()) {
      $.ui.toast(`Prompt Master couldn't rewrite it (${answer.isAnswered ? 'empty reply' : answer.reason})`)
      return 'Rewrite failed; your draft is unchanged.'
    }
    const better = answer.text.trim()
    if (given?.trim()) {
      // Typed after the command: show the rewrite, and try to put it in the box.
      const put = await $.prompt.fill({ text: better, mode: 'replace' }).catch(() => undefined)
      return put?.isFilled
        ? `✨ Rewritten prompt (also placed in your message box):\n\n${better}`
        : `✨ Rewritten prompt — copy it and send it:\n\n${better}`
    }
    const filled = await $.prompt.fill({ text: better, mode: 'replace' })
    if (!filled.isFilled) {
      $.ui.toast('Prompt Master: could not put the rewrite in the prompt box')
      return `Rewritten prompt:\n\n${better}`
    }
    await update($, original, () => text)
    $.ui.toast('✨ Prompt rewritten. Review it, then send.')
    return 'Prompt rewritten in the prompt box.'
  } catch {
    $.ui.toast('Prompt Master: the rewrite request was refused')
    return 'Rewrite failed; your draft is unchanged.'
  } finally {
    await update($, busy, () => false)
    $.ui.status(undefined)
  }
}

async function undo($: Dollar) {
  const before = await read($, original)
  if (before === null) return
  await $.prompt.fill({ text: before, mode: 'replace' })
  await update($, original, () => null)
}

const PANE = 'prompt-master'

// Other spellings people type. '/prompt master <text>' reaches us as the
// command 'prompt' with args 'master <text>', so that word is stripped.
const ALIASES = ['prompt', 'promptmaster'] as const

function stripAliasWord(args: string | undefined): string {
  return (args ?? '').replace(/^\s*[-_]?master\b[\s:,-]*/i, '')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-master',
      description: 'Rewrite a rough prompt into a better one: /prompt-master <your rough prompt>',
      argumentHint: '<your rough prompt>',
    })
    for (const name of ALIASES) {
      // An alias another plugin already owns is skipped; /prompt-master still works.
      await $.command
        .register({
          name,
          description: 'Same as /prompt-master: rewrite a rough prompt into a better one',
          argumentHint: '<your rough prompt>',
        })
        .catch(() => undefined)
    }
    await $.ui.open({ id: PANE, title: '✨ Prompt Master' }).catch(() => undefined)
    return next(e)
  })

  on('command.run', { command: 'prompt-master' }, async ($, e) => ({ text: await rewrite($, e.args) }))
  for (const command of ALIASES) {
    on('command.run', { command }, async ($, e) => ({ text: await rewrite($, stripAliasWord(e.args)) }))
  }

  // Once the person sends, the Undo is no longer meaningful.
  on('prompt.submit', async ($, e, next) => {
    await update($, original, () => null).catch(() => undefined)
    return next(e)
  })

  // Desktop: a chip in the space beside the message box.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.props.isWorking || e.props.maxColumns < 20) return next(e)
    const table = $.ui.resolve(e)
    if (!('Client' in table)) return next(e)
    const { Client } = table
    const isBusy = await read($, busy)
    return <Client key="pm-chip" module="./pm-chip.tsx" props={{ busy: isBusy }} />
  })

  on('ui.message', { module: 'hooks/pm-chip.tsx' }, async ($, e) => {
    if (!(await read($, busy))) void rewrite($)
    return {}
  })

  // A panel beside the chat, where the app draws mod panes.
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const isBusy = await read($, busy)
    const canUndo = (await read($, original)) !== null
    return (
      <Box flexDirection="column" gap={1}>
        <Text dimColor>Type a rough prompt in the message box (don't send it), then:</Text>
        <Box gap={1}>
          <Button
            key="pane-rewrite"
            label={isBusy ? '✨ Rewriting…' : '✨ Rewrite my prompt'}
            onPress={async () => {
              if (!isBusy) await rewrite($)
            }}
          />
          {canUndo ? <Button key="pane-undo" label="Undo" onPress={() => undo($)} /> : null}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || e.props.isWorking) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const isBusy = await read($, busy)
    const canUndo = (await read($, original)) !== null

    return (
      <Box gap={1}>
        <Button
          key="prompt-master"
          label={isBusy ? '✨ Rewriting…' : '✨ Prompt Master'}
          hotkey="p"
          onPress={async () => {
            if (!isBusy) await rewrite($)
          }}
        />
        {canUndo ? <Button key="prompt-master-undo" label="Undo" onPress={() => undo($)} /> : null}
        {isBusy ? <Text dimColor>polishing your draft…</Text> : null}
      </Box>
    )
  })
}
