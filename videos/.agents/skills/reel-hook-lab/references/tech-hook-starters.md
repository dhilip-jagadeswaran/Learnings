# Tech hook starters

Fill-in starts for Linux, C, Git, AI, networking and tool reels. Sorted from the 50-hook carousel by
@shubhek.gupta (https://www.instagram.com/p/DgfT80qINXr/); `#` is the number in that post. The post shows
no retention data, so these are starting points, not proven winners.

## Use these first

| # | Pattern | Tech example | Formula in `hooks.json` |
|---|---|---|---|
| 12 | Stop doing [habit] | Stop pasting Linux commands you don't understand. | 2 Negative Command |
| 16 | You don't need [thing] to [result] | You don't need the cloud to run AI. | 20 Permission |
| 32, 34 | Save this / do this before you [action] | Save this before you force push in Git again. | 30 Before You Do It |
| 5 | The real reason [thing] isn't working | The real reason your C program crashes. | 31 Real Reason |
| 49 | You're one [thing] away from [result] | You're one command away from finding any Linux file. | 32 One Step Away |
| 44 | What would happen if [scenario] | What happens if you delete the Linux kernel? | 16 Verbatim Question |
| 38 | [N] free tools | 7 free Linux apps that replace paid ones. | 11 Numbered |
| 9, 41 | Most people get [topic] wrong | Most people get chmod 777 completely wrong. | 7 Wrong Way, Right Way |
| 42 | If you're a [audience] | If you use Docker, stop running it as root. | 10 If This, Then Watch |
| 45, 47, 50 | Stuck on [problem]? | Stuck in Vim? Don't close the terminal. Press Escape. | 10 If This, Then Watch |
| 10 | The step everyone skips | Everyone skips this step before installing Linux: backup. | 7 Wrong Way, Right Way |
| 13, 15, 20 | [Popular thing] is wrong or old | chmod 777 is not a fix. It's a security hole. | 22 Contrarian Flip |

## Use only when it really happened

2, 3, 6, 8, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 33, 37: "I tested", "I tried for 30 days", "cost me",
"took me 2 years", "my client", "I was wrong about". The channel is faceless, so show the proof on screen.

## Rewrite before use

- 1, 4, 19, 43, 48 (nobody talks about this, they don't show you, a secret): name the exact thing instead.
- 7 (wait until number 3), 14 (I'll get hate), 46 (this is your sign): fit any channel; skip.
- 11, 18 (unpopular opinion, hot take): cut the label and say the opinion.
- 17, 30, 35, 36, 39, 40: name the advice, problem or command, and use a time like "5-minute" only if measured.

## Starts by topic

| Topic | Hook |
|---|---|
| Linux | You don't need a new laptop. You need Linux. |
| Linux | Your Linux disk is full, but you can't find the files. |
| C | Your C code goes through 4 steps before it runs. |
| C | If you write C, never use gets(). |
| Git | 3 Git commands that save you from mistakes. |
| AI | AI doesn't read your words. It reads tokens. |
| AI | Stop pasting your API keys into AI chats. |
| Networking | What happens if your DNS server stops? |

## Rules

1. Name the tool, command or problem in the first line, in everyday words.
2. Check the claim and the count before recording. Praise Linux; do not put Windows down.
3. Draft 3 hooks from 3 different rows, then show the answer early in the video.
4. Score with `hook_lint.py --keyword <topic> --payoff "<terms>"` and `hookscore.py`. These examples are starts,
   not finished hooks: many score low until a number, command or stake is added. `hookscore.py` also gives short
   topic names such as "C" and "AI" little credit, so compare hooks within one topic.
