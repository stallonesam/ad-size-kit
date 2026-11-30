# Frozen skills kit

Everything in this folder is a copy, frozen on 27 Nov 2026. Nothing here downloads
or updates from the internet. If the original authors change or delete their repos,
this repo keeps working exactly as it is. You own these copies: edit them freely.

## What is here and where it came from

| Folder | Copied from | Version (commit, date) | License |
| --- | --- | --- | --- |
| `.claude/vendor/superpowers/` | https://github.com/obra/superpowers | v7.0.2, `22f0b463e7a5`, 3 Nov 2026 | MIT, Jesse Vincent (`licenses/superpowers-LICENSE.txt`) |
| `.claude/skills/grill-me`, `grilling`, `handoff`, `to-spec`, `setup-matt-pocock-skills` | https://github.com/mattpocock/skills | v1.3.2, `6f7f7831a625`, 25 Nov 2026 | MIT, Matt Pocock (`licenses/mattpocock-skills-LICENSE.txt`) |
| `.claude/vendor/karpathy/CLAUDE.md` | https://github.com/multica-ai/andrej-karpathy-skills | `2c606141936f`, 20 Apr 2026 | MIT, forrestchang (declared in `licenses/karpathy-plugin.json`; the repo has no LICENSE file) |
| `.claude/vendor/n8n-skills/` (optional) | https://github.com/n8n-io/skills | v1.3.0, `626f50fdf293`, 11 Nov 2026 | Apache 2.0, n8n GmbH (`licenses/n8n-skills-LICENSE.txt`) |

Changes made while copying:

- Superpowers: kept only the Claude Code parts (`.claude-plugin`, `hooks`, `skills`, `LICENSE`, `README.md`).
  Renamed its marketplace from `superpowers-dev` to `my-skills`, so it never mixes with the online one.
- Pocock: removed each skill's `agents/openai.yaml` (only used by Codex). Added `grilling`
  because `grill-me` calls it, and `setup-matt-pocock-skills` because `to-spec` needs it.
- n8n skills: see `n8n-skills/MODIFICATIONS.md` (the Apache license asks for changes to be listed).

Keep the license files. Both licenses allow copying and editing, but the license text must stay with the copy.

## First time on a computer

Run once per computer, from inside the repo (Git Bash on Windows):

    bash .claude/vendor/setup.sh               core kit
    bash .claude/vendor/setup.sh --with-n8n    core kit + n8n

Then restart Claude Code. The script registers the frozen copies, switches them on,
adds the Karpathy rules to `CLAUDE.md`, and adds `.claude/settings.local.json` to `.gitignore`.
It is safe to run again. If a repo already has n8n switched on, the script sets it up without the flag.

## n8n (optional)

Add it only to repos where you build n8n workflows: its startup guide adds about
7,000 tokens to every session.

What `--with-n8n` adds:

- 15 official n8n skills (workflow patterns, expressions, code nodes, error handling, debugging and more)
  plus reminder hooks. The hooks need Node.js.
- A connection to your n8n in `.mcp.json` (committed), named `n8n`.

Before the first use:

1. Your n8n must be version 2.13 or newer to build workflows (2.2 or newer to connect).
2. In n8n, open Settings > Instance-level MCP and enable it (owner or admin only).
3. Start Claude Code in the repo and approve the `n8n` server when asked.
4. Run `/mcp`, pick `n8n`, choose Authenticate, and sign in to n8n in the browser.

Which n8n it connects to: `http://localhost:5678` by default. To use another one:

- For every repo on this computer: set the environment variable `N8N_URL`, for example
  `export N8N_URL=https://yourname.app.n8n.cloud` in `~/.bashrc` or `~/.zshrc`
  (Windows: `setx N8N_URL https://yourname.app.n8n.cloud`). Base URL only, no path.
- For one repo only (for example a client's n8n): edit the `url` line in `.mcp.json` to
  `https://client.example.com/mcp-server/http` and commit it.

## Editing a skill

Edit the `SKILL.md` files directly, then restart Claude Code. The plugins are read straight
from `.claude/vendor/`, so edits there apply too. Commit your changes like any code.

## Updating on purpose (optional)

You never have to update. If you later want a newer version, copy it in by hand, compare
with `git diff`, keep what you like, and commit. Your old version stays in git history.
