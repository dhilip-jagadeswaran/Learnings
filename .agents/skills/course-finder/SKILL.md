---
name: course-finder
description: >-
  Researches, evaluates, and recommends the best online courses, university
  open courseware, and structured learning paths for any topic the user wants
  to enroll in and study. Use when the user asks to find, compare, or pick
  courses, tutorials, certifications, or a study plan for a subject. Not for
  authoring courses or managing LMS platforms.
---

# Course Finder

Identify high-signal, up-to-date courses for any subject by combining structured
learner profiling, multi-source web research, community consensus checks, and
enrollment verification.

## Workflow

### 1. Clarify Learner Profile (Skip What Is Already Known)
Before searching, check if the user already stated their constraints. If key
details are missing and would significantly change the recommendations, ask at
most 3–4 concise questions (prefer `ask_question` when available):
- **Goal**: Career switch, deep mastery, quick practical skill, or certification?
- **Current level**: Complete beginner, intermediate (with related background), or advanced?
- **Budget**: Free / audit-only, or open to paid courses/subscriptions?
- **Format & pace**: Self-paced video + labs, university-rigor lectures, interactive coding, or short intensive?

If the user just says *"best courses for X"* without details and wants fast
results, proceed directly and organize recommendations by **Beginner /
Intermediate / Advanced** (and **Free vs. Paid**).

### 2. Multi-Source Research
Use `search_web` across **at least three distinct signal types**—never rely on a
single SEO blog post ("Top 10 Best X Courses"):
1. **Official & University Courseware**: Search MIT OCW, Stanford Online,
   HarvardX, Coursera, edX, DeepLearning.AI, Fast.ai, Udacity, or domain-native
   academies.
2. **Community Consensus**: Search Reddit (`site:reddit.com`), Hacker News
   (`site:news.ycombinator.com`), and Class Central (`site:classcentral.com`)
   for real learner reviews, drop-off warnings, and "what actually worked"
   threads.
3. **Recency & Syllabus Check**: For fast-moving fields (AI/LLMs, frontend
   frameworks, cloud, cybersecurity), verify the latest syllabus/update year and
   reject courses teaching deprecated tools.

Read [evaluation-rubric.md](./references/evaluation-rubric.md) before running
`search_web` for query templates, red flags, and domain-specific starting
points.

### 3. Filter & Verify
For each candidate course (aim for 3–5 finalists):
- Verify the **exact course title, instructor/institution, and active
  enrollment URL** from search results (never guess URLs or ratings).
- Check **cost & free-audit availability** (e.g., Coursera audit vs. paid
  certificate, financial aid, YouTube/OCW free access).
- Note **prerequisites** (math, programming language, prior concepts) and
  **hands-on depth** (graded labs, real projects vs. passive slides).

### 4. Present Recommendations
Structure the output so the user can decide and enroll immediately:
1. **Top Pick (TL;DR)**: One clear recommendation with the specific reason it
   wins for their goal.
2. **Comparison Table**: Columns for `Course`, `Provider / Instructor`,
   `Level`, `Hands-On / Format`, `Duration`, `Cost / Audit`, and `Best For`.
   Example row:
   `| Embedded Software & Hardware | Coursera / CU Boulder | Intermediate | C/ARM labs | ~4 weeks | Free audit / Paid cert | Register & memory rigor |`
3. **Course Breakdowns** (top 3–5):
   - **What you'll learn & build** (key modules/projects)
   - **Prerequisites**
   - **Pros & caveats** (from real learner feedback)
   - **Enroll**: Direct verified link
4. **Suggested Study Sequence**: If multiple courses fit together (e.g.,
   Prerequisite → Core → Capstone), show the recommended order and an estimated
   weekly pace.

### 5. Optional Study Tracker
Offer to save a markdown study plan (e.g., `<topic>-study-plan.md` in the
workspace) with links, module checklist, and target schedule once the user picks
a course.

## Failure Modes & Gotchas
- **Niche topic with no good courses**: Say so plainly instead of padding with
  low-quality marketplace courses; fall back to official docs, canonical
  textbooks, or curated GitHub lists.
- **Discontinued or broken links**: Drop the course or find its current
  replacement; never recommend an unverified URL.
- **Platform traps**: Note when Coursera's free "Audit" option is tucked inside
  the Enroll modal, when a course lacks graded labs in free mode, or when
  marketplace "list prices" are inflated anchor prices.
