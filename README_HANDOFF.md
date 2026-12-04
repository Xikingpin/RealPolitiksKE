# Kenya Fiscal Command — handoff bundle

This bundle is intended to be extracted into the **root of the existing application repository** before committing/pushing to GitHub.

## Contents
- `CLAUDE.md` — persistent project instructions for Claude Code; it also serves as a compact handoff brief for Claude Projects/chat.
- `docs/product/Kenya_Fiscal_Command_PRD_v0.1.docx` — formatted PRD baseline.
- `docs/product/Kenya_Fiscal_Command_PRD_v0.1.pdf` — PDF reading copy.
- `docs/product/Kenya_Fiscal_Command_PRD_v0.1.md` — text-first PRD mirror for code assistants and GitHub review.

## Install into the existing repo
1. Extract the ZIP into the root of the existing application folder (merge the `docs` folder if it already exists; do not replace existing project files blindly).
2. Check whether a `CLAUDE.md` already exists. If it does, merge the contents rather than overwriting existing instructions.
3. Run `git status` and inspect every new/changed file.
4. Commit the PRD and handoff files with the application source.

## Important
The source recording is not included in this bundle. The PRD contains the observations captured during the discovery review. Share the video separately with Claude if it needs to inspect visual details not represented in the PRD.
