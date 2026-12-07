# FocusFlow Prototype – Team Plan

> 👋 **New to GitHub? Start with [docs/START-HERE.md](docs/START-HERE.md).** It takes 5 minutes and you only need a web browser. Stuck? See the [FAQ](docs/faq.md) or the [glossary](docs/glossary.md).

One clickable Figma prototype of FocusFlow: **30 desktop screens** (1440 × 900) linked into a single flow, covering the required features (accounts, tasks, timer) and the optional ones (dashboard, notifications/settings, cloud sync). A shared design system is built first so every screen looks like it came from one hand.

**Figma file:** [https://www.figma.com/design/cMy6cui01BzfZRxyyhfBkO](https://www.figma.com/design/cMy6cui01BzfZRxyyhfBkO) · New to Figma? See [docs/figma-guide.md](docs/figma-guide.md)

Plan date: Nov 27, 2026 · 9 working days · 4 gates

## Definition of done
- Every requirement in the brief maps to at least one screen (see [docs/screen-inventory.md](docs/screen-inventory.md)).
- A first-time tester can finish the core path unaided: register, log in, add a task, start a focus session, see it finish, find it on the dashboard.
- The Figma link opens logged-out (incognito) and lands on **Login**.
- Screenshots of the main screens are exported and the submission package is assembled.

## Team
| Person | Role | Owns | Reviews |
|---|---|---|---|
| Aboubacar D'Almeida | Team lead, integrator | Figma file, flow map, sample data, D1–D2, N1–N3, final link, submission | Yousef's Auth |
| Jaden Adams | Timer designer, test lead | P1–P9, timer logic, usability script, bug log | Al-Ameen's Tasks/Sync |
| Al-Ameen Adetola | Tasks & sync designer | T1–T6, S1–S3, app benchmark, Figma tutorials | Aboubacar's Dashboard/Settings |
| Yousef Almohsin | Design system, accounts, schedule | Library, app shell, A1–A7, accessibility pass | Jaden's Timer |

Review ring: Aboubacar → Yousef → Jaden → Al-Ameen → Aboubacar.

## Decisions and assumptions (change on Day 1)
| Topic | Decision |
|---|---|
| Tool | Figma, one shared file, one page per owner plus a Library page (already created, with variables, text styles, components and 30 named empty frames) |
| Screen size | Desktop 1440 × 900 for all 30; 4 mobile frames (390 × 844) as stretch |
| Scope | All six feature groups; required ones linked first, optional after |
| Stop vs Reset | Stop ends the session early (confirm dialog, doesn't count) → Focus idle. Reset returns the current mode to full length, paused |
| Mode switching | Focus ends → break starts automatically. Break ends → Focus waits for Start. Long break after every 4th focus session |
| Timer in Figma | Running frame auto-advances after 4 s; visible "Skip to 00:00" button jumps to the alert |
| Sample data | One user, Sam Rivera, 6 tasks, same numbers on every screen ([docs/sample-data.md](docs/sample-data.md)) |

### Open questions for Day 1
- [ ] Submission deadline? (plan runs 9 working days)
- [ ] What does Section 4.3 of the baseline spec say about Stop and Reset?
- [ ] Who owns the Figma file? (suggested: Aboubacar)
- [ ] Should the earlier SRS be updated for accounts and cloud sync?

## Timeline and gates
| Gate | Day | Meaning |
|---|---|---|
| Gate 1 | 2 | Design system / Library frozen |
| Gate 2 | 5 | All screens drawn; required flows linked |
| Gate 3 | 7 | Prototype clickable end to end |
| Gate 4 | 9 | Submitted |

Check-ins on Days 1, 3, 5, 7, 9.

## Figma file structure
Cover · Library · 1 Auth · 2 Tasks · 3 Timer · 4 Dashboard · 5 Settings and Notifications · 6 Sync · 7 Prototype · 8 Screenshots

Frame naming: `ID_Name_State`, e.g. `P2_Timer_Focus_Running`. Edit only your own page; only Aboubacar edits Prototype.

## Prototype flow
- **Accounts:** A2 Register ↔ A1 Login → A3 Forgot → A4 Sent → A5 New password → Login. Login → P1 Timer.
- **Timer cycle:** P1 Idle → P2 Running ↔ P3 Paused; P3 → P4 Stop? → P1; P2 → P7 Focus done → P5 Short break (P6 Long break after 4th) → P8 Break done → P1 (waits for Start). P9 task chooser opens from P1.
- **Tasks and sync:** T1 list ↔ T2 Done tab, T3/T4 create/edit, T5 delete confirm; save fails → S2 error → Retry → T1.
- **Cross-feature links:** T1 Focus button → timer; finished session → dashboard; Log out → Login.
- Sidebar (Timer, Tasks, Dashboard, Settings, Profile) on every screen after login.

## Design system
See [docs/design-system.md](docs/design-system.md).

## Usability testing
See [docs/usability-testing.md](docs/usability-testing.md).

## Deliverables checklist
- [ ] Complete UI/UX prototype: all 30 screens, using the Library (everyone)
- [ ] Designs for all required screens: A1–A7, T1–T6, P1–P9, peer-reviewed (owners)
- [ ] Interactive navigation: Prototype page links every flow, Login is start frame (Aboubacar)
- [ ] Shareable view link, tested in incognito (Aboubacar)
- [ ] Screenshots (PNG @2×): Login, Register, Forgot password, Profile, Task list, Create task, Timer idle, Timer running, Short break, Session-complete alert, Dashboard, Settings, Sync error (owners export; Aboubacar collects)
- [ ] Usability notes: 5 testers' results + design changes (Jaden)
- [ ] Submission in instructor's format; team checks receipt (Aboubacar)

## Risks
| Risk | Mitigation | Watcher |
|---|---|---|
| Design system late | Hard freeze Day 2; others draw grayscale wireframes | Yousef |
| Screens look like four apps | Library components only; no detaching | Yousef |
| Figma can't count down | 4 s auto-advance + "Skip to 00:00"; note on Cover | Jaden |
| Two people edit one page | Own page only; only Aboubacar edits Prototype | Aboubacar |
| Optional features eat required time | Required flows linked by Day 5 first | Aboubacar |
| Teammate falls behind | Check-ins; reviewer takes over a screen at Day 5 | Aboubacar |
| Old proposal/SRS contradict new scope | Settle with instructor Day 1 | Aboubacar |
| Wrong link permission on submission | Test incognito Day 8 and 9 | Aboubacar |

## Working in this repo
New to GitHub? Read [docs/START-HERE.md](docs/START-HERE.md) first, then [docs/github-guide.md](docs/github-guide.md) for the full rules.

`scripts/setup.sh` creates labels, milestones (gates) and one issue per screen/task using the [GitHub CLI](https://cli.github.com). Track work on the Issues/Projects board; link Figma frames in each issue.
