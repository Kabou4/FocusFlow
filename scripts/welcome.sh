#!/usr/bin/env bash
# Creates a "Start here" issue and a "help" label. Safe to run once, even after setup.sh.
set -euo pipefail
gh label create "help" --color "0E8A16" --force >/dev/null
gh label create "start-here" --color "FEF2C0" --force >/dev/null
URL=$(gh issue create --title "👋 START HERE: how we use GitHub (5 min)" --label "start-here" --body "**Welcome!** GitHub is only our task board. Design happens in Figma. You can't break anything here.

**Your 4 jobs**
1. Find your tasks: **Issues** tab → **Label** → pick \`owner:<your name>\`
2. Paste your **Figma link** into each task when you start (⋯ menu → Edit)
3. **Tick the checklist** as you finish
4. **Close the task** after your reviewer comments \"Reviewed\"

📖 Full guide: docs/START-HERE.md
📖 Words you don't know: docs/glossary.md
📖 Something went wrong: docs/faq.md

**Please reply to this issue with 'Hi, I'm in ✅'** so we know you can see the repo and comment. If you can't, tell the group chat.")
echo "$URL"
echo "Now open it in your browser and click the three dots (⋯) → Pin issue."
