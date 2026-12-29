# Antigravity reel: "Shut your laptop"

Status: **plan only.** Waiting for the creator to download the source video and approve the script. Nothing is built.

- **Source:** [Vaibhav Sisinty, 13 new Antigravity features](https://www.youtube.com/watch?v=t8ScbZtHnZ4), 27 December 2026, 16:33. Transcript read in full; the picture was not seen.
- **Use it for ideas and facts only.** Do not put his footage, voice or wording in our reel. Use Google's own clips or our own screen recording.
- **Local copy, not in Git:** `videos/viral/_source/t8ScbZtHnZ4/transcript.txt`

## Why this angle

The video has 13 features. One reel needs one. "Your AI keeps working with the laptop shut" is a problem people can picture, and it answers the catch in our OpenCode reel ("Your laptop must stay awake").

## Draft voice script, about 45 s

Shape: problem plus named product, from the [viral app playbook](../../viral-studio/2-story/viral-app-reel-playbook.md).

| Job | Voice | Picture |
|---|---|---|
| Hook | Shut your laptop, and your AI dies at 90%! | Lid closes, the work freezes |
| Worse | Half an app. And your bus is here. | Half-built app, bus doors open |
| Product | So Google moved the AI off your laptop. It's called Antigravity. | Work lifts out of the laptop into a cloud |
| Explain | You say what you want. It builds it, and tests it. | Real app screen |
| Re-hook | Now watch. Pick remote, and shut the lid. | Lid closes, the work keeps moving |
| Proof | It's still building. On Google's computers. | Phone shows live progress |
| Re-hook | One person even sent 45 AI testers into one game. | 25, then 20 small testers |
| Doubt | But is it free? Yes, until you hit the limit. | Meter runs down |
| Catch | And the phone app isn't in every country yet. | Map note on screen |
| Ask | Comment remote, and I'll send you the link and the steps. | REMOTE typed |
| Send | Send this to a friend who never shuts their laptop. | Friend carrying an open laptop |

Other hooks, with `hookscore` results (these do not predict views):

| Hook | Score |
|---|---|
| Shut your laptop, and your AI dies at 90%! (used above) | 77.8 |
| You closed your laptop. 1 hour of AI work, dead! | 77.8 |
| Your AI was 90% done. Then you shut your laptop! | 58.4 |
| You shut your laptop. Your AI just stopped! | 47.0 |

Watch out: "dies at 90%" is close to the Prism hook ("died, at 99%"). The second one is safer if it feels like a repeat. In real life sleep usually pauses the work, so say "stops" if "dies" feels too strong. Run the story test before building.

## Claims to check on Google's pages first

All of these come from the source video. **None is confirmed yet.**

| Claim | Check at |
|---|---|
| Remote agents work on the free plan, with the laptop shut | antigravity.google/docs/plans |
| Free plan limit refills every week; scheduled cloud jobs need a paid plan | antigravity.google/docs/plans |
| Phone app needs Android 14 or iOS 26; not in the EU, UK or Switzerland; works in India | antigravity.google/blog/antigravity-mobile |
| 45 testers were two runs, 25 then 20, with at most 20 at once | The creator's own test; say "one person" |
| Phone microphone only types; no two-way voice chat | antigravity.google/blog/antigravity-mobile |

## Next steps

1. Creator adds the downloaded video and says yes or no to the script.
2. Check the claims above. Remove any that fail.
3. Collect official screens, then build in `scripts/`.
