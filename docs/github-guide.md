# How we use GitHub for FocusFlow

> Brand new? Read [START-HERE.md](START-HERE.md) first. Unknown words are in the [glossary](glossary.md); problems are in the [FAQ](faq.md).

Our design work happens in Figma. GitHub is only where we track who does what and when. You don't need to write code or use the terminal for any of this.

## Setup (2 minutes)
1. Accept the invitation email from GitHub (or check github.com/notifications). You need a free GitHub account.
2. Open the repo and click **Watch → All Activity** so you get an email when someone comments on your work.

## Where to find your work
- **Issues tab:** filter by your label: `owner:aboubacar`, `owner:jaden`, `owner:alameen` or `owner:yousef`. Each screen (A1, T3, P2, and so on) is one issue, plus task issues like "Wire Timer flows".
- **Projects board:** the same issues as cards. Drag them between Todo, In Progress and Done.
- **Milestones tab:** our four gates and how close we are to each one.
- Issues assigned to you also appear at github.com/issues/assigned.

## What to do on each issue
1. When you start a screen, drag its card to **In Progress**.
2. Paste the **Figma frame link** into the issue (edit the description or add a comment). Name frames `ID_Name_State`, for example `P2_Timer_Focus_Running`.
3. Tick the checklist boxes as you finish each item: Library components only, error and empty states included, Sam Rivera data, peer reviewed.
4. When your reviewer has checked it, they comment "Reviewed" and you close the issue. Closing it moves the card to Done.

## Peer review
Review ring: Aboubacar → Yousef → Jaden → Al-Ameen → Aboubacar.

- Click every link in the prototype and leave notes as Figma comments tagged with the owner's name.
- Add a short comment on the GitHub issue, such as "Reviewed, 2 fixes in Figma comments." Tag the owner with `@username` so they get notified.

## Reporting problems from usability tests
Click **New issue → Usability bug** and fill in the template: tester role, test task number, severity (High blocks the task, Medium slows it, Low is cosmetic), and what happened. One problem per issue. High items must be closed before submission.

## Rules so we don't step on each other
- Search before creating an issue, to avoid duplicates.
- Don't delete issues or labels. Close them instead.
- Don't edit someone else's issue checklist. Comment on it.
- Edit only your own Figma page. Only Aboubacar edits the Prototype page.
- If you're blocked or running late, comment on your issue and tag Aboubacar. Don't wait for the next check-in.
- Check-ins are on Days 1, 3, 5, 7 and 9. Before each one, make sure your issues are in the right column.

## Editing the README
To tick an open question or fix a typo: open `README.md`, click the pencil icon, make the change, and click **Commit changes**. Keep edits small, and tell the team before rewriting any section.

## Gates
| Gate | Day | Meaning |
|---|---|---|
| Gate 1 | 2 | Library frozen |
| Gate 2 | 5 | All screens drawn |
| Gate 3 | 7 | Prototype clickable end to end |
| Gate 4 | 9 | Submitted |

If something in GitHub looks wrong or confusing, ask in the group chat before changing it.
