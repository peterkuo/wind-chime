'use strict';

// --- Safe constants & helpers ---
const MAX_NOTE_CHARS = 60;
const PAPERS = ['kinari', 'ai', 'yomogi', 'sakura', 'suna', 'sumi'];
const VOICES = ['classic', 'deep', 'crisp'];
const STORAGE_KEY = 'wind-chime.prefs.v1';
const LANG_KEY = 'wind-chime.language';
const CJK_LANGS = new Set(['zh-TW', 'zh-CN', 'ja']);

const el = id => document.getElementById(id);

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function trimChars(str, max) {
  return Array.from(String(str ?? '').replace(/[\r\n]+/g, ' ').trim()).slice(0, max).join('');
}

function charCount(str) {
  return Array.from(String(str ?? '')).length;
}

// --- Error escape hatch ---
function showErrorBanner() {
  const banner = el('errorBanner');
  if (banner) banner.hidden = false;
}
window.addEventListener('error', () => { showErrorBanner(); });
window.addEventListener('unhandledrejection', () => { showErrorBanner(); });

// --- Safe browser storage wrapper (getItem/setItem/removeItem only for archive compatibility) ---
function readPrefs() {
  const defaults = { schemaVersion: 1, voice: 'classic', muted: false };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaults;
    return {
      schemaVersion: 1,
      voice: VOICES.includes(parsed.voice) ? parsed.voice : 'classic',
      muted: Boolean(parsed.muted)
    };
  } catch {
    return defaults;
  }
}

function savePrefs(next) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      schemaVersion: 1,
      voice: next.voice,
      muted: Boolean(next.muted)
    }));
  } catch {}
}

function readLangChoice() {
  let lang = matchLanguage(new URLSearchParams(location.search).get('lang'));
  if (!lang) {
    try { lang = matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  }
  return lang;
}

function saveLangChoice(code) {
  try {
    if (code) localStorage.setItem(LANG_KEY, code);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
}

// --- State ---
const prefs = readPrefs();
let choice = readLangChoice();
let currentPaper = 'kinari';
let currentNote = '';
let noteRevealed = false;
let slipIsIncoming = false;
let draftDirty = false;
let currentVoice = prefs.voice;
let soundEnabled = !prefs.muted;
let breezeOn = false;
let silentGustCount = 0;
let draftPaper = 'kinari';
let toastTimer = 0;
let breezeTimer = 0;
const buttonFeedbackTimers = new WeakMap();
const statusTimers = new WeakMap();
let audioCtx = null;
let masterGain = null;
let noiseBuffer = null;
let activeVoices = 0;
let reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const languageSelect = el('language');
const helpDialog = el('helpDialog');
const composeDialog = el('composeDialog');
const chimeRig = el('chimeRig');
const bellSwing = el('bellSwing');
const slipSwing = el('slipSwing');
const slipFlip = el('slipFlip');
const slipFront = el('slipFront');
const slipBack = el('slipBack');
const slipText = el('slipText');
const slipSeal = el('slipSeal');
const rippleLayer = el('rippleLayer');
const statusHint = el('statusHint');
const toastEl = el('toast');
const breezeBtn = el('breezeBtn');
const soundBtn = el('soundBtn');
const composeBtn = el('composeBtn');
const noteInput = el('noteInput');
const noteCount = el('noteCount');
const shareUrlWrap = el('shareUrlWrap');
const shareUrlInput = el('shareUrlInput');
const helpShareUrlWrap = el('helpShareUrlWrap');
const helpShareUrlInput = el('helpShareUrlInput');
const composeStatus = el('composeStatus');
const helpStatus = el('helpStatus');
const nativeShareBtn = el('nativeShareBtn');

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function dict() {
  return messages[currentLang()] || messages.en;
}

// --- Release stamp (v001 · Beta) ---
el('version').textContent = RELEASE + ' · Beta';

// --- Language setup ---
languageSelect.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  languageSelect.add(new Option(text.name, code));
}

function translate() {
  const code = currentLang();
  const t = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appTitle;
  languageSelect.options[0].textContent = t.auto;
  languageSelect.value = choice || 'auto';

  el('language').setAttribute('aria-label', t.language);
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  el('composeClose').setAttribute('aria-label', t.close);
  el('bellHit').setAttribute('aria-label', t.ariaBell);
  el('slipTrigger').setAttribute('aria-label', t.ariaSlip);
  el('noteInput').setAttribute('placeholder', t.notePlaceholder);
  el('soundLabel').textContent = soundEnabled ? t.soundOn : t.soundOff;
  el('composeLabel').textContent = currentNote ? t.writeAnother : t.writeSlip;
  el('moreApps').setAttribute('aria-label', t.moreAppsAria);
  el('shareUrlInput').setAttribute('aria-label', t.shareUrlAria);
  el('helpShareUrlInput').setAttribute('aria-label', t.shareUrlAria);

  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (key === 'soundOn' || key === 'soundOff') continue;
    if (key === 'writeSlip' || key === 'writeAnother') continue;
    if (key === 'hintBlank' || key === 'hintSealed' || key === 'hintRevealed') continue;
    if (t[key]) node.textContent = t[key];
  }

  // Rich prose with bold key terms (R034, no innerHTML with untrusted data)
  setFormattedText(document.querySelector('[data-text="helpRing"]'), t.helpRing);
  setFormattedText(document.querySelector('[data-text="helpAudio"]'), t.helpAudio);
  setFormattedText(document.querySelector('[data-text="helpShare"]'), t.helpShare);
  setFormattedText(document.querySelector('[data-text="helpBackdrop"]'), t.helpBackdrop);

  const fb = el('feedback');
  if (fb) {
    const params = new URLSearchParams({ app: 'wind-chime', v: RELEASE, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  const appMeta = document.querySelector('meta[name="application-name"]');
  if (appMeta) appMeta.setAttribute('content', t.appTitle);

  renderSwatches();
  renderSamples();
  updateSlipView();
  updateHint();
}

function setFormattedText(node, raw) {
  if (!node || !raw) return;
  node.replaceChildren();
  const parts = String(raw).split(/\*\*(.+?)\*\*/g);
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    if (i % 2 === 1) {
      const strong = document.createElement('strong');
      strong.textContent = parts[i];
      node.append(strong);
    } else {
      node.append(document.createTextNode(parts[i]));
    }
  }
}

languageSelect.onchange = () => {
  choice = matchLanguage(languageSelect.value);
  saveLangChoice(choice);
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

// --- Toast & in-dialog Top Layer feedback (non-shifting, ~1.85s) ---
function showToast(msg) {
  if (!toastEl) return;
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.hidden = false;
  if (typeof toastEl.showPopover === 'function') {
    try {
      if (!toastEl.matches(':popover-open')) toastEl.showPopover();
    } catch {}
  }
  toastTimer = setTimeout(() => {
    if (typeof toastEl.hidePopover === 'function') {
      try {
        if (toastEl.matches(':popover-open')) toastEl.hidePopover();
      } catch {}
    }
    toastEl.hidden = true;
  }, 1850);
}

function showDialogStatus(statusEl, msg) {
  if (!statusEl) {
    showToast(msg);
    return;
  }
  clearTimeout(statusTimers.get(statusEl));
  statusEl.textContent = msg;
  statusEl.hidden = false;
  statusTimers.set(statusEl, setTimeout(() => {
    statusEl.hidden = true;
  }, 2200));
}

function hideDialogStatus(statusEl) {
  if (!statusEl) return;
  clearTimeout(statusTimers.get(statusEl));
  statusEl.hidden = true;
  statusEl.textContent = '';
}

function flashButtonCopied(btn, origKey) {
  if (!btn) return;
  clearTimeout(buttonFeedbackTimers.get(btn));
  btn.textContent = `${dict().linkCopied} ✓`;
  buttonFeedbackTimers.set(btn, setTimeout(() => {
    btn.textContent = dict()[origKey] || btn.textContent;
  }, 1850));
}

// --- URL Hash codec ---
function parseHashState() {
  const raw = location.hash.startsWith('#') ? location.hash.slice(1) : location.hash;
  const result = { paper: 'kinari', note: '', voice: null };
  if (!raw) return result;
  let params;
  try {
    params = new URLSearchParams(raw);
  } catch {
    return result;
  }
  const color = params.get('color') || params.get('p');
  if (color && PAPERS.includes(color)) result.paper = color;
  const voice = params.get('voice');
  if (voice && VOICES.includes(voice)) result.voice = voice;
  const note = params.get('text') || params.get('m') || '';
  if (note) result.note = trimChars(note, MAX_NOTE_CHARS);
  return result;
}

function buildShareUrl(paper, note, voice) {
  const base = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/wind-chime/'
    : location.origin + location.pathname;
  const params = new URLSearchParams();
  if (paper && paper !== 'kinari') params.set('color', paper);
  const cleaned = trimChars(note, MAX_NOTE_CHARS);
  if (cleaned) params.set('text', cleaned);
  if (voice && voice !== 'classic') params.set('voice', voice);
  const hash = params.toString();
  return base + (hash ? '#' + hash : '');
}

function writeHashLocally(paper, note, voice) {
  if (location.protocol === 'file:') return;
  const params = new URLSearchParams();
  if (paper && paper !== 'kinari') params.set('color', paper);
  const cleaned = trimChars(note, MAX_NOTE_CHARS);
  if (cleaned) params.set('text', cleaned);
  if (voice && voice !== 'classic') params.set('voice', voice);
  const nextHash = params.toString() ? '#' + params.toString() : '';
  const url = new URL(location.href);
  url.hash = nextHash;
  try { history.replaceState(null, '', url); } catch {}
}

// --- Slip view & hint ---
function isVerticalNote(note) {
  if (!note) return false;
  const hasCjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(note);
  return hasCjk || CJK_LANGS.has(currentLang()) && !/[a-zA-Z]{4,}/.test(note);
}

function updateSlipView() {
  const len = charCount(currentNote);
  slipFront.dataset.paper = currentPaper;
  slipBack.dataset.paper = currentPaper;
  slipText.textContent = currentNote;
  slipSeal.toggleAttribute('hidden', !currentNote);
  slipFlip.classList.toggle('is-vertical', Boolean(currentNote && isVerticalNote(currentNote)));
  slipFlip.classList.toggle('is-long', len > 24);
  slipFlip.classList.toggle('is-dense', len > 40);
  el('composeLabel').textContent = currentNote ? dict().writeAnother : dict().writeSlip;
}

function updateHint() {
  const t = dict();
  if (!currentNote) {
    statusHint.textContent = soundEnabled ? t.hintBlank : t.hintMuted;
  } else if (!noteRevealed) {
    statusHint.textContent = t.hintSealed;
  } else {
    statusHint.textContent = t.hintRevealed;
  }
}

// --- WebAudio Nambu Tekki Iron Chime Synthesizer (zero audio files) ---
const VOICE_PRESETS = {
  classic: {
    baseFreq: 1046.5, // C6 iron furin shimmer
    decay: 5.2,
    partials: [
      { r: 1.000, g: 0.42, d: 1.00 },
      { r: 1.0022, g: 0.30, d: 0.94 }, // delicate bell beating
      { r: 2.004, g: 0.22, d: 0.68 },
      { r: 2.011, g: 0.14, d: 0.62 },
      { r: 2.758, g: 0.16, d: 0.46 },
      { r: 3.914, g: 0.10, d: 0.28 },
      { r: 5.182, g: 0.055, d: 0.16 }
    ],
    clapperFreq: 3100,
    clapperQ: 3.4
  },
  deep: {
    baseFreq: 698.46, // F5 warm cast bell
    decay: 6.6,
    partials: [
      { r: 1.000, g: 0.46, d: 1.00 },
      { r: 1.0018, g: 0.32, d: 0.96 },
      { r: 1.998, g: 0.24, d: 0.72 },
      { r: 2.742, g: 0.16, d: 0.50 },
      { r: 3.872, g: 0.09, d: 0.30 },
      { r: 4.980, g: 0.04, d: 0.18 }
    ],
    clapperFreq: 2150,
    clapperQ: 2.8
  },
  crisp: {
    baseFreq: 1396.91, // F6 high delicate glass-iron chime
    decay: 4.1,
    partials: [
      { r: 1.000, g: 0.38, d: 1.00 },
      { r: 1.0026, g: 0.28, d: 0.92 },
      { r: 2.008, g: 0.20, d: 0.64 },
      { r: 2.768, g: 0.14, d: 0.40 },
      { r: 3.945, g: 0.08, d: 0.22 }
    ],
    clapperFreq: 4200,
    clapperQ: 4.0
  }
};

function ensureAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) {
    try {
      audioCtx = new AC();
      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.18;
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.62;
      compressor.connect(masterGain);
      masterGain.connect(audioCtx.destination);
      audioCtx._bus = compressor;

      // Tiny clapper impact noise burst buffer (12ms)
      const len = Math.max(1, Math.floor(audioCtx.sampleRate * 0.014));
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
      }
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playIronChime(intensity = 0.78, voiceId = currentVoice) {
  if (!soundEnabled || document.hidden) return;
  if (activeVoices >= 6) return; // gentle polyphony cap prevents clipping on rapid clicks
  const ctx = ensureAudio();
  if (!ctx || !ctx._bus) return;

  const preset = VOICE_PRESETS[voiceId] || VOICE_PRESETS.classic;
  const now = ctx.currentTime + 0.004;
  const amp = clamp(intensity, 0.22, 1.0);
  const strikeBus = ctx.createGain();
  strikeBus.gain.setValueAtTime(amp * 0.42, now);
  strikeBus.connect(ctx._bus);

  // Micro pitch drift emulates real struck metal variation
  const pitchJitter = 1 + (Math.random() - 0.5) * 0.0045;
  const nodes = [];

  for (const p of preset.partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(preset.baseFreq * p.r * pitchJitter, now);

    const dur = preset.decay * p.d * (0.72 + amp * 0.35);
    const peak = p.g * (p.r > 2.5 ? amp * 0.9 : 1);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.003 + Math.random() * 0.0015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(strikeBus);
    osc.start(now);
    osc.stop(now + dur + 0.04);
    nodes.push(osc, gain);
  }

  // Tiny metallic clapper strike tick
  if (noiseBuffer) {
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(preset.clapperFreq * (0.95 + Math.random() * 0.12), now);
    filter.Q.setValueAtTime(preset.clapperQ, now);
    const tickGain = ctx.createGain();
    tickGain.gain.setValueAtTime(0.28 * amp, now);
    tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    noiseNode.connect(filter);
    filter.connect(tickGain);
    tickGain.connect(strikeBus);
    noiseNode.start(now);
    noiseNode.stop(now + 0.025);
    nodes.push(noiseNode, filter, tickGain);
  }

  activeVoices++;
  const maxMs = Math.ceil((preset.decay + 0.25) * 1000);
  setTimeout(() => {
    activeVoices = Math.max(0, activeVoices - 1);
    for (const n of nodes) {
      try { n.disconnect(); } catch {}
    }
    try { strikeBus.disconnect(); } catch {}
  }, maxMs);
}

// --- Coupled 2-body pendulum + torsional slip flip physics ---
const phys = {
  bellAngle: 0,
  bellVel: 0,
  slipAngle: 0,
  slipVel: 0,
  twistAngle: 0,      // degrees, 0 = front/sealed, 180 = revealed greeting
  twistVel: 0,
  twistTarget: 0
};

let rafId = 0;
let lastFrameTime = 0;
let rippleCooldown = 0;

function spawnRipple() {
  if (!rippleLayer || reduceMotion) return;
  const now = performance.now();
  if (now - rippleCooldown < 180) return;
  rippleCooldown = now;
  const ring = document.createElement('span');
  ring.className = 'ripple-ring';
  rippleLayer.append(ring);
  setTimeout(() => ring.remove(), 2500);
}

function applyPhysicsTransforms() {
  if (reduceMotion) {
    bellSwing.style.transform = 'none';
    slipSwing.style.transform = 'none';
    slipFlip.style.transform = `rotateY(${noteRevealed ? 180 : 0}deg)`;
    return;
  }
  bellSwing.style.transform = `rotate(${phys.bellAngle.toFixed(2)}deg)`;
  slipSwing.style.transform = `rotate(${(phys.slipAngle - phys.bellAngle * 0.45).toFixed(2)}deg)`;
  slipFlip.style.transform = `rotateY(${phys.twistAngle.toFixed(2)}deg)`;
}

function physicsTick(now) {
  rafId = 0;
  if (document.hidden) return;
  const dt = lastFrameTime ? Math.min(0.05, (now - lastFrameTime) / 1000) : 0.016;
  lastFrameTime = now;

  // Bell spring-damper
  const bellAcc = -18.5 * phys.bellAngle - 1.55 * phys.bellVel;
  phys.bellVel += bellAcc * dt;
  phys.bellAngle += phys.bellVel * dt;

  // Slip coupled pendulum (trails bell motion naturally)
  const slipAcc = -6.8 * phys.slipAngle - 0.92 * phys.slipVel + bellAcc * 0.34;
  phys.slipVel += slipAcc * dt;
  phys.slipAngle += phys.slipVel * dt;

  // Torsional slip twist (handles smooth 3D reveal + wind flutter)
  const twistErr = phys.twistTarget - phys.twistAngle;
  const twistAcc = 24.0 * twistErr - 5.4 * phys.twistVel;
  phys.twistVel += twistAcc * dt;
  phys.twistAngle += phys.twistVel * dt;

  applyPhysicsTransforms();

  const energy =
    Math.abs(phys.bellAngle) + Math.abs(phys.bellVel) +
    Math.abs(phys.slipAngle) + Math.abs(phys.slipVel) +
    Math.abs(twistErr) + Math.abs(phys.twistVel);

  if (energy > 0.06) {
    rafId = requestAnimationFrame(physicsTick);
  } else {
    phys.bellAngle = 0;
    phys.bellVel = 0;
    phys.slipAngle = 0;
    phys.slipVel = 0;
    phys.twistAngle = phys.twistTarget;
    phys.twistVel = 0;
    applyPhysicsTransforms();
  }
}

function ensurePhysics() {
  if (reduceMotion) {
    applyPhysicsTransforms();
    return;
  }
  if (!rafId && !document.hidden) {
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(physicsTick);
  }
}

function impulseChime(strength = 0.8, direction = 1, shouldChime = true) {
  const dir = direction >= 0 ? 1 : -1;
  phys.bellVel += dir * (22 + strength * 42);
  phys.slipVel += dir * (36 + strength * 68);
  phys.twistVel += dir * (14 + strength * 48);
  ensurePhysics();
  if (shouldChime) {
    playIronChime(strength);
    spawnRipple();
  }
}

function setSlipRevealed(revealed, softSwirl = true) {
  noteRevealed = Boolean(revealed && currentNote);
  phys.twistTarget = noteRevealed ? 180 : 0;
  if (softSwirl && !reduceMotion) {
    phys.twistVel += noteRevealed ? 160 : -160;
    phys.slipVel += (noteRevealed ? 1 : -1) * 18;
  }
  updateHint();
  ensurePhysics();
}

// --- Natural breeze scheduler (silent light sway + occasional chime gusts, zero silent audio) ---
function scheduleNextGust() {
  clearTimeout(breezeTimer);
  if (!breezeOn || document.hidden) return;
  const delay = 1600 + Math.random() * 2800;
  breezeTimer = setTimeout(() => {
    if (!breezeOn || document.hidden) return;
    const dir = Math.random() < 0.5 ? -1 : 1;
    const shouldChime = silentGustCount >= 4 || Math.random() < 0.35;
    if (shouldChime) {
      silentGustCount = 0;
      const strength = 0.36 + Math.random() * 0.44;
      impulseChime(strength, dir, true);
      if (currentNote && !noteRevealed && Math.random() < 0.72) {
        setSlipRevealed(true, true);
      }
    } else {
      silentGustCount++;
      const strength = 0.14 + Math.random() * 0.2;
      impulseChime(strength, dir, false);
    }
    scheduleNextGust();
  }, delay);
}

function setBreeze(on) {
  breezeOn = Boolean(on);
  breezeBtn.setAttribute('aria-pressed', String(breezeOn));
  clearTimeout(breezeTimer);
  if (breezeOn) {
    silentGustCount = 0;
    ensureAudio();
    impulseChime(0.56, Math.random() < 0.5 ? 1 : -1, true);
    if (currentNote && !noteRevealed) setSlipRevealed(true, true);
    scheduleNextGust();
  }
}

breezeBtn.addEventListener('click', () => {
  setBreeze(!breezeOn);
});

soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  prefs.muted = !soundEnabled;
  savePrefs(prefs);
  soundBtn.setAttribute('aria-pressed', String(soundEnabled));
  el('soundLabel').textContent = soundEnabled ? dict().soundOn : dict().soundOff;
  updateHint();
  if (soundEnabled) {
    ensureAudio();
    playIronChime(0.45);
    spawnRipple();
  } else if (audioCtx && audioCtx.state === 'running') {
    audioCtx.suspend().catch(() => {});
  }
});

// --- Bell & slip pointer interactions (tap, drag, flick) ---
let dragState = null;
let suppressNextBellClick = false;
let suppressNextSlipClick = false;

function hideToast() {
  if (!toastEl) return;
  clearTimeout(toastTimer);
  if (typeof toastEl.hidePopover === 'function') {
    try {
      if (toastEl.matches(':popover-open')) toastEl.hidePopover();
    } catch {}
  }
  toastEl.hidden = true;
}

// --- Real-world backdrop framing (R230 mode: 'dom', top window-edge hang, no desk contact shadow) ---
const helpDlg = document.getElementById('helpDialog') || document.querySelector('dialog[aria-labelledby="guide"]');
const stageAnchor = document.querySelector('#chimeStage .stage-anchor');
const backdrop = typeof createRealBackdrop === 'function' ? createRealBackdrop({
  slug: 'wind-chime',
  mode: 'dom',
  anchor: 'top',
  domContactShadow: false,
  dialog: helpDlg,
  stageEl: stageAnchor,
  showToast,
  onChange: () => { applyPhysicsTransforms(); },
  onEnterFraming: () => {
    hideToast();
    document.documentElement.classList.add('is-framing');
  },
  onExitFraming: () => {
    document.documentElement.classList.remove('is-framing');
  }
}) : null;
globalThis.webAppCanReload = () => !(backdrop && backdrop.isFraming());

function handleStagePointerDown(e, targetKind) {
  if (backdrop && backdrop.isFraming()) return;
  if (e.button !== undefined && e.button !== 0) return;
  const onText = Boolean(targetKind === 'slip-back' && e.target && e.target.closest && e.target.closest('#slipText'));
  dragState = {
    id: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    lastX: e.clientX,
    moved: false,
    kind: targetKind,
    onText
  };
  if (!onText) {
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
  }
}

function handleStagePointerMove(e) {
  if (!dragState || dragState.id !== e.pointerId) return;
  const dx = e.clientX - dragState.lastX;
  const totalDx = e.clientX - dragState.startX;
  const totalDy = e.clientY - dragState.startY;
  dragState.lastX = e.clientX;
  if (Math.hypot(totalDx, totalDy) > 6) dragState.moved = true;
  if (dragState.onText) return;
  if (dragState.moved) {
    phys.bellAngle = clamp(phys.bellAngle + dx * 0.22, -26, 26);
    phys.slipAngle = clamp(phys.slipAngle + dx * 0.34, -38, 38);
    phys.bellVel = clamp(dx * 2.5, -110, 110);
    phys.slipVel = clamp(dx * 3.8, -140, 140);
    ensurePhysics();
  }
}

function handleStagePointerUp(e) {
  if (!dragState || dragState.id !== e.pointerId) return;
  const { moved, kind, startX, onText } = dragState;
  const totalDx = e.clientX - startX;
  dragState = null;
  if (onText) {
    const sel = typeof window.getSelection === 'function' ? String(window.getSelection() || '') : '';
    if (!moved && !sel.trim() && currentNote) {
      suppressNextSlipClick = true;
      ensureAudio();
      setSlipRevealed(!noteRevealed, true);
      impulseChime(0.42, noteRevealed ? 1 : -1, true);
    }
    return;
  }
  if (moved) {
    if (kind === 'bell') suppressNextBellClick = true;
    else suppressNextSlipClick = true;
    const dir = totalDx >= 0 ? 1 : -1;
    const strength = clamp(Math.abs(totalDx) / 90, 0.38, 0.96);
    impulseChime(strength, dir, true);
    if (currentNote && !noteRevealed) setSlipRevealed(true, true);
  } else if ((kind === 'slip' || kind === 'slip-back') && currentNote) {
    suppressNextSlipClick = true;
    ensureAudio();
    setSlipRevealed(!noteRevealed, true);
    impulseChime(0.42, noteRevealed ? 1 : -1, true);
  }
}

const bellHit = el('bellHit');
const slipTrigger = el('slipTrigger');

bellHit.addEventListener('pointerdown', e => handleStagePointerDown(e, 'bell'));
bellHit.addEventListener('pointermove', handleStagePointerMove);
bellHit.addEventListener('pointerup', handleStagePointerUp);
bellHit.addEventListener('pointercancel', () => { dragState = null; });

bellHit.addEventListener('click', () => {
  ensureAudio();
  if (suppressNextBellClick) {
    suppressNextBellClick = false;
    return;
  }
  const dir = Math.random() < 0.5 ? 1 : -1;
  impulseChime(0.84, dir, true);
  if (currentNote && !noteRevealed) {
    setSlipRevealed(true, true);
  }
});

slipTrigger.addEventListener('pointerdown', e => handleStagePointerDown(e, 'slip'));
slipTrigger.addEventListener('pointermove', handleStagePointerMove);
slipTrigger.addEventListener('pointerup', handleStagePointerUp);
slipTrigger.addEventListener('pointercancel', () => { dragState = null; });

slipTrigger.addEventListener('click', () => {
  ensureAudio();
  if (suppressNextSlipClick) {
    suppressNextSlipClick = false;
    return;
  }
  if (currentNote) {
    setSlipRevealed(!noteRevealed, true);
    impulseChime(0.42, noteRevealed ? 1 : -1, true);
  } else {
    impulseChime(0.68, 1, true);
  }
});

// Allow tapping anywhere on the reverse face (including #slipText) to flip back when no text is selected
slipBack.addEventListener('pointerdown', e => handleStagePointerDown(e, 'slip-back'));
slipBack.addEventListener('pointermove', handleStagePointerMove);
slipBack.addEventListener('pointerup', e => {
  const sel = typeof window.getSelection === 'function' ? String(window.getSelection() || '') : '';
  if (sel.trim()) { dragState = null; return; }
  handleStagePointerUp(e);
});
slipBack.addEventListener('pointercancel', () => { dragState = null; });
slipBack.addEventListener('click', () => {
  ensureAudio();
  if (suppressNextSlipClick) {
    suppressNextSlipClick = false;
    return;
  }
  const sel = typeof window.getSelection === 'function' ? String(window.getSelection() || '') : '';
  if (sel.trim() || !currentNote) return;
  setSlipRevealed(!noteRevealed, true);
  impulseChime(0.42, noteRevealed ? 1 : -1, true);
});

// Gentle space/enter/F shortcuts when not typing
document.addEventListener('keydown', e => {
  if (backdrop && backdrop.isFraming()) return;
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (helpDialog.open || composeDialog.open) return;
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
  if (e.key === '?' || (e.shiftKey && e.key === '/')) {
    e.preventDefault();
    helpDialog.showModal();
  } else if (e.key.toLowerCase() === 'f' && currentNote) {
    e.preventDefault();
    setSlipRevealed(!noteRevealed, true);
    impulseChime(0.42, noteRevealed ? 1 : -1, true);
  } else if ((e.key === ' ' || e.key === 'Enter') && tag !== 'BUTTON' && tag !== 'A') {
    e.preventDefault();
    const dir = Math.random() < 0.5 ? 1 : -1;
    impulseChime(0.82, dir, true);
    if (currentNote && !noteRevealed) {
      setSlipRevealed(true, true);
    }
  }
});

// --- Compose dialog ---
function renderSwatches() {
  const wrap = el('paperSwatches');
  if (!wrap) return;
  const t = dict();
  wrap.replaceChildren();
  for (const id of PAPERS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.dataset.paper = id;
    btn.setAttribute('aria-pressed', String(draftPaper === id));
    btn.textContent = t['paper_' + id] || id;
    btn.addEventListener('click', () => {
      draftPaper = id;
      draftDirty = true;
      for (const node of wrap.querySelectorAll('.swatch-btn')) {
        node.setAttribute('aria-pressed', String(node.dataset.paper === draftPaper));
      }
      updateSharePreviewIfVisible();
    });
    wrap.append(btn);
  }
}

function renderSamples() {
  const wrap = el('sampleNotes');
  if (!wrap) return;
  const t = dict();
  const samples = [t.sample1, t.sample2, t.sample3].filter(Boolean);
  wrap.replaceChildren();
  for (const s of samples) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'sample-chip';
    chip.textContent = s;
    chip.addEventListener('click', () => {
      noteInput.value = s;
      draftDirty = true;
      updateNoteCounter();
      updateSharePreviewIfVisible();
    });
    wrap.append(chip);
  }
}

function updateNoteCounter() {
  noteCount.textContent = `${charCount(noteInput.value)}/${MAX_NOTE_CHARS}`;
}

function updateSharePreviewIfVisible() {
  if (!shareUrlWrap.hidden) {
    shareUrlInput.value = buildShareUrl(draftPaper, noteInput.value, currentVoice);
  }
}

async function copyUrlWithFallback(url, options = {}) {
  const {
    triggerBtn = null,
    origKey = null,
    statusEl = null,
    urlWrap = shareUrlWrap,
    urlInput = shareUrlInput
  } = options;
  let copied = false;
  try {
    if (navigator.clipboard?.writeText || document.execCommand) {
      await copyWithFallback(url);
      copied = true;
    }
  } catch {
    copied = false;
  }
  if (copied) {
    if (triggerBtn && origKey) flashButtonCopied(triggerBtn, origKey);
    if (statusEl) showDialogStatus(statusEl, `${dict().linkCopied} ✓`);
    else showToast(dict().linkCopied);
    if (urlWrap) urlWrap.hidden = true;
    return true;
  }
  if (urlInput && urlWrap) {
    urlInput.value = url;
    urlWrap.hidden = false;
    urlInput.focus();
    urlInput.select();
  }
  if (statusEl) showDialogStatus(statusEl, dict().copyManual);
  else showToast(dict().copyManual);
  return false;
}

function applyDraftToStage({ closeDialog = false, chime = true } = {}) {
  currentPaper = draftPaper;
  currentNote = trimChars(noteInput.value, MAX_NOTE_CHARS);
  slipIsIncoming = false;
  draftDirty = false;
  writeHashLocally(currentPaper, currentNote, currentVoice);
  updateSlipView();
  if (closeDialog) {
    noteInput.value = '';
    composeDialog.close();
  }
  setSlipRevealed(Boolean(currentNote), true);
  if (chime) impulseChime(0.76, 1, true);
}

composeBtn.addEventListener('click', () => {
  if (slipIsIncoming && currentNote) {
    draftPaper = 'kinari';
    noteInput.value = '';
  } else {
    draftPaper = currentPaper;
    noteInput.value = currentNote;
  }
  draftDirty = false;
  updateNoteCounter();
  shareUrlWrap.hidden = true;
  hideDialogStatus(composeStatus);
  nativeShareBtn.hidden = typeof navigator.share !== 'function';
  renderSwatches();
  composeDialog.showModal();
});

composeDialog.addEventListener('close', () => {
  if (!draftDirty) {
    noteInput.value = '';
  }
  hideDialogStatus(composeStatus);
});

noteInput.addEventListener('input', () => {
  const trimmed = charCount(noteInput.value) > MAX_NOTE_CHARS
    ? Array.from(noteInput.value).slice(0, MAX_NOTE_CHARS).join('')
    : noteInput.value;
  if (trimmed !== noteInput.value) noteInput.value = trimmed;
  draftDirty = true;
  updateNoteCounter();
  updateSharePreviewIfVisible();
});

el('copyLinkBtn').addEventListener('click', async () => {
  const url = buildShareUrl(draftPaper, noteInput.value, currentVoice);
  applyDraftToStage({ closeDialog: false, chime: true });
  await copyUrlWithFallback(url, {
    triggerBtn: el('copyLinkBtn'),
    origKey: 'copyLink',
    statusEl: composeStatus,
    urlWrap: shareUrlWrap,
    urlInput: shareUrlInput
  });
});

nativeShareBtn.addEventListener('click', async () => {
  const url = buildShareUrl(draftPaper, noteInput.value, currentVoice);
  applyDraftToStage({ closeDialog: false, chime: false });
  if (typeof navigator.share !== 'function') {
    await copyUrlWithFallback(url, {
      triggerBtn: nativeShareBtn,
      origKey: 'share',
      statusEl: composeStatus,
      urlWrap: shareUrlWrap,
      urlInput: shareUrlInput
    });
    return;
  }
  try {
    await navigator.share({ title: dict().appTitle, url });
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    await copyUrlWithFallback(url, {
      triggerBtn: el('copyLinkBtn'),
      origKey: 'copyLink',
      statusEl: composeStatus,
      urlWrap: shareUrlWrap,
      urlInput: shareUrlInput
    });
  }
});

el('applyLocalBtn').addEventListener('click', () => {
  applyDraftToStage({ closeDialog: true, chime: true });
});

el('blankBtn').addEventListener('click', () => {
  draftPaper = 'kinari';
  noteInput.value = '';
  draftDirty = true;
  updateNoteCounter();
  renderSwatches();
  shareUrlWrap.hidden = true;
  hideDialogStatus(composeStatus);
  noteInput.focus();
});

// --- Help dialog & voice selector ---
el('help').addEventListener('click', () => {
  syncVoiceButtons();
  helpShareUrlWrap.hidden = true;
  hideDialogStatus(helpStatus);
  helpDialog.showModal();
});

helpDialog.addEventListener('close', () => {
  helpShareUrlWrap.hidden = true;
  hideDialogStatus(helpStatus);
});

function syncVoiceButtons() {
  for (const id of ['voiceClassic', 'voiceDeep', 'voiceCrisp']) {
    const btn = el(id);
    if (!btn) continue;
    btn.setAttribute('aria-pressed', String(btn.dataset.voice === currentVoice));
  }
}

for (const id of ['voiceClassic', 'voiceDeep', 'voiceCrisp']) {
  const btn = el(id);
  if (!btn) continue;
  btn.addEventListener('click', () => {
    const next = btn.dataset.voice;
    if (!VOICES.includes(next)) return;
    currentVoice = next;
    prefs.voice = next;
    savePrefs(prefs);
    syncVoiceButtons();
    if (soundEnabled) {
      ensureAudio();
      playIronChime(0.72, next);
      spawnRipple();
    }
  });
}

