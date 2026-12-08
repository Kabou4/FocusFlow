// Lengths in minutes. Change these to test quickly (e.g. focus: 0.1 = 6 seconds).
const LEN = { focus: 25, short: 5, long: 15 };
const NAME = { focus: 'Focus', short: 'Short break', long: 'Long break' };

let mode = 'focus';          // 'focus' | 'short' | 'long'
let done = 0;                // completed focus sessions
let state = 'idle';          // 'idle' | 'running' | 'paused'
let left = LEN.focus * 60000; // milliseconds left
let endsAt = 0;              // clock time when the timer hits zero
let tick = null;
let autoBreaks = true;         // start a break by itself when focus ends
let soundOn = true;            // play a chime when a timer ends
let notifyOn = false;          // show a browser notification when a timer ends
let sessionStart = null;      // when the current focus session began (kept across pauses)

const $ = id => document.getElementById(id);

function show() {
  const s = Math.max(0, Math.ceil(left / 1000));
  const text = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  $('time').textContent = text;
  $('mode').textContent = NAME[mode];
  $('count').textContent = done + ' of 4 focus sessions done';
  $('start').hidden = state !== 'idle';
  $('pause').hidden = state !== 'running';
  $('resume').hidden = state !== 'paused';
  $('reset').hidden = state !== 'paused';
  $('stop').hidden = state === 'idle';
  document.body.className = mode === 'focus' ? '' : mode;
  document.title = text + ' ' + NAME[mode];
}

function run() {
  if (state === 'idle' && mode === 'focus') sessionStart = Date.now();   // a fresh focus session
  state = 'running';
  endsAt = Date.now() + left;
  clearInterval(tick);
  tick = setInterval(() => {
    left = endsAt - Date.now();
    if (left <= 0) { left = 0; finish(); } else { show(); }
  }, 250);
  show();
}

// Called by settings.js after settings load or are saved. New lengths apply to the NEXT session.
function applyTimerSettings(c) {
  LEN.focus = c.focusMinutes; LEN.short = c.shortMinutes; LEN.long = c.longMinutes;
  autoBreaks = c.autoStartBreaks; soundOn = c.soundOn; notifyOn = c.browserNotify;
  if (state === 'idle') { left = LEN[mode] * 60000; show(); }     // a timer that is waiting shows the new length
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime + i * 0.25;
      osc.frequency.value = freq; osc.connect(gain); gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.start(t); osc.stop(t + 0.25);
    });
    setTimeout(() => ctx.close(), 800);
  } catch (e) { /* audio is not available: stay silent */ }
}

// Sound and notification when a timer ends, if the person turned them on.
function signalEnd(title, body) {
  if (soundOn) playChime();
  if (notifyOn && 'Notification' in window && Notification.permission === 'granted') {
    try { new Notification(title, { body }); } catch (e) { /* ignore */ }
  }
}

function finish() {
  clearInterval(tick);
  if (mode === 'focus') {
    done++;
    if (typeof recordFocusSession === 'function')                       // defined in dashboard.js
      recordFocusSession({ startedAt: new Date(sessionStart || Date.now() - LEN.focus * 60000).toISOString(), plannedSeconds: Math.round(LEN.focus * 60), taskId: typeof selectedTaskId === 'undefined' ? null : selectedTaskId });
    mode = done % 4 === 0 ? 'long' : 'short';
    left = LEN[mode] * 60000;
    if (autoBreaks) run(); else { state = 'idle'; show(); }     // start the break by itself, or wait for Start
    signalEnd('Focus session complete', 'Time for a ' + NAME[mode].toLowerCase() + '.');
    alert('Focus session complete. Time for a ' + NAME[mode].toLowerCase() + '.');
  } else {
    mode = 'focus';
    left = LEN.focus * 60000;
    state = 'idle';                         // wait for the user to press Start
    show();
    signalEnd('Break over', 'Back to focus when you are ready.');
    alert('Break over. Back to focus when you are ready.');
  }
}

$('start').onclick = run;
$('resume').onclick = run;
$('pause').onclick = () => {
  left = endsAt - Date.now();
  clearInterval(tick);
  state = 'paused';
  show();
};
$('reset').onclick = () => {              // current mode back to full length
  left = LEN[mode] * 60000;
  state = 'idle';
  show();
};
$('stop').onclick = () => {
  if (!confirm('Stop this session? It will not be counted.')) return;
  clearInterval(tick);
  mode = 'focus';
  left = LEN.focus * 60000;
  state = 'idle';
  show();
};

show();