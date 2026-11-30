#!/usr/bin/env bash
# One-time setup on each computer, for each repo that holds this kit.
# Run it from anywhere inside the repo:
#   bash .claude/vendor/setup.sh             core kit (Superpowers, Pocock skills, Karpathy rules)
#   bash .claude/vendor/setup.sh --with-n8n  core kit + n8n skills and the n8n connection
# Windows: run it in Git Bash.
set -euo pipefail

WITH_N8N=0
for arg in "$@"; do
  case "$arg" in
    --with-n8n) WITH_N8N=1 ;;
    *) echo "Unknown option: $arg (the only option is --with-n8n)"; exit 1 ;;
  esac
done

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || {
  echo "This folder is not a git repo. Run 'git init' and make one commit first."; exit 1; }
cd "$ROOT"
VENDOR=".claude/vendor"

command -v claude >/dev/null 2>&1 || {
  echo "Claude Code is not installed (or not on PATH). Install it, open a new terminal, and run this again."; exit 1; }

# If n8n was already switched on for this repo (for example on another computer), set it up here too.
if [ -f .claude/settings.json ] && grep -q '"n8n-skills@my-n8n"' .claude/settings.json; then
  WITH_N8N=1
fi

echo "1/6  Making hook and helper scripts executable"
# Only files that start with a script header (#!), plus the cross-platform hook launcher.
# Other files keep their permissions, so git shows no changes.
chmod +x "$VENDOR/superpowers/hooks/run-hook.cmd"
for dir in "$VENDOR/superpowers" "$VENDOR/n8n-skills"; do
  [ -d "$dir" ] || continue
  while IFS= read -r f; do
    if [ "$(head -c 2 "$f")" = "#!" ]; then chmod +x "$f"; fi
  done < <(find "$dir" -type f)
done

echo "2/6  Registering the frozen Superpowers copy on this computer"
# --scope local keeps this computer's folder path in .claude/settings.local.json (not committed)
claude plugin marketplace add "./$VENDOR/superpowers" --scope local

echo "3/6  Turning Superpowers on for this repo"
# --scope project records the on-switch in .claude/settings.json (committed)
claude plugin install superpowers@my-skills --scope project

echo "4/6  Adding the Karpathy rules to CLAUDE.md"
if [ ! -f CLAUDE.md ]; then
  cp "$VENDOR/karpathy/CLAUDE.md" CLAUDE.md
  echo "     Created CLAUDE.md"
elif grep -q "## 1. Think Before Coding" CLAUDE.md; then
  echo "     Already there, skipped"
else
  printf '\n\n' >> CLAUDE.md
  cat "$VENDOR/karpathy/CLAUDE.md" >> CLAUDE.md
  echo "     Added to the end of your existing CLAUDE.md"
fi

echo "5/6  Keeping computer-specific settings out of git"
touch .gitignore
grep -qxF '.claude/settings.local.json' .gitignore || echo '.claude/settings.local.json' >> .gitignore

if [ "$WITH_N8N" = 1 ]; then
  echo "6/6  Setting up n8n"
  command -v node >/dev/null 2>&1 || echo "     WARNING: Node.js not found. The n8n skills' reminder hooks need it. Install Node.js LTS."
  claude plugin marketplace add "./$VENDOR/n8n-skills" --scope local
  claude plugin install n8n-skills@my-n8n --scope project
  if [ -f .mcp.json ] && grep -q '/mcp-server/http' .mcp.json; then
    echo "     n8n connection already in .mcp.json, skipped"
  else
    # Saved in .mcp.json (committed). The URL comes from N8N_URL, or localhost if that is not set.
    claude mcp add-json n8n '{"type":"http","url":"${N8N_URL:-http://localhost:5678}/mcp-server/http"}' --scope project
  fi
else
  echo "6/6  n8n: skipped (run again with --with-n8n to add it)"
fi

ONLINE="$(claude plugin list 2>/dev/null | grep -Eo '(superpowers@(claude-plugins-official|superpowers-marketplace|superpowers-dev)|n8n-skills@n8n-io)' | sort -u || true)"
if [ -n "$ONLINE" ]; then
  echo
  echo "NOTE: online copies are also installed. Remove them so only your frozen copies run:"
  echo "$ONLINE" | while read -r id; do echo "      claude plugin uninstall $id --scope user"; done
fi

echo
echo "Done. Restart Claude Code in this repo (type /exit, then run: claude)."
if [ "$WITH_N8N" = 1 ]; then
  echo "For n8n: in n8n open Settings > Instance-level MCP and enable it. Then in Claude Code run /mcp,"
  echo "pick n8n and choose Authenticate. Not on localhost:5678? See .claude/vendor/SOURCES.md."
fi