el('helpShareBtn').addEventListener('click', async () => {
  const url = buildShareUrl(currentPaper, currentNote, currentVoice);
  await copyUrlWithFallback(url, {
    triggerBtn: el('helpShareBtn'),
    origKey: 'copyCurrentUrl',
    statusEl: helpStatus,
    urlWrap: helpShareUrlWrap,
    urlInput: helpShareUrlInput
  });
});

// --- Error escape actions ---
el('errorReset').addEventListener('click', () => {
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  try { localStorage.removeItem(LANG_KEY); } catch {}
  try { localStorage.removeItem('wind-chime.backdropCfg'); } catch {}
  history.go(0);
});

el('errorReload').addEventListener('click', () => {
  history.go(0);
});

// --- Lifecycle & cleanup ---
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearTimeout(breezeTimer);
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (audioCtx && audioCtx.state === 'running') {
      audioCtx.suspend().catch(() => {});
    }
  } else {
    if (breezeOn) scheduleNextGust();
    ensurePhysics();
  }
});

window.addEventListener('pagehide', () => {
  clearTimeout(breezeTimer);
  clearTimeout(toastTimer);
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  if (audioCtx && typeof audioCtx.close === 'function') {
    audioCtx.close().catch(() => {});
    audioCtx = null;
  }
});

window.addEventListener('hashchange', () => {
  const incoming = parseHashState();
  currentPaper = incoming.paper;
  currentNote = incoming.note;
  slipIsIncoming = Boolean(incoming.note);
  if (incoming.voice) {
    currentVoice = incoming.voice;
    syncVoiceButtons();
  }
  updateSlipView();
  setSlipRevealed(false, true);
  if (currentNote) impulseChime(0.5, 1, false);
});

// --- Initial boot ---
const initial = parseHashState();
currentPaper = initial.paper;
currentNote = initial.note;
slipIsIncoming = Boolean(initial.note);
if (initial.voice) currentVoice = initial.voice;
soundBtn.setAttribute('aria-pressed', String(soundEnabled));
syncVoiceButtons();
translate();
if (currentNote) {
  // Subtle opening sway inviting a tap without making unexpected sound
  phys.bellVel = 16;
  phys.slipVel = 24;
  ensurePhysics();
} else {
  applyPhysicsTransforms();
}

async function copyWithFallback(text) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    const previous = document.activeElement;
    const field = document.createElement('textarea');
    field.readOnly = true;
    field.value = text;
    field.style.cssText = 'position:fixed;inset:0 auto auto 0;width:1px;height:1px;opacity:0';
    (document.querySelector('dialog:modal') || document.body).appendChild(field);
    try {
      field.select();
      if (!document.execCommand('copy')) throw Error('Copy unavailable');
    } finally {
      field.remove();
      previous?.focus({preventScroll:true});
    }
  }
}
