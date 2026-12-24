# Lesson 1 — What is Google ADK? (no code)

## Start with a simple problem

A normal AI chat (like ChatGPT or Gemini alone) can only **talk**.
It can explain, summarise and write — but it cannot:

- remember your expenses between messages and add them up correctly,
- look up your order `ORD-1001` in a database,
- book, refund, delete or send anything,
- follow *your* rules, e.g. "never refund above Rs. 2000 without a supervisor".

An **agent** is a chat model that has been given the power to **act**, safely.

## What is ADK?

**ADK = Agent Development Kit.** It is Google's free, open-source Python toolkit
for building agents. You write a short Python file describing your agent's job,
instructions and tools. ADK handles the boring loop in between.

Think of building an agent like hiring a new employee:

| Employee analogy | In ADK |
|---|---|
| The employee (smart, but only talks) | **Model** — e.g. `gemini-2.5-flash` |
| The job description ("You are a support agent. Be polite. Never invent prices.") | **Instruction** |
| The hands/tools you give them (calculator, database lookup, refund button) | **Tools** — plain Python functions |
| The employee's notebook for this one customer | **Session state** — memory for one conversation |
| Their manager / secretary who passes messages back and forth and keeps order | **Runner** — the ADK engine |
| Company policy ("refunds > Rs. 2000 need approval") | **Guardrail / callback** — your Python check |
| The office, counter, billing and staff who actually serve customers | **Harness** — your app/website/API. You build this. |

## The loop ADK runs for you

Every chat turn follows the same rhythm:

```
You type a message
  → ADK Runner sends it (with history + instructions) to the model
    → Model replies either with TEXT, or with a TOOL CALL like:
        add_expense(amount=250, category="food")
      → ADK Runner runs YOUR Python function, checks your guardrail first
        → Your function updates session state and returns a result dict
          → ADK sends that result back to the model
            → Model writes the final answer to you in plain words
```

You never write this loop. ADK does it. (`diagrams\adk-sequence.html` shows this animated.)

## The single most important idea

> **The model suggests. Your code decides what actually happens.**

The model is smart at language, but it is *not* reliable at arithmetic,
memory or rules. So real systems never let the model just "remember" numbers
or just "obey a rule in its instructions". Instead:

- Numbers live in **your Python state**, added up by **your functions**.
- Rules live in **your callback code**, which can block a tool call.
- The model only *chooses* which tool to call and *explains* the result.

If the model hallucinates a number, the state panel still shows the truth —
because the truth is in Python, not in the model's paragraph.

## Model vs Agent vs ADK vs Harness — don't mix these up

- **Model** (Gemini): decides what to do and what to say. No hands.
- **Agent**: model + instructions + tools + callbacks. One job.
- **ADK**: the framework providing `LlmAgent`, `Runner`, `SessionService`, `adk web/run`.
- **Harness**: your own program around the agent — website, API, login, database,
  deployment. "Harness" is our word for it; ADK docs just call it your application.

## What can you build with this? (preview of Lesson 5)

Expense trackers, study coaches, travel planners, support desks, content teams,
research assistants, data-entry bots, coding assistants, approval workflows —
anything where a chat needs to *do* something reliably, not just talk.

Next: Lesson 2 builds the smallest possible agent and explains every line.
