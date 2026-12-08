// ---------- Sync status chip ----------
// The chip in the top bar says whether the last contact with the server worked.
let inflight = 0;            // requests in progress
let syncFailed = false;      // did the most recent request fail?
let lastOk = Date.now();     // when a request last worked
let slowTimer = null;
let refreshing = false;

function syncStart() {
  inflight++;
  clearTimeout(slowTimer);                                   // only show "Syncing…" if it takes a moment, so the chip does not flicker
  slowTimer = setTimeout(() => { if (inflight > 0) drawSync('syncing'); }, 300);
}

function syncEnd(ok) {
  inflight = Math.max(0, inflight - 1);
  syncFailed = !ok;
  if (ok) lastOk = Date.now();
  if (inflight === 0) { clearTimeout(slowTimer); drawSync(); }
}

function drawSync(forced) {
  const chip = byId('syncChip');
  let kind, text;
  if (forced === 'syncing') { kind = 'syncing'; text = 'Syncing…'; }
  else if (syncFailed) { kind = 'failed'; text = 'Sync failed. Retry'; }
  else {
    kind = 'ok';
    const min = Math.floor((Date.now() - lastOk) / 60000);
    text = min < 1 ? 'Synced just now' : 'Synced ' + min + ' min ago';
  }
  chip.className = 'chip-sync ' + kind;
  chip.textContent = text;
}

// Reload from the server: save any waiting focus sessions, then refresh whatever is on screen.
async function refreshAll() {
  if (!currentUser || refreshing) return;
  refreshing = true;
  try {
    await flushSessions();
    if (activeView === 'dashboard') await loadStats(); else await loadTasks();
  } finally { refreshing = false; }
}

byId('syncChip').onclick = refreshAll;                       // click to retry, or to sync now

// Keep several devices in step: refresh every 20 seconds while this tab is visible, and when it comes back into view.
setInterval(() => {
  if (currentUser && !document.hidden && inflight === 0 && (activeView === 'app' || activeView === 'dashboard')) refreshAll();
}, 20000);
setInterval(() => { if (inflight === 0) drawSync(); }, 30000);   // "Synced 2 min ago" keeps counting
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshAll(); });
window.addEventListener('online', refreshAll);
window.addEventListener('offline', () => { syncFailed = true; drawSync(); });