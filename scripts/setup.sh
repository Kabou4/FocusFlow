#!/usr/bin/env bash
# Creates labels, milestones (gates) and issues. Run inside the cloned repo after `gh auth login`.
set -euo pipefail
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)

for l in "screen:0E8A16" "task:1D76DB" "bug:D73A4A" "required:B60205" "optional:C5DEF5" \
         "area:auth:5319E7" "area:tasks:5319E7" "area:timer:5319E7" "area:dashboard:5319E7" \
         "area:settings:5319E7" "area:sync:5319E7" \
         "owner:aboubacar:FBCA04" "owner:jaden:FBCA04" "owner:alameen:FBCA04" "owner:yousef:FBCA04"; do
  gh label create "${l%:*}" --color "${l##*:}" --force >/dev/null
done

for m in "Gate 1: Library frozen (Day 2)" "Gate 2: All screens drawn (Day 5)" \
         "Gate 3: Clickable end to end (Day 7)" "Gate 4: Submitted (Day 9)"; do
  gh api "repos/$REPO/milestones" -f title="$m" >/dev/null || true
done
G1="Gate 1: Library frozen (Day 2)"; G2="Gate 2: All screens drawn (Day 5)"
G3="Gate 3: Clickable end to end (Day 7)"; G4="Gate 4: Submitted (Day 9)"

# ID|Screen|Spec|owner|area|required/optional|reviewer
SCREENS='A1|Login, wrong-credentials error|1.2, 1.4|yousef|auth|required|aboubacar
A2|Register with errors|1.1|yousef|auth|required|aboubacar
A3|Forgot password: enter email|1.5|yousef|auth|required|aboubacar
A4|Reset link sent|1.5|yousef|auth|required|aboubacar
A5|Set new password, then success|1.5|yousef|auth|required|aboubacar
A6|Profile|1.6|yousef|auth|required|aboubacar
A7|Log out confirmation|1.3|yousef|auth|required|aboubacar
T1|Task list (open), sort, Focus button|2.1, 2.5, 2.6|alameen|tasks|required|jaden
T2|Task list, Completed tab, Reopen|2.4|alameen|tasks|required|jaden
T3|Create task with validation|2.1|alameen|tasks|required|jaden
T4|Edit task|2.2|alameen|tasks|required|jaden
T5|Delete confirmation|2.3|alameen|tasks|required|jaden
T6|Empty task list|2.1|alameen|tasks|required|jaden
P1|Timer: Focus idle|3.2, 3.5, 2.6|jaden|timer|required|yousef
P2|Timer: Focus running|3.1, 3.5|jaden|timer|required|yousef
P3|Timer: paused|3.1|jaden|timer|required|yousef
P4|Stop confirmation|3.1, 3.6|jaden|timer|required|yousef
P5|Timer: Short break|3.2|jaden|timer|required|yousef
P6|Timer: Long break|3.3|jaden|timer|required|yousef
P7|Alert: focus complete|3.4, 5.1|jaden|timer|required|yousef
P8|Alert: break over|3.4, 5.1|jaden|timer|required|yousef
P9|Choose a task for this session|2.6|jaden|timer|required|yousef
D1|Dashboard|4.2, 4.3|aboubacar|dashboard|optional|alameen
D2|Dashboard empty state|4.4|aboubacar|dashboard|optional|alameen
N1|Settings: timer lengths|3.2|aboubacar|settings|optional|alameen
N2|Settings: notification switches|5.3|aboubacar|settings|optional|alameen
N3|Deadline reminder banner + system notification|5.1, 5.2|aboubacar|settings|optional|alameen
S1|Sync status states in header|6.1, 6.2|alameen|sync|optional|jaden
S2|Sync error banner with Retry|6.4b|alameen|sync|optional|jaden
S3|Second-device view|6.3, 6.4|alameen|sync|optional|jaden'

while IFS='|' read -r id name spec owner area req reviewer; do
  gh issue create --title "$id – $name" \
    --body "**Spec:** $spec
