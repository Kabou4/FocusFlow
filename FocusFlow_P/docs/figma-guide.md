# Figma guide for the team

**File:** https://www.figma.com/design/cMy6cui01BzfZRxyyhfBkO

You don't need to be a Figma expert. This page tells you what is already built and exactly how to use it.

## 1. Open the file
1. Click the link above. If you see "request access", ask Aboubacar to invite you (Share → can edit).
2. Pages are listed on the left (Layers panel → Pages). Each person edits **only their own page**.

| Page | Owner | What goes there |
|---|---|---|
| Cover | Aboubacar | Summary, rules, sample data. Read it first. |
| Library | Yousef | Colours, text styles, and all shared components |
| 1 Auth | Yousef | A1–A7 |
| 2 Tasks | Al-Ameen | T1–T6 |
| 3 Timer | Jaden | P1–P9 |
| 4 Dashboard | Aboubacar | D1–D2 |
| 5 Settings and Notifications | Aboubacar | N1–N3 |
| 6 Sync | Al-Ameen | S1–S3 |
| 7 Prototype | Aboubacar only | Links between screens |
| 8 Screenshots | Everyone exports here | PNG exports |

Your page already has **empty, correctly named 1440 × 900 frames** (for example `P2_Timer_Focus_Running`). Design inside them. Don't rename or delete them.

## 2. Use the shared components (Library page)
Open the **Assets** tab (left panel, next to Layers) and search the name. Drag the component into your frame.

| Component | Variants | Notes |
|---|---|---|
| App shell | one | Sidebar + header with sync chip. Put one at x 0, y 0 in every screen after login. Content area is x 240, y 64 (1200 × 836). |
| Button | Primary, Secondary, Danger × Default, Hover, Focus, Disabled | Change the text in the right panel under "Label" |
| Text input | Default, Focus, Error, Disabled | Properties: Label, Value. Edit the helper text by double-clicking it |
| Dropdown | Default, Focus, Disabled | Properties: Label, Value |
| Switch | On/Off × Default/Disabled | Property: Label |
| Priority tag | High, Medium, Low | Word + flag icon + colour |
| Mode chip | Focus, Short break, Long break | Always show on timer screens |
| Filter chip | Default, Selected | For sort and filters |
| Toast | Success, Error | "Saved" confirmation |
| Banner | Info, Warning, Error | Deadline reminder, overdue, sync error (with Retry) |
| Card | Basic, Stat | Stat card is for dashboard numbers |
| Modal | Default, Danger | Stop confirmation, delete confirmation |
| Nav item, Sync chip | states | Already inside the App shell. Change the state in the right panel |

**To switch a variant:** click the instance, look at the right panel, and pick the value from the dropdown (for example State = Hover).

## 3. Use the variables and text styles (never type colours)
- **Colours:** click a fill, click the four-dots icon (Libraries/variables), and pick from the list, e.g. `color/text/primary`.
- **Text:** select text and choose a style in the right panel, e.g. `Body/Regular`. Nothing under 14 px.
- **Spacing:** gaps and padding use `spacing/8`, `spacing/16`, `spacing/24` and so on. Corner radius uses `radius/md` (12).
- Timer digits: use style `Timer/Digits`, then in the Type panel turn on **tabular numbers** (… → Numeric → Tabular).

## 4. Rules that keep us from clashing
- Edit only your own page. Comment on others' work, don't change it.
- **Don't detach instances.** If a component doesn't fit, ask Yousef.
- Use real text (no "lorem ipsum"), sentence case, time as mm:ss.
- Priority and timer mode are shown with a **word** as well as a colour.
- Buttons and toggles at least 44 px tall. Inputs have visible labels.
- Use Sam Rivera's data from the Cover page, exactly.

## 5. Check your work before asking for review
- [ ] Frame name is `ID_Name_State`
- [ ] Used the App shell and Library components
- [ ] All colours and text come from variables and styles
- [ ] Error / empty / hover / focus states drawn where the inventory asks
- [ ] Same Sam Rivera data as the Cover page
- [ ] Pasted the frame link into the GitHub issue (right-click the frame → Copy link to selection)

## 6. Peer review in Figma
Press **C** to switch to comment mode, click on the spot, type, and tag the owner with `@name`. Then add one line on the GitHub issue: "Reviewed. N fixes in Figma comments."

## 7. Prototype links (Aboubacar only, Day 6)
Select a button → right panel **Prototype** tab → drag the blue dot to the target frame. Login (A1) is the starting frame. Details: README → Prototype flow.
