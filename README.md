# Prompt Master

Rewrites a rough prompt into a clearer, more complete one before you send it. It keeps your intent, names, code and constraints, adds the structure the request implies, and leaves short `[bracketed]` placeholders where something important is missing, instead of guessing.

## Use

- **Anywhere:** type `/prompt-master` followed by your rough prompt, e.g.
  `/prompt-master make me a email to my landlord about the heater its broke again`
  The reply is the rewritten prompt. Copy it, fill in any brackets, and send it.
- **Claude Code on your own computer:** type a rough prompt in the message box without sending it, then click the **✨ Prompt Master** button: the chip beside the message box in the desktop app's Code tab, the row above the prompt box, or the Prompt Master panel. Your draft is replaced with the rewrite. **Undo** brings your draft back until you send.

Each rewrite is one model call billed to your Claude usage.

## Install

At the prompt of a Claude Code session:

```
/plugin install prompt-master --marketplace AlexLeBreton/prompt-master
```

Answer `y` to add the marketplace, then choose a scope (user scope makes it available in all your projects).

From a shell:

```
claude plugin install prompt-master --marketplace AlexLeBreton/prompt-master
```
