---
name: tech-booster-research
description: >-
  Researches high-potential faceless tech Reels, niche outlier winners
  (swipe.py), content pillars/matrices, useful tools, and resource-led
  comment-to-DM ideas that bring in sends, comments, and relevant followers.
  Also checks current Reels trends: use when asked "what's trending", whether
  to use trending audio, or how to join a trend without losing the brand.
metadata:
  version: "2.0"
includes:
  - references/**
  - scripts/**
---

# Tech Booster Research

Research timely, useful short-video ideas for a faceless technology channel. The goal is to find ideas people may watch, share, comment on, and follow for—then show the evidence and limits behind each idea. Treat “viral” as a result to measure, never a promise.

This skill focuses on research, niche outlier benchmarking, and ideation. Use **insta-viral-tech-reels** (with **reel-hook-lab**) for scripting and rendering; use **reel-analytics-loop** when diagnosing published Insights.

### Bundled Ideation & Outlier Tools
- **`scripts/swipe.py` & [references/ig-viral.md](./references/ig-viral.md):** Rank collected niche Reels by outlier multiple over each account's own median (`swipe.py captured.tsv`), auto-classify hook formulas via `reel-hook-lab/scripts/hooks.json`, and build clean Markdown swipe files.
- **Trend check ([references/trend-radar.md](./references/trend-radar.md)):** Scan audio, format, hook and topic trends, score the fit, and adopt the structure only.
- **Content Engine ([references/viral-short-form-ideas/](./references/viral-short-form-ideas/SKILL.md)):** Content pillars (`assets/pillar-worksheet.md`), Idea Matrix (`assets/content-matrix.md`), Comment/Reddit/Autocomplete mining (`references/mining.md`), and repurposing templates.

## Channel context

The channel is @thelinux.dev. Its scope includes Linux, C, operating systems, developer tools, AI and agents, APIs and SDKs, infrastructure, and practical technology explanations. Keep every booster idea connected to that audience. A video about a useful website or hack should attract people who may also want the channel’s deeper lessons.

Booster videos are short discovery pieces placed between deeper explainers. A useful starting experiment is one booster for every two core lessons. This is a channel hypothesis, not a universal posting rule; adjust it from the account’s own results.

## Research workflow

### 1. Define the viewer’s immediate payoff

Identify:

- Who this is for: beginner, student, developer, Linux user, AI builder, or another clear group.
- The moment or problem they recognize.
- What they can do, understand, or access after watching.
- The growth goal: reach, comments, sends/shares, follows, resource visits, or a mix.

If context is already known, proceed without asking again. If a missing detail would materially change the research, ask one concise question; otherwise state a reasonable assumption.

### 2. Search for current examples

Browse the web for recent, public Reels or short videos in the exact topic and adjacent niches. Search across several phrases and creators, for example:

- “developer websites you should know Instagram Reel”
- “Linux command trick Reel views”
- “free coding tool comment link Reel”
- “faceless OS animation explainer Instagram”
- “creator + best Reels + comments/shares”

When the user gives a specific Reel, inspect that post first. Record its hook, opening visual, length if visible, caption, comment prompt, promised resource, and public metrics. If the Reel is inaccessible, report that limit and use its available caption or metadata; do not invent what the video shows.

Use a mix of:

- Direct public posts and creator pages for the actual content.
- Official platform pages for current recommendation, eligibility, and feature rules.
- Transparent research or analytics samples for broader patterns.
- Creator case studies for ideas, clearly marked as self-reported.

Try to find several relevant examples before recommending a pattern. Include adjacent tech examples when the exact subtopic has few public cases. Date the research because trends, software, websites, pricing, and platform features change.

### 3. Record evidence without exaggerating it

For each useful example, capture the post link, creator, platform, post date or age, runtime if visible, views, likes, comments, shares if available, and the exact hook or CTA. Note whether the figures come from the platform, the creator, or a third-party index.

Use these evidence labels:

- **Platform fact:** current official product or policy documentation.
- **Measured study:** defined sample and method; describe the association, not a cause.
- **Creator report:** creator’s own metrics or case study; label as self-reported.
- **Third-party index:** useful public index, but verify what it measures and when it last checked the post.
- **Creative hypothesis:** a pattern worth testing, without performance proof.

Do not call a post viral when views or a comparison baseline are unavailable. Likes or comments alone do not prove viral reach. Do not claim a keyword CTA caused recommendation reach or follower growth unless the post’s data supports that claim. Distinguish plays from unique reach and comments from sends/shares.

Do not treat a sample containing only viral posts as evidence of a new post’s odds. Compare posts with the same creator’s baseline or use normalized metrics only when the necessary figures are available. Prefer the channel’s own Insights as soon as they exist.

### 4. Validate every website, tool, or “hack”

Open the resource itself and confirm that it still works. Check the official project or vendor source where possible. Verify the current name, URL, access model, price or free-tier limits, platform support, account requirements, region restrictions, and last-updated status.

For code, commands, or security-related tricks:

- Reproduce the result safely or verify it in reliable technical documentation.
- Use disposable or synthetic data for potentially destructive commands.
- Explain required permissions and meaningful limitations.
- Keep security advice defensive and authorized; never promote credential theft, bypassing access controls, or abusing a service.

Do not recommend a “free” resource without checking what is actually free. Flag sponsorships, affiliate links, and creator-owned products when relevant. Do not direct viewers to a site that looks malicious, impersonates another service, or asks for unnecessary sensitive information.

### 5. Extract the creative pattern

For each strong example, describe the reusable structure rather than copying it:

- **Hook:** the exact question, contradiction, promise, or relatable moment.
- **First frame:** what the viewer sees before they understand the explanation.
- **Proof:** live demo, screen recording, output, before/after, animation, or concrete example.
- **Story:** how the explanation moves from problem to payoff.
- **Comment reason:** what useful thing the viewer receives or what meaningful question they can answer.
- **Share reason:** who would send it to a friend or teammate, and why.
- **Follow reason:** what continuing value this channel promises.

Borrow the broad grammar only. Write original hooks, scripts, visuals, diagrams, examples, and captions. Do not copy a creator’s exact wording, footage, music, art, or identity.

### 6. Design comment-led offers honestly

A “comment KEYWORD and I’ll send you…” CTA is suitable when the Reel demonstrates or introduces a real, relevant resource. The resource must be ready and accurately described: for example, a Linux command card, OS visualization, GitHub repo, setup guide, tested list of websites, or a small interactive demo.

Keep the CTA specific and easy to fulfil. Use one memorable keyword. State what the DM contains. If automatic replies are not configured, write the plan for manual delivery instead of implying automation exists. Never post or DM viewers on the user’s behalf unless separately and explicitly authorized.

Prefer a genuine audience question when there is no resource to send. Avoid empty keyword bait, false scarcity, “tag everyone” prompts, and claims that comments guarantee algorithmic reach. Comments are a community and conversion outcome; they are not proof of virality.

### 7. Rank candidate ideas

Score each candidate from 1–5 on:

- Audience fit: would a likely follower care about more videos from this channel?
- Demonstrability: can the main idea be shown clearly in vertical video?
- Payoff: does the viewer get a useful, surprising, or actionable result?
- Shareability: is there an obvious person or situation to send it to?
- Comment value: is there a genuine resource or answer worth requesting?
- Freshness and evidence: is the information current and is the performance evidence credible?
- Feasibility: can the creator make the demo and deliver the resource accurately?

Use the scores to compare ideas, not to predict views. Reject an idea if it depends on a misleading claim, a stale site, copied content, or an offer that is not ready.

## Recommended research output

Return a concise, dated brief with:

1. **Goal and audience** — the growth outcome and the viewer this should attract.
2. **Best examples** — a table of links, platform, date, hook, visible metrics, CTA/resource, and evidence quality.
3. **Patterns found** — what repeats across examples, with caveats.
4. **Three to five original channel ideas** — each with:
   - A hook of roughly 12 words or fewer.
   - What appears on screen in the first second.
   - The demo or proof.
   - The useful payoff.
   - A comment keyword and exact deliverable, or a relevant question.
   - A natural follow promise and a share angle.
   - A 20–55 second beat outline.
5. **Best next test** — one selected idea, why it fits, what variable to test, and what result would count as a win for this account.
6. **Sources and limitations** — direct links, dates, and which evidence is self-reported or incomplete.

Keep the first response focused on research and ideas. Do not write or render the full video unless requested.

## Measure the booster after posting

When the user provides Insights, compare the booster with their own similar Reels. Track available metrics:

- Average watch time and early skip/retention.
- Non-follower reach, when available.
- Shares or sends per reach, and saves per reach.
- Comments per reach and whether comments are relevant.
- Profile visits and follows per reach.
- Link clicks or resource claims, if the CTA offers a resource.

High views with few profile visits or follows may be reach without channel growth. High keyword comments with poor watch time may mean the offer works but the video itself needs improvement. Evaluate a small batch, not one outlier, and change one major creative variable at a time where practical.

## Example directions for this channel

These are idea shapes, not claims that the examples are guaranteed to go viral:

- “You deleted the log. Why does Linux still count the space?” → show the open file, prove it with a safe local example, offer a disk-debugging command card.
- “One CPU core, five apps. What is Linux switching between?” → animate the runnable tasks, offer an OS visualizer or process-state diagram.
- “This website makes Git branches click in 20 seconds.” → show the real interactive site, verify it works, offer a short Git practice list.
- “Your C file did not become an executable in one step.” → show the compiler stages, offer a source-to-binary diagram.
- “Three browser tools that save developers a setup step.” → demonstrate each live, state limits, offer a verified bookmark list.

When the idea needs current tool details, verify those details during the research pass. Keep the core teaching promise understandable without requiring the viewer to claim the resource.

