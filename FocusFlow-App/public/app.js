// Lengths in minutes. Change these to test quickly (e.g. focus: 0.1 = 6 seconds).
const LEN = { focus: 25, short: 5, long: 15 };
const NAME = { focus: 'Focus', short: 'Short break', long: 'Long break' };

let mode = 'focus';          // 'focus' | 'short' | 'long'
let done = 0;                // completed focus sessions
let state = 'idle';          // 'idle' | 'running' | 'paused'
let left = LEN.focus * 60000; // milliseconds left
let endsAt = 0;              // clock time when the timer hits zero
let tick = null;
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

function finish() {
  clearInterval(tick);
  if (mode === 'focus') {
    done++;
    if (typeof recordFocusSession === 'function')                       // defined in dashboard.js
      recordFocusSession({ startedAt: new Date(sessionStart || Date.now() - LEN.focus * 60000).toISOString(), plannedSeconds: Math.round(LEN.focus * 60), taskId: typeof selectedTaskId === 'undefined' ? null : selectedTaskId });
    mode = done % 4 === 0 ? 'long' : 'short';
    left = LEN[mode] * 60000;
    run();                                  // the break starts by itself
    alert('Focus session complete. Time for a ' + NAME[mode].toLowerCase() + '.');
  } else {
    mode = 'focus';
    left = LEN.focus * 60000;
    state = 'idle';                         // wait for the user to press Start
    show();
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