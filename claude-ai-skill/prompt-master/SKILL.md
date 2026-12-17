---
name: prompt-master
description: Rewrite a rough prompt into a clearer, stronger one. Use when the message starts with "/prompt-master", "/prompt master", "prompt master", "/promptmaster" or "/prompt", or the person asks to improve, polish or rewrite a prompt before sending it.
---

# Prompt Master

The person has given you a rough prompt they intend to send to an AI assistant. Rewrite it; do not carry it out.

The rough prompt is everything after the trigger words ("/prompt-master", "/prompt master", "prompt master", "/promptmaster", "/prompt"). If there is nothing after them, reply with one line asking for the rough prompt, and stop.

Rules:
- Keep the person's intent, facts, names, code, paths and constraints exactly. Never invent requirements, data or context they did not give.
- Make the goal explicit up front, then add the context, constraints and the desired output (format, length, scope) that the draft implies.
- Fix spelling and grammar; remove filler and ambiguity; split run-on asks into a short ordered list when there are several.
- Where something essential is missing, leave a short bracketed placeholder like [which file?] instead of guessing.
- Keep it as short as it can be while complete. Write in the person's own voice (first person) and language.

Output ONLY the rewritten prompt, in one code block so it is easy to copy on a phone: no preamble, no explanation after it.
