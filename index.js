// ============================================================================
// Pocket Familiar v2.0.1 — Cute Tamagotchi & Quote Collector for SillyTavern
// Featuring 9 Chibi Critters + Cheng Xiaoshi & Lu Guang (Link Click)
// ============================================================================

import {
  SPECIES_ORDER,
  AGENT_SPECIES,
  FAMILIAR_PROFILES,
  PLOT_PROMPTS,
  STICKERS,
  MOOD_PATTERNS,
} from './profiles.js';
import { renderFamiliarVisual, exportQuotePostcard } from './sprites.js';

const MODULE_NAME = 'pocket_familiar';
const CSS_VERSION = '2.0.1';

const DEFAULT_SETTINGS = {
  enabled: true,
  species: 'fox',
  customNames: {},
  size: 58,
  pinBar: false,
  customSpriteUrl: '',
  kemonoEars: false,
  guestBanter: true,
  liveGaze: true,
  ambientLife: true,
  autoSnatch: true,
  swipeRescue: true,
  nightCare: true,
  position: { left: null, top: null },
  quotes: [],
};

const EMOTION_TO_BODY_ANIM = {
  happy: 'hop',
  proud: 'hop',
  starry: 'hop',
  love: 'purr',
  shy: 'purr',
  pout: 'pout',
  sleep: 'sleep',
  reading: 'reading',
  sad: 'poke',
  teary: 'poke',
  smug: 'look',
};

const state = {
  emotion: 'idle',
  bodyAnimOverride: '',
  propEmoji: '',
  satiety: 82,
  isSleeping: false,
  isGenerating: false,
  abilityGlowUntil: 0,
  barTimer: null,
  bubbleTimer: null,
  emotionTimer: null,
  ambientAnimTimer: null,
  genTimer: null,
  heartbeatInterval: null,
  ambientInterval: null,
  lastActivityAt: Date.now(),
  idleNudged: false,
  boringStreak: 0,
  nightRemindedAt: 0,
  nostalgiaShownForChar: null,
  swipeTracker: { msgId: -1, count: 0 },
  lastAiSnapshot: { msgIndex: -1, text: '', charName: '' },
  typing: {
    peakLen: 0,
    prevLen: 0,
    lastEraseToast: 0,
    longWarned: false,
    activeTimer: null,
  },
  tapStreak: { count: 0, lastAt: 0 },
  petting: { distance: 0, lastX: 0, lastY: 0, triggeredAt: 0 },
  dragging: {
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origLeft: 0,
    origTop: 0,
    lastMoveX: 0,
    lastMoveAt: 0,
  },
  treats: {
    recentCount: 0,
    firstAt: 0,
  },
  selectionText: '',
  selectionRange: null,
  scrapbookFilter: 'all',
  scrapbookSearch: '',
};

// ----------------------------------------------------------------------------
// Stylesheet Cache-Busting & Legacy Cleanup
// ----------------------------------------------------------------------------

function ensureFreshStylesheet() {
  const legacyInline = document.getElementById('pf-runtime-css');
  if (legacyInline) legacyInline.remove();

  try {
    const cssHref = new URL(`./style.css?v=${CSS_VERSION}`, import.meta.url).href;
    let link = document.getElementById('pf-stylesheet-v2');
    if (!link) {
      link = document.createElement('link');
      link.id = 'pf-stylesheet-v2';
      link.rel = 'stylesheet';
      link.href = cssHref;
      document.head.appendChild(link);
    } else if (link.href !== cssHref) {
      link.href = cssHref;
    }
  } catch (err) {
    console.warn('[Pocket Familiar] Could not refresh stylesheet URL:', err);
  }
}

// ----------------------------------------------------------------------------
// Context & Settings Helpers
// ----------------------------------------------------------------------------

function getSTContext() {
  return window.SillyTavern?.getContext ? window.SillyTavern.getContext() : null;
}

function getSettings() {
  const ctx = getSTContext();
  if (!ctx) return DEFAULT_SETTINGS;

  if (!ctx.extensionSettings[MODULE_NAME]) {
    ctx.extensionSettings[MODULE_NAME] = structuredClone(DEFAULT_SETTINGS);
  }
  const s = ctx.extensionSettings[MODULE_NAME];
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    if (s[k] === undefined) {
      s[k] = structuredClone(v);
    }
  }
  if (!FAMILIAR_PROFILES[s.species]) {
    s.species = 'fox';
  }
  if (!s.customNames || typeof s.customNames !== 'object') {
    s.customNames = {};
  }

  // Migrate legacy single `customName` string to per-species dictionary
  if (typeof s.customName === 'string' && s.customName.trim()) {
    const legacy = s.customName.trim();
    if (!s.customNames[s.species]) {
      s.customNames[s.species] = legacy;
    }
    delete s.customName;
  }

  return s;
}

function saveSettings() {
  const ctx = getSTContext();
  if (ctx?.saveSettingsDebounced) {
    ctx.saveSettingsDebounced();
  }
}

function getProfile(speciesOverride) {
  const s = getSettings();
  const key = speciesOverride || s.species;
  return FAMILIAR_PROFILES[key] || FAMILIAR_PROFILES.fox;
}

function getFamiliarName(speciesOverride) {
  const s = getSettings();
  const key = speciesOverride || s.species;
  const custom = s.customNames?.[key];
  if (typeof custom === 'string' && custom.trim()) {
    return custom.trim();
  }
  return getProfile(key).defaultName;
}

function pick(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return '';
  return arr[Math.floor(Math.random() * arr.length)];
}

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getActiveCharInfo() {
  const ctx = getSTContext();
  if (!ctx) return { charId: 'global', charName: 'Неизвестный' };
  const charId =
    ctx.characterId !== undefined && ctx.characterId !== null
      ? String(ctx.characterId)
      : ctx.groupId
        ? `group_${ctx.groupId}`
        : 'global';
  const charName =
    ctx.name2 ||
    (ctx.characters && ctx.characterId !== undefined
      ? ctx.characters[ctx.characterId]?.name
      : '') ||
    'Персонаж';
  return { charId, charName };
}

function syncSpeciesTheme() {
  const s = getSettings();
  const widget = document.getElementById('pf-widget');
  const backdrop = document.getElementById('pf-modal-backdrop');
  const feedBtn = document.getElementById('pf-feed-btn');

  if (widget) {
    widget.dataset.species = s.species;
    widget.classList.toggle('pf-pin-bar', Boolean(s.pinBar));
  }
  if (backdrop) backdrop.dataset.species = s.species;
  if (feedBtn) feedBtn.dataset.species = s.species;
}

// ----------------------------------------------------------------------------
// Widget Dimensions, Edge Docking & Safe Viewport Clamping
// ----------------------------------------------------------------------------

function getWidgetDims() {
  const s = getSettings();
  const sz = Math.min(130, Math.max(42, Number(s.size) || 58));
  const w = s.species === 'link_duo' ? Math.round(sz * 1.44) : sz;
  return { w, h: sz };
}

function clampWidgetPosition(left, top) {
  const { w, h } = getWidgetDims();
  const maxL = Math.max(8, window.innerWidth - w - 8);
  const maxT = Math.max(8, window.innerHeight - h - 34);
  return {
    left: Math.min(maxL, Math.max(8, Math.round(left))),
    top: Math.min(maxT, Math.max(8, Math.round(top))),
  };
}

function updateDockClasses(widget, left, top, w) {
  widget.classList.toggle('pf-dock-left', left + w / 2 < window.innerWidth / 2);
  widget.classList.toggle('pf-dock-top', top < 175);
}

function applyWidgetPosition() {
  const widget = document.getElementById('pf-widget');
  if (!widget) return;
  const s = getSettings();
  const { w, h } = getWidgetDims();
  widget.style.setProperty('--pf-size', `${h}px`);

  let left = s.position?.left;
  let top = s.position?.top;
  if (typeof left !== 'number' || typeof top !== 'number') {
    left = window.innerWidth - w - 16;
    top = window.innerHeight - h - 118;
  }
  const clamped = clampWidgetPosition(left, top);
  widget.style.left = `${clamped.left}px`;
  widget.style.top = `${clamped.top}px`;
  updateDockClasses(widget, clamped.left, clamped.top, w);
}

function openMiniBarTemporarily(ms = 5500) {
  const widget = document.getElementById('pf-widget');
  if (!widget) return;
  widget.classList.add('pf-bar-open');
  if (state.barTimer) clearTimeout(state.barTimer);
  state.barTimer = setTimeout(() => {
    widget.classList.remove('pf-bar-open');
  }, ms);
}

// ----------------------------------------------------------------------------
// Speech Bubble (Matching style.css: .pf-bubble-speaker, .pf-bubble-duo-*, .pf-bubble-quote, .pf-bubble-guest)
// ----------------------------------------------------------------------------

function formatSpeechHtml(text, opts = {}) {
  const s = getSettings();
  const prof = getProfile(s.species);
  const speakerHeader =
    s.species === 'link_duo'
      ? `<div class="pf-bubble-speaker">${prof.icon} Фотостудия «Время»</div>`
      : `<div class="pf-bubble-speaker">${prof.icon} ${escapeHtml(getFamiliarName())}</div>`;

  const rawLines = String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  let bodyHtml = '';
  if (s.species === 'link_duo' && rawLines.length > 1) {
    bodyHtml = `<div class="pf-bubble-text">${rawLines
      .map((line) => {
        const isCxs = line.startsWith('📸');
        const isLg = line.startsWith('⏱️');
        const cls = isCxs ? 'pf-bubble-duo-cxs' : isLg ? 'pf-bubble-duo-lg' : '';
        return `<div class="pf-bubble-duo-line"><span class="${cls}">${escapeHtml(line)}</span></div>`;
      })
      .join('')}</div>`;
  } else {
    bodyHtml = `<div class="pf-bubble-text">${escapeHtml(text).replace(/\n/g, '<br>')}</div>`;
  }

  const quoteHtml = opts.quoteSnippet
    ? `<div class="pf-bubble-quote">«${escapeHtml(opts.quoteSnippet)}»</div>`
    : '';

  let guestHtml = '';
  if (opts.guestLine && prof.guestPartner) {
    const partner = prof.guestPartner;
    guestHtml = `<div class="pf-bubble-guest">
      <span class="pf-guest-tag ${partner.cls || ''}">${partner.icon} ${escapeHtml(partner.name)}:</span>
      <span>${escapeHtml(opts.guestLine)}</span>
    </div>`;
  }

  return speakerHeader + bodyHtml + quoteHtml + guestHtml;
}

function hideBubble() {
  const bubble = document.getElementById('pf-bubble');
  if (bubble) bubble.classList.remove('pf-visible');
  if (state.bubbleTimer) {
    clearTimeout(state.bubbleTimer);
    state.bubbleTimer = null;
  }
}

function say(text, opts = {}) {
  if (!text) return;
  const s = getSettings();
  if (!s.enabled) return;

  const bubble = document.getElementById('pf-bubble');
  if (!bubble) return;

  const duration = opts.duration || Math.min(9200, Math.max(4300, text.length * 64));
  let guestLine = opts.guestLine || '';

  if (!guestLine && opts.guestKey && s.guestBanter) {
    const partner = getProfile().guestPartner;
    const pool = partner?.lines?.[opts.guestKey];
    if (pool?.length && Math.random() < (opts.guestChance ?? 0.44)) {
      guestLine = pick(pool);
    }
  }

  bubble.innerHTML = formatSpeechHtml(text, {
    quoteSnippet: opts.quoteSnippet,
    guestLine,
  });
  bubble.classList.add('pf-visible');

  if (opts.emotion) {
    setEmotion(opts.emotion, duration, opts.prop || '');
  }
  if (opts.particles) {
    spawnParticles(opts.particles, opts.particleCount || 4);
  }
  if (opts.flash) {
    triggerCameraFlash();
  }

  if (state.bubbleTimer) clearTimeout(state.bubbleTimer);
  state.bubbleTimer = setTimeout(() => {
    bubble.classList.remove('pf-visible');
    state.bubbleTimer = null;
  }, guestLine ? duration + 1200 : duration);
}

// ----------------------------------------------------------------------------
// Visual Stage, Emotions, Fixed-Position Particles & Camera Flash FX
// ----------------------------------------------------------------------------

function triggerCameraFlash() {
  const stage = document.getElementById('pf-stage');
  if (!stage) return;
  state.abilityGlowUntil = Date.now() + 4500;

  const rect = stage.getBoundingClientRect();
  const fx = document.createElement('div');
  fx.className = 'pf-camera-flash-fx';
  fx.style.left = `${Math.round(rect.left + rect.width / 2)}px`;
  fx.style.top = `${Math.round(rect.top + rect.height / 2)}px`;
  document.body.appendChild(fx);
  setTimeout(() => fx.remove(), 520);

  refreshVisual();
}

function spawnFlyingQuote(snippet, fromX, fromY) {
  const stage = document.getElementById('pf-stage');
  if (!stage || !snippet) return;
  const target = stage.getBoundingClientRect();

  const el = document.createElement('div');
  el.className = 'pf-flying-quote';
  el.textContent = `«${snippet.slice(0, 38)}…»`;
  el.style.left = `${Math.round(fromX)}px`;
  el.style.top = `${Math.round(fromY)}px`;
  document.body.appendChild(el);

  requestAnimationFrame(() => {
    const dx = target.left + target.width / 2 - fromX - 60;
    const dy = target.top + target.height / 2 - fromY;
    el.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px) scale(0.35)`;
    el.style.opacity = '0';
  });
  setTimeout(() => el.remove(), 750);
}

function spawnParticles(symbol = '💗', count = 4) {
  const stage = document.getElementById('pf-stage');
  if (!stage) return;
  const rect = stage.getBoundingClientRect();

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('span');
      el.className = 'pf-heart-particle';
      el.textContent = Array.isArray(symbol) ? pick(symbol) : symbol;
      const startX = rect.left + rect.width * (0.25 + Math.random() * 0.5);
      const startY = rect.top + rect.height * (0.15 + Math.random() * 0.35);
      el.style.left = `${Math.round(startX)}px`;
      el.style.top = `${Math.round(startY)}px`;
      el.style.setProperty('--hx', `${(Math.random() * 26 - 13).toFixed(1)}px`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1150);
    }, i * 95);
  }
}

function playTransientStageAnim(animName, ms = 950) {
  const widget = document.getElementById('pf-widget');
  if (!widget || state.dragging.active) return;
  state.bodyAnimOverride = animName;
  widget.dataset.anim = animName;
  if (state.ambientAnimTimer) clearTimeout(state.ambientAnimTimer);
  state.ambientAnimTimer = setTimeout(() => {
    state.bodyAnimOverride = '';
    refreshVisual();
  }, ms);
}

function updateHungerMeter() {
  const fill = document.getElementById('pf-hunger-fill');
  if (!fill) return;
  const pct = Math.max(12, Math.min(100, state.satiety));
  fill.style.width = `${pct}%`;
}

function refreshVisual() {
  const s = getSettings();
  const widget = document.getElementById('pf-widget');
  const avatarWrap = document.getElementById('pf-avatar-wrap');
  const propBadge = document.getElementById('pf-prop-badge');
  const treatBtn = document.getElementById('pf-btn-treat');
  if (!widget || !avatarWrap) return;

  syncSpeciesTheme();

  let effectiveEmotion = state.emotion;
  if (state.dragging.active && state.dragging.moved) {
    effectiveEmotion = 'held';
  } else if (state.isGenerating && state.emotion === 'idle') {
    effectiveEmotion = 'reading';
  } else if (state.isSleeping && state.emotion === 'idle') {
    effectiveEmotion = 'sleep';
  }

  const bodyAnim =
    state.bodyAnimOverride || EMOTION_TO_BODY_ANIM[effectiveEmotion] || '';
  if (bodyAnim) {
    widget.dataset.anim = bodyAnim;
  } else {
    widget.removeAttribute('data-anim');
  }

  const abilityGlow = Date.now() < state.abilityGlowUntil;
  avatarWrap.innerHTML = renderFamiliarVisual(s.species, effectiveEmotion, {
    customSpriteUrl: s.customSpriteUrl?.trim(),
    kemonoEars: s.kemonoEars,
    abilityGlow,
  });

  if (propBadge) {
    const shownProp =
      state.propEmoji || (effectiveEmotion === 'sleep' && !state.dragging.active ? '💤' : '');
    propBadge.textContent = shownProp;
  }

  if (treatBtn) {
    const prof = getProfile();
    treatBtn.textContent = prof.treatIcon || '🍓';
    treatBtn.title = `Угостить (${prof.treatName || 'вкусняшка'})`;
  }

  updateHungerMeter();
}

function setEmotion(emotion, durationMs = 4000, propEmoji = '') {
  state.emotion = emotion;
  state.propEmoji = propEmoji;
  if (emotion !== 'sleep') {
    state.isSleeping = false;
  }
  refreshVisual();

  if (state.emotionTimer) clearTimeout(state.emotionTimer);
  if (emotion !== 'idle' && durationMs > 0) {
    state.emotionTimer = setTimeout(() => {
      state.emotion = 'idle';
      state.propEmoji = '';
      refreshVisual();
    }, durationMs);
  }
}

function updateBadgeCount() {
  const count = getSettings().quotes.length;
  const label = count > 99 ? '99+' : String(count);

  const badge = document.getElementById('pf-count-badge');
  if (badge) badge.textContent = label;

  const corner = document.getElementById('pf-corner-badge');
  if (corner) {
    corner.textContent = label;
    corner.classList.toggle('pf-zero', count === 0);
  }
}

// ----------------------------------------------------------------------------
// Text Cleaning, Mood Detection & Best Quote Extraction
// ----------------------------------------------------------------------------

function cleanMessageText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<think\b[^>]*>[\s\S]*?(?:<\/think>|$)/gi, '')
    .replace(/<thinking\b[^>]*>[\s\S]*?(?:<\/thinking>|$)/gi, '')
    .replace(/<reasoning\b[^>]*>[\s\S]*?(?:<\/reasoning>|$)/gi, '')
    .replace(/<thought\b[^>]*>[\s\S]*?(?:<\/thought>|$)/gi, '')
    .replace(/<AFTERHOURS\b[^>]*>[\s\S]*?(?:<\/AFTERHOURS>|$)/gi, '')
    .replace(/<(?:status|info|summary|memory)\b[^>]*>[\s\S]*?(?:<\/(?:status|info|summary|memory)>|$)/gi, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<(?=[a-zA-Z/!])[^>]+>/g, '')
    .replace(/^\s*\((?:OOC|оос|прим\.?|note)[^)]*\)\s*$/gim, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function detectMood(text) {
  const scores = { angst: 0, spicy: 0, action: 0, sarcasm: 0, cozy: 0 };
  for (const [mood, regex] of Object.entries(MOOD_PATTERNS)) {
    const matches = text.match(new RegExp(regex.source, 'gi'));
    if (matches) scores[mood] += matches.length;
  }
  let bestMood = 'neutral';
  let bestScore = 0;
  for (const [mood, sc] of Object.entries(scores)) {
    if (sc > bestScore) {
      bestScore = sc;
      bestMood = mood;
    }
  }
  return bestScore > 0 ? bestMood : 'neutral';
}

function extractBestQuote(rawText) {
  const cleaned = cleanMessageText(rawText);
  if (!cleaned || cleaned.length < 32) return null;

  const profile = getProfile();

  const dialogMatches = [
    ...cleaned.matchAll(/[«"“]([^»"”]{28,240})[»"”]/g),
    ...cleaned.matchAll(/(?:^|\n)\s*[—–-]\s*([^\n]{28,240})/g),
  ].map((m) => m[1].trim());

  const sentenceCandidates = cleaned
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 32 && s.length <= 250);

  const pool = [...new Set([...dialogMatches, ...sentenceCandidates])];
  if (pool.length === 0) return null;

  let winner = null;
  let topScore = -999;

  for (const cand of pool) {
    let score = 0;
    if (cand.length >= 48 && cand.length <= 185) score += 3;
    if (dialogMatches.includes(cand)) score += 2.5;
    if (/[!?…]/.test(cand)) score += 1.2;

    const mood = detectMood(cand);
    if (mood !== 'neutral') {
      score += 3;
      if (profile.favMoods.includes(mood)) score += 2.2;
    }
    if (/^(он|она|я|ты)\s+(пошёл|пошла|сказал|сказала|кивнул|кивнула)\.?$/i.test(cand)) {
      score -= 5;
    }

    score += Math.random() * 1.4;
    if (score > topScore) {
      topScore = score;
      winner = cand;
    }
  }

  return topScore >= 4.2 ? winner : null;
}

// ----------------------------------------------------------------------------
// Quote Storage Management
// ----------------------------------------------------------------------------

function chooseSticker(mood, source, species) {
  if (source === 'swipe-rescue') return pick(STICKERS.rescued);
  if (AGENT_SPECIES.has(species) && Math.random() < 0.5) {
    return pick(STICKERS.agent);
  }
  if (mood && STICKERS[mood]) return pick(STICKERS[mood]);
  return pick(STICKERS.general);
}

function addQuote(text, options = {}) {
  const trimmed = cleanMessageText(text)
    .replace(/^[«"“]+|[»"”]+$/g, '')
    .trim();
  if (!trimmed || trimmed.length < 4) return null;

  const s = getSettings();
  const norm = trimmed.toLowerCase();
  const exists = s.quotes.some((q) => q.text.toLowerCase() === norm);
  if (exists) return null;

  const { charId, charName } = getActiveCharInfo();
  const mood = options.mood || detectMood(trimmed);

  const entry = {
    id: uid(),
    text: trimmed.slice(0, 650),
    charId: options.charId || charId,
    charName: options.charName || charName,
    date: Date.now(),
    mood,
    source: options.source || 'manual',
    sticker: chooseSticker(mood, options.source, s.species),
    pinned: false,
  };

  s.quotes.unshift(entry);
  if (s.quotes.length > 350) {
    const unpinnedIdx = s.quotes.findLastIndex((q) => !q.pinned);
    if (unpinnedIdx !== -1) s.quotes.splice(unpinnedIdx, 1);
  }
  state.satiety = Math.min(100, state.satiety + 18);
  saveSettings();
  updateBadgeCount();
  updateHungerMeter();
  return entry;
}

// ----------------------------------------------------------------------------
// Feeding Snack Treats (#pf-btn-treat)
// ----------------------------------------------------------------------------

function giveSnackTreat() {
  const prof = getProfile();
  const now = Date.now();
  state.lastActivityAt = now;
  state.isSleeping = false;
  openMiniBarTemporarily();

  if (now - state.treats.firstAt > 90000) {
    state.treats.recentCount = 0;
    state.treats.firstAt = now;
  }
  state.treats.recentCount += 1;
  state.satiety = Math.min(100, state.satiety + 22);
  updateHungerMeter();

  if (state.treats.recentCount > 4) {
    say(pick(prof.lines.treatFull || prof.lines.pet), {
      emotion: 'happy',
      prop: '💤',
      particles: ['✨', prof.treatIcon || '🍓'],
      particleCount: 4,
      guestKey: 'treat',
    });
    return;
  }

  state.boringStreak = 0;
  playTransientStageAnim('hop', 750);
  say(pick(prof.lines.treat || prof.lines.feed), {
    emotion: 'starry',
    prop: prof.treatIcon || '🍓',
    particles: [prof.treatIcon || '🍓', '💖', '✨'],
    particleCount: 6,
    guestKey: 'treat',
  });
}

// ----------------------------------------------------------------------------
// Live Pupil Gaze
// ----------------------------------------------------------------------------

function setPupilOffset(px, py) {
  const widget = document.getElementById('pf-widget');
  if (!widget) return;
  widget.style.setProperty('--pf-eye-x', `${px.toFixed(2)}px`);
  widget.style.setProperty('--pf-eye-y', `${py.toFixed(2)}px`);
}

function setupLiveGazeWatcher() {
  let rafPending = false;
  let lastClientX = 0;
  let lastClientY = 0;

  document.addEventListener(
    'pointermove',
    (e) => {
      const s = getSettings();
      if (!s.enabled || !s.liveGaze || state.isSleeping || state.isGenerating) return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      if (rafPending) return;
      rafPending = true;

      requestAnimationFrame(() => {
        rafPending = false;
        const stage = document.getElementById('pf-stage');
        if (!stage) return;
        const rect = stage.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = lastClientX - cx;
        const dy = lastClientY - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const maxShift = 2.2;
        const factor = Math.min(1, dist / 240);
        setPupilOffset((dx / dist) * maxShift * factor, (dy / dist) * maxShift * factor);
      });
    },
    { passive: true }
  );
}

// ----------------------------------------------------------------------------
// SillyTavern Event Handlers
// ----------------------------------------------------------------------------

function handleGenerationStarted() {
  const s = getSettings();
  if (!s.enabled) return;
  state.lastActivityAt = Date.now();
  state.isGenerating = true;
  state.isSleeping = false;
  refreshVisual();

  if (state.genTimer) clearTimeout(state.genTimer);
  state.genTimer = setTimeout(() => {
    say(pick(getProfile().lines.genSlow), {
      emotion: 'sad',
      prop: '⏳',
      guestKey: 'genSlow',
    });
  }, 19000);
}

function handleGenerationStopped() {
  state.isGenerating = false;
  if (state.genTimer) {
    clearTimeout(state.genTimer);
    state.genTimer = null;
  }
  refreshVisual();
}

function handleMessageReceived(messageIndex) {
  handleGenerationStopped();

  const s = getSettings();
  if (!s.enabled) return;

  const ctx = getSTContext();
  if (!ctx?.chat?.length) return;

  const idx =
    typeof messageIndex === 'number' && ctx.chat[messageIndex]
      ? messageIndex
      : ctx.chat.length - 1;
  const msg = ctx.chat[idx];
  if (!msg || msg.is_user || msg.is_system) return;

  const rawText = msg.mes || '';
  const cleaned = cleanMessageText(rawText);
  const charName = msg.name || getActiveCharInfo().charName;
  const isAgent = AGENT_SPECIES.has(s.species);

  state.lastAiSnapshot = {
    msgIndex: idx,
    text: rawText,
    charName,
  };
  state.lastActivityAt = Date.now();
  state.idleNudged = false;

  if (!cleaned) return;

  const mood = detectMood(cleaned);
  const profile = getProfile();

  if (s.autoSnatch) {
    const bestQuote = extractBestQuote(rawText);
    if (bestQuote && Math.random() < 0.58) {
      const saved = addQuote(bestQuote, {
        charName,
        mood,
        source: 'auto',
      });
      if (saved) {
        state.boringStreak = 0;
        say(pick(profile.lines.snatch), {
          quoteSnippet: saved.text,
          emotion: 'proud',
          prop: isAgent ? '📸' : '💎',
          particles: isAgent ? ['📸', '✨', '🎞️'] : ['✨', '💖', '⭐'],
          particleCount: 5,
          flash: isAgent,
          guestKey: 'snatch',
        });
        return;
      }
    }
  }

  if (mood !== 'neutral') {
    state.boringStreak = 0;
    state.satiety = Math.min(100, state.satiety + 6);
    updateHungerMeter();
    const moodLine = profile.lines.moods?.[mood];
    if (moodLine && Math.random() < 0.72) {
      if (mood === 'angst') {
        say(moodLine, { emotion: 'teary', prop: '💔', particles: ['💧', '🫂'], particleCount: 3 });
      } else if (mood === 'spicy') {
        say(moodLine, { emotion: 'shy', prop: '😳', particles: ['💗', '🔥'], particleCount: 4 });
      } else if (mood === 'action') {
        say(moodLine, { emotion: 'starry', prop: '🍿', particles: ['⚡', '🍿'], particleCount: 4 });
      } else if (mood === 'sarcasm') {
        say(moodLine, { emotion: 'smug', prop: '😏', particles: ['✨'], particleCount: 3 });
      } else if (mood === 'cozy') {
        say(moodLine, { emotion: 'happy', prop: '☕', particles: ['🌸', '💕'], particleCount: 3 });
      }
      return;
    }
  } else {
    state.boringStreak += 1;
    state.satiety = Math.max(15, state.satiety - 8);
    updateHungerMeter();
    if (state.boringStreak >= 5) {
      state.boringStreak = 0;
      say(pick(profile.lines.hungry), {
        emotion: 'sad',
        prop: profile.treatIcon || '🍽️',
        guestKey: 'hungry',
      });
    }
  }
}

function handleMessageSwiped(messageIndex) {
  const s = getSettings();
  if (!s.enabled) return;

  const ctx = getSTContext();
  const chatLen = ctx?.chat?.length || 0;
  const targetIdx = typeof messageIndex === 'number' ? messageIndex : chatLen - 1;
  const msg = ctx?.chat?.[targetIdx];

  let prevSwipeText = '';
  let prevCharName = msg?.name || getActiveCharInfo().charName;

  if (msg && Array.isArray(msg.swipes) && typeof msg.swipe_id === 'number' && msg.swipe_id > 0) {
    prevSwipeText = msg.swipes[msg.swipe_id - 1] || '';
  }
  if (!prevSwipeText && state.lastAiSnapshot.msgIndex === targetIdx) {
    prevSwipeText = state.lastAiSnapshot.text || '';
    prevCharName = state.lastAiSnapshot.charName || prevCharName;
  }

  if (s.swipeRescue && prevSwipeText) {
    const rescuedLine = extractBestQuote(prevSwipeText);
    if (rescuedLine && Math.random() < 0.72) {
      const saved = addQuote(rescuedLine, {
        charName: prevCharName,
        source: 'swipe-rescue',
      });
      if (saved) {
        const isAgent = AGENT_SPECIES.has(s.species);
        say(pick(getProfile().lines.swipeRescue), {
          quoteSnippet: saved.text,
          emotion: 'proud',
          prop: isAgent ? '⏱️' : '🛟',
          particles: ['✨', '💫'],
          particleCount: 4,
          flash: isAgent,
          guestKey: 'swipeRescue',
        });
        state.lastAiSnapshot.text = msg?.mes || '';
        state.lastAiSnapshot.msgIndex = targetIdx;
        return;
      }
    }
  }

  state.lastAiSnapshot.text = msg?.mes || '';
  state.lastAiSnapshot.msgIndex = targetIdx;

  if (state.swipeTracker.msgId === targetIdx) {
    state.swipeTracker.count += 1;
  } else {
    state.swipeTracker.msgId = targetIdx;
    state.swipeTracker.count = 1;
  }

  if (state.swipeTracker.count === 5 || state.swipeTracker.count === 9) {
    say(pick(getProfile().lines.swipes), {
      emotion: 'happy',
      prop: '🎲',
      guestKey: 'swipes',
    });
  }
}

function handleChatChanged() {
  const s = getSettings();
  if (!s.enabled) return;

  state.swipeTracker = { msgId: -1, count: 0 };
  state.boringStreak = 0;
  state.lastActivityAt = Date.now();
  updateBadgeCount();

  const ctx = getSTContext();
  if (ctx?.chat?.length) {
    const lastIdx = ctx.chat.length - 1;
    const last = ctx.chat[lastIdx];
    if (last && !last.is_user && !last.is_system) {
      state.lastAiSnapshot = {
        msgIndex: lastIdx,
        text: last.mes || '',
        charName: last.name || getActiveCharInfo().charName,
      };
    }
  }

  const { charId } = getActiveCharInfo();
  if (charId && charId !== 'global' && state.nostalgiaShownForChar !== charId) {
    const charQuotes = s.quotes.filter(
      (q) => q.charId === charId && Date.now() - q.date > 1000 * 60 * 30
    );
    if (charQuotes.length > 0 && Math.random() < 0.45) {
      state.nostalgiaShownForChar = charId;
      const memo = pick(charQuotes);
      setTimeout(() => {
        say(pick(getProfile().lines.nostalgia), {
          quoteSnippet: memo.text,
          emotion: 'love',
          prop: '📖',
          particles: ['🌸', '✨'],
          particleCount: 4,
        });
      }, 1800);
    }
  }
}

// ----------------------------------------------------------------------------
// User Typing Watcher & Scroll-Safe Text Selection Pill
// ----------------------------------------------------------------------------

function setupTypingWatcher() {
  document.addEventListener('input', (e) => {
    const target = e.target;
    if (!target || target.id !== 'send_textarea') return;
    const s = getSettings();
    if (!s.enabled) return;

    const len = target.value.length;
    state.lastActivityAt = Date.now();
    state.idleNudged = false;
    if (state.isSleeping) {
      state.isSleeping = false;
      refreshVisual();
    }

    const widget = document.getElementById('pf-widget');
    if (widget && s.liveGaze && len > 0) {
      widget.classList.add('pf-user-typing');
      const rect = target.getBoundingClientRect();
      const wRect = widget.getBoundingClientRect();
      const dx = rect.left + rect.width * 0.5 - (wRect.left + wRect.width * 0.5);
      const dy = rect.top - (wRect.top + wRect.height * 0.5);
      const dist = Math.hypot(dx, dy) || 1;
      setPupilOffset((dx / dist) * 2.0, (dy / dist) * 2.0);

      if (state.typing.activeTimer) clearTimeout(state.typing.activeTimer);
      state.typing.activeTimer = setTimeout(() => {
        widget.classList.remove('pf-user-typing');
        setPupilOffset(0, 0);
      }, 1400);
    }

    if (len < 30) {
      state.typing.longWarned = false;
    }

    if (len > state.typing.peakLen) {
      state.typing.peakLen = len;
    }

    const dropped = state.typing.peakLen - len;
    if (
      state.typing.peakLen >= 85 &&
      len <= 18 &&
      dropped >= 65 &&
      Date.now() - state.typing.lastEraseToast > 45000
    ) {
      if (state.typing.prevLen > 35) {
        state.typing.lastEraseToast = Date.now();
        say(pick(getProfile().lines.erased), { emotion: 'sad', prop: '📝' });
      }
      state.typing.peakLen = len;
    }

    if (len === 0) {
      state.typing.peakLen = 0;
    }

    if (len >= 650 && !state.typing.longWarned) {
      state.typing.longWarned = true;
      say(pick(getProfile().lines.wallOfText), {
        emotion: 'starry',
        prop: '✨',
        particles: ['✨', '🔥'],
        particleCount: 4,
      });
    }

    state.typing.prevLen = len;
  });

  document.addEventListener('keydown', (e) => {
    if (e.target?.id === 'send_textarea' && e.key === 'Enter' && !e.shiftKey) {
      state.typing.peakLen = 0;
      state.typing.prevLen = 0;
      state.typing.longWarned = false;
      const widget = document.getElementById('pf-widget');
      if (widget) widget.classList.remove('pf-user-typing');
    }
  });
}

function hideFeedBtn() {
  const btn = document.getElementById('pf-feed-btn');
  if (btn) btn.style.display = 'none';
}

function updateFeedBtnPosition() {
  const btn = document.getElementById('pf-feed-btn');
  if (!btn || !state.selectionRange || !state.selectionText) {
    hideFeedBtn();
    return;
  }

  const rect = state.selectionRange.getBoundingClientRect();
  const chatEl = document.getElementById('chat');
  if (rect.width === 0 && rect.height === 0) {
    hideFeedBtn();
    return;
  }
  if (chatEl) {
    const cRect = chatEl.getBoundingClientRect();
    if (rect.bottom < cRect.top + 8 || rect.top > cRect.bottom - 8) {
      hideFeedBtn();
      return;
    }
  }

  const left = Math.min(
    window.innerWidth - 190,
    Math.max(12, rect.left + rect.width / 2 - 80)
  );
  const top = Math.max(12, rect.top - 40);
  btn.style.left = `${Math.round(left)}px`;
  btn.style.top = `${Math.round(top)}px`;
  btn.style.display = 'inline-flex';
}

function setupSelectionWatcher() {
  const checkSelection = () => {
    const btn = document.getElementById('pf-feed-btn');
    if (!btn) return;
    const s = getSettings();
    if (!s.enabled) {
      hideFeedBtn();
      return;
    }

    const sel = window.getSelection();
    const text = sel ? sel.toString().trim() : '';
    if (!text || text.length < 6 || text.length > 650 || !sel.rangeCount) {
      state.selectionText = '';
      state.selectionRange = null;
      hideFeedBtn();
      return;
    }

    const range = sel.getRangeAt(0);
    const container =
      range.commonAncestorContainer.nodeType === 1
        ? range.commonAncestorContainer
        : range.commonAncestorContainer.parentElement;

    if (!container || !container.closest('#chat')) {
      state.selectionText = '';
      state.selectionRange = null;
      hideFeedBtn();
      return;
    }

    state.selectionText = text;
    state.selectionRange = range.cloneRange();
    const prof = getProfile();
    btn.dataset.species = s.species;
    btn.innerHTML = `<span>${prof.icon}</span> <span>В коллекцию (${escapeHtml(getFamiliarName())})</span>`;
    updateFeedBtnPosition();
  };

  document.addEventListener('mouseup', () => setTimeout(checkSelection, 30));
  document.addEventListener('keyup', () => setTimeout(checkSelection, 30));
  document.addEventListener('touchend', () => setTimeout(checkSelection, 90));

  document.addEventListener(
    'scroll',
    (e) => {
      if (!state.selectionRange) return;
      if (e.target === document || e.target?.id === 'chat' || e.target?.closest?.('#chat')) {
        updateFeedBtnPosition();
      }
    },
    true
  );
  window.addEventListener('resize', () => {
    if (state.selectionRange) updateFeedBtnPosition();
  });
}

// ----------------------------------------------------------------------------
// Heartbeat (Idle, Sleep, Exact Night Care 01:00–05:30) & Ambient Micro-Life
// ----------------------------------------------------------------------------

function startHeartbeat() {
  if (state.heartbeatInterval) clearInterval(state.heartbeatInterval);

  state.heartbeatInterval = setInterval(() => {
    const s = getSettings();
    if (!s.enabled) return;

    const now = Date.now();
    const idleMs = now - state.lastActivityAt;

    if (idleMs > 95000 && idleMs < 180000 && !state.idleNudged && !state.isSleeping && !state.isGenerating) {
      state.idleNudged = true;
      say(pick(getProfile().lines.idle), { emotion: 'idle', prop: '💭' });
    }

    if (idleMs >= 210000 && !state.isSleeping && state.emotion === 'idle' && !state.isGenerating) {
      state.isSleeping = true;
      refreshVisual();
    }

    if (s.nightCare) {
      const d = new Date();
      const totalMins = d.getHours() * 60 + d.getMinutes();
      if (
        totalMins >= 60 &&
        totalMins <= 330 &&
        now - state.nightRemindedAt > 1000 * 60 * 50 &&
        idleMs < 60000
      ) {
        state.nightRemindedAt = now;
        say(pick(getProfile().lines.night), {
          emotion: 'sleep',
          prop: '🌙',
          particles: ['💤', '✨'],
          particleCount: 3,
          guestKey: 'night',
        });
      }
    }
  }, 15000);

  if (state.ambientInterval) clearInterval(state.ambientInterval);
  state.ambientInterval = setInterval(() => {
    const s = getSettings();
    if (!s.enabled || !s.ambientLife) return;
    if (
      state.isSleeping ||
      state.isGenerating ||
      state.dragging.active ||
      state.emotion !== 'idle' ||
      document.getElementById('pf-bubble')?.classList.contains('pf-visible')
    ) {
      return;
    }
    if (Math.random() > 0.55) return;

    const prof = getProfile();
    const isAgent = AGENT_SPECIES.has(s.species);
    const actions = isAgent
      ? ['look', 'stretch', 'snap', 'nod']
      : ['look', 'stretch', 'nod'];
    const chosen = pick(actions);

    playTransientStageAnim(chosen, 1600);

    if (chosen === 'snap' && isAgent) {
      const prop = s.species === 'lu_guang' ? '⏱️' : '📸';
      state.propEmoji = prop;
      refreshVisual();
      setTimeout(() => {
        if (state.propEmoji === prop && state.emotion === 'idle') {
          state.propEmoji = '';
          refreshVisual();
        }
      }, 1500);
    } else if (Math.random() < 0.35 && prof.ambientProps?.length) {
      spawnParticles(pick(prof.ambientProps), 2);
    }
  }, 34000);
}

// ----------------------------------------------------------------------------
// Floating Widget DOM (100% Matching style.css Selectors)
// ----------------------------------------------------------------------------

function buildSpeciesMenuHtml() {
  const current = getSettings().species;
  return SPECIES_ORDER.map((key) => {
    const p = FAMILIAR_PROFILES[key];
    const activeCls = key === current ? 'pf-current' : '';
    const agentCls = AGENT_SPECIES.has(key) ? 'pf-sp-agent' : '';
    const displayName = getFamiliarName(key);
    return `<button type="button" class="pf-sp-option ${agentCls} ${activeCls}" data-species="${key}" title="${escapeHtml(displayName)}">${p.icon}</button>`;
  }).join('');
}

function switchSpecies(newSpecies) {
  if (!FAMILIAR_PROFILES[newSpecies]) return;
  const s = getSettings();
  s.species = newSpecies;
  saveSettings();

  state.isSleeping = false;
  state.emotion = 'happy';
  state.propEmoji = '✨';
  refreshVisual();
  applyWidgetPosition();
  syncSettingsPanelInputs();

  const menu = document.getElementById('pf-species-menu');
  if (menu) {
    menu.innerHTML = buildSpeciesMenuHtml();
    menu.classList.remove('pf-open');
  }

  say(getProfile().greeting, {
    emotion: 'happy',
    particles: ['✨', '💖'],
    particleCount: 5,
    flash: AGENT_SPECIES.has(newSpecies),
  });
}

function createFloatingWidget() {
  if (document.getElementById('pf-widget')) return;

  const s = getSettings();
  const widget = document.createElement('div');
  widget.id = 'pf-widget';
  widget.dataset.species = s.species;
  const initProf = getProfile();

  widget.innerHTML = `
    <div id="pf-bubble" title="Нажми, чтобы скрыть облачко"></div>
    <div id="pf-species-menu">${buildSpeciesMenuHtml()}</div>
    <div id="pf-stage">
      <div id="pf-avatar-wrap"></div>
      <div id="pf-corner-badge" class="pf-zero">0</div>
      <div id="pf-prop-badge"></div>
    </div>
    <div id="pf-mini-bar">
      <button type="button" class="pf-ico-btn" id="pf-btn-scrapbook" title="Открыть коллекцию цитат">
        📖 <span id="pf-count-badge">0</span>
      </button>
      <div class="pf-hunger-track" title="Настроение и сытость"><div id="pf-hunger-fill"></div></div>
      <button type="button" class="pf-ico-btn" id="pf-btn-treat" title="Угостить вкусняшкой">${initProf.treatIcon || '🍓'}</button>
      <button type="button" class="pf-ico-btn" id="pf-btn-dice" title="Подбросить идею для сцены">🎲</button>
      <button type="button" class="pf-ico-btn" id="pf-btn-species" title="Сменить спутника">🐾</button>
    </div>
  `;
  document.body.appendChild(widget);

  widget.addEventListener('pointerenter', () => openMiniBarTemporarily(5000));

  const feedBtn = document.createElement('button');
  feedBtn.type = 'button';
  feedBtn.id = 'pf-feed-btn';
  feedBtn.dataset.species = s.species;
  document.body.appendChild(feedBtn);

  feedBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!state.selectionText) return;
    const btnRect = feedBtn.getBoundingClientRect();
    const selectedCopy = state.selectionText;
    const saved = addQuote(selectedCopy, { source: 'selection' });
    hideFeedBtn();
    state.selectionText = '';
    state.selectionRange = null;
    window.getSelection()?.removeAllRanges();

    const isAgent = AGENT_SPECIES.has(getSettings().species);
    if (saved) {
      spawnFlyingQuote(saved.text, btnRect.left, btnRect.top);
      say(pick(getProfile().lines.feed), {
        quoteSnippet: saved.text,
        emotion: 'love',
        prop: isAgent ? '🎞️' : '💖',
        particles: isAgent ? ['🎞️', '✨', '💖'] : ['💖', '✨', '🌸'],
        particleCount: 6,
        flash: isAgent,
      });
    } else if (selectedCopy) {
      say('Ой, а такая строчка у меня в коллекции уже бережно хранится! 💕', {
        emotion: 'happy',
        prop: '✨',
      });
    }
  });

  widget.querySelector('#pf-bubble').addEventListener('click', () => {
    hideBubble();
    if (state.emotionTimer) {
      clearTimeout(state.emotionTimer);
      state.emotionTimer = null;
    }
    state.emotion = 'idle';
    state.propEmoji = '';
    refreshVisual();
  });

  widget.querySelector('#pf-btn-scrapbook').addEventListener('click', (e) => {
    e.stopPropagation();
    openScrapbookModal();
  });

  widget.querySelector('#pf-btn-treat').addEventListener('click', (e) => {
    e.stopPropagation();
    giveSnackTreat();
  });

  widget.querySelector('#pf-btn-dice').addEventListener('click', (e) => {
    e.stopPropagation();
    state.lastActivityAt = Date.now();
    openMiniBarTemporarily();
    say(`🎲 Идея для сцены:\n${pick(PLOT_PROMPTS)}`, {
      emotion: 'starry',
      prop: '🎲',
      particles: ['✨', '🎲'],
      particleCount: 4,
    });
  });

  const speciesMenu = widget.querySelector('#pf-species-menu');
  widget.querySelector('#pf-btn-species').addEventListener('click', (e) => {
    e.stopPropagation();
    openMiniBarTemporarily(7500);
    speciesMenu.innerHTML = buildSpeciesMenuHtml();
    speciesMenu.classList.toggle('pf-open');
  });

  speciesMenu.addEventListener('click', (e) => {
    const btn = e.target.closest('.pf-sp-option');
    if (!btn) return;
    e.stopPropagation();
    switchSpecies(btn.dataset.species);
  });

  document.addEventListener('click', (e) => {
    if (!widget.contains(e.target)) {
      speciesMenu.classList.remove('pf-open');
    }
  });

  // Scruff-Drag Physics + Petting Gesture + Tap/Double-Click
  const stage = widget.querySelector('#pf-stage');

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    stage.setPointerCapture(e.pointerId);

    const rect = widget.getBoundingClientRect();
    state.dragging.active = true;
    state.dragging.moved = false;
    state.dragging.startX = e.clientX;
    state.dragging.startY = e.clientY;
    state.dragging.origLeft = rect.left;
    state.dragging.origTop = rect.top;
    state.dragging.lastMoveX = e.clientX;
    state.dragging.lastMoveAt = performance.now();
  });

  stage.addEventListener('pointermove', (e) => {
    const now = Date.now();
    if (!state.dragging.active) {
      if (state.petting.lastX || state.petting.lastY) {
        const dx = e.clientX - state.petting.lastX;
        const dy = e.clientY - state.petting.lastY;
        const step = Math.hypot(dx, dy);
        if (step < 60) {
          state.petting.distance += step;
        }
      }
      state.petting.lastX = e.clientX;
      state.petting.lastY = e.clientY;

      if (state.petting.distance > 250 && now - state.petting.triggeredAt > 5500) {
        state.petting.distance = 0;
        state.petting.triggeredAt = now;
        state.tapStreak.count = 0;
        state.lastActivityAt = now;
        state.isSleeping = false;
        say(pick(getProfile().lines.pet), {
          emotion: 'love',
          particles: ['💗', '💕', '💖'],
          particleCount: 6,
          guestKey: 'pet',
        });
      }
      return;
    }

    const dx = e.clientX - state.dragging.startX;
    const dy = e.clientY - state.dragging.startY;
    if (Math.hypot(dx, dy) > 6) {
      const firstMove = !state.dragging.moved;
      state.dragging.moved = true;
      widget.classList.add('pf-dragging');
      if (firstMove) refreshVisual();
    }

    if (state.dragging.moved) {
      const tNow = performance.now();
      const dt = Math.max(8, tNow - state.dragging.lastMoveAt);
      const vx = (e.clientX - state.dragging.lastMoveX) / dt;
      const tiltDeg = Math.max(-16, Math.min(16, vx * 9.5));
      widget.style.setProperty('--pf-drag-tilt', `${tiltDeg.toFixed(1)}deg`);
      state.dragging.lastMoveX = e.clientX;
      state.dragging.lastMoveAt = tNow;

      const { w } = getWidgetDims();
      const clamped = clampWidgetPosition(
        state.dragging.origLeft + dx,
        state.dragging.origTop + dy
      );
      widget.style.left = `${clamped.left}px`;
      widget.style.top = `${clamped.top}px`;
      updateDockClasses(widget, clamped.left, clamped.top, w);
    }
  });

  stage.addEventListener('pointerleave', () => {
    state.petting.distance = 0;
    state.petting.lastX = 0;
    state.petting.lastY = 0;
  });

  const endPointer = (e) => {
    if (!state.dragging.active) return;
    state.dragging.active = false;
    widget.classList.remove('pf-dragging');
    widget.style.setProperty('--pf-drag-tilt', '0deg');

    try {
      stage.releasePointerCapture(e.pointerId);
    } catch (_) {}

    if (state.dragging.moved) {
      const rect = widget.getBoundingClientRect();
      const st = getSettings();
      st.position = { left: Math.round(rect.left), top: Math.round(rect.top) };
      saveSettings();

      state.emotion = 'happy';
      playTransientStageAnim('land', 460);
      spawnParticles('✨', 2);
      if (state.emotionTimer) clearTimeout(state.emotionTimer);
      state.emotionTimer = setTimeout(() => {
        state.emotion = 'idle';
        refreshVisual();
      }, 1200);
    } else {
      const now = Date.now();
      state.lastActivityAt = now;
      state.isSleeping = false;
      openMiniBarTemporarily(6500);

      if (now - state.tapStreak.lastAt < 900) {
        state.tapStreak.count += 1;
      } else {
        state.tapStreak.count = 1;
      }
      state.tapStreak.lastAt = now;

      if (state.tapStreak.count >= 4) {
        state.tapStreak.count = 0;
        const spamLines = getProfile().lines.spamTap;
        say(
          pick(spamLines) || 'Бе-бе-бе, затыкала совсем! Погладь ласково, тогда прощу 😤💕',
          {
            emotion: 'pout',
            prop: '💢',
            particles: ['💢', '💨'],
            particleCount: 4,
            guestKey: 'spamTap',
          }
        );
      } else {
        say(pick(getProfile().lines.tap), {
          emotion: 'happy',
          particles: ['✨', '💕'],
          particleCount: 3,
          guestKey: 'tap',
        });
      }
    }
  };

  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);

  stage.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    openScrapbookModal();
  });

  window.addEventListener('resize', () => applyWidgetPosition());

  refreshVisual();
  applyWidgetPosition();
  updateBadgeCount();
  applyVisibility();
}

function applyVisibility() {
  const widget = document.getElementById('pf-widget');
  if (!widget) return;
  widget.classList.toggle('pf-hidden', !getSettings().enabled);
}

// ----------------------------------------------------------------------------
// Scrapbook Modal (100% Matching style.css Modal Classes)
// ----------------------------------------------------------------------------

function createScrapbookModal() {
  if (document.getElementById('pf-modal-backdrop')) return;

  const backdrop = document.createElement('div');
  backdrop.id = 'pf-modal-backdrop';
  backdrop.dataset.species = getSettings().species;
  backdrop.innerHTML = `
    <div id="pf-modal" role="dialog" aria-modal="true">
      <div class="pf-modal-header">
        <div class="pf-modal-title">
          <span id="pf-modal-icon">🦊</span>
          <span id="pf-modal-heading">Дневничок цитат</span>
        </div>
        <button type="button" class="pf-modal-close" id="pf-modal-close" title="Закрыть">✕</button>
      </div>

      <div class="pf-modal-toolbar">
        <button type="button" class="pf-chip pf-active" data-filter="all">Все</button>
        <button type="button" class="pf-chip" data-filter="current">Текущий чат</button>
        <button type="button" class="pf-chip" data-filter="pinned">⭐ Избранное</button>
        <button type="button" class="pf-chip" data-filter="rescued">🗑️ Спасённые</button>
        <input type="text" id="pf-search-input" placeholder="🔍 Поиск..." />
      </div>

      <div class="pf-modal-toolbar">
        <input
          type="text"
          id="pf-manual-quote-input"
          placeholder="Вставь сюда любимую фразу вручную..."
          style="flex:1 1 160px;height:30px;background:rgba(0,0,0,0.32);border:1px solid rgba(255,255,255,0.14);color:#f7efe6;border-radius:999px;padding:4px 12px;font-size:12px;"
        />
        <button type="button" class="pf-card-btn" id="pf-manual-add-btn">💝 Сохранить</button>
      </div>

      <div id="pf-quotes-list"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeScrapbookModal();
  });
  backdrop.querySelector('#pf-modal-close').addEventListener('click', closeScrapbookModal);

  backdrop.querySelector('#pf-search-input').addEventListener('input', (e) => {
    state.scrapbookSearch = e.target.value.trim().toLowerCase();
    renderQuotesList();
  });

  backdrop.querySelectorAll('.pf-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      backdrop.querySelectorAll('.pf-chip').forEach((c) => c.classList.remove('pf-active'));
      chip.classList.add('pf-active');
      state.scrapbookFilter = chip.dataset.filter;
      renderQuotesList();
    });
  });

  const manualInput = backdrop.querySelector('#pf-manual-quote-input');
  const submitManual = () => {
    const val = manualInput.value.trim();
    if (!val) return;
    const added = addQuote(val, { source: 'manual' });
    manualInput.value = '';
    if (added) {
      renderQuotesList();
      const isAgent = AGENT_SPECIES.has(getSettings().species);
      say(pick(getProfile().lines.feed), {
        quoteSnippet: added.text,
        emotion: 'love',
        prop: isAgent ? '🎞️' : '💖',
        particles: ['💖', '✨'],
        particleCount: 4,
        flash: isAgent,
      });
    }
  };
  backdrop.querySelector('#pf-manual-add-btn').addEventListener('click', submitManual);
  manualInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitManual();
  });

  backdrop.querySelector('#pf-quotes-list').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const card = btn.closest('.pf-quote-card');
    if (!card) return;
    const id = card.dataset.id;
    const s = getSettings();
    const quote = s.quotes.find((q) => q.id === id);
    if (!quote) return;

    const action = btn.dataset.action;
    if (action === 'pin') {
      quote.pinned = !quote.pinned;
      saveSettings();
      renderQuotesList();
    } else if (action === 'copy') {
      try {
        await navigator.clipboard.writeText(`«${quote.text}» — ${quote.charName}`);
        btn.textContent = '✅ Скопировано';
        setTimeout(() => {
          btn.textContent = '📋 Копировать';
        }, 1400);
      } catch (_) {}
    } else if (action === 'postcard') {
      exportQuotePostcard(quote, s, getFamiliarName());
    } else if (action === 'delete') {
      s.quotes = s.quotes.filter((q) => q.id !== id);
      saveSettings();
      updateBadgeCount();
      renderQuotesList();
      say(pick(getProfile().lines.deleteQuote), { emotion: 'sad' });
    }
  });
}

function openScrapbookModal() {
  createScrapbookModal();
  const backdrop = document.getElementById('pf-modal-backdrop');
  const s = getSettings();
  const prof = getProfile();
  const isAgent = AGENT_SPECIES.has(s.species);

  backdrop.dataset.species = s.species;
  document.getElementById('pf-modal-icon').textContent = prof.icon;
  document.getElementById('pf-modal-heading').textContent = isAgent
    ? `Фотоархив «Время»: ${getFamiliarName()} (${s.quotes.length})`
    : `Сокровищница: ${getFamiliarName()} (${s.quotes.length})`;
  renderQuotesList();
  backdrop.classList.add('pf-open');
}

function closeScrapbookModal() {
  const backdrop = document.getElementById('pf-modal-backdrop');
  if (backdrop) backdrop.classList.remove('pf-open');
}

function renderQuotesList() {
  const listEl = document.getElementById('pf-quotes-list');
  if (!listEl) return;

  const s = getSettings();
  const { charId } = getActiveCharInfo();
  const isAgent = AGENT_SPECIES.has(s.species);
  const postcardBtnLabel = isAgent ? '🎞️ Полароид' : '🖼️ Открытка';

  let items = [...s.quotes];
  if (state.scrapbookFilter === 'current') {
    items = items.filter((q) => q.charId === charId);
  } else if (state.scrapbookFilter === 'pinned') {
    items = items.filter((q) => q.pinned);
  } else if (state.scrapbookFilter === 'rescued') {
    items = items.filter((q) => q.source === 'swipe-rescue');
  }

  if (state.scrapbookSearch) {
    items = items.filter(
      (q) =>
        q.text.toLowerCase().includes(state.scrapbookSearch) ||
        (q.charName || '').toLowerCase().includes(state.scrapbookSearch)
    );
  }

  items.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.date - a.date);

  if (items.length === 0) {
    listEl.innerHTML = `
      <div class="pf-empty-state">
        <div style="font-size:32px;margin-bottom:8px;">${getProfile().icon}</div>
        <div><b>Пока тут пусто и тихо!</b></div>
        <div style="margin-top:6px;opacity:0.8;">Выдели любую красивую фразу прямо в чате или просто продолжай ролить — ${escapeHtml(getFamiliarName())} сам утащит лучшие строчки ✨</div>
      </div>
    `;
    return;
  }

  listEl.innerHTML = items
    .map((q) => {
      const dateStr = new Date(q.date).toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: 'short',
      });
      return `
        <div class="pf-quote-card" data-id="${escapeHtml(q.id)}">
          <div class="pf-card-top">
            <span class="pf-sticker">${escapeHtml(q.sticker || '⭐')}</span>
            <span class="pf-card-meta">${escapeHtml(q.charName || 'Персонаж')} • ${escapeHtml(dateStr)}</span>
          </div>
          <div class="pf-card-text">«${escapeHtml(q.text)}»</div>
          <div class="pf-card-actions">
            <button type="button" class="pf-card-btn ${q.pinned ? 'pf-fav-active' : ''}" data-action="pin" title="В избранное">${q.pinned ? '⭐ Избранное' : '☆ В избранное'}</button>
            <button type="button" class="pf-card-btn" data-action="postcard" title="Скачать карточку PNG">${postcardBtnLabel}</button>
            <button type="button" class="pf-card-btn" data-action="copy" title="Скопировать цитату">📋 Копировать</button>
            <button type="button" class="pf-card-btn" data-action="delete" title="Удалить">🗑️</button>
          </div>
        </div>
      `;
    })
    .join('');
}

// ----------------------------------------------------------------------------
// SillyTavern Extensions Panel Settings UI
// ----------------------------------------------------------------------------

function syncSettingsPanelInputs() {
  const s = getSettings();
  const prof = getProfile();
  const speciesSel = document.getElementById('pf-set-species');
  const nameInp = document.getElementById('pf-set-name');
  if (speciesSel) speciesSel.value = s.species;
  if (nameInp) {
    nameInp.value = s.customNames?.[s.species] || '';
    nameInp.placeholder = prof.defaultName;
  }
}

function injectSettingsPanel() {
  const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
  if (!container || document.getElementById('pf-settings-drawer')) return;

  const s = getSettings();
  const speciesOptions = SPECIES_ORDER.map(
    (k) => `<option value="${k}" ${s.species === k ? 'selected' : ''}>${FAMILIAR_PROFILES[k].icon} ${FAMILIAR_PROFILES[k].defaultName}</option>`
  ).join('');

  const html = `
    <div id="pf-settings-drawer" class="inline-drawer">
      <div class="inline-drawer-toggle inline-drawer-header">
        <b>🦊 Карманный Фамильяр (Pocket Familiar v2.0)</b>
        <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
      </div>
      <div class="inline-drawer-content pf-settings-grid">
        <label class="checkbox_label">
          <input type="checkbox" id="pf-set-enabled" ${s.enabled ? 'checked' : ''} />
          <span>Показывать фамильяра на экране</span>
        </label>

        <div>
          <div class="pf-settings-sub">Спутник (зверёк или агент «Времени»):</div>
          <select id="pf-set-species" class="text_pole">${speciesOptions}</select>
        </div>

        <div>
          <div class="pf-settings-sub">Своё имя для выбранного спутника:</div>
          <input type="text" id="pf-set-name" class="text_pole" placeholder="${escapeHtml(getProfile().defaultName)}" value="${escapeHtml(s.customNames?.[s.species] || '')}" />
        </div>

        <div>
          <div class="pf-settings-row">
            <span class="pf-settings-sub">Размер виджета:</span>
            <b id="pf-size-val">${s.size}px</b>
          </div>
          <input type="range" id="pf-set-size" min="44" max="125" step="2" value="${s.size}" />
        </div>

        <div>
          <div class="pf-settings-sub">Своя картинка / GIF (URL, необязательно):</div>
          <input type="text" id="pf-set-sprite" class="text_pole" placeholder="https://... (пусто = живой чибик)" value="${escapeHtml(s.customSpriteUrl || '')}" />
        </div>

        <label class="checkbox_label">
          <input type="checkbox" id="pf-set-pinbar" ${s.pinBar ? 'checked' : ''} />
          <span>Всегда держать мини-панель кнопок открытой</span>
        </label>

        <label class="checkbox_label">
          <input type="checkbox" id="pf-set-gaze" ${s.liveGaze ? 'checked' : ''} />
          <span>Живой взгляд за курсором и наклон при печатании 👀</span>
        </label>

        <label class="checkbox_label">
          <input type="checkbox" id="pf-set-ambient" ${s.ambientLife ? 'checked' : ''} />
          <span>Спонтанная мини-жизнь (потягивания, осмотр, вспышки) ✨</span>
        </label>

        <label class="checkbox_label">
          <input type="checkbox" id="pf-set-kemono" ${s.kemonoEars ? 'checked' : ''} />
          <span>Кемоно-ушки для Чэн Сяоши и Лу Гуана (щенок / котик) 🐾</span>
        </label>

        <label class="checkbox_label">
          <input type="checkbox" id="pf-set-banter" ${s.guestBanter ? 'checked' : ''} />
          <span>Реплики напарника из-за кадра (для Сяоши и Лу Гуана) 📸⏱️</span>
        </label>

        <label class="checkbox_label">
          <input type="checkbox" id="pf-set-autosnatch" ${s.autoSnatch ? 'checked' : ''} />
          <span>Сам утаскивает красивые строчки из ответов ИИ</span>
        </label>

        <label class="checkbox_label">
          <input type="checkbox" id="pf-set-swiperescue" ${s.swipeRescue ? 'checked' : ''} />
          <span>Спасать лучшие фразы при свайпе (перегенерации)</span>
        </label>

        <label class="checkbox_label">
          <input type="checkbox" id="pf-set-night" ${s.nightCare ? 'checked' : ''} />
          <span>Ночная забота о режиме сна (01:00 – 05:30) 🌙</span>
        </label>

        <div class="pf-settings-row">
          <button type="button" class="menu_button" id="pf-set-open-book">📖 Открыть коллекцию</button>
          <button type="button" class="menu_button" id="pf-set-reset-pos">📍 Вернуть в угол</button>
        </div>
      </div>
    </div>
  `;

  container.insertAdjacentHTML('beforeend', html);

  document.getElementById('pf-set-enabled').addEventListener('change', (e) => {
    getSettings().enabled = e.target.checked;
    saveSettings();
    applyVisibility();
  });

  document.getElementById('pf-set-species').addEventListener('change', (e) => {
    switchSpecies(e.target.value);
  });

  document.getElementById('pf-set-name').addEventListener('input', (e) => {
    const st = getSettings();
    const val = e.target.value.trim();
    if (val) {
      st.customNames[st.species] = val;
    } else {
      delete st.customNames[st.species];
    }
    saveSettings();
  });

  document.getElementById('pf-set-size').addEventListener('input', (e) => {
    const sz = Number(e.target.value) || 58;
    getSettings().size = sz;
    document.getElementById('pf-size-val').textContent = `${sz}px`;
    applyWidgetPosition();
    saveSettings();
  });

  document.getElementById('pf-set-sprite').addEventListener('change', (e) => {
    getSettings().customSpriteUrl = e.target.value.trim();
    saveSettings();
    refreshVisual();
  });

  document.getElementById('pf-set-pinbar').addEventListener('change', (e) => {
    getSettings().pinBar = e.target.checked;
    saveSettings();
    syncSpeciesTheme();
  });

  document.getElementById('pf-set-gaze').addEventListener('change', (e) => {
    getSettings().liveGaze = e.target.checked;
    if (!e.target.checked) setPupilOffset(0, 0);
    saveSettings();
  });

  document.getElementById('pf-set-ambient').addEventListener('change', (e) => {
    getSettings().ambientLife = e.target.checked;
    saveSettings();
  });

  document.getElementById('pf-set-kemono').addEventListener('change', (e) => {
    getSettings().kemonoEars = e.target.checked;
    saveSettings();
    refreshVisual();
  });

  document.getElementById('pf-set-banter').addEventListener('change', (e) => {
    getSettings().guestBanter = e.target.checked;
    saveSettings();
  });

  document.getElementById('pf-set-autosnatch').addEventListener('change', (e) => {
    getSettings().autoSnatch = e.target.checked;
    saveSettings();
  });

  document.getElementById('pf-set-swiperescue').addEventListener('change', (e) => {
    getSettings().swipeRescue = e.target.checked;
    saveSettings();
  });

  document.getElementById('pf-set-night').addEventListener('change', (e) => {
    getSettings().nightCare = e.target.checked;
    saveSettings();
  });

  document.getElementById('pf-set-open-book').addEventListener('click', () => {
    openScrapbookModal();
  });

  document.getElementById('pf-set-reset-pos').addEventListener('click', () => {
    getSettings().position = { left: null, top: null };
    saveSettings();
    applyWidgetPosition();
    say('Оп! Вернулся на своё уютное местечко 💕', { emotion: 'happy' });
  });
}

// ----------------------------------------------------------------------------
// Initialization
// ----------------------------------------------------------------------------

function bindSillyTavernEvents() {
  const ctx = getSTContext();
  if (!ctx?.eventSource || !ctx?.event_types) return false;

  const { eventSource, event_types } = ctx;

  if (event_types.MESSAGE_RECEIVED) {
    eventSource.on(event_types.MESSAGE_RECEIVED, handleMessageReceived);
  }
  if (event_types.MESSAGE_SWIPED) {
    eventSource.on(event_types.MESSAGE_SWIPED, handleMessageSwiped);
  }
  if (event_types.CHAT_CHANGED) {
    eventSource.on(event_types.CHAT_CHANGED, handleChatChanged);
  }
  if (event_types.GENERATION_STARTED) {
    eventSource.on(event_types.GENERATION_STARTED, handleGenerationStarted);
  }
  if (event_types.GENERATION_STOPPED) {
    eventSource.on(event_types.GENERATION_STOPPED, handleGenerationStopped);
  }
  if (event_types.GENERATION_ENDED) {
    eventSource.on(event_types.GENERATION_ENDED, handleGenerationStopped);
  }
  return true;
}

function initPocketFamiliar() {
  ensureFreshStylesheet();
  createFloatingWidget();
  createScrapbookModal();
  injectSettingsPanel();
  setupTypingWatcher();
  setupSelectionWatcher();
  setupLiveGazeWatcher();
  startHeartbeat();

  if (!bindSillyTavernEvents()) {
    const retry = setInterval(() => {
      if (bindSillyTavernEvents()) clearInterval(retry);
    }, 1000);
  }

  setTimeout(() => {
    if (getSettings().enabled) {
      say(getProfile().greeting, { emotion: 'happy', duration: 4800 });
    }
  }, 1400);

  console.log('[Pocket Familiar v2.0.1] Loaded successfully ✨');
}

if (window.jQuery) {
  window.jQuery(() => initPocketFamiliar());
} else if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPocketFamiliar);
} else {
  initPocketFamiliar();
}
