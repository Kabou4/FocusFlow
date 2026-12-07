# Screen inventory

| ID | Screen | Spec | Owner |
|---|---|---|---|
| A1 | Login, wrong-credentials error (one message, doesn't say which field) | 1.2, 1.4 | Yousef |
| A2 | Register, errors: invalid email, email taken, password under 8 chars | 1.1 | Yousef |
| A3 | Forgot password: enter email | 1.5 | Yousef |
| A4 | Reset link sent | 1.5 | Yousef |
| A5 | Set new password, then success | 1.5 | Yousef |
| A6 | Profile: edit display name, view email and sync status, Log out | 1.6 | Yousef |
| A7 | Log out confirmation | 1.3 | Yousef |
| T1 | Task list (open): priority tag, due date, sort, Focus button per row | 2.1, 2.5, 2.6 | Al-Ameen |
| T2 | Task list, Completed tab, Reopen | 2.4 | Al-Ameen |
| T3 | Create task: title (1–100 chars), description, priority, due date, validation | 2.1 | Al-Ameen |
| T4 | Edit task | 2.2 | Al-Ameen |
| T5 | Delete confirmation | 2.3 | Al-Ameen |
| T6 | Empty task list | 2.1 | Al-Ameen |
| P1 | Timer: Focus, idle, current task shown | 3.2, 3.5, 2.6 | Jaden |
| P2 | Timer: Focus, running (Pause, Stop) | 3.1, 3.5 | Jaden |
| P3 | Timer: paused (Resume, Stop, Reset) | 3.1 | Jaden |
| P4 | Stop confirmation: session won't count | 3.1, 3.6 | Jaden |
| P5 | Timer: Short break, running | 3.2 | Jaden |
| P6 | Timer: Long break, running (after 4th focus) | 3.3 | Jaden |
| P7 | Alert: focus complete, break next | 3.4, 5.1 | Jaden |
| P8 | Alert: break over, back to focus | 3.4, 5.1 | Jaden |
| P9 | Choose a task for this session, or none | 2.6 | Jaden |
| D1 | Dashboard: today's sessions, focus time, tasks done, last 7 days | 4.2, 4.3 | Aboubacar |
| D2 | Dashboard empty state | 4.4 | Aboubacar |
| N1 | Settings: timer lengths (25 / 5 / 15 default) | 3.2 | Aboubacar |
| N2 | Settings: notification prefs, sound and deadline reminders as separate switches | 5.3 | Aboubacar |
| N3 | Deadline reminder banner + system notification example | 5.1, 5.2 | Aboubacar |
| S1 | Sync status states in header: synced, syncing | 6.1, 6.2 | Al-Ameen |
| S2 | Sync error banner with Retry; typed input stays | 6.4b | Al-Ameen |
| S3 | Second-device view: same tasks and settings after sign-in | 6.3, 6.4 | Al-Ameen |

The baseline spec numbers two items 6.4, so retry-on-error is written 6.4b here.
The app shell (sidebar + header with sync status) is a shared Library component by Yousef, not a screen.
