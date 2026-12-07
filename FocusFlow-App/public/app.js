const LEN = { focus: 25, short: 5, long: 15 };   // minutes
const NAME = { focus: 'Focus', short: 'Short break', long: 'Long break' };
let mode = 'focus', done = 0, state = 'idle', endsAt = 0, left = LEN.focus * 60000, tick;

const $ = id => document.getElementById(id);
function show() {
  const s = Math.max(0, Math.ceil(left / 1000));
  $('time').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  $('mode').textContent = NAME[mode];
  $('count').textContent = done + ' of 4 focus sessions done';
  $('start').hidden = state !== 'idle';
  $('pause').hidden = state !== 'running';
  $('resume').hidden = state !== 'paused';
  $('stop').hidden = state === 'idle';
  $('reset').hidden = state !== 'paused';
  document.title = $('time').textContent + ' ' + NAME[mode];
}
function run() {
  state = 'running'; endsAt = Date.now() + left;
  clearInterval(tick);
  tick = setInterval(() => { left = endsAt - Date.now(); if (left <= 0) finish(); show(); }, 250);
  show();
}
function finish() {
  clearInterval(tick);
  if (mode === 'focus') {
    done++; alert('Focus session complete');
    mode = done % 4 === 0 ? 'long' : 'short';
    left = LEN[mode] * 60000; run();            // break starts automatically
  } else {
    alert('Break over');
    mode = 'focus'; left = LEN.focus * 60000; state = 'idle'; show();   // waits for Start
  }
}
$('start').onclick = run;
$('pause').onclick = () => { left = endsAt - Date.now(); clearInterval(tick); state = 'paused'; show(); };
$('resume').onclick = run;
$('stop').onclick = () => {
  if (!confirm('Stop this session? It will not be counted.')) return;
  clearInterval(tick); mode = 'focus'; left = LEN.focus * 60000; state = 'idle'; show();
};
$('reset').onclick = () => { left = LEN[mode] * 60000; state = 'idle'; show(); };
show();