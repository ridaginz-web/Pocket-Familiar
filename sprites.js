// ============================================================================
// Pocket Familiar v2.0.1 — Kawaii Chibi SVG Sprites & Postcard Canvas Renderer
// ============================================================================

import { AGENT_SPECIES, FAMILIAR_PROFILES } from './profiles.js';

function renderChibiFace(emotion, cx = 42, cy = 44, opts = {}) {
  const lx = cx - 9.5;
  const rx = cx + 9.5;
  const blushFill = opts.blush || '#ff7aa8';
  const irisFill = opts.irisColor || '#261a26';
  const glowCls = opts.glowClass ? ` ${opts.glowClass}` : '';

  const blush = `<g class="pf-svg-blush">
    <ellipse cx="${lx - 4}" cy="${cy + 4.8}" rx="4.4" ry="2.4" fill="${blushFill}" opacity="${
      emotion === 'shy' || emotion === 'love' || emotion === 'starry' ? '0.82' : '0.46'
    }"/>
    <ellipse cx="${rx + 4}" cy="${cy + 4.8}" rx="4.4" ry="2.4" fill="${blushFill}" opacity="${
      emotion === 'shy' || emotion === 'love' || emotion === 'starry' ? '0.82' : '0.46'
    }"/>
  </g>`;

  if (emotion === 'sleep') {
    return `${blush}
      <path d="M${lx - 4},${cy} Q${lx},${cy + 3.8} ${lx + 4},${cy}" fill="none" stroke="#2c2028" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M${rx - 4},${cy} Q${rx},${cy + 3.8} ${rx + 4},${cy}" fill="none" stroke="#2c2028" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy + 5.2}" r="1.6" fill="#e57399" opacity="0.85"/>`;
  }

  if (emotion === 'happy' || emotion === 'love' || emotion === 'proud') {
    return `${blush}
      <path d="M${lx - 4.2},${cy + 1.2} Q${lx},${cy - 4.2} ${lx + 4.2},${cy + 1.2}" fill="none" stroke="#2c2028" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M${rx - 4.2},${cy + 1.2} Q${rx},${cy - 4.2} ${rx + 4.2},${cy + 1.2}" fill="none" stroke="#2c2028" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M${cx - 3.8},${cy + 4.2} Q${cx - 1.9},${cy + 6.8} ${cx},${cy + 4.6} Q${cx + 1.9},${cy + 6.8} ${cx + 3.8},${cy + 4.2}" fill="none" stroke="#2c2028" stroke-width="1.9" stroke-linecap="round"/>`;
  }

  if (emotion === 'starry') {
    return `${blush}
      <g class="pf-svg-pupils${glowCls}">
        <ellipse cx="${lx}" cy="${cy}" rx="4.6" ry="5" fill="${irisFill}"/>
        <ellipse cx="${rx}" cy="${cy}" rx="4.6" ry="5" fill="${irisFill}"/>
        <path class="pf-svg-star-sparkle" d="M${lx},${cy - 3.3} L${lx + 1},${cy - 1} L${lx + 3.3},${cy} L${lx + 1},${cy + 1} L${lx},${cy + 3.3} L${lx - 1},${cy + 1} L${lx - 3.3},${cy} L${lx - 1},${cy - 1} Z" fill="#fffbe6"/>
        <path class="pf-svg-star-sparkle" d="M${rx},${cy - 3.3} L${rx + 1},${cy - 1} L${rx + 3.3},${cy} L${rx + 1},${cy + 1} L${rx},${cy + 3.3} L${rx - 1},${cy + 1} L${rx - 3.3},${cy} L${rx - 1},${cy - 1} Z" fill="#fffbe6"/>
      </g>
      <path d="M${cx - 3.2},${cy + 4.2} Q${cx},${cy + 8.2} ${cx + 3.2},${cy + 4.2} Z" fill="#ff7aa8" stroke="#2c2028" stroke-width="1.5" stroke-linejoin="round"/>`;
  }

  if (emotion === 'surprised' || emotion === 'held') {
    return `${blush}
      <g class="pf-svg-pupils">
        <circle cx="${lx}" cy="${cy - 0.3}" r="4.5" fill="#fff" stroke="#2c2028" stroke-width="1.8"/>
        <circle cx="${rx}" cy="${cy - 0.3}" r="4.5" fill="#fff" stroke="#2c2028" stroke-width="1.8"/>
        <circle cx="${lx}" cy="${cy - 0.3}" r="2.2" fill="${irisFill}"/>
        <circle cx="${rx}" cy="${cy - 0.3}" r="2.2" fill="${irisFill}"/>
        <circle cx="${lx - 0.8}" cy="${cy - 1.2}" r="0.9" fill="#fff"/>
        <circle cx="${rx - 0.8}" cy="${cy - 1.2}" r="0.9" fill="#fff"/>
      </g>
      <ellipse cx="${cx}" cy="${cy + 5.4}" rx="2.3" ry="2.8" fill="#ff85a2" stroke="#2c2028" stroke-width="1.6"/>`;
  }

  if (emotion === 'smug') {
    return `${blush}
      <g class="pf-svg-pupils${glowCls}">
        <path d="M${lx - 4.4},${cy - 1.8} L${lx + 4.4},${cy - 1.2}" stroke="#2c2028" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M${rx - 4.4},${cy - 1.2} L${rx + 4.4},${cy - 2.2}" stroke="#2c2028" stroke-width="2.1" stroke-linecap="round"/>
        <ellipse cx="${lx + 0.5}" cy="${cy + 0.6}" rx="3.4" ry="2.8" fill="${irisFill}"/>
        <ellipse cx="${rx + 0.5}" cy="${cy + 0.6}" rx="3.4" ry="2.8" fill="${irisFill}"/>
        <circle cx="${lx - 0.6}" cy="${cy - 0.2}" r="1.2" fill="#fff"/>
        <circle cx="${rx - 0.6}" cy="${cy - 0.2}" r="1.2" fill="#fff"/>
      </g>
      <path d="M${cx - 2.8},${cy + 5.2} Q${cx + 1.2},${cy + 6.4} ${cx + 4.2},${cy + 3.4}" fill="none" stroke="#2c2028" stroke-width="1.9" stroke-linecap="round"/>`;
  }

  if (emotion === 'teary') {
    return `${blush}
      <path d="M${lx - 4.2},${cy - 5.2} L${lx + 3.2},${cy - 6.6}" stroke="#2c2028" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M${rx + 4.2},${cy - 5.2} L${rx - 3.2},${cy - 6.6}" stroke="#2c2028" stroke-width="1.8" stroke-linecap="round"/>
      <g class="pf-svg-pupils">
        <ellipse cx="${lx}" cy="${cy}" rx="4.3" ry="4.8" fill="${irisFill}"/>
        <ellipse cx="${rx}" cy="${cy}" rx="4.3" ry="4.8" fill="${irisFill}"/>
        <circle cx="${lx - 1.3}" cy="${cy - 1.6}" r="1.8" fill="#fff"/>
        <circle cx="${rx - 1.3}" cy="${cy - 1.6}" r="1.8" fill="#fff"/>
        <ellipse cx="${lx + 1.2}" cy="${cy + 3.2}" rx="2.4" ry="1.4" fill="#8ce0ff" opacity="0.9"/>
        <ellipse cx="${rx + 1.2}" cy="${cy + 3.2}" rx="2.4" ry="1.4" fill="#8ce0ff" opacity="0.9"/>
      </g>
      <path d="M${cx - 2.8},${cy + 6.2} Q${cx},${cy + 4.2} ${cx + 2.8},${cy + 6.2}" fill="none" stroke="#2c2028" stroke-width="1.8" stroke-linecap="round"/>`;
  }

  if (emotion === 'pout') {
    return `
      <ellipse cx="${lx - 4.5}" cy="${cy + 4.5}" rx="5.4" ry="3.4" fill="#ff6b9d" opacity="0.78"/>
      <ellipse cx="${rx + 4.5}" cy="${cy + 4.5}" rx="5.4" ry="3.4" fill="#ff6b9d" opacity="0.78"/>
      <path d="M${lx - 4},${cy - 4.5} L${lx + 3.5},${cy - 2}" stroke="#2c2028" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M${rx + 4},${cy - 4.5} L${rx - 3.5},${cy - 2}" stroke="#2c2028" stroke-width="2.2" stroke-linecap="round"/>
      <g class="pf-svg-pupils">
        <ellipse cx="${lx}" cy="${cy + 0.5}" rx="3.8" ry="4" fill="${irisFill}"/>
        <ellipse cx="${rx}" cy="${cy + 0.5}" rx="3.8" ry="4" fill="${irisFill}"/>
        <circle cx="${lx - 1.2}" cy="${cy - 1}" r="1.5" fill="#fff"/>
        <circle cx="${rx - 1.2}" cy="${cy - 1}" r="1.5" fill="#fff"/>
      </g>
      <path d="M${cx - 3.2},${cy + 6} Q${cx},${cy + 3.6} ${cx + 3.2},${cy + 6}" fill="none" stroke="#2c2028" stroke-width="2" stroke-linecap="round"/>
      <path d="M${rx + 6},${cy - 11} l2.5,2.5 m0,-2.5 l-2.5,2.5" stroke="#ff5277" stroke-width="1.8" stroke-linecap="round"/>`;
  }

  const eyes = `
    <g class="pf-svg-eyes-open">
      <g class="pf-svg-pupils${glowCls}">
        <ellipse cx="${lx}" cy="${cy}" rx="4.1" ry="4.6" fill="${irisFill}"/>
        <ellipse cx="${rx}" cy="${cy}" rx="4.1" ry="4.6" fill="${irisFill}"/>
        <circle cx="${lx - 1.3}" cy="${cy - 1.5}" r="1.7" fill="#fff"/>
        <circle cx="${rx - 1.3}" cy="${cy - 1.5}" r="1.7" fill="#fff"/>
        <circle cx="${lx + 1.4}" cy="${cy + 1.6}" r="0.85" fill="#fff" opacity="0.85"/>
        <circle cx="${rx + 1.4}" cy="${cy + 1.6}" r="0.85" fill="#fff" opacity="0.85"/>
      </g>
    </g>`;

  if (emotion === 'shy') {
    return `${blush}
      ${eyes}
      <path d="M${lx - 6},${cy + 4} l2,-2 M${lx - 3},${cy + 5} l2,-2 M${rx + 2},${cy + 4} l2,-2 M${rx + 5},${cy + 5} l2,-2" stroke="#ff5c8a" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M${cx - 2.5},${cy + 5.2} Q${cx - 0.8},${cy + 4} ${cx + 0.8},${cy + 5.2} Q${cx + 2.2},${cy + 6.2} ${cx + 3.2},${cy + 4.8}" fill="none" stroke="#2c2028" stroke-width="1.7" stroke-linecap="round"/>`;
  }

  if (emotion === 'sad') {
    return `${blush}
      <path d="M${lx - 4},${cy - 5} L${lx + 3},${cy - 6.5}" stroke="#2c2028" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M${rx + 4},${cy - 5} L${rx - 3},${cy - 6.5}" stroke="#2c2028" stroke-width="1.8" stroke-linecap="round"/>
      ${eyes}
      <path d="M${cx - 3},${cy + 6.3} Q${cx},${cy + 4.1} ${cx + 3},${cy + 6.3}" fill="none" stroke="#2c2028" stroke-width="1.8" stroke-linecap="round"/>`;
  }

  if (emotion === 'reading') {
    return `${blush}
      <path d="M${lx - 3.6},${cy - 5.4} Q${lx},${cy - 6.4} ${lx + 3.6},${cy - 5.2}" fill="none" stroke="#2c2028" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M${rx - 3.6},${cy - 5.2} Q${rx},${cy - 6.4} ${rx + 3.6},${cy - 5.4}" fill="none" stroke="#2c2028" stroke-width="1.5" stroke-linecap="round"/>
      ${eyes}
      <circle cx="${cx}" cy="${cy + 5.2}" r="1.35" fill="#2c2028"/>`;
  }

  return `${blush}
    ${eyes}
    <path d="M${cx - 3.4},${cy + 4.4} Q${cx - 1.7},${cy + 6.6} ${cx},${cy + 4.8} Q${cx + 1.7},${cy + 6.6} ${cx + 3.4},${cy + 4.4}" fill="none" stroke="#2c2028" stroke-width="1.85" stroke-linecap="round"/>`;
}

function renderChengXiaoshiUnit(emotion, cx = 42, opts = {}) {
  const glowActive = Boolean(opts.abilityGlow);
  const irisColor = glowActive ? '#ffc940' : '#63412c';
  const glowClass = glowActive ? 'pf-svg-glow-gold' : '';
  const kemono = opts.kemonoEars
    ? `<g class="pf-svg-ear-l">
        <path d="M${cx - 21},24 L${cx - 27},8 Q${cx - 17},9 ${cx - 11},18 Z" fill="#2b211e" stroke="#1c1514" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M${cx - 20},21 L${cx - 24},11 Q${cx - 18},12 ${cx - 14},18 Z" fill="#ffb38a" opacity="0.85"/>
      </g>
      <g class="pf-svg-ear-r">
        <path d="M${cx + 21},24 L${cx + 27},8 Q${cx + 17},9 ${cx + 11},18 Z" fill="#2b211e" stroke="#1c1514" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M${cx + 20},21 L${cx + 24},11 Q${cx + 18},12 ${cx + 14},18 Z" fill="#ffb38a" opacity="0.85"/>
      </g>`
    : '';

  return `
    ${kemono}
    <g class="pf-svg-tail">
      <path d="M${cx + 18},36 Q${cx + 31},33 ${cx + 29},45 Q${cx + 24},47 ${cx + 18},42 Z" fill="#2a201d" stroke="#1a1312" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="${cx + 17.5}" y="35.5" width="3.5" height="6" rx="1.5" fill="#ffb347"/>
    </g>
    <path d="M${cx - 16},55 Q${cx - 18},75 ${cx - 10},77 L${cx + 10},77 Q${cx + 18},75 ${cx + 16},55 Q${cx},50 ${cx - 16},55 Z" fill="#25242b" stroke="#18161d" stroke-width="2" stroke-linejoin="round"/>
    <path d="M${cx - 7},55 L${cx},65 L${cx + 7},55 Z" fill="#f7f5fa"/>
    <path d="M${cx - 15},57 Q${cx - 21},64 ${cx - 16},70" fill="none" stroke="#f4f1f8" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M${cx + 15},57 Q${cx + 21},64 ${cx + 16},70" fill="none" stroke="#f4f1f8" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M${cx - 12},54 Q${cx},60 ${cx + 12},54" fill="none" stroke="#ffb347" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M${cx - 9},55 L${cx - 4},66 M${cx + 9},55 L${cx + 4},66" stroke="#3c3744" stroke-width="1.5" stroke-linecap="round"/>
    <rect x="${cx - 6.5}" y="64" width="13" height="9" rx="2.4" fill="#3a3946" stroke="#18161d" stroke-width="1.4"/>
    <rect x="${cx - 6.5}" y="64" width="13" height="2.8" rx="1" fill="#d9dce6"/>
    <circle cx="${cx}" cy="69.2" r="3.1" fill="#1e222d" stroke="#ffb347" stroke-width="1.2"/>
    <circle cx="${cx - 0.7}" cy="68.5" r="0.9" fill="#8ce0ff"/>
    <circle cx="${cx - 21}" cy="41" r="3.6" fill="#ffe1cf" stroke="#33221e" stroke-width="1.6"/>
    <circle cx="${cx + 21}" cy="41" r="3.6" fill="#ffe1cf" stroke="#33221e" stroke-width="1.6"/>
    <path d="M${cx - 24},37 Q${cx - 25},15 ${cx},14 Q${cx + 25},15 ${cx + 24},37 Q${cx + 25},47 ${cx + 19},50 L${cx - 19},50 Q${cx - 25},47 ${cx - 24},37 Z" fill="#2c211e" stroke="#1a1312" stroke-width="2"/>
    <ellipse cx="${cx}" cy="40.5" rx="20.5" ry="17.5" fill="#ffe3d1" stroke="#33221e" stroke-width="2"/>
    ${renderChibiFace(emotion, cx, 42.5, { irisColor, glowClass, blush: '#ff857a' })}
    <path d="M${cx - 22},36 Q${cx - 20},18 ${cx},17 Q${cx + 20},18 ${cx + 22},36 Q${cx + 17},27 ${cx + 12},34 Q${cx + 7},24 ${cx + 1},35 Q${cx - 5},24 ${cx - 11},34 Q${cx - 16},27 ${cx - 22},36 Z" fill="#312521" stroke="#1a1312" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M${cx - 12},23 Q${cx},20 ${cx + 12},23" fill="none" stroke="#634b42" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
    <path class="pf-svg-ahoge" d="M${cx - 1},16 Q${cx + 4},7 ${cx + 10},11 Q${cx + 4},13 ${cx + 2},17" fill="#312521" stroke="#1a1312" stroke-width="1.7" stroke-linejoin="round"/>
    <circle cx="${cx - 14}" cy="67" r="3.3" fill="#ffe3d1" stroke="#33221e" stroke-width="1.5"/>
    <circle cx="${cx + 14}" cy="67" r="3.3" fill="#ffe3d1" stroke="#33221e" stroke-width="1.5"/>`;
}

function renderLuGuangUnit(emotion, cx = 42, opts = {}) {
  const glowActive = Boolean(opts.abilityGlow);
  const irisColor = glowActive ? '#6ee7ff' : '#4a698c';
  const glowClass = glowActive ? 'pf-svg-glow-cyan' : '';
  const kemono = opts.kemonoEars
    ? `<g class="pf-svg-ear-l">
        <path d="M${cx - 20},23 L${cx - 25},7 L${cx - 10},16 Z" fill="#eef3fa" stroke="#5b6882" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M${cx - 19},20 L${cx - 22.5},10.5 L${cx - 13},16.5 Z" fill="#ffc2d9" opacity="0.8"/>
      </g>
      <g class="pf-svg-ear-r">
        <path d="M${cx + 20},23 L${cx + 25},7 L${cx + 10},16 Z" fill="#eef3fa" stroke="#5b6882" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M${cx + 19},20 L${cx + 22.5},10.5 L${cx + 13},16.5 Z" fill="#ffc2d9" opacity="0.8"/>
      </g>`
    : '';

  return `
    ${kemono}
    <path d="M${cx - 15.5},55 Q${cx - 17.5},75 ${cx - 9.5},77 L${cx + 9.5},77 Q${cx + 17.5},75 ${cx + 15.5},55 Q${cx},50 ${cx - 15.5},55 Z" fill="#edf3fb" stroke="#3c4a63" stroke-width="2" stroke-linejoin="round"/>
    <path d="M${cx - 5.5},55 L${cx},76 L${cx + 5.5},55 Z" fill="#233149"/>
    <path d="M${cx - 9.5},54 L${cx - 3.5},60 L${cx - 5.5},55 Z" fill="#dbe6f5" stroke="#3c4a63" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M${cx + 9.5},54 L${cx + 3.5},60 L${cx + 5.5},55 Z" fill="#dbe6f5" stroke="#3c4a63" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M${cx + 3},65 Q${cx + 8},69 ${cx + 11},66" fill="none" stroke="#7ad7ff" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="${cx + 11.2}" cy="66" r="2.2" fill="#e6f7ff" stroke="#3c4a63" stroke-width="1.2"/>
    <path d="M${cx - 15},57 Q${cx - 20},64 ${cx - 15},70" fill="none" stroke="#233149" stroke-width="4" stroke-linecap="round"/>
    <path d="M${cx + 15},57 Q${cx + 20},64 ${cx + 15},70" fill="none" stroke="#233149" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${cx - 21}" cy="41" r="3.5" fill="#fff0e8" stroke="#434b5c" stroke-width="1.6"/>
    <circle cx="${cx + 21}" cy="41" r="3.5" fill="#fff0e8" stroke="#434b5c" stroke-width="1.6"/>
    <path d="M${cx - 23.5},37 Q${cx - 24.5},15 ${cx},14 Q${cx + 24.5},15 ${cx + 23.5},37 Q${cx + 24.5},48 ${cx + 18.5},51 L${cx - 18.5},51 Q${cx - 24.5},48 ${cx - 23.5},37 Z" fill="#eef3fa" stroke="#5b6882" stroke-width="2"/>
    <ellipse cx="${cx}" cy="40.5" rx="20" ry="17.3" fill="#fff1ea" stroke="#434b5c" stroke-width="2"/>
    ${renderChibiFace(emotion, cx, 42.5, { irisColor, glowClass, blush: '#ff94b8' })}
    <path d="M${cx - 21.5},36 Q${cx - 20},17.5 ${cx},16.5 Q${cx + 20},17.5 ${cx + 21.5},36 Q${cx + 16},28 ${cx + 10.5},35 Q${cx + 5},25 ${cx - 0.5},34.5 Q${cx - 6},25 ${cx - 11.5},35 Q${cx - 16.5},28 ${cx - 21.5},36 Z" fill="#f5f8fd" stroke="#5b6882" stroke-width="1.85" stroke-linejoin="round"/>
    <path d="M${cx - 11},22.5 Q${cx},19.8 ${cx + 11},22.5" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>
    <path class="pf-svg-ahoge" d="M${cx + 1},16.5 Q${cx - 3},9 ${cx - 8},12.5 Q${cx - 3},13.5 ${cx - 1.5},17" fill="#f5f8fd" stroke="#5b6882" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="${cx - 13.5}" cy="67.5" r="3.2" fill="#fff1ea" stroke="#434b5c" stroke-width="1.5"/>
    <circle cx="${cx + 13.5}" cy="67.5" r="3.2" fill="#fff1ea" stroke="#434b5c" stroke-width="1.5"/>`;
}

export function renderFamiliarVisual(species, emotion = 'idle', opts = {}) {
  if (opts.customSpriteUrl) {
    return `<img class="pf-custom-sprite" src="${opts.customSpriteUrl}" alt="familiar" draggable="false"/>`;
  }

  const abilityGlow = Boolean(
    opts.abilityGlow || emotion === 'starry' || emotion === 'proud'
  );

  switch (species) {
    case 'cheng_xiaoshi':
      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="77" rx="22" ry="4.5" fill="rgba(0,0,0,0.28)"/>
        ${renderChengXiaoshiUnit(emotion, 42, { kemonoEars: opts.kemonoEars, abilityGlow })}
      </svg>`;

    case 'lu_guang':
      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="77" rx="22" ry="4.5" fill="rgba(0,0,0,0.28)"/>
        ${renderLuGuangUnit(emotion, 42, { kemonoEars: opts.kemonoEars, abilityGlow })}
      </svg>`;

    case 'link_duo': {
      const cxsEmo = emotion;
      const lgEmo =
        emotion === 'pout' ? 'smug' : emotion === 'starry' ? 'happy' : emotion;
      const clapSpark =
        abilityGlow || emotion === 'love' || emotion === 'happy'
          ? `<path class="pf-svg-star-sparkle" d="M60,48 L61.6,52.2 L66,53.8 L61.6,55.4 L60,59.6 L58.4,55.4 L54,53.8 L58.4,52.2 Z" fill="#ffe082" opacity="0.92"/>`
          : '';
      return `<svg class="pf-svg pf-svg-duo" width="100%" height="100%" viewBox="0 0 120 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="36" cy="77.5" rx="20" ry="4.2" fill="rgba(0,0,0,0.26)"/>
        <ellipse cx="84" cy="77.5" rx="20" ry="4.2" fill="rgba(0,0,0,0.26)"/>
        <g transform="translate(36,44) scale(0.92) translate(-36,-44)">
          ${renderChengXiaoshiUnit(cxsEmo, 36, { kemonoEars: opts.kemonoEars, abilityGlow })}
        </g>
        <g transform="translate(84,44) scale(0.92) translate(-84,-44)">
          ${renderLuGuangUnit(lgEmo, 84, { kemonoEars: opts.kemonoEars, abilityGlow })}
        </g>
        ${clapSpark}
      </svg>`;
    }

    case 'bunny':
      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="76" rx="22" ry="5" fill="rgba(0,0,0,0.24)"/>
        <circle class="pf-svg-tail" cx="63" cy="63" r="6.5" fill="#fff7fb" stroke="#593a4e" stroke-width="2"/>
        <g class="pf-svg-ear-l">
          <ellipse cx="31" cy="20" rx="6.5" ry="15" transform="rotate(-10 31 20)" fill="#fff5fa" stroke="#593a4e" stroke-width="2.2"/>
          <ellipse cx="31" cy="21" rx="3.4" ry="10" transform="rotate(-10 31 21)" fill="#ffb3ce"/>
        </g>
        <g class="pf-svg-ear-r">
          <path d="M50,27 C53,10 66,12 65,26 C64,34 56,34 53,30" fill="#fff5fa" stroke="#593a4e" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M53,26 C55,15 62,16 61,25" fill="none" stroke="#ffb3ce" stroke-width="4" stroke-linecap="round"/>
        </g>
        <ellipse cx="42" cy="63" rx="17" ry="13" fill="#fff5fa" stroke="#593a4e" stroke-width="2.2"/>
        <ellipse cx="42" cy="44" rx="22" ry="18.5" fill="#fff7fb" stroke="#593a4e" stroke-width="2.2"/>
        ${renderChibiFace(emotion, 42, 44)}
        <ellipse cx="42" cy="46" rx="2" ry="1.4" fill="#ff85a9"/>
        <ellipse cx="33" cy="62" rx="4.5" ry="3.5" fill="#fff" stroke="#593a4e" stroke-width="1.8"/>
        <ellipse cx="51" cy="62" rx="4.5" ry="3.5" fill="#fff" stroke="#593a4e" stroke-width="1.8"/>
      </svg>`;

    case 'kitten':
      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="76" rx="23" ry="5" fill="rgba(0,0,0,0.24)"/>
        <path class="pf-svg-tail" d="M58,66 Q73,60 70,46 Q68,40 63,45" fill="none" stroke="#ffe8f0" stroke-width="6.5" stroke-linecap="round"/>
        <path class="pf-svg-tail" d="M58,66 Q73,60 70,46 Q68,40 63,45" fill="none" stroke="#593d4b" stroke-width="2" stroke-linecap="round"/>
        <g class="pf-svg-ear-l">
          <path d="M21,36 L19,16 L36,26 Z" fill="#fff0f5" stroke="#593d4b" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M23,33 L22,20 L33,27 Z" fill="#ffa8c5"/>
        </g>
        <g class="pf-svg-ear-r">
          <path d="M63,36 L65,16 L48,26 Z" fill="#fff0f5" stroke="#593d4b" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M61,33 L62,20 L51,27 Z" fill="#ffa8c5"/>
        </g>
        <ellipse cx="42" cy="63" rx="18" ry="12.5" fill="#fff0f5" stroke="#593d4b" stroke-width="2.2"/>
        <ellipse cx="42" cy="44" rx="22.5" ry="18" fill="#fff5f8" stroke="#593d4b" stroke-width="2.2"/>
        <path d="M38,27 L38,32 M42,26 L42,33 M46,27 L46,32" stroke="#f3bdd1" stroke-width="2.4" stroke-linecap="round"/>
        ${renderChibiFace(emotion, 42, 45)}
        <polygon points="40,46 44,46 42,48.2" fill="#ff7aa8"/>
        <path d="M16,44 L23,45 M15,48 L23,48 M68,44 L61,45 M69,48 L61,48" stroke="#593d4b" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="34" cy="65" rx="4.5" ry="3.2" fill="#fff" stroke="#593d4b" stroke-width="1.8"/>
        <ellipse cx="50" cy="65" rx="4.5" ry="3.2" fill="#fff" stroke="#593d4b" stroke-width="1.8"/>
      </svg>`;

    case 'dragon':
      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="76" rx="22" ry="5" fill="rgba(0,0,0,0.26)"/>
        <path class="pf-svg-wing-l" d="M23,52 Q9,40 13,58 Q18,56 24,61 Z" fill="#9d7aff" stroke="#3c2a63" stroke-width="2" stroke-linejoin="round"/>
        <path class="pf-svg-wing-r" d="M61,52 Q75,40 71,58 Q66,56 60,61 Z" fill="#9d7aff" stroke="#3c2a63" stroke-width="2" stroke-linejoin="round"/>
        <path class="pf-svg-tail" d="M56,67 Q71,68 72,56" fill="none" stroke="#b99eff" stroke-width="6" stroke-linecap="round"/>
        <polygon class="pf-svg-tail" points="72,51 77,57 68,58" fill="#ff85b3" stroke="#3c2a63" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M29,28 Q25,15 33,19" fill="#ffe082" stroke="#3c2a63" stroke-width="2" stroke-linecap="round"/>
        <path d="M55,28 Q59,15 51,19" fill="#ffe082" stroke="#3c2a63" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="42" cy="63" rx="16.5" ry="13" fill="#c7b0ff" stroke="#3c2a63" stroke-width="2.2"/>
        <ellipse cx="42" cy="64" rx="10" ry="9" fill="#fff0c2"/>
        <path d="M36,61 L48,61 M35,65 L49,65 M37,69 L47,69" stroke="#f0cf7b" stroke-width="1.4" stroke-linecap="round"/>
        <ellipse cx="42" cy="44" rx="21.5" ry="18" fill="#d3c1ff" stroke="#3c2a63" stroke-width="2.2"/>
        <polygon points="42,22 39,27 45,27" fill="#ffe082" stroke="#3c2a63" stroke-width="1.5"/>
        ${renderChibiFace(emotion, 42, 45)}
        <circle cx="39.5" cy="46.2" r="1" fill="#3c2a63"/>
        <circle cx="44.5" cy="46.2" r="1" fill="#3c2a63"/>
      </svg>`;

    case 'hamster':
      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="76" rx="24" ry="5" fill="rgba(0,0,0,0.24)"/>
        <g class="pf-svg-ear-l">
          <circle cx="24" cy="27" r="7.5" fill="#ffd18c" stroke="#5c3d24" stroke-width="2.2"/>
          <circle cx="24" cy="27" r="4" fill="#ffa8b8"/>
        </g>
        <g class="pf-svg-ear-r">
          <circle cx="60" cy="27" r="7.5" fill="#ffd18c" stroke="#5c3d24" stroke-width="2.2"/>
          <circle cx="60" cy="27" r="4" fill="#ffa8b8"/>
        </g>
        <path d="M18,52 C16,28 68,28 66,52 C68,70 57,75 42,75 C27,75 16,70 18,52 Z" fill="#fff8ee" stroke="#5c3d24" stroke-width="2.2"/>
        <path d="M20,45 C22,28 62,28 64,45 C54,38 30,38 20,45 Z" fill="#ffc773"/>
        <circle cx="25" cy="51" r="7" fill="#fffaf3"/>
        <circle cx="59" cy="51" r="7" fill="#fffaf3"/>
        ${renderChibiFace(emotion, 42, 46)}
        <ellipse cx="42" cy="47.5" rx="1.8" ry="1.3" fill="#ff85a2"/>
        <ellipse cx="35" cy="60" rx="4" ry="3" fill="#ffe5eb" stroke="#5c3d24" stroke-width="1.7"/>
        <ellipse cx="49" cy="60" rx="4" ry="3" fill="#ffe5eb" stroke="#5c3d24" stroke-width="1.7"/>
      </svg>`;

    case 'shark':
      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="76" rx="23" ry="5" fill="rgba(0,0,0,0.24)"/>
        <g class="pf-svg-tail">
          <path d="M58,64 Q72,62 74,52 Q68,58 65,61 Q72,66 71,72 Q64,68 58,66 Z" fill="#7bd3ff" stroke="#224563" stroke-width="2" stroke-linejoin="round"/>
        </g>
        <path class="pf-svg-fin-top" d="M37,25 Q42,10 50,24 Z" fill="#7bd3ff" stroke="#224563" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M21,55 Q11,60 17,66 Q22,65 25,61" fill="#7bd3ff" stroke="#224563" stroke-width="2" stroke-linejoin="round"/>
        <path d="M63,55 Q73,60 67,66 Q62,65 59,61" fill="#7bd3ff" stroke="#224563" stroke-width="2" stroke-linejoin="round"/>
        <path d="M20,48 C20,26 64,26 64,48 C64,67 55,74 42,74 C29,74 20,67 20,48 Z" fill="#8ad9ff" stroke="#224563" stroke-width="2.2"/>
        <path d="M26,51 C28,43 56,43 58,51 C58,66 51,73 42,73 C33,73 26,66 26,51 Z" fill="#ffffff"/>
        <path d="M23,53 L25,56 M25,56 L27,59 M61,53 L59,56 M59,56 L57,59" stroke="#4d8eb8" stroke-width="1.5" stroke-linecap="round"/>
        ${renderChibiFace(emotion, 42, 43)}
      </svg>`;

    case 'bee':
      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="76" rx="21" ry="4.8" fill="rgba(0,0,0,0.24)"/>
        <ellipse class="pf-svg-wing-l" cx="24" cy="34" rx="12" ry="7.5" transform="rotate(-24 24 34)" fill="rgba(235,248,255,0.92)" stroke="#634824" stroke-width="1.9"/>
        <ellipse class="pf-svg-wing-r" cx="60" cy="34" rx="12" ry="7.5" transform="rotate(24 60 34)" fill="rgba(235,248,255,0.92)" stroke="#634824" stroke-width="1.9"/>
        <polygon points="42,75 39,69 45,69" fill="#4a3520"/>
        <ellipse cx="42" cy="52" rx="22" ry="20" fill="#ffd74a" stroke="#4a3520" stroke-width="2.3"/>
        <path d="M21,54 Q42,60 63,54" fill="none" stroke="#4a3520" stroke-width="5.2" stroke-linecap="round"/>
        <path d="M24,63 Q42,68 60,63" fill="none" stroke="#4a3520" stroke-width="4.8" stroke-linecap="round"/>
        <path d="M27,36 Q32,31 37,35 Q42,30 47,35 Q52,31 57,36 Q55,42 42,42 Q29,42 27,36 Z" fill="#fff7df" stroke="#4a3520" stroke-width="1.8" stroke-linejoin="round"/>
        <path class="pf-svg-ear-l" d="M35,32 Q31,19 25,21" fill="none" stroke="#4a3520" stroke-width="2.1" stroke-linecap="round"/>
        <circle class="pf-svg-ear-l" cx="24.5" cy="21" r="2.8" fill="#ffb300" stroke="#4a3520" stroke-width="1.6"/>
        <path class="pf-svg-ear-r" d="M49,32 Q53,19 59,21" fill="none" stroke="#4a3520" stroke-width="2.1" stroke-linecap="round"/>
        <circle class="pf-svg-ear-r" cx="59.5" cy="21" r="2.8" fill="#ffb300" stroke="#4a3520" stroke-width="1.6"/>
        ${renderChibiFace(emotion, 42, 45)}
        <circle cx="31" cy="57" r="3" fill="#4a3520"/>
        <circle cx="53" cy="57" r="3" fill="#4a3520"/>
      </svg>`;

    case 'spider': {
      let outerEyes = `
        <circle cx="25" cy="44" r="2.6" fill="#261a26"/>
        <circle cx="24.2" cy="43.1" r="0.95" fill="#fff"/>
        <circle cx="59" cy="44" r="2.6" fill="#261a26"/>
        <circle cx="58.2" cy="43.1" r="0.95" fill="#fff"/>`;
      if (emotion === 'sleep') {
        outerEyes = `
          <path d="M22.5,44 Q25,46.2 27.5,44" fill="none" stroke="#2c2028" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M56.5,44 Q59,46.2 61.5,44" fill="none" stroke="#2c2028" stroke-width="1.7" stroke-linecap="round"/>`;
      } else if (emotion === 'happy' || emotion === 'love' || emotion === 'proud') {
        outerEyes = `
          <path d="M22.5,44.6 Q25,41.8 27.5,44.6" fill="none" stroke="#2c2028" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M56.5,44.6 Q59,41.8 61.5,44.6" fill="none" stroke="#2c2028" stroke-width="1.7" stroke-linecap="round"/>`;
      }

      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <line x1="42" y1="0" x2="42" y2="26" stroke="rgba(255,255,255,0.6)" stroke-width="1.4" stroke-dasharray="2.5 2"/>
        <ellipse cx="42" cy="76" rx="23" ry="4.8" fill="rgba(0,0,0,0.24)"/>
        <g class="pf-svg-spider-legs">
          <path d="M24,49 Q11,42 9,51" fill="none" stroke="#47315e" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M22,54 Q8,51 8,60" fill="none" stroke="#47315e" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M23,59 Q11,60 12,68" fill="none" stroke="#47315e" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M27,63 Q18,67 20,73" fill="none" stroke="#47315e" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M60,49 Q73,42 75,51" fill="none" stroke="#47315e" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M62,54 Q76,51 76,60" fill="none" stroke="#47315e" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M61,59 Q73,60 72,68" fill="none" stroke="#47315e" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M57,63 Q66,67 64,73" fill="none" stroke="#47315e" stroke-width="3.2" stroke-linecap="round"/>
        </g>
        <ellipse cx="42" cy="33" rx="15" ry="11" fill="#b996f5" stroke="#47315e" stroke-width="2.1"/>
        <path d="M38.5,31 C38.5,29 42,29.5 42,31.5 C42,29.5 45.5,29 45.5,31 C45.5,33.5 42,35.5 42,35.5 C42,35.5 38.5,33.5 38.5,31 Z" fill="#ffb8dc"/>
        <ellipse cx="42" cy="49" rx="22" ry="17.5" fill="#e5d4ff" stroke="#47315e" stroke-width="2.2"/>
        <path d="M35,31 L38,26 L41,31 L44,26 L47,31" fill="#e5d4ff" stroke="#47315e" stroke-width="1.8" stroke-linejoin="round"/>
        ${outerEyes}
        ${renderChibiFace(emotion, 42, 48)}
        <ellipse cx="34" cy="60" rx="5" ry="4" fill="#f3eaff" stroke="#47315e" stroke-width="1.9"/>
        <ellipse cx="50" cy="60" rx="5" ry="4" fill="#f3eaff" stroke="#47315e" stroke-width="1.9"/>
      </svg>`;
    }

    case 'owl': {
      const isJumping = emotion === 'idle';
      return `<svg class="pf-svg ${isJumping ? 'pf-owl-jumping' : ''}" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse class="pf-owl-shadow" cx="42" cy="77" rx="19" ry="4.2" fill="rgba(0,0,0,0.26)"/>
        <path class="pf-rope-back" d="M13,52.5 C15,80 69,80 71,52.5" fill="none" stroke="rgba(255,224,130,0.65)" stroke-width="2" stroke-linecap="round"/>
        <g class="pf-owl-body">
          <ellipse class="pf-svg-wing-l" cx="19" cy="51" rx="6.5" ry="10" transform="rotate(22 19 51)" fill="#c98b63" stroke="#4f3222" stroke-width="2.1"/>
          <ellipse class="pf-svg-wing-r" cx="65" cy="51" rx="6.5" ry="10" transform="rotate(-22 65 51)" fill="#c98b63" stroke="#4f3222" stroke-width="2.1"/>
          <rect x="12" y="51" width="6.5" height="3.2" rx="1.6" fill="#ff85a2" stroke="#4f3222" stroke-width="1.4"/>
          <rect x="65.5" y="51" width="6.5" height="3.2" rx="1.6" fill="#ff85a2" stroke="#4f3222" stroke-width="1.4"/>
          <ellipse cx="42" cy="48" rx="21.5" ry="21" fill="#d99f76" stroke="#4f3222" stroke-width="2.2"/>
          <path class="pf-svg-ear-l" d="M24,33 L19,21 L32,28 Z" fill="#c98b63" stroke="#4f3222" stroke-width="2.1" stroke-linejoin="round"/>
          <path class="pf-svg-ear-r" d="M60,33 L65,21 L52,28 Z" fill="#c98b63" stroke="#4f3222" stroke-width="2.1" stroke-linejoin="round"/>
          <ellipse cx="42" cy="57" rx="14.5" ry="11" fill="#fff5e8"/>
          <path d="M36,56 Q38,58 40,56 M44,56 Q46,58 48,56 M39,61 Q41,63 43,61" fill="none" stroke="#c98b63" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="32.5" cy="43" r="8.8" fill="#fffaf2" stroke="#c98b63" stroke-width="1.5"/>
          <circle cx="51.5" cy="43" r="8.8" fill="#fffaf2" stroke="#c98b63" stroke-width="1.5"/>
          ${renderChibiFace(emotion, 42, 43)}
          <polygon points="39.5,45.5 44.5,45.5 42,50" fill="#ffb74d" stroke="#4f3222" stroke-width="1.5" stroke-linejoin="round"/>
          <ellipse cx="36" cy="69.5" rx="3.8" ry="2.4" fill="#ffb74d" stroke="#4f3222" stroke-width="1.6"/>
          <ellipse cx="48" cy="69.5" rx="3.8" ry="2.4" fill="#ffb74d" stroke="#4f3222" stroke-width="1.6"/>
        </g>
        <path class="pf-rope-front" d="M13,52.5 C15,80 69,80 71,52.5" fill="none" stroke="#ffe082" stroke-width="2.3" stroke-linecap="round"/>
      </svg>`;
    }

    case 'fox':
    default:
      return `<svg class="pf-svg" width="100%" height="100%" viewBox="0 0 84 84" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="42" cy="76" rx="23" ry="5" fill="rgba(0,0,0,0.25)"/>
        <g class="pf-svg-tail">
          <path d="M54,66 C72,67 77,50 67,43 C61,39 56,47 55,55 Z" fill="#ff944d" stroke="#542d1c" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M67,43 C73,47 73,54 66,55 C64,50 64,46 67,43 Z" fill="#fff8f2"/>
        </g>
        <g class="pf-svg-ear-l">
          <path d="M20,36 L16,13 L36,25 Z" fill="#ff944d" stroke="#542d1c" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M22,33 L19,18 L32,26 Z" fill="#ffd0b0"/>
        </g>
        <g class="pf-svg-ear-r">
          <path d="M64,36 L68,13 L48,25 Z" fill="#ff944d" stroke="#542d1c" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M62,33 L65,18 L52,26 Z" fill="#ffd0b0"/>
        </g>
        <ellipse cx="42" cy="63" rx="17" ry="12.5" fill="#ff944d" stroke="#542d1c" stroke-width="2.2"/>
        <ellipse cx="42" cy="63" rx="10" ry="8.5" fill="#fff8f2"/>
        <ellipse cx="42" cy="44" rx="22.5" ry="18" fill="#ff9e59" stroke="#542d1c" stroke-width="2.2"/>
        <path d="M20,46 Q31,42 42,52 Q53,42 64,46 Q61,60 42,61 Q23,60 20,46 Z" fill="#fff8f2"/>
        ${renderChibiFace(emotion, 42, 44)}
        <ellipse cx="42" cy="46.5" rx="2.2" ry="1.6" fill="#422218"/>
        <ellipse cx="34" cy="66" rx="4.2" ry="3" fill="#542d1c"/>
        <ellipse cx="50" cy="66" rx="4.2" ry="3" fill="#542d1c"/>
      </svg>`;
  }
}

function wrapCanvasText(ctx, text, maxWidth) {
  const paragraphs = String(text || '').replace(/\r\n/g, '\n').split('\n');
  const lines = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('');
      }
      continue;
    }

    const words = trimmed.split(/\s+/);
    let current = '';

    for (const word of words) {
      if (ctx.measureText(word).width > maxWidth) {
        if (current) {
          lines.push(current);
          current = '';
        }
        let chunk = '';
        for (const ch of word) {
          const testChunk = chunk + ch;
          if (ctx.measureText(testChunk).width > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk = testChunk;
          }
        }
        current = chunk;
        continue;
      }

      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }

  return lines.length ? lines : [''];
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function exportQuotePostcard(quote, settings, familiarDisplayName) {
  const species = settings?.species || 'fox';
  const profile = FAMILIAR_PROFILES[species] || FAMILIAR_PROFILES.fox;
  const isAgent = AGENT_SPECIES.has(species);

  const width = 920;
  const padding = isAgent ? 88 : 74;
  const maxTextWidth = width - padding * 2 - 44;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = '500 28px Georgia, "Times New Roman", serif';

  const wrappedLines = wrapCanvasText(ctx, `«${quote.text}»`, maxTextWidth);
  const lineHeight = 42;
  const photoInnerHeight = Math.max(250, wrappedLines.length * lineHeight + 135);
  const height = isAgent ? photoInnerHeight + 235 : Math.max(460, wrappedLines.length * lineHeight + 255);

  canvas.width = width;
  canvas.height = height;

  if (isAgent) {
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, profile.bgStops[0]);
    bgGrad.addColorStop(0.5, '#101420');
    bgGrad.addColorStop(1, profile.bgStops[2]);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(255, 210, 120, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(width * 0.85, height * 0.2, 160, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122, 215, 255, 0.08)';
    ctx.beginPath();
    ctx.arc(width * 0.15, height * 0.82, 190, 0, Math.PI * 2);
    ctx.stroke();

    const cardX = 48;
    const cardY = 38;
    const cardW = width - 96;
    const cardH = height - 76;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#f6f2eb';
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.fill();
    ctx.restore();

    const winX = cardX + 28;
    const winY = cardY + 28;
    const winW = cardW - 56;
    const winH = photoInnerHeight;

    const winGrad = ctx.createLinearGradient(winX, winY, winX + winW, winY + winH);
    winGrad.addColorStop(0, '#1c2233');
    winGrad.addColorStop(0.55, '#141926');
    winGrad.addColorStop(1, '#231b29');
    ctx.fillStyle = winGrad;
    roundRectPath(ctx, winX, winY, winW, winH, 8);
    ctx.fill();

    const bLen = 22;
    const bPad = 18;
    ctx.strokeStyle = profile.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(winX + bPad, winY + bPad + bLen);
    ctx.lineTo(winX + bPad, winY + bPad);
    ctx.lineTo(winX + bPad + bLen, winY + bPad);
    ctx.moveTo(winX + winW - bPad - bLen, winY + bPad);
    ctx.lineTo(winX + winW - bPad, winY + bPad);
    ctx.lineTo(winX + winW - bPad, winY + bPad + bLen);
    ctx.moveTo(winX + bPad, winY + winH - bPad - bLen);
    ctx.lineTo(winX + bPad, winY + winH - bPad);
    ctx.lineTo(winX + bPad + bLen, winY + winH - bPad);
    ctx.moveTo(winX + winW - bPad - bLen, winY + winH - bPad);
    ctx.lineTo(winX + winW - bPad, winY + winH - bPad);
    ctx.lineTo(winX + winW - bPad, winY + winH - bPad - bLen);
    ctx.stroke();

    ctx.fillStyle = '#ff5c77';
    ctx.beginPath();
    ctx.arc(winX + 46, winY + 40, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '600 15px "Courier New", monospace';
    ctx.fillText('TIME PHOTO STUDIO // ARCHIVE NODE', winX + 60, winY + 45);

    const dateStr = new Date(quote.date || Date.now()).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    ctx.textAlign = 'right';
    ctx.fillStyle = profile.accent;
    ctx.fillText(`⏱ ${dateStr}`, winX + winW - 42, winY + 45);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#fff9f2';
    ctx.font = 'italic 28px Georgia, "Times New Roman", serif';
    let y = winY + 98;
    for (const line of wrappedLines) {
      if (line) {
        ctx.fillText(line, winX + 44, y);
      }
      y += line ? lineHeight : Math.round(lineHeight * 0.55);
    }

    const bottomY = winY + winH + 46;
    ctx.fillStyle = '#25232e';
    ctx.font = '700 22px "Segoe UI", system-ui, sans-serif';
    const charLabel = quote.charName ? `— ${quote.charName}` : '— Зафиксированный кадр';
    ctx.fillText(charLabel, winX + 8, bottomY);

    ctx.fillStyle = '#686478';
    ctx.font = '600 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(
      `${profile.icon} ${familiarDisplayName}  •  ${quote.sticker || 'Золотой кадр 🎞️'}`,
      winX + 8,
      bottomY + 32
    );

    ctx.save();
    ctx.translate(cardX + cardW - 135, bottomY + 10);
    ctx.rotate(-0.06);
    ctx.strokeStyle = '#d96b43';
    ctx.lineWidth = 2;
    roundRectPath(ctx, -78, -22, 156, 44, 8);
    ctx.stroke();
    ctx.fillStyle = '#d96b43';
    ctx.font = '700 13px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('时光照相馆 • LINK CLICK', 0, -2);
    ctx.fillText('MEMORY VERIFIED', 0, 14);
    ctx.restore();
  } else {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, profile.bgStops[0]);
    grad.addColorStop(0.55, profile.bgStops[1]);
    grad.addColorStop(1, profile.bgStops[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 34; i++) {
      const sx = (i * 179 + 43) % width;
      const sy = (i * 113 + 29) % height;
      const r = (i % 3) + 1;
      ctx.fillStyle = `rgba(255, 235, 245, ${0.12 + (i % 5) * 0.06})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.strokeStyle = `${profile.accent}66`;
    ctx.lineWidth = 2;
    roundRectPath(ctx, 38, 38, width - 76, height - 76, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `${profile.accent}38`;
    ctx.font = 'bold 92px Georgia, serif';
    ctx.fillText('“', padding - 8, 122);

    ctx.fillStyle = '#fff7fb';
    ctx.font = 'italic 28px Georgia, "Times New Roman", serif';
    let y = 132;
    for (const line of wrappedLines) {
      if (line) {
        ctx.fillText(line, padding + 16, y);
      }
      y += line ? lineHeight : Math.round(lineHeight * 0.55);
    }

    const footerY = height - 86;
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, footerY - 26);
    ctx.lineTo(width - padding, footerY - 26);
    ctx.stroke();

    ctx.fillStyle = profile.accent;
    ctx.font = '600 21px "Segoe UI", system-ui, sans-serif';
    const charPart = quote.charName ? `— ${quote.charName}` : '— Любимая строчка';
    ctx.fillText(charPart, padding, footerY + 6);

    const dateStr = new Date(quote.date || Date.now()).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    ctx.fillStyle = 'rgba(255, 235, 255, 0.72)';
    ctx.font = '500 17px "Segoe UI", system-ui, sans-serif';
    const rightMeta = `${profile.icon} ${familiarDisplayName} • ${quote.sticker || '⭐'} • ${dateStr}`;
    const metaWidth = ctx.measureText(rightMeta).width;
    ctx.fillText(rightMeta, Math.max(padding, width - padding - metaWidth), footerY + 34);
  }

  const link = document.createElement('a');
  const slug = (quote.charName || 'quote')
    .toLowerCase()
    .replace(/[^a-zа-яё0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 24);
  link.download = `pocket-familiar-${slug || 'quote'}-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
