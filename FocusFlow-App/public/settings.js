// ---------- Settings ----------
let settings = { focusMinutes: 25, shortMinutes: 5, longMinutes: 15, autoStartBreaks: true, soundOn: true, remindersOn: true, browserNotify: false };

async function loadSettings() {
  try { settings = await api('/settings'); } catch (e) { /* keep the defaults if the server cannot be reached */ }
  applyTimerSettings(settings);        // in app.js
  fillSettingsForm();
}

function fillSettingsForm() {
  byId('setFocus').value = settings.focusMinutes;
  byId('setShort').value = settings.shortMinutes;
  byId('setLong').value = settings.longMinutes;
  byId('setAuto').checked = settings.autoStartBreaks;
  byId('setReminders').checked = settings.remindersOn;
  byId('setSound').checked = settings.soundOn;
  byId('setNotify').checked = settings.browserNotify && 'Notification' in window && Notification.permission === 'granted';
  byId('setNotify').disabled = !('Notification' in window);
  byId('notifyHint').hidden = 'Notification' in window;
  byId('settingsMsg').hidden = true;
  byId('settingsError').hidden = true;
}

byId('settingsForm').addEventListener('submit', async e => {
  e.preventDefault();
  byId('settingsMsg').hidden = true;
  setError('settingsError', '');                                  // setError is in auth.js
  const button = e.target.querySelector('button[type=submit]');
  button.disabled = true;
  try {
    const body = {
      focusMinutes: Number(byId('setFocus').value), shortMinutes: Number(byId('setShort').value), longMinutes: Number(byId('setLong').value),
      autoStartBreaks: byId('setAuto').checked, soundOn: byId('setSound').checked,
      remindersOn: byId('setReminders').checked, browserNotify: byId('setNotify').checked,
    };
    const limits = [['focusMinutes', 1, 120, 'Focus length'], ['shortMinutes', 1, 60, 'Short break'], ['longMinutes', 1, 60, 'Long break']];
    for (const [k, min, max, label] of limits)
      if (!Number.isInteger(body[k]) || body[k] < min || body[k] > max) throw new Error(label + ' must be a whole number from ' + min + ' to ' + max + ' minutes.');

    let blocked = false;
    if (body.browserNotify && Notification.permission !== 'granted') {          // ask the browser for permission first
      blocked = (await Notification.requestPermission()) !== 'granted';
      if (blocked) body.browserNotify = false;
    }
    settings = await api('/settings', { method: 'PUT', body: JSON.stringify(body) });
    applyTimerSettings(settings);
    fillSettingsForm();
    const msg = byId('settingsMsg');
    msg.textContent = blocked
      ? 'Settings saved, but your browser blocked notifications. Allow them for this site in your browser settings to turn them on.'
      : 'Settings saved.';
    msg.hidden = false;
  } catch (err) {
    setError('settingsError', err.message);
  } finally {
    button.disabled = false;
  }
});

// ---------- Due-date reminders ----------
// A reminder for each open task due today or tomorrow, shown once per task per day.
function shownReminders() {
  try { return JSON.parse(localStorage.getItem('remindersShown') || '{}'); } catch { return {}; }
}

function checkReminders() {
  if (!currentUser || !settings.remindersOn) return;
  const day = localDate(0), tomorrow = localDate(1);
  const all = shownReminders(), shown = {};
  for (const k of Object.keys(all)) if (all[k] === day) shown[k] = day;       // forget reminders from earlier days
  const box = byId('reminders');

  for (const t of tasks) {
    if (isDone(t) || (t.due !== day && t.due !== tomorrow)) continue;
    const key = currentUser.id + ':' + t._id;
    if (shown[key]) continue;                                                   // already shown today
    shown[key] = day;
    const when = t.due === day ? 'today' : 'tomorrow';
    const text = 'Reminder: “' + t.title + '” is due ' + when + '.';

    const banner = document.createElement('div');
    banner.className = 'banner warn';
    const span = document.createElement('span'); span.textContent = text;
    const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Dismiss';
    close.onclick = () => banner.remove();
    banner.append(span, close);
    box.append(banner);

    if (settings.browserNotify && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification('Task due ' + when, { body: t.title }); } catch (e) { /* ignore */ }
    }
  }
  try { localStorage.setItem('remindersShown', JSON.stringify(shown)); } catch (e) { /* storage blocked */ }
}