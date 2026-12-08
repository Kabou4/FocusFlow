// ---------- Saving finished focus sessions ----------
// If the server cannot be reached, the session waits in this queue (in the browser) and is sent later.
let sessionQueue = [];
try { sessionQueue = JSON.parse(localStorage.getItem('pendingSessions') || '[]'); } catch { sessionQueue = []; }
const saveQueue = () => { try { localStorage.setItem('pendingSessions', JSON.stringify(sessionQueue)); } catch { /* storage blocked */ } };

async function recordFocusSession(info) {
  if (!currentUser) return;                                   // nobody logged in: nothing to save
  sessionQueue.push({ ...info, userId: currentUser.id });
  saveQueue();
  await flushSessions();
}

async function flushSessions() {
  if (!currentUser) return;
  // Only send sessions that belong to the person who is logged in now.
  for (const item of sessionQueue.filter(s => s.userId === currentUser.id)) {
    try {
      await api('/sessions', { method: 'POST', body: JSON.stringify(item) });
    } catch (e) {
      if (e.status !== 400) return;                          // network problem or logged out: keep it and try later
      // 400 means the server will never accept it, so drop it instead of retrying forever
    }
    sessionQueue = sessionQueue.filter(s => s !== item);
    saveQueue();
  }
}

// ---------- Dashboard ----------
const dayLabel = (date, isToday) =>
  isToday ? 'Today' : new Date(date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' });

async function loadStats() {
  byId('dashError').hidden = true;
  try {
    await flushSessions();                                   // make sure a just-finished session is counted
    const tz = encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
    drawStats(await api('/sessions/stats?tz=' + tz));
  } catch (e) {
    byId('dashErrorText').textContent = e.message + ' The numbers below may be out of date.';
    byId('dashError').hidden = false;
  }
}

function drawStats(s) {
  byId('stSessions').textContent = s.today.sessions;
  byId('stSessionsNote').textContent = 'Goal: ' + s.goal + ' sessions';
  byId('stMinutes').textContent = s.today.minutes + ' min';
  byId('stMinutesNote').textContent = s.today.sessions ? 'Across ' + s.today.sessions + (s.today.sessions === 1 ? ' session' : ' sessions') : 'Nothing yet today';
  byId('stWeek').textContent = s.week.minutes + ' min';
  byId('stWeekNote').textContent = s.best
    ? 'Best day: ' + new Date(s.best.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' }) + ', ' + s.best.minutes + ' min'
    : 'No sessions yet';
  byId('stDone').textContent = s.tasks.done;
  byId('stDoneNote').textContent = s.tasks.open + ' still open';

  const bars = byId('bars');
  bars.textContent = '';
  byId('dashEmpty').hidden = s.week.sessions > 0;
  bars.hidden = s.week.sessions === 0;
  const max = Math.max(...s.days.map(d => d.minutes), 1);
  s.days.forEach((d, i) => {
    const col = document.createElement('div');
    col.className = 'col';
    const value = document.createElement('span'); value.className = 'val'; value.textContent = d.minutes;
    const bar = document.createElement('div'); bar.className = 'bar'; bar.style.height = Math.max(4, Math.round(d.minutes / max * 160)) + 'px';
    const label = document.createElement('span'); label.className = 'day'; label.textContent = dayLabel(d.date, i === s.days.length - 1);
    col.append(value, bar, label);
    bars.append(col);
  });
}

byId('dashRetry').onclick = loadStats;
byId('dashGo').onclick = () => showView('app');