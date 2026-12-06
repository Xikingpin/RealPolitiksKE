#!/usr/bin/env bash
# Creates GitHub issues from docs/backlog/issues/*.md using the GitHub CLI.
# DRY RUN by default. Usage:  bash create_github_issues.sh --apply   (requires `gh auth login` and a repo remote)
set -euo pipefail
cd "$(dirname "$0")/issues"
APPLY=${1:-}
for f in *.md; do
  title=$(head -1 "$f" | sed 's/^# //')
  if [ "$APPLY" = "--apply" ]; then gh issue create --title "$title" --body-file "$f"; else echo "[dry-run] would create: $title"; fi
done
