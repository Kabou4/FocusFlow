# Design system

Text needs 4.5:1 contrast, controls and icons 3:1.

| Role | Hex | Contrast | Use |
|---|---|---|---|
| Text | #1F2430 | 14.3:1 on page | Body, headings |
| Muted text | #5B6270 | 5.6:1 on page | Hints, captions |
| Page background | #F7F5F2 | n/a | App background |
| Focus (tomato) | #C23B22 | 5.3:1 w/ white | Focus mode, primary buttons |
| Short break (green) | #2E7D5B | 5.0:1 w/ white | Short break |
| Long break (blue) | #2B5BA8 | 6.6:1 w/ white | Long break |
| High priority | #B3261E | 6.5:1 on white | Tag text + flag icon |
| Medium priority | #8A5300 | 6.3:1 on white | Tag text + half-flag icon |
| Low priority | #2E7D5B | 5.0:1 on white | Tag text + outline-flag icon |

- **Type:** one sans-serif family (Inter or similar). Timer digits 96 px bold, tabular numerals; titles 28 px; body 16 px; nothing under 14 px.
- **Layout:** 8-pt grid, 12 px radius, 12-column grid on 1440 px frames, 240 px sidebar.
- **States:** every control has default, hover, focus (2 px ring), disabled; inputs also error (message says how to fix).
- **Never colour alone:** priority and mode also use a word.
- **Targets/labels:** buttons and toggles ≥ 44 px tall; visible input labels.
- **Content:** real copy, no lorem ipsum; sentence case; time as mm:ss.
- **Dark theme:** optional stretch via Figma variables.
