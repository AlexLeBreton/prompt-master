export type PromptMasterBusy = boolean
export type PromptMasterOriginal = string | null

declare module 'claude-code' {
  interface PluginState {
    'prompt-master': { busy: PromptMasterBusy; original: PromptMasterOriginal }
  }
}
