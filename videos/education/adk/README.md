# Google ADK — learn it from zero

This folder is a hands-on mini-course for **Google ADK (Agent Development Kit)**.
No prior agent knowledge is assumed. Every idea is explained in plain words and
then shown in a small program you can run.

> **Google ADK** is a free, open-source Python toolkit from Google for building AI
> agents. An **agent** is a chat model (like Gemini) that has been given
> **instructions**, **tools** it can call (Python functions), and **memory**.
> ADK supplies the engine that runs the loop between the model and the tools,
> plus dev tools (`adk web`, `adk run`, evaluation, deployment).

> 📖 **Start with the complete guide:** [`GOOGLE-ADK-COMPLETE-GUIDE.html`](GOOGLE-ADK-COMPLETE-GUIDE.html) (easy web page — open in a browser) · [Markdown source](GOOGLE-ADK-COMPLETE-GUIDE.md)
> — what ADK is, what it's for, every core concept, workflow/multi-agent patterns,
> harness building, deployment, troubleshooting and FAQ (verified against ADK 2.17.1).

---

## The cast of characters (memorise these 7 words)

| Word | Plain meaning | In our code |
|---|---|---|
| **Model** | The brain that reads and writes text. It cannot *do* anything itself. | `gemini-2.5-flash` |
| **Agent** | Job description + list of tools + the model that does the job. | `LlmAgent(name=..., instruction=..., tools=[...])` |
| **Tool** | A normal Python function the agent is allowed to call. | `add_expense(...)`, `lookup_order(...)` |
| **Session / State** | Memory of one conversation, kept between turns. | `InMemorySessionService`, `tool_context.state` |
| **Runner** | The engine. It calls the model, runs the tool the model picked, feeds the result back, and repeats until the model answers. | `Runner(agent=..., session_service=...)` |
| **Callback / Guardrail** | Your code that runs before/after each step and can say "no". | `before_tool_callback=policy_gate` |
| **Harness** | The app around the agent: your UI, API, login, audit log, limits, deployment. **You** build this. | `web.py` + `static/index.html` |

### Three sentences to remember

1. **Gemini suggests** — the model decides what to say and which tool to call.
2. **ADK orchestrates** — the Runner carries out the loop and remembers the session.
3. **Your harness enforces** — your code actually runs the tools, checks policies and shows the UI.

---

## What is in this folder

```
C:\Dhilip\Learnings\adk\
├── README.md                  ← you are here
├── GOOGLE-ADK-COMPLETE-GUIDE.html ← the full guide as a web page (start here)
├── GOOGLE-ADK-COMPLETE-GUIDE.md   ← same guide, Markdown source
├── lessons\
│   ├── 01-what-is-adk.md          The big picture in plain language
│   ├── 02-hello-agent.md          Smallest possible agent, line by line
│   ├── 03-tools-state-guardrails.md  Tools + memory + a guardrail that can't be fooled
│   ├── 04-multi-agent.md          A coordinator that hands work to specialists
│   └── 05-applications-and-harness.md  Five real applications + how to build your own
├── examples\
│   ├── hello_agent\               Lesson 2 runnable code
│   ├── expense_agent\             Lesson 3 runnable code
│   └── multi_agent\               Lesson 4 runnable code
├── cheatsheets\
│   ├── adk-cheatsheet.md          Imports, commands, callback signatures, errors
│   └── glossary.md                Every term in one line
└── diagrams\
    ├── adk-architecture.html      Interactive diagram: who does what
    └── adk-sequence.html          Interactive diagram: one chat turn, step by step
```

Open the two `.html` files in a browser — they are self-contained and clickable.

---

## Quick start

The Python environment with ADK 2.17.1 already exists at `C:\Users\dhiva\adk-demo\.venv`.
Open **PowerShell**, then:

```powershell
# 1. Activate the existing environment (once per terminal window)
C:\Users\dhiva\adk-demo\.venv\Scripts\Activate.ps1

# 2. Run lesson 2 (hello world)
cd C:\Dhilip\Learnings\adk\examples\hello_agent
python run.py

# 3. Run lesson 3 (tools + guardrail)
cd C:\Dhilip\Learnings\adk\examples\expense_agent
python run.py

# 4. Run lesson 4 (multi-agent team)
cd C:\Dhilip\Learnings\adk\examples\multi_agent
python run.py
```

Each example also has its own `.env` with your `GOOGLE_API_KEY` (copied from the
`adk-demo` project; `.env` is git-ignored). If `Activate.ps1` is blocked by the
PowerShell execution policy, either use the full path
`C:\Users\dhiva\adk-demo\.venv\Scripts\python.exe run.py` or use `adk.exe` from
the same `.venv\Scripts` folder.

### The built-in ADK dev UI

Inside any example folder you can also run:

```powershell
adk web .        # opens a browser dev UI with chat + agent graph
adk run .        # plain terminal chat
```

`adk web` is for **development only** — it has no login, so never expose it to the internet.

### The five-app showcase

`C:\Users\dhiva\adk-demo` contains a custom harness (`web.py` + `static/index.html`)
with five ADK agents you can chat with:

- **http://127.0.0.1:8017** while the server is running.
- If it is not running, start it from `C:\Users\dhiva\adk-demo`:

```powershell
.\.venv\Scripts\python.exe -m uvicorn web:app --host 127.0.0.1 --port 8017
```

Apps: **Expense Tracker**, **Study Coach**, **Travel Planner**, **Support Desk**
(refund guardrail), **Content Studio** (coordinator → researcher → copywriter).
See `lessons\05-applications-and-harness.md`.

---

## Suggested order

1. Read `lessons\01-what-is-adk.md` (5 minutes, no code).
2. Open `diagrams\adk-architecture.html` and `diagrams\adk-sequence.html`.
3. Run and read `lessons\02-hello-agent.md`.
4. Run and read `lessons\03-tools-state-guardrails.md` — the most important lesson.
5. Run and read `lessons\04-multi-agent.md`.
6. Skim `lessons\05-applications-and-harness.md`, open the showcase, break things.
7. Keep `cheatsheets\adk-cheatsheet.md` open when writing your own agent.

---

## Two practical notes

- **API key:** the key in the example `.env` files was pasted into a chat earlier,
  so treat it as exposed and rotate it at <https://aistudio.google.com/app/apikey>
  when convenient. After rotating, update `C:\Users\dhiva\adk-demo\.env` and the
  copies in `adk\examples\*\`.
- **Free-tier quota:** the Gemini free tier allows only about 15 requests per
  minute. A single tool-using turn can make 2–4 requests. If you see a friendly
  "rate limit" or "overloaded (503)" message in the showcase, wait ~15 seconds
  and send again. The learning examples print the raw provider error instead.

Official docs if you want to go deeper: <https://google.github.io/adk-docs/>
