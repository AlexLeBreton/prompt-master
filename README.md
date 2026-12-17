# Prompt Master

Rewrites a rough prompt into a clearer, more complete one before you send it. It keeps your intent, names, code and constraints, adds the structure the request implies, and leaves short `[bracketed]` placeholders where something important is missing, instead of guessing.

There are two pieces, because Claude's apps load different kinds of add-ons:

| Where you use Claude | What to install | How you call it |
| --- | --- | --- |
| Claude Code (terminal, or the Code tab of the desktop app) | The **plugin** | `/prompt-master …`, `/prompt master …`, `/promptmaster …`, or the ✨ button |
| Claude app chat (iPhone, Android, desktop chat, claude.ai) | The **skill** | `/prompt-master …` or `prompt master …`, or just ask to "polish this prompt" |

## Use

Type the command, then your rough prompt, e.g.

```
/prompt-master make me a email to my landlord about the heater its broke again
```

The reply is the rewritten prompt. Copy it, fill in any brackets, and send it.

In Claude Code, `/prompt master` (with a space) and `/promptmaster` work too. The plugin also adds them as `/prompt` and `/promptmaster` commands; if another plugin already uses one of those names, only that alias is skipped and `/prompt-master` still works.

**Claude Code desktop button:** type a rough prompt in the message box without sending it, then click **✨ Prompt Master**: the chip beside the message box in the desktop app's Code tab, the row above the prompt box, or the Prompt Master panel. Your draft is replaced with the rewrite. **Undo** brings your draft back until you send.

Each rewrite is one model call billed to your Claude usage.

## Install

### Claude Code (terminal or desktop Code tab)

At the prompt of a Claude Code session:

```
/plugin install prompt-master --marketplace AlexLeBreton/prompt-master
```

Answer `y` to add the marketplace, then choose **user scope** so it is available in all your projects. From a shell instead:

```
claude plugin install prompt-master --marketplace AlexLeBreton/prompt-master
```

Start a new session afterwards so the commands load.

### Claude app on phone, desktop chat and claude.ai

1. Download [`claude-ai-skill/prompt-master/SKILL.md`](claude-ai-skill/prompt-master/SKILL.md), put it in a folder named `prompt-master`, and zip that folder.
2. On claude.ai or in the desktop app, check that **Settings → Capabilities → Code execution and file creation** (called **Create and edit files** in newer layouts) is on. Skills need it.
3. Click **Plugins** in the sidebar (or go to [claude.ai/plugins](https://claude.ai/plugins)), click **Add**, choose **Upload plugin**, and pick the zip. If your sidebar still shows **Customize**, go to **Customize → Skills**, click **+**, then **Create skill → Upload a skill**.
4. In any chat, on any device, type `/prompt-master` or `prompt master` followed by your rough prompt.

Upload it from the web or desktop app; it then shows up on your phone too. Anthropic's current steps are in [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude).
