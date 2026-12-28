# Hooks and re-hooks

From 56 education shorts by five channels, 29 December 2026. One person coded them from captions, and views mix Instagram and YouTube, so these are hints, not proof.

**Strong and weak shorts have almost the same story shape.** So keep our beats, and spend the effort on the subject and the first line.

## Which opening to use

| Opening | Strong / weak | Use it when |
|---|---|---|
| **A lived moment:** "The train stopped at the outer signal." | 5 / 5. On Few Shot: 5 of 6 hits, 3 of 6 weak | Viewers have been there. **Our first choice** |
| **A clash:** two true things that disagree | 5 / 7 | There is a real contradiction. Not enough alone |
| **A big fact** | 4 / 1 | The subject is already famous |
| **A plain question:** "Why do you need a VPN?" | 5 / 11 | People already ask it. Otherwise avoid |
| **An interviewer asks** | 1 / 3 | Job seekers only |

## Where the beats fell in the strong ones

| Beat | Share of the video | In 60 s |
|---|---|---|
| Question | 4% | 2 s |
| First real answer | 11% | 6 s |
| First "but" | 29% | 18 s |
| Full answer | 84% | 50 s |

This fits the [retention plan](./RETENTION-PLAN.md).

## Re-hooks

Use one where an answer has just landed. Never two in a row.

- "That's only half of it."
- "But then this should fail. It doesn't."
- "So who is still holding it?"
- "Now try the same thing here."
- "One thing still doesn't fit."
- "So what really ran out?"
- "Looks finished. It isn't."
- "Here is where it breaks."

## Files series: first line and turn

Scores are `hook_lint` (finish check wants 85) and `hookscore` (wants 65). They catch weak wording; they do not predict views.

| # | First line | Turn | Scores |
|---|---|---|---|
| 1 MOVE | Move fifty gigs on the same drive: one second. Copy it: minutes. | But move it to a USB drive, and it's slow again. Why? | 69 / 49 |
| 2 DELETE | Your disk is full. You delete a 50 GB file. Still full. | The name is gone. So who is still holding the file? | 70 / 84 |
| 3 MOUNT | You plug in a USB drive. Linux shows no new letter. Where is it? | Your photos never moved to this disk. So why are they in its folder? | 57 / 61 |
| 4 PROC | This file is 0 bytes. Open it, and text pours out. | Open it again: the numbers changed. Nobody saved it. So who is writing? | 70 / 51 |
| 5 INODE | 100 GB free. You save one tiny note. Linux says: disk full. | Even an empty file is refused. So what ran out, if not space? | 73 / 84 |

Say these limits in the voice, on screen or in the caption:

- **2:** only while a program still has the file open. Another hard link also keeps the data. Check with `lsof +L1`.
- **3:** some systems mount the drive by themselves, some do not. Check with `findmnt`.
- **4:** use `/proc/uptime`, because it changes. Not every `/proc` file shows 0 bytes.
- **5:** true for ext4 and others with a fixed number of inodes. Check with `df -i`.

## Storytelling principles (one creator's advice, not measured)

From "Short-Form Storytelling Principles", an excerpt from a paid course by Kallaway (Short Form Academy, shared on Drive, April 2026). It is one person's view, so we use it as a checklist and test it on our own graphs.

- **Contrast drives curiosity.** Our common belief first ("Copying takes the same time as moving"), then the real answer. The bigger the gap, the more people stay.
- **Signal value within about 5 seconds.** Say early that the answer is coming, even if the full answer waits. This is why the first line matters more than the first picture.
- **Value density.** Cut every sentence the viewer does not need. A tangent that does not move the idea is dead time.
- **Clarity.** Use short sentences and plain words. Define each term once, in simple words. Say the key point twice: first in the term, then as a plain picture or example. Use active voice.
- **Anticipation.** End each part with something they want to see next, such as a surprise or a hidden cost.
- **Rhythm.** Mix short and medium sentences, mostly short. Long run-ons lose the listener.
- **Energy.** The voice has to sound like the subject matters. Use the calm delivery in [VOICE.md](../../VOICE.md), and keep it lively.

Where it differs from our plan: our plan gives the first real answer at 7 to 17 s. The "5 second" rule says to signal the value before 5 s, so the first line should promise the answer.
