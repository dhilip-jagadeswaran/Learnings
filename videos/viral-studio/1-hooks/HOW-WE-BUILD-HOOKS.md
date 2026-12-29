# How we build hooks

## The first 3 seconds

1. **Pick one pain or wrong belief** the viewer already has.
2. **Say it in under 10 words**, with one strong verb and one exact thing (a number, a name).
3. **Show it happening in frame 0.** It must make sense with the sound off.
4. **Make it worse, or promise the way out,** in the next line.
5. **Write 3 versions** of different kinds, score them, then choose by ear.

Run this from the `Learning` folder:

```bash
python3 videos/.agents/skills/reel-hook-lab/scripts/hookscore.py --hook "YOUR HOOK"
```

The score catches weak wording. It cannot predict views. The creator decides.

`hook_lint` wants 85, but the Prism hook, our best reel so far, scores 83. If a clear, natural line lands just under, keep it and say so. Never bend the words to reach a number. A high score does not prove the story makes sense either: OpenCode V4 passed, and the creator still did not believe it.

## Our two reference hooks

| | Prism | Linux No USB |
|---|---|---|
| Line | Your download just died, at 99%! | Stop, you don't need USB for Linux! |
| Kind | A failure you have lived | A belief that is wrong |
| Opening picture | Progress bar near the end, then red | A LINUX block crushes a USB stick |
| Next line | Now it starts again, from zero. | A free Windows app installs it, with one smart trick. |
| Question left open | What fixes this? | What is the trick? |

## Re-hooks: keep them watching

Add a new reason to stay every 3 to 7 seconds. Change the picture, colour or sound at the same moment.

| Job | Prism | Linux No USB |
|---|---|---|
| The catch | But after 30 days, you have to pay. | Normally, the Linux installer is on a USB stick. |
| The reveal | Now look at this. | Now, the trick. |
| The proof | This is the real app. | Restart your PC, and Linux setup starts. |
| The bonus | But here's the best part. | Don't like it? Press Undo. |
| The open question | But what's the app called? | none |

## Never

- Open with a greeting, a logo or "in this video".
- Reuse a winning hook word for word, or copy its look.
- Promise something the video or the DM does not give.