**Owner:** $owner · **Reviewer:** $reviewer
**Frame name:** \`${id}_Name_State\`
**Figma link:** _add here_

See docs/screen-inventory.md and docs/design-system.md.

- [ ] Drawn from Library components only
- [ ] Error / empty / focus states included
- [ ] Sam Rivera sample data
- [ ] Peer reviewed" \
    --label "screen,$req,area:$area,owner:$owner" --milestone "$G2" >/dev/null
  echo "created $id"
done <<< "$SCREENS"

mk() { gh issue create --title "$1" --body "$2" --label "task,$3" --milestone "$4" >/dev/null; echo "created: $1"; }

mk "Kickoff: settle open questions" "Deadline, spec 4.3 Stop/Reset, Figma file owner, SRS update. See README." "owner:aboubacar" "$G1"
mk "Set up Figma file, pages, naming rule, invite team" "Pages: Cover, Library, 1 Auth … 8 Screenshots. Naming: ID_Name_State." "owner:aboubacar" "$G1"
mk "Draw flow map + write Sam Rivera sample-data sheet" "See docs/sample-data.md" "owner:aboubacar" "$G1"
mk "Choose look + set colour/type/spacing styles" "See docs/design-system.md" "owner:yousef" "$G1"
mk "Build and publish Library; freeze v1 end of Day 2" "Buttons, inputs, switch, dropdown, chips/tags, modal, toast, banner, cards, app shell with sync slot." "owner:yousef" "$G1"
mk "List timer states + draft usability test script" "idle, running, paused, stopped, break, alert" "owner:jaden" "$G1"
mk "Timer component set (Mode x State variants)" "Focus/Short/Long x Idle/Running/Paused; 96px+ tabular digits, progress ring, 4-dot counter." "owner:jaden" "$G1"
mk "App benchmark (3 apps) + share Figma tutorials" "5 lines on lists/sorting/priority; tutorials on components, overlays, after-delay." "owner:alameen" "$G1"
mk "Wire Auth flows" "Login→Timer; Register→Timer; Forgot→Sent→New password→Login; Profile→Log out→Login." "owner:yousef,area:auth" "$G2"
mk "Wire Timer flows" "Start→P2, Pause→P3, Resume→P2, Stop→P4→P1, Reset→P1, Skip to 00:00→P7→P5→P8→P1." "owner:jaden,area:timer" "$G2"
mk "Wire Task flows" "Create→T1+toast; edit; delete T5→T1; Complete→T2, Reopen→T1; sort; save fails→S2→Retry→T1." "owner:alameen,area:tasks" "$G2"
mk "Peer reviews (ring: Aboubacar→Yousef→Jaden→Al-Ameen→Aboubacar)" "Click every link; leave Figma comments tagged with owner." "owner:aboubacar" "$G2"
mk "Build Prototype page: connect all flows" "Cross-feature links: task Focus→timer, finished session→dashboard, Log out→Login. Start frame = Login." "owner:aboubacar" "$G3"
mk "Accessibility pass over all 30 screens" "Contrast, text size, focus states, 44px targets; log fixes for owners." "owner:yousef" "$G3"
mk "Book 5 testers and run usability sessions" "See docs/usability-testing.md" "owner:jaden" "$G3"
mk "End-to-end walkthrough + fix list" "Gate 3 whole-team walkthrough." "owner:aboubacar" "$G3"
mk "Stretch: 4 mobile frames (Login, Timer, Task list, Dashboard)" "390x844. Only if on schedule." "optional" "$G3"
mk "Final QA checklist (Day 8)" "See docs/usability-testing.md" "owner:aboubacar" "$G4"
mk "Export screenshots (PNG 2x), set view link, test incognito" "Login, Register, Forgot, Profile, Task list, Create task, Timer idle/running, Short break, Alert, Dashboard, Settings, Sync error." "owner:aboubacar" "$G4"
mk "Usability notes page: 5 testers + design changes" "Demographics, issues, changes made." "owner:jaden" "$G4"
mk "Submit link + screenshots; team checks receipt" "Re-test link in incognito on Day 9." "owner:aboubacar" "$G4"
echo "Done. Add a Project board at https://github.com/$REPO/projects and add all issues."
./scripts/welcome.sh || bash scripts/welcome.sh
