# Reusable prompt: viral reel

Copy the block, fill in the first five lines, and paste it in chat. Leave a line as `choose` if you want the agent to decide.

```text
TOPIC: <app, tool or idea, with a link or folder>
VIEWER: <who has this problem>
PAIN: <the moment it goes wrong for them, or "choose">
KEYWORD: <one short word for the comment, or "choose">
HIDE THE NAME: <yes for a mystery app, or no>
MAIN REFERENCE: <a number from viral-studio/reference-videos/internet/README.md, or "choose">

Make a viral Instagram reel for @thelinuxdev from the topic above.

Read first, and follow them:
- videos/viral-studio/README.md
- videos/viral-studio/1-hooks/HOW-WE-BUILD-HOOKS.md
- videos/viral-studio/2-story/viral-app-reel-playbook.md
- videos/viral-studio/4-motion-and-sound/render-learnings.md
- videos/VOICE.md
- videos/viral-studio/reference-videos/internet/README.md, then the .md note of the main reference

0. REFERENCE
Do not invent the structure from zero. Keep the main reference's opening shape, beat order and ending. Borrow one or two parts from other references. Add one new idea of our own. Write MAIN REFERENCE, KEPT FROM IT, BORROWED and OUR NEW IDEA at the top of REEL-SCRIPT.md. If the reference and the story plan below disagree, follow the reference, but keep the facts, the honest catch and the approval stop. Never reuse another creator's clips, words, drawings, voice or music.

1. FACTS
Check every claim on the official site or repo today. List claim, source and status. Drop anything you cannot confirm. Include the honest catch: price, hardware, or what must stay on.

2. HOOK
Write 5 hooks that open on a failure the viewer has lived. Each has 5 to 12 words, one number or name, and one strong verb. No greeting, logo or "in this video". Score them with hookscore.py and hook_lint.py. Pick one and say why. Frame 0 must show the problem with the sound off.

3. STORY, 40 to 50 seconds
Give a table: time, job, voice line, what is on screen, sound.
- 0 to 3 s: the failure, already happening
- 3 to 6 s: make it worse
- By 8 s: show that a way out exists
- Before the middle: the biggest picture change
- Every 3 to 7 s: a re-hook, meaning a new question, catch, proof or surprise, with a new picture, colour or sound at the same moment
- Never close one question without opening the next
- Near the end: the honest catch, then one open question
- Last 6 to 8 s: comment the keyword, send it to one kind of friend, follow
Use short, simple words, with one idea per line. Do not reuse hooks or re-hook lines from earlier reels.

Story test. All must be yes:
- Would this really happen to the viewer?
- Does each line cause the next one?
- If the name is shown: is the product named, explained and proven by about 15 s?
- Do its features fix the same problem as the hook?
- After one watch, could a stranger say what it does?

STOP here. Show me the facts, hooks, story test and the full voice script, and wait for my OK.

4. ANIMATION
- Follow the main reference's type of picture and pace, with our own drawings and colours. Do not repeat the last reel's colours or objects.
- Carry one main object through the whole video.
- Objects do what the voice says: break, fly, lock, scramble, connect.
- Start each move on the spoken word. Change something every 2 to 4 seconds.
- Change the background colour with the story. No plain black.
- Show real screens as proof. If the name is hidden, cover it in every frame.
- Keep text inside x 65 to 1015 and y 270 to 1250, two lines at most.

5. BUILD
Work in videos/viral/<slug>/scripts/. Start from the engine in videos/viral/prism-download-manager/scripts/, and do not change the original. Make the voice, align the words, then build the scenes. Look at 3 frames of every scene before the full render. Save as a new version, and never overwrite a video I have seen.

6. SOUND
Voice en-US-AndrewNeural at +0%, with the hook at +6%. Keep music 12 to 15 dB under the voice, and drop it out at the bad moment. Tie each effect to a word. Final mix: -14 LUFS.

7. POST PACK
Cover, caption, pinned comment, alt text, up to 5 hashtags, and one DM with the name, links and safe steps. Run caption_lint.py --strict.

8. CHECK
Run video_tool.py check, and look at one frame per second. Tell me what passed, what failed and what you did not test. Do not promise views.
```

## After posting

Paste this at 24 hours, 72 hours and 7 days, with a screenshot of the retention graph from the phone app:

```text
Here are the numbers for <reel>: skip rate, average watch time, sends, saves, follows.
Find each drop in the graph and name the line and picture at that second. Say what probably caused it, and give one change for the next reel. Add the numbers to the results table in videos/viral-studio/2-story/viral-app-reel-playbook.md. Never guess a missing number.
```
