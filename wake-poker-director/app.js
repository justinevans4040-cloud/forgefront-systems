(function () {
'use strict';
const APP_VERSION = '2.0.1-ui-first';
const SCHEMA_VERSION = 2;
const KEY = 'wakePokerDirector.v2';
const LEGACY_KEY = 'wakePokerDirector.v1';
const PREF_KEY = 'wakePokerDirector.preferences.v1';
const SNAPSHOT_KEY = 'wakePokerDirector.snapshots.v1';
const DB_NAME = 'wakePokerDirector';
const DB_STORE = 'documents';
const MAX_ACTIVITY = 250;
const MAX_SNAPSHOTS = 12;
const MAX_HISTORY = 30;
const AUTO_SNAPSHOT_MUTATIONS = 8;
const AUTO_SNAPSHOT_MS = 5 * 60 * 1000;
const nowIso = () => new Date().toISOString();
const clone = value => typeof structuredClone === 'function'
? structuredClone(value)
: JSON.parse(JSON.stringify(value));
const defaults = {
meta: {
schemaVersion: SCHEMA_VERSION,
appVersion: APP_VERSION,
createdAt: nowIso(),
updatedAt: nowIso(),
lastAction: 'Tournament created'
},
settings: {
eventName: "Friday Night Hold'em",
gameType: "No-Limit Hold'em",
buyin: 60,
fee: 10,
startingStack: 30000,
seatsPerTable: 9,
reentryLimit: 1,
lateRegLevel: 6
},
levels: [
{ minutes: 20, small: 100, big: 200, ante: 200 },
{ minutes: 20, small: 200, big: 300, ante: 300 },
{ minutes: 20, small: 200, big: 400, ante: 400 },
{ minutes: 15, small: 300, big: 600, ante: 600 },
{ minutes: 15, small: 400, big: 800, ante: 800 },
{ minutes: 15, small: 500, big: 1000, ante: 1000 },
{ minutes: 15, small: 1000, big: 1500, ante: 1500 },
{ minutes: 15, small: 1000, big: 2000, ante: 2000 },
{ minutes: 15, small: 1500, big: 3000, ante: 3000 },
{ minutes: 15, small: 2000, big: 4000, ante: 4000 }
],
players: [],
incidents: [],
payouts: [50, 30, 20],
activity: [],
currentLevel: 0,
remaining: 1200,
running: false,
timerEndsAt: null,
registrationOpen: true,
nextPlayerId: 1
};
const preferenceDefaults = {
theme: 'emerald',
density: 'comfortable',
scale: '1',
reducedMotion: false,
showTips: true
};
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const setText = (selector, value) => {
const element = $(selector);
if (element) element.textContent = String(value ?? '');
};
const setHtml = (selector, value) => {
const element = $(selector);
if (element) element.innerHTML = value;
};
const moneyFormatter = new Intl.NumberFormat('en-US', {
style: 'currency', currency: 'USD', maximumFractionDigits: 0
});
const numberFormatter = new Intl.NumberFormat('en-US');
const timeFormatter = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' });
const dateTimeFormatter = new Intl.DateTimeFormat([], { dateStyle: 'medium', timeStyle: 'short' });
const money = value => moneyFormatter.format(Number(value) || 0);
const num = value => numberFormatter.format(Number(value) || 0);
const esc = value => String(value ?? '').replace(/[&<>'"]/g, character => ({
'&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
}[character]));
const ordinal = number => {
const n = Number(number) || 0;
const suffixes = ['th', 'st', 'nd', 'rd'];
const value = n % 100;
return n + (suffixes[(value - 20) % 10] || suffixes[value] || suffixes[0]);
};
const relativeTime = dateValue => {
const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
if (Number.isNaN(date.getTime())) return 'Unknown';
const seconds = Math.max(0, Math.round((Date.now() - date.getTime()) / 1000));
if (seconds < 8) return 'Now';
if (seconds < 60) return `${seconds}s ago`;
const minutes = Math.floor(seconds / 60);
if (minutes < 60) return `${minutes}m ago`;
return timeFormatter.format(date);
};
function deepMerge(base, incoming) {
const output = clone(base);
if (!incoming || typeof incoming !== 'object') return output;
for (const [key, value] of Object.entries(incoming)) {
if (Array.isArray(value)) output[key] = clone(value);
else if (value && typeof value === 'object') output[key] = deepMerge(output[key] || {}, value);
else output[key] = value;
}
return output;
}
function normalizeState(candidate) {
const merged = deepMerge(defaults, candidate || {});
merged.meta = merged.meta && typeof merged.meta === 'object' ? merged.meta : {};
merged.meta.schemaVersion = SCHEMA_VERSION;
merged.meta.appVersion = APP_VERSION;
merged.meta.createdAt = merged.meta.createdAt || nowIso();
merged.meta.updatedAt = merged.meta.updatedAt || nowIso();
merged.meta.lastAction = merged.meta.lastAction || 'Tournament loaded';
merged.players = Array.isArray(merged.players) ? merged.players : [];
merged.levels = Array.isArray(merged.levels) && merged.levels.length ? merged.levels : clone(defaults.levels);
merged.payouts = Array.isArray(merged.payouts) && merged.payouts.length ? merged.payouts : clone(defaults.payouts);
merged.incidents = Array.isArray(merged.incidents) ? merged.incidents : [];
merged.activity = Array.isArray(merged.activity) ? merged.activity.slice(0, MAX_ACTIVITY) : [];
merged.currentLevel = Math.max(0, Math.min(Number(merged.currentLevel) || 0, merged.levels.length - 1));
const levelSeconds = Math.max(60, Number(merged.levels[merged.currentLevel].minutes || 1) * 60);
merged.remaining = Math.max(0, Number.isFinite(Number(merged.remaining)) ? Number(merged.remaining) : levelSeconds);
merged.running = Boolean(merged.running);
merged.timerEndsAt = merged.timerEndsAt ? Number(merged.timerEndsAt) : null;
if (merged.running && !merged.timerEndsAt) merged.timerEndsAt = Date.now() + merged.remaining * 1000;
merged.registrationOpen = merged.registrationOpen !== false;
merged.nextPlayerId = Math.max(
Number(merged.nextPlayerId) || 1,
...merged.players.map(player => (Number(player.id) || 0) + 1),
1
);
merged.players = merged.players.map(player => ({
id: Number(player.id) || merged.nextPlayerId++,
name: String(player.name || 'Player'),
stack: Math.max(0, Number(player.stack) || 0),
status: player.status === 'out' ? 'out' : 'active',
reentries: Math.max(0, Number(player.reentries) || 0),
table: player.table ? Number(player.table) : null,
seat: player.seat ? Number(player.seat) : null,
finish: player.finish ? Number(player.finish) : null,
registeredAt: player.registeredAt || nowIso(),
eliminatedAt: player.eliminatedAt || null
}));
return merged;
}
let hadPersistentState = false;
function loadState() {
try {
const current = localStorage.getItem(KEY);
if (current) {
hadPersistentState = true;
return normalizeState(JSON.parse(current));
}
const legacy = localStorage.getItem(LEGACY_KEY);
if (legacy) {
hadPersistentState = true;
const migrated = normalizeState(JSON.parse(legacy));
migrated.meta.lastAction = 'Migrated from WAKE Poker Director v1';
return migrated;
}
} catch (error) {
console.warn('Unable to load saved tournament state.', error);
}
return normalizeState(defaults);
}
function loadPreferences() {
try {
const saved = JSON.parse(localStorage.getItem(PREF_KEY));
return { ...preferenceDefaults, ...(saved && typeof saved === 'object' ? saved : {}) };
} catch {
return { ...preferenceDefaults };
}
}
function loadSnapshots() {
try {
const saved = JSON.parse(localStorage.getItem(SNAPSHOT_KEY));
return Array.isArray(saved) ? saved.slice(0, MAX_SNAPSHOTS) : [];
} catch {
return [];
}
}
let state = loadState();
let preferences = loadPreferences();
let snapshots = loadSnapshots();
let ticker = null;
let saveTimer = null;
let toastTimer = null;
let renderFrame = null;
let lastRenderedSecond = -1;
let lastAutoSnapshot = Date.now();
let mutationCount = 0;
const undoStack = [];
const redoStack = [];
const entries = () => state.players.reduce((total, player) => total + 1 + (Number(player.reentries) || 0), 0);
const activePlayers = () => state.players.filter(player => player.status === 'active');
const prizePool = () => entries() * Number(state.settings.buyin || 0);
const chipsInPlay = () => activePlayers().reduce((total, player) => total + (Number(player.stack) || 0), 0);
const currentLevel = () => state.levels[state.currentLevel] || state.levels[0];
const formatClock = seconds => {
const value = Math.max(0, Math.floor(Number(seconds) || 0));
return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
};
function toast(text) {
clearTimeout(toastTimer);
const element = $('#toast');
if (!element) return;
element.textContent = text;
element.classList.add('show');
toastTimer = setTimeout(() => element.classList.remove('show'), 2100);
}
function log(text) {
state.activity.unshift({ time: nowIso(), text });
state.activity = state.activity.slice(0, MAX_ACTIVITY);
state.meta.lastAction = text;
}
function updateSaveState(mode, text) {
const element = $('#saveState');
if (!element) return;
element.classList.toggle('saving', mode === 'saving');
element.classList.toggle('error', mode === 'error');
const label = Array.from(element.childNodes).find(node => node.nodeType === 3);
if (label) label.textContent = ` ${text}`;
else element.append(` ${text}`);
}
function openDatabase() {
return new Promise((resolve, reject) => {
if (!('indexedDB' in window)) return reject(new Error('IndexedDB unavailable'));
const request = indexedDB.open(DB_NAME, 1);
request.onupgradeneeded = () => {
const database = request.result;
if (!database.objectStoreNames.contains(DB_STORE)) {
database.createObjectStore(DB_STORE, { keyPath: 'id' });
}
};
request.onsuccess = () => resolve(request.result);
request.onerror = () => reject(request.error || new Error('IndexedDB open failed'));
});
}
async function mirrorToIndexedDB(documentState) {
try {
const database = await openDatabase();
await new Promise((resolve, reject) => {
const transaction = database.transaction(DB_STORE, 'readwrite');
transaction.objectStore(DB_STORE).put({
id: 'current',
updatedAt: documentState.meta.updatedAt,
data: clone(documentState)
});
transaction.oncomplete = resolve;
transaction.onerror = () => reject(transaction.error || new Error('IndexedDB write failed'));
});
database.close();
} catch {
}
}
async function loadIndexedMirror() {
try {
const database = await openDatabase();
const record = await new Promise((resolve, reject) => {
const transaction = database.transaction(DB_STORE, 'readonly');
const request = transaction.objectStore(DB_STORE).get('current');
request.onsuccess = () => resolve(request.result || null);
request.onerror = () => reject(request.error || new Error('IndexedDB read failed'));
});
database.close();
return record;
} catch {
return null;
}
}
function persistNow() {
clearTimeout(saveTimer);
saveTimer = null;
try {
state.meta.updatedAt = nowIso();
state.meta.appVersion = APP_VERSION;
state.meta.schemaVersion = SCHEMA_VERSION;
localStorage.setItem(KEY, JSON.stringify(state));
updateSaveState('saved', 'Saved locally');
mirrorToIndexedDB(state);
updateStorageUI();
} catch (error) {
console.error('Save failed.', error);
updateSaveState('error', 'Save failed');
toast('Unable to save tournament data');
}
}
function saveSoon(delay = 160) {
updateSaveState('saving', 'Saving…');
clearTimeout(saveTimer);
saveTimer = setTimeout(persistNow, delay);
}
function savePreferences() {
try {
localStorage.setItem(PREF_KEY, JSON.stringify(preferences));
} catch (error) {
console.warn('Unable to save interface preferences.', error);
}
}
function rememberUndo(label) {
undoStack.push({ label, state: clone(state) });
if (undoStack.length > MAX_HISTORY) undoStack.shift();
redoStack.length = 0;
}
function createSnapshot(label = 'Manual recovery point', silent = false) {
const snapshot = {
id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
time: nowIso(),
label,
playerCount: state.players.length,
level: state.currentLevel + 1,
state: clone({ ...state, running: false, timerEndsAt: null })
};
snapshots.unshift(snapshot);
snapshots = snapshots.slice(0, MAX_SNAPSHOTS);
try {
localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshots));
} catch (error) {
console.warn('Unable to save recovery point.', error);
if (!silent) toast('Recovery storage is full');
return;
}
lastAutoSnapshot = Date.now();
mutationCount = 0;
renderSnapshots();
updateStorageUI();
if (!silent) toast('Recovery point saved');
}
function maybeAutoSnapshot(label) {
mutationCount += 1;
if (mutationCount >= AUTO_SNAPSHOT_MUTATIONS || Date.now() - lastAutoSnapshot >= AUTO_SNAPSHOT_MS) {
createSnapshot(`Auto: ${label}`, true);
}
}
function mutate(label, fn, options = {}) {
rememberUndo(label);
fn();
log(label);
if (options.snapshot !== false) maybeAutoSnapshot(label);
scheduleRender();
saveSoon();
}
function undo() {
const previous = undoStack.pop();
if (!previous) return toast('Nothing to undo');
redoStack.push({ label: previous.label, state: clone(state) });
state = normalizeState(previous.state);
syncTimerFromWallClock();
manageTicker();
scheduleRender();
saveSoon();
toast(`Undid: ${previous.label}`);
}
function redo() {
const next = redoStack.pop();
if (!next) return toast('Nothing to redo');
undoStack.push({ label: next.label, state: clone(state) });
state = normalizeState(next.state);
syncTimerFromWallClock();
manageTicker();
scheduleRender();
saveSoon();
toast(`Redid: ${next.label}`);
}
function restoreSnapshot(id) {
const snapshot = snapshots.find(item => item.id === id);
if (!snapshot) return;
if (!confirm(`Restore “${snapshot.label}”? The current state will be saved first.`)) return;
createSnapshot('Before recovery restore', true);
rememberUndo('Restore recovery point');
state = normalizeState(snapshot.state);
state.running = false;
state.timerEndsAt = null;
log(`Restored recovery point: ${snapshot.label}.`);
stopTicker();
scheduleRender();
persistNow();
toast('Recovery point restored');
}
function deleteSnapshot(id) {
const snapshot = snapshots.find(item => item.id === id);
if (!snapshot) return;
if (!confirm(`Delete recovery point “${snapshot.label}”?`)) return;
snapshots = snapshots.filter(item => item.id !== id);
localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshots));
renderSnapshots();
updateStorageUI();
}
function syncTimerFromWallClock() {
if (!state.running) return;
if (!state.timerEndsAt) state.timerEndsAt = Date.now() + state.remaining * 1000;
state.remaining = Math.max(0, Math.ceil((state.timerEndsAt - Date.now()) / 1000));
if (state.remaining === 0) {
state.running = false;
state.timerEndsAt = null;
stopTicker();
log(`Level ${state.currentLevel + 1} completed.`);
toast('Level complete');
saveSoon(0);
}
}
function startTicker() {
if (ticker) return;
ticker = setInterval(() => {
syncTimerFromWallClock();
renderClock();
}, 250);
}
function stopTicker() {
if (ticker) clearInterval(ticker);
ticker = null;
}
function manageTicker() {
if (state.running) startTicker();
else stopTicker();
}
function setLevel(index) {
const next = Math.max(0, Math.min(Number(index) || 0, state.levels.length - 1));
if (next === state.currentLevel) return;
mutate(`Clock moved to level ${next + 1}`, () => {
state.currentLevel = next;
state.remaining = Math.max(60, Number(currentLevel().minutes || 1) * 60);
state.running = false;
state.timerEndsAt = null;
if (state.registrationOpen && state.currentLevel + 1 > Number(state.settings.lateRegLevel || Infinity)) {
state.registrationOpen = false;
state.activity.unshift({ time: nowIso(), text: 'Registration closed at the configured level.' });
}
});
stopTicker();
}
function toggleTimer() {
if (state.running) syncTimerFromWallClock();
mutate(state.running ? 'Tournament clock paused' : 'Tournament clock started', () => {
state.running = !state.running;
state.timerEndsAt = state.running ? Date.now() + state.remaining * 1000 : null;
}, { snapshot: false });
manageTicker();
}
function secureShuffle(values) {
const array = values.slice();
for (let index = array.length - 1; index > 0; index -= 1) {
let random;
if (window.crypto && crypto.getRandomValues) {
const data = new Uint32Array(1);
crypto.getRandomValues(data);
random = data[0] / 4294967296;
} else random = Math.random();
const target = Math.floor(random * (index + 1));
[array[index], array[target]] = [array[target], array[index]];
}
return array;
}
function assignBalanced(players, randomize) {
const size = Math.max(2, Number(state.settings.seatsPerTable) || 9);
const tableCount = Math.max(1, Math.ceil(players.length / size));
const ordered = randomize
? secureShuffle(players)
: players.slice().sort((a, b) => (Number(a.table) || 999) - (Number(b.table) || 999) || (Number(a.seat) || 999) - (Number(b.seat) || 999) || a.id - b.id);
const seatCounts = Array(tableCount).fill(0);
ordered.forEach((player, index) => {
const tableIndex = index % tableCount;
seatCounts[tableIndex] += 1;
player.table = tableIndex + 1;
player.seat = seatCounts[tableIndex];
});
return tableCount;
}
function seatField(randomize = true) {
const active = activePlayers();
if (!active.length) return toast('Register players first');
let tableCount = 0;
mutate(randomize ? 'Player field seated' : 'Tables balanced', () => {
tableCount = assignBalanced(active, randomize);
});
toast(`${active.length} players across ${tableCount} table${tableCount === 1 ? '' : 's'}`);
}
function eliminatePlayer(id) {
const player = state.players.find(item => item.id === id);
if (!player || player.status !== 'active') return;
const finish = activePlayers().length;
mutate(`${player.name} eliminated in ${ordinal(finish)} place`, () => {
player.status = 'out';
player.finish = finish;
player.eliminatedAt = nowIso();
player.table = null;
player.seat = null;
player.stack = 0;
assignBalanced(activePlayers(), false);
});
toast(`${player.name} eliminated`);
}
function reenterPlayer(id) {
const player = state.players.find(item => item.id === id);
if (!player) return;
if (!state.registrationOpen) return toast('Registration is closed');
if ((Number(player.reentries) || 0) >= Number(state.settings.reentryLimit || 0)) return toast('Re-entry limit reached');
mutate(`${player.name} re-entered`, () => {
player.reentries = (Number(player.reentries) || 0) + 1;
player.status = 'active';
player.finish = null;
player.stack = Number(state.settings.startingStack) || 1;
player.eliminatedAt = null;
player.table = null;
player.seat = null;
});
toast('Re-entry recorded');
}
function exportData() {
syncTimerFromWallClock();
persistNow();
const payload = {
product: 'WAKE Poker Tournament Director',
schemaVersion: SCHEMA_VERSION,
appVersion: APP_VERSION,
exportedAt: nowIso(),
state: clone(state),
preferences: clone(preferences)
};
const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
const anchor = document.createElement('a');
anchor.href = URL.createObjectURL(blob);
const safeName = String(state.settings.eventName || 'tournament').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
anchor.download = `wake-poker-${safeName || 'event'}-${new Date().toISOString().slice(0, 10)}.json`;
document.body.appendChild(anchor);
anchor.click();
anchor.remove();
URL.revokeObjectURL(anchor.href);
toast('Tournament backup exported');
}
function validateImportedState(data) {
const candidate = data && data.state ? data.state : data;
if (!candidate || typeof candidate !== 'object') throw new Error('Missing tournament data');
if (!candidate.settings || !Array.isArray(candidate.players) || !Array.isArray(candidate.levels)) {
throw new Error('Invalid tournament file');
}
return normalizeState(candidate);
}
async function importFile(file) {
if (!file) return;
try {
const parsed = JSON.parse(await file.text());
const imported = validateImportedState(parsed);
createSnapshot('Before JSON import', true);
rememberUndo('Import tournament backup');
state = imported;
state.running = false;
state.timerEndsAt = null;
if (parsed.preferences && typeof parsed.preferences === 'object') {
preferences = { ...preferenceDefaults, ...parsed.preferences };
savePreferences();
applyPreferences();
}
log('Tournament backup imported.');
stopTicker();
scheduleRender();
persistNow();
toast('Tournament imported');
} catch (error) {
console.warn('Import failed.', error);
toast('Invalid tournament file');
}
}
function applyPreferences() {
document.body.dataset.theme = ['emerald', 'midnight', 'contrast'].includes(preferences.theme) ? preferences.theme : 'emerald';
document.body.dataset.density = preferences.density === 'compact' ? 'compact' : 'comfortable';
document.documentElement.style.setProperty('--scale', String(preferences.scale || '1'));
document.body.classList.toggle('reduce-motion', Boolean(preferences.reducedMotion));
document.body.classList.toggle('hide-tips', !preferences.showTips);
}
function populateInterfaceDialog() {
const theme = $('#themeSelect');
const density = $('#densitySelect');
const scale = $('#scaleSelect');
const reduced = $('#reducedMotion');
const tips = $('#showTips');
if (theme) theme.value = preferences.theme;
if (density) density.value = preferences.density;
if (scale) scale.value = preferences.scale;
if (reduced) reduced.checked = Boolean(preferences.reducedMotion);
if (tips) tips.checked = Boolean(preferences.showTips);
}
function saveInterfaceOptions() {
preferences = {
theme: $('#themeSelect')?.value || 'emerald',
density: $('#densitySelect')?.value || 'comfortable',
scale: $('#scaleSelect')?.value || '1',
reducedMotion: Boolean($('#reducedMotion')?.checked),
showTips: Boolean($('#showTips')?.checked)
};
savePreferences();
applyPreferences();
$('#interfaceDialog')?.close();
toast('Interface updated');
}
function resetInterfaceOptions() {
preferences = { ...preferenceDefaults };
savePreferences();
applyPreferences();
populateInterfaceDialog();
toast('Interface reset');
}
function scheduleRender() {
if (renderFrame) return;
renderFrame = requestAnimationFrame(() => {
renderFrame = null;
renderAll();
});
}
function renderClock(force = false) {
syncTimerFromWallClock();
const level = currentLevel();
if (!level) return;
const second = Math.floor(state.remaining);
if (!force && second === lastRenderedSecond) return;
lastRenderedSecond = second;
setText('#levelLabel', `LEVEL ${state.currentLevel + 1}`);
setText('#clock', formatClock(state.remaining));
setText('#blinds', `${num(level.small)} / ${num(level.big)}`);
setText('#ante', level.ante ? num(level.ante) : 'NONE');
const next = state.levels[state.currentLevel + 1];
setText('#nextLevel', next ? `Next: ${num(next.small)} / ${num(next.big)} · ante ${num(next.ante)}` : 'Final scheduled level');
const duration = Math.max(1, Number(level.minutes) * 60);
const progress = $('#levelProgress');
if (progress) progress.style.width = `${Math.max(0, Math.min(100, state.remaining / duration * 100))}%`;
$('#statusDot')?.classList.toggle('live', state.running);
$('#clockStatusDot')?.classList.toggle('live', state.running);
setText('#clockStatusText', state.running ? 'CLOCK RUNNING' : 'CLOCK READY');
setText('#eventStatus', state.running ? 'Live' : state.players.length ? 'Ready' : 'Setup');
$$('[data-action="toggleTimer"]').forEach(button => {
button.textContent = state.running ? 'Pause' : button.classList.contains('clock-main') ? 'Start' : 'Start clock';
});
}
function renderStats() {
const active = activePlayers();
const totalEntries = entries();
const tableCount = new Set(active.filter(player => player.table).map(player => player.table)).size;
setText('#playersStat', `${active.length} / ${totalEntries}`);
setText('#poolStat', money(prizePool()));
setText('#buyinStat', `${money(state.settings.buyin)} buy-in`);
setText('#stackStat', num(active.length ? Math.round(chipsInPlay() / active.length) : 0));
setText('#chipsStat', `${num(chipsInPlay())} chips`);
setText('#tablesStat', tableCount);
setText('#seatsStat', `${state.settings.seatsPerTable} seats each`);
setText('#activeFieldTop', active.length);
const sorted = active.slice().sort((a, b) => (Number(b.stack) || 0) - (Number(a.stack) || 0));
setHtml('#liveStandings', sorted.length
? sorted.slice(0, 10).map((player, index) => `<div class="standing"><b class="rank">${index + 1}</b><span><b>${esc(player.name)}</b></span><span>${num(player.stack)} · T${player.table || '—'} S${player.seat || '—'}</span></div>`).join('')
: '<div class="empty-state">Register players to begin.</div>');
}
function filteredPlayers() {
const query = ($('#playerSearch')?.value || '').trim().toLowerCase();
const filter = $('#playerFilter')?.value || 'all';
return state.players.filter(player => {
if (query && !player.name.toLowerCase().includes(query)) return false;
if (filter === 'active' && player.status !== 'active') return false;
if (filter === 'out' && player.status !== 'out') return false;
if (filter === 'unassigned' && (player.status !== 'active' || player.table)) return false;
return true;
});
}
function playerActionMarkup(player) {
const reentryAllowed = (Number(player.reentries) || 0) < Number(state.settings.reentryLimit || 0) && state.registrationOpen;
return `${player.status === 'active'
? `<button data-eliminate="${player.id}">Eliminate</button>`
: reentryAllowed ? `<button data-reenter="${player.id}">Re-enter</button>` : ''}
<button class="danger-text" data-remove-player="${player.id}">Remove</button>`;
}
function renderPlayers() {
const players = filteredPlayers();
setHtml('#playerRows', players.length ? players.map(player => `<tr>
<td><b>${esc(player.name)}</b></td>
<td><span class="badge ${player.status}">${player.status === 'active' ? 'Active' : `Out #${player.finish || '—'}`}</span></td>
<td>${1 + (Number(player.reentries) || 0)}</td>
<td>${player.table ? `T${player.table} / S${player.seat}` : 'Unassigned'}</td>
<td><input data-stack="${player.id}" type="number" min="0" value="${Number(player.stack) || 0}" aria-label="${esc(player.name)} chip stack"></td>
<td><div class="row-actions">${playerActionMarkup(player)}</div></td>
</tr>`).join('') : '<tr><td colspan="6" class="empty-state">No players found.</td></tr>');
setHtml('#playerCards', players.length ? players.map(player => `<article class="player-card">
<div class="player-card-head"><b>${esc(player.name)}</b><span class="badge ${player.status}">${player.status === 'active' ? 'Active' : `Out #${player.finish || '—'}`}</span></div>
<div class="player-card-grid"><div><small>ENTRIES</small><b>${1 + (Number(player.reentries) || 0)}</b></div><div><small>SEAT</small><b>${player.table ? `T${player.table} / S${player.seat}` : 'Unassigned'}</b></div></div>
<label>Chip stack<input data-stack="${player.id}" type="number" min="0" value="${Number(player.stack) || 0}"></label>
<div class="row-actions">${playerActionMarkup(player)}</div>
</article>`).join('') : '<div class="empty-state">No players found.</div>');
setText('#registrationState', state.registrationOpen ? 'Registration open' : 'Registration closed');
const registrationState = $('#registrationState');
if (registrationState) registrationState.style.color = state.registrationOpen ? 'var(--positive)' : 'var(--negative)';
const toggle = $('[data-action="toggleRegistration"]');
if (toggle) toggle.textContent = state.registrationOpen ? 'Close registration' : 'Open registration';
setText('#registrationStatusTop', state.registrationOpen ? 'Open' : 'Closed');
const incidentPlayer = $('#incidentPlayer');
if (incidentPlayer) {
const selected = incidentPlayer.value;
incidentPlayer.innerHTML = '<option value="">General / no player</option>' + state.players.map(player => `<option value="${player.id}">${esc(player.name)}</option>`).join('');
incidentPlayer.value = selected;
}
}
function renderLevels() {
setHtml('#levelRows', state.levels.map((level, index) => `<tr>
<td>${index + 1}${index === state.currentLevel ? ' ●' : ''}</td>
<td><input data-level="${index}" data-field="minutes" type="number" min="1" value="${Number(level.minutes) || 1}"></td>
<td><input data-level="${index}" data-field="small" type="number" min="0" value="${Number(level.small) || 0}"></td>
<td><input data-level="${index}" data-field="big" type="number" min="0" value="${Number(level.big) || 0}"></td>
<td><input data-level="${index}" data-field="ante" type="number" min="0" value="${Number(level.ante) || 0}"></td>
<td><button data-remove-level="${index}" ${state.levels.length === 1 ? 'disabled' : ''} aria-label="Remove level ${index + 1}">×</button></td>
</tr>`).join(''));
}
function renderTables() {
const active = activePlayers();
const assignedTables = active.map(player => Number(player.table) || 0);
const count = Math.max(0, ...assignedTables);
if (!count) {
setHtml('#tableCards', '<div class="empty-state">Seat the active field to create tables.</div>');
return;
}
let html = '';
for (let table = 1; table <= count; table += 1) {
const seated = active.filter(player => player.table === table).sort((a, b) => a.seat - b.seat);
html += `<article class="table-card"><h3>Table ${table}<span>${seated.length}/${state.settings.seatsPerTable}</span></h3>${seated.length
? seated.map(player => `<div class="seat"><i>${player.seat}</i><b>${esc(player.name)}</b><span>${num(player.stack)}</span></div>`).join('')
: '<p class="muted">No active players.</p>'}</article>`;
}
setHtml('#tableCards', html);
}
function renderPayouts() {
const pool = prizePool();
const total = state.payouts.reduce((sum, value) => sum + (Number(value) || 0), 0);
setHtml('#payoutRows', state.payouts.map((percent, index) => `<tr>
<td>${ordinal(index + 1)}</td>
<td><input data-payout="${index}" type="number" min="0" max="100" step="0.1" value="${Number(percent) || 0}">%</td>
<td><b>${money(pool * (Number(percent) || 0) / 100)}</b></td>
<td><button data-remove-payout="${index}" ${state.payouts.length === 1 ? 'disabled' : ''} aria-label="Remove ${ordinal(index + 1)} payout">×</button></td>
</tr>`).join(''));
const warning = $('#payoutWarning');
if (warning) {
const valid = Math.abs(total - 100) < 0.001;
warning.textContent = valid ? 'Payout percentages total 100%.' : `Payout total is ${total}%. It must equal 100%.`;
warning.classList.toggle('success', valid);
}
const out = state.players.filter(player => player.status === 'out').sort((a, b) => (a.finish || 9999) - (b.finish || 9999));
setHtml('#finishOrder', out.length ? out.map(player => `<div class="standing"><b class="rank">${ordinal(player.finish)}</b><span>${esc(player.name)}</span><span>${player.finish <= state.payouts.length ? money(pool * state.payouts[player.finish - 1] / 100) : '—'}</span></div>`).join('') : '<div class="empty-state">Finish order appears as players are eliminated.</div>');
}
function renderIncidents() {
setHtml('#incidentList', state.incidents.length ? state.incidents.map(item => `<article class="incident"><h3>${esc(item.type)} · ${esc(item.playerName || 'General')}</h3><p>${esc(item.details)}</p><small>${dateTimeFormatter.format(new Date(item.time))}</small></article>`).join('') : '<div class="incident-empty">No incidents recorded.</div>');
}
function renderActivity() {
setHtml('#activityLog', state.activity.length ? state.activity.map(item => `<div class="activity-item"><time>${timeFormatter.format(new Date(item.time))}</time><span>${esc(item.text)}</span></div>`).join('') : '<div class="empty-state">Tournament activity will appear here.</div>');
}
function renderSnapshots() {
setText('#snapshotCountTop', snapshots.length);
setHtml('#snapshotList', snapshots.length ? snapshots.map(snapshot => `<article class="snapshot">
<div><h4>${esc(snapshot.label)}</h4><p>${dateTimeFormatter.format(new Date(snapshot.time))} · ${snapshot.playerCount} players · level ${snapshot.level}</p></div>
<div class="snapshot-actions"><button data-restore-snapshot="${esc(snapshot.id)}">Restore</button><button class="danger-text" data-delete-snapshot="${esc(snapshot.id)}">Delete</button></div>
</article>`).join('') : '<div class="empty-state">No recovery points yet. Create one before the event begins.</div>');
}
function populateSettings() {
for (const key of ['eventName', 'gameType', 'buyin', 'fee', 'startingStack', 'seatsPerTable', 'reentryLimit', 'lateRegLevel']) {
const element = $(`#${key}`);
if (element && document.activeElement !== element) element.value = state.settings[key];
}
}
function updateTopbar() {
setText('#topEventName', state.settings.eventName);
setText('#eventGameView', String(state.settings.gameType).toUpperCase());
setText('#memoryEventName', state.settings.eventName);
setText('#appVersion', `Version ${APP_VERSION.replace(/-.*/, '')}`);
document.title = `${state.settings.eventName} — WAKE Poker Director`;
}
function updateStorageUI() {
const updated = new Date(state.meta.updatedAt || Date.now());
const bytes = new Blob([JSON.stringify(state), JSON.stringify(snapshots)]).size;
const percent = Math.max(2, Math.min(100, bytes / (4.5 * 1024 * 1024) * 100));
setText('#storageHealth', bytes < 4 * 1024 * 1024 ? 'Protected' : 'Near limit');
setText('#sidebarSaveTime', relativeTime(updated));
setText('#memoryLastSave', relativeTime(updated));
setText('#memoryPlayers', state.players.length);
setText('#memoryActivity', state.activity.length);
const meter = $('#memoryMeter');
if (meter) meter.style.width = `${percent}%`;
}
function updateNextAction() {
const active = activePlayers();
const unassigned = active.filter(player => !player.table);
const title = $('#nextActionTitle');
const text = $('#nextActionText');
const button = $('#nextActionButton');
if (!title || !text || !button) return;
delete button.dataset.action;
delete button.dataset.tabJump;
if (!state.players.length) {
title.textContent = 'Register players';
text.textContent = 'Build the field, then seat the room.';
button.textContent = 'Add first player';
button.dataset.action = 'quickAdd';
} else if (unassigned.length) {
title.textContent = `Seat ${unassigned.length} player${unassigned.length === 1 ? '' : 's'}`;
text.textContent = 'Create balanced tables before the next hand.';
button.textContent = 'Seat field';
button.dataset.action = 'seatPlayers';
} else if (!state.running) {
title.textContent = 'Start the tournament clock';
text.textContent = `Level ${state.currentLevel + 1} is ready to run.`;
button.textContent = 'Start clock';
button.dataset.action = 'toggleTimer';
} else {
title.textContent = 'Monitor the live field';
text.textContent = 'Update stacks, eliminations, and table balance as play continues.';
button.textContent = 'Open players';
button.dataset.tabJump = 'players';
}
}
function updateHistoryButtons() {
const undoButton = $('[data-action="undo"]');
const redoButton = $('[data-action="redo"]');
if (undoButton) undoButton.disabled = !undoStack.length;
if (redoButton) redoButton.disabled = !redoStack.length;
}
function renderAll() {
renderClock(true);
renderStats();
renderPlayers();
renderLevels();
renderTables();
renderPayouts();
renderIncidents();
renderActivity();
renderSnapshots();
populateSettings();
updateTopbar();
updateStorageUI();
updateNextAction();
updateHistoryButtons();
}
function openPlayerDialog() {
if (!state.registrationOpen) return toast('Registration is closed');
const name = $('#newPlayerName');
const stack = $('#newPlayerStack');
if (name) name.value = '';
if (stack) stack.value = Number(state.settings.startingStack) || 1;
const dialog = $('#playerDialog');
if (dialog?.showModal) dialog.showModal();
setTimeout(() => name?.focus(), 40);
}
function confirmPlayer() {
const form = $('#playerForm');
if (form && !form.checkValidity()) {
form.reportValidity();
return;
}
const name = ($('#newPlayerName')?.value || '').trim();
const stack = Math.max(1, Number($('#newPlayerStack')?.value) || Number(state.settings.startingStack) || 1);
if (!name) return toast('Enter a player name');
if (state.players.some(player => player.name.toLowerCase() === name.toLowerCase() && player.status === 'active')) {
return toast('That active player is already registered');
}
mutate(`${name} registered`, () => {
state.players.push({
id: state.nextPlayerId++, name, stack, status: 'active', reentries: 0,
table: null, seat: null, finish: null, registeredAt: nowIso(), eliminatedAt: null
});
});
$('#playerDialog')?.close();
toast('Player registered');
}
function saveTournamentSettings() {
mutate('Tournament setup updated', () => {
for (const key of ['eventName', 'gameType', 'buyin', 'fee', 'startingStack', 'seatsPerTable', 'reentryLimit', 'lateRegLevel']) {
const element = $(`#${key}`);
if (!element) continue;
state.settings[key] = element.type === 'number' ? Number(element.value) : element.value.trim();
}
state.settings.eventName = state.settings.eventName || 'Untitled Poker Event';
state.settings.seatsPerTable = Math.max(2, Math.min(10, Number(state.settings.seatsPerTable) || 9));
state.settings.startingStack = Math.max(1, Number(state.settings.startingStack) || 1);
state.settings.reentryLimit = Math.max(0, Number(state.settings.reentryLimit) || 0);
state.settings.lateRegLevel = Math.max(1, Number(state.settings.lateRegLevel) || 1);
});
toast('Tournament setup saved');
}
function handleAction(name) {
switch (name) {
case 'toggleTimer': toggleTimer(); break;
case 'prevLevel': setLevel(state.currentLevel - 1); break;
case 'nextLevel': setLevel(state.currentLevel + 1); break;
case 'resetClock':
mutate('Current level clock reset', () => {
state.remaining = Math.max(60, Number(currentLevel().minutes || 1) * 60);
state.running = false;
state.timerEndsAt = null;
}, { snapshot: false });
stopTicker();
break;
case 'quickAdd':
case 'addPlayer': openPlayerDialog(); break;
case 'confirmPlayer': confirmPlayer(); break;
case 'toggleRegistration':
mutate(`Registration ${state.registrationOpen ? 'closed' : 'opened'}`, () => {
state.registrationOpen = !state.registrationOpen;
});
break;
case 'saveSettings': saveTournamentSettings(); break;
case 'addLevel': {
const last = state.levels[state.levels.length - 1] || { minutes: 15, small: 100, big: 200, ante: 200 };
mutate('Blind level added', () => {
state.levels.push({
minutes: Number(last.minutes) || 15,
small: Number(last.big) || 0,
big: Math.max(1, (Number(last.big) || 100) * 2),
ante: Math.max(0, (Number(last.big) || 100) * 2)
});
});
break;
}
case 'seatPlayers': seatField(true); break;
case 'balanceTables': seatField(false); break;
case 'addPayout': mutate('Paid place added', () => state.payouts.push(0)); break;
case 'addIncident': {
const details = ($('#incidentDetails')?.value || '').trim();
if (!details) return toast('Enter incident details');
const playerId = Number($('#incidentPlayer')?.value) || null;
const player = state.players.find(item => item.id === playerId);
const type = $('#incidentType')?.value || 'Other';
mutate(`${type} incident recorded${player ? ` for ${player.name}` : ''}`, () => {
state.incidents.unshift({
id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
playerId,
playerName: player?.name || '',
type,
details,
time: nowIso()
});
});
if ($('#incidentDetails')) $('#incidentDetails').value = '';
toast('Incident saved');
break;
}
case 'export': exportData(); break;
case 'display':
document.body.classList.toggle('display-mode');
if (!document.body.classList.contains('display-mode')) scheduleRender();
break;
case 'snapshot': createSnapshot('Manual recovery point'); break;
case 'undo': undo(); break;
case 'redo': redo(); break;
case 'interface':
populateInterfaceDialog();
$('#moreDialog')?.close();
$('#interfaceDialog')?.showModal();
break;
case 'saveInterface': saveInterfaceOptions(); break;
case 'resetInterface': resetInterfaceOptions(); break;
case 'mobileMore': $('#moreDialog')?.showModal(); break;
case 'newEvent':
if (!confirm('Start a new event? The current tournament will be saved as a recovery point first.')) return;
createSnapshot('Previous event before reset', true);
rememberUndo('Start new event');
state = normalizeState(defaults);
state.meta.createdAt = nowIso();
state.meta.updatedAt = nowIso();
state.activity = [{ time: nowIso(), text: 'New tournament created. Registration is open.' }];
stopTicker();
scheduleRender();
persistNow();
toast('New event ready');
break;
default: break;
}
}
function activateTab(tabName, focusMain = false) {
if (!tabName || !document.getElementById(tabName)) return;
$$('[data-tab]').forEach(button => button.classList.toggle('active', button.dataset.tab === tabName));
$$('.panel').forEach(panel => panel.classList.toggle('active', panel.id === tabName));
if (focusMain) $('#mainContent')?.focus({ preventScroll: true });
window.scrollTo({ top: 0, behavior: preferences.reducedMotion ? 'auto' : 'smooth' });
}
document.addEventListener('click', event => {
const action = event.target.closest('[data-action]');
if (action) {
if (action.dataset.action === 'confirmPlayer') {
event.preventDefault();
} else if (action.closest('form') && ['saveInterface', 'resetInterface', 'interface', 'display', 'export'].includes(action.dataset.action)) {
event.preventDefault();
}
handleAction(action.dataset.action);
return;
}
const tab = event.target.closest('[data-tab]');
if (tab) {
activateTab(tab.dataset.tab, true);
return;
}
const jump = event.target.closest('[data-tab-jump]');
if (jump) {
activateTab(jump.dataset.tabJump, true);
return;
}
const moreTab = event.target.closest('[data-more-tab]');
if (moreTab) {
$('#moreDialog')?.close();
activateTab(moreTab.dataset.moreTab, true);
return;
}
const eliminate = event.target.closest('[data-eliminate]');
if (eliminate) return eliminatePlayer(Number(eliminate.dataset.eliminate));
const reenter = event.target.closest('[data-reenter]');
if (reenter) return reenterPlayer(Number(reenter.dataset.reenter));
const removePlayer = event.target.closest('[data-remove-player]');
if (removePlayer) {
const id = Number(removePlayer.dataset.removePlayer);
const player = state.players.find(item => item.id === id);
if (player && confirm(`Remove ${player.name} and their tournament record?`)) {
mutate(`${player.name} removed`, () => {
state.players = state.players.filter(item => item.id !== id);
assignBalanced(activePlayers(), false);
});
}
return;
}
const removeLevel = event.target.closest('[data-remove-level]');
if (removeLevel && state.levels.length > 1) {
const index = Number(removeLevel.dataset.removeLevel);
mutate(`Blind level ${index + 1} removed`, () => {
state.levels.splice(index, 1);
state.currentLevel = Math.min(state.currentLevel, state.levels.length - 1);
state.remaining = Math.max(60, Number(currentLevel().minutes || 1) * 60);
state.running = false;
state.timerEndsAt = null;
});
stopTicker();
return;
}
const removePayout = event.target.closest('[data-remove-payout]');
if (removePayout && state.payouts.length > 1) {
const index = Number(removePayout.dataset.removePayout);
mutate(`${ordinal(index + 1)} payout removed`, () => state.payouts.splice(index, 1));
return;
}
const restore = event.target.closest('[data-restore-snapshot]');
if (restore) return restoreSnapshot(restore.dataset.restoreSnapshot);
const deleteRecovery = event.target.closest('[data-delete-snapshot]');
if (deleteRecovery) return deleteSnapshot(deleteRecovery.dataset.deleteSnapshot);
});
document.addEventListener('change', event => {
const target = event.target;
if (target.matches('[data-stack]')) {
const id = Number(target.dataset.stack);
const player = state.players.find(item => item.id === id);
if (!player) return;
const value = Math.max(0, Number(target.value) || 0);
mutate(`${player.name} stack updated`, () => { player.stack = value; }, { snapshot: false });
return;
}
if (target.matches('[data-level]')) {
const index = Number(target.dataset.level);
const field = target.dataset.field;
const value = Math.max(field === 'minutes' ? 1 : 0, Number(target.value) || 0);
mutate(`Level ${index + 1} ${field} updated`, () => {
state.levels[index][field] = value;
if (index === state.currentLevel && !state.running) {
state.remaining = Math.min(state.remaining, Math.max(60, Number(currentLevel().minutes) * 60));
}
}, { snapshot: false });
return;
}
if (target.matches('[data-payout]')) {
const index = Number(target.dataset.payout);
const value = Math.max(0, Math.min(100, Number(target.value) || 0));
mutate(`${ordinal(index + 1)} payout updated`, () => { state.payouts[index] = value; }, { snapshot: false });
return;
}
if (target.id === 'playerFilter') renderPlayers();
});
$('#playerSearch')?.addEventListener('input', () => requestAnimationFrame(renderPlayers));
for (const id of ['importFile', 'importFileMemory']) {
$(`#${id}`)?.addEventListener('change', async event => {
const file = event.target.files?.[0];
await importFile(file);
event.target.value = '';
});
}
document.addEventListener('keydown', event => {
const target = event.target;
const typing = target && (target.matches('input,textarea,select') || target.isContentEditable);
if (event.key === 'Escape' && document.body.classList.contains('display-mode')) {
document.body.classList.remove('display-mode');
scheduleRender();
return;
}
if (typing) return;
if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
event.preventDefault();
event.shiftKey ? redo() : undo();
return;
}
if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
event.preventDefault();
redo();
return;
}
if (event.code === 'Space') {
event.preventDefault();
toggleTimer();
} else if (event.key.toLowerCase() === 'a') openPlayerDialog();
else if (event.key.toLowerCase() === 'd') document.body.classList.toggle('display-mode');
});
document.addEventListener('visibilitychange', () => {
if (!document.hidden) {
syncTimerFromWallClock();
scheduleRender();
}
});
window.addEventListener('storage', event => {
if (event.key !== KEY || !event.newValue) return;
try {
const incoming = normalizeState(JSON.parse(event.newValue));
if (new Date(incoming.meta.updatedAt).getTime() > new Date(state.meta.updatedAt).getTime()) {
state = incoming;
syncTimerFromWallClock();
manageTicker();
scheduleRender();
toast('Tournament refreshed from another tab');
}
} catch {
}
});
window.addEventListener('beforeunload', () => {
syncTimerFromWallClock();
try {
state.meta.updatedAt = nowIso();
localStorage.setItem(KEY, JSON.stringify(state));
} catch {
}
});
async function recoverIndexedMirrorIfNeeded() {
const record = await loadIndexedMirror();
if (!record?.data) return;
const mirror = normalizeState(record.data);
const mirrorTime = new Date(mirror.meta.updatedAt).getTime();
const localTime = new Date(state.meta.updatedAt).getTime();
if (!hadPersistentState || mirrorTime > localTime + 1000) {
state = mirror;
state.meta.lastAction = hadPersistentState ? 'Recovered newer IndexedDB mirror' : 'Recovered IndexedDB mirror';
syncTimerFromWallClock();
manageTicker();
scheduleRender();
persistNow();
toast('Recovered protected tournament data');
}
}
async function initialize() {
applyPreferences();
populateInterfaceDialog();
if (!state.activity.length) log('Tournament created. Registration is open.');
syncTimerFromWallClock();
manageTicker();
renderAll();
await recoverIndexedMirrorIfNeeded();
persistNow();
}
initialize().catch(error => {
console.error('WAKE Poker Director initialization failed.', error);
updateSaveState('error', 'Initialization failed');
});
})();
