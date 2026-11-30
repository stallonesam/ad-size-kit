# Changes from the original

This folder is a modified copy of https://github.com/n8n-io/skills
(v1.3.0, commit 626f50fdf293, 11 Nov 2026), licensed under the Apache License 2.0 (see LICENSE).

Changes made on 27 Nov 2026:

- `.claude-plugin/plugin.json`: removed `userConfig` and `mcpServers`. The MCP connection to n8n
  is set in the project's `.mcp.json` instead, so it can be committed and shared without an install prompt.
- `.claude-plugin/marketplace.json`: renamed the marketplace from `n8n-io` to `my-n8n`.
- Removed files used only by other tools (Codex, OpenCode, Antigravity) and the repo's tests.

The skills and hooks are unchanged.
