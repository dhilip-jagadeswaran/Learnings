# TheLinuxDev Studio (`Learnings`)

Portable workspace configuration for **Antigravity** and **OpenCode** (works on any laptop):
- **Antigravity:** Auto-loads `.agents/plugins/thelinuxdev-studio/` (7 role subagents + `rules/AGENTS.md`) and the common skills in `.agents/skills/`. It may not list `videos/.agents/skills/` when opened here; the subagents read those by path, or open the `videos/` folder.
- **OpenCode:** Auto-loads `opencode.json`, `.opencode/agents/` (`thelinuxdev-studio` primary coordinator + 7 `subagent` profiles), `AGENTS.md`, and `.agents/skills/` natively; `opencode.json` adds `videos/.agents/skills/`.
- **Skills:** writing, notes, research and other common skills live in `.agents/skills/`; every video and tech-video skill lives in `videos/.agents/skills/`. Never keep the same skill in both.
- **Video Folder Standard:** See `videos/FOLDER-STANDARD.md` for the `videos/education/` vs `videos/viral/` structure, Google Drive archival (`thelinuxdev-videos/`), and `scripts/_tmp/` cleanup.
