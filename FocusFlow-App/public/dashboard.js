const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function dayLabel(key, isToday) {
  const [y, m, d] = key.split('-').map(Number);
  const name = DAY_NAMES[new Date(y, m - 1, d).getDay()];
  return isToday ? name + ' (today)' : name;
}

async function loadStats() {
  const errBox = document.getElementById('stats-error');
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const stats = await api('/sessions/stats?tz=' + encodeURIComponent(tz));
    errBox.hidden = true;
    renderStats(stats);
  } catch (e) {
    errBox.hidden = false;
    errBox.textContent = 'Could not load your stats. ';
    const retry = document.createElement('button');
    retry.textContent = 'Retry';
    retry.onclick = loadStats;
    errBox.append(retry);
  }
}

function renderStats(s) {
  const cards = [
    ['Sessions today',  s.today.sessions,            s.today.minutes + ' minutes of focus'],
    ['Focus time today', s.today.minutes + ' min',    s.today.sessions + ' sessions'],
    ['Last 7 days',     s.weekMinutes + ' min',      s.weekSessions + ' sessions'],
    ['Tasks completed', s.tasksDone,                 'of ' + s.tasksTotal + ' tasks'],
  ];
  document.getElementById('stat-cards').innerHTML = cards.map(([label, value, note]) =>
    `<div class="stat-card"><p class="stat-label">${label}</p><p class="stat-value">${value}</p><p class="stat-note">${note}</p></div>`
  ).join('');

  const empty = s.weekSessions === 0;
  document.getElementById('dash-empty').hidden = !empty;
  document.getElementById('week-card').hidden = empty;
  if (empty) return;

  const max = Math.max(...s.days.map(d => d.minutes), 1);
  document.getElementById('bars').innerHTML = s.days.map((d, i) => {
    const label = dayLabel(d.date, i === 6);
    const h = d.minutes === 0 ? 4 : Math.max(8, Math.round((d.minutes / max) * 200));
    return `<div class="bar-col">
      <span class="bar-value">${d.minutes}</span>
      <div class="bar" style="height:${h}px" role="img" aria-label="${d.minutes} minutes on ${label}"></div>
      <span class="bar-label${i === 6 ? ' today' : ''}">${label}</span>
    </div>`;
  }).join('');
}