/* ==========================================================================
   AETHER-4K // 25 ULTRA-PREMIUM LIVE WALLPAPER STUDIO & GALLERY EXPORT ENGINE
   Pure Vanilla HTML5 Canvas Procedural Shader Architect • Zero Dependencies
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. WALLPAPER CATALOG METADATA (ALL 25 ENGINES)
     ------------------------------------------------------------------------ */
  const WALLPAPERS = [
    { id: 1, num: '#01', title: 'Gargantua Interstellar Black Hole', category: 'cosmic' },
    { id: 2, num: '#02', title: '24K Molten Liquid Gold Silk', category: 'luxury' },
    { id: 3, num: '#03', title: 'Cyberpunk 2099 Neon Rain Matrix', category: 'cyber' },
    { id: 4, num: '#04', title: 'Cosmic Supernova Nebula Vortex', category: 'cosmic' },
    { id: 5, num: '#05', title: 'Interactive Aurora Borealis Sky', category: 'nature' },
    { id: 6, num: '#06', title: 'Abyssal Bioluminescent Jellyfish', category: 'nature' },
    { id: 7, num: '#07', title: 'Sacred Royal Sri-Yantra Mandala', category: 'sacred' },
    { id: 8, num: '#08', title: 'Zero-Gravity Magnetic Ferrofluid', category: 'luxury' },
    { id: 9, num: '#09', title: 'Emerald Cybernetic Matrix Rain 3D', category: 'cyber' },
    { id: 10, num: '#10', title: 'Crimson Magma Tectonic Core', category: 'nature' },
    { id: 11, num: '#11', title: 'Diamond Prism Rainbow Caustics', category: 'luxury' },
    { id: 12, num: '#12', title: 'Quantum Plasma Arc Reactor', category: 'sacred' },
    { id: 13, num: '#13', title: 'Synthwave 1984 Retro Horizon', category: 'cyber' },
    { id: 14, num: '#14', title: 'Golden Phoenix Fire Ascent', category: 'luxury' },
    { id: 15, num: '#15', title: 'Iridescent Holographic Liquid Foil', category: 'cyber' },
    { id: 16, num: '#16', title: 'Galactic Milky Way Hyper-Drive', category: 'cosmic' },
    { id: 17, num: '#17', title: 'Zen Koi Pond & Lotus Ripples', category: 'nature' },
    { id: 18, num: '#18', title: 'Mechanical Tourbillon Luxury Gears', category: 'luxury' },
    { id: 19, num: '#19', title: 'Thunderstorm Supercell Lightning', category: 'nature' },
    { id: 20, num: '#20', title: 'Neon DNA Helix Bio-Core', category: 'sacred' },
    { id: 21, num: '#21', title: 'Solar Flare Coronal Mass Ejection', category: 'cosmic' },
    { id: 22, num: '#22', title: 'Crystal Frost & Ice Fireflies', category: 'nature' },
    { id: 23, num: '#23', title: 'Sonic RGB Equalizer Spectrum Wave', category: 'cyber' },
    { id: 24, num: '#24', title: 'Obsidian & Rose-Gold Marble Waves', category: 'luxury' },
    { id: 25, num: '#25', title: 'Astral Chakra Energy Portal', category: 'sacred' }
  ];

  /* ------------------------------------------------------------------------
     2. GLOBAL STUDIO STATE & DOM REFERENCES
     ------------------------------------------------------------------------ */
  const state = {
    aspectWidth: 1080,
    aspectHeight: 2400,
    speedMultiplier: 1.0,
    qualityTier: 1.35,
    activeFilter: 'all',
    fullscreenId: null,
    overlayVisible: false,
    isExporting: false,
    cancelExportRequested: false,
    masterTime: 0,
    lastFrameTime: performance.now(),
    fpsFrames: 0,
    fpsLastCheck: performance.now(),
    currentFps: 60
  };

  const dom = {
    fpsCounter: document.getElementById('fps-counter'),
    aspectSelect: document.getElementById('aspect-select'),
    speedRange: document.getElementById('speed-range'),
    speedValue: document.getElementById('speed-value'),
    qualitySelect: document.getElementById('quality-select'),
    filterChips: document.querySelectorAll('.filter-chip'),
    cards: document.querySelectorAll('.wallpaper-card'),
    resTags: document.querySelectorAll('.deck-res-tag'),
    previewCanvases: document.querySelectorAll('.preview-canvas'),

    fsModal: document.getElementById('fullscreen-modal'),
    fsCanvas: document.getElementById('fullscreen-canvas'),
    fsNum: document.getElementById('fs-wallpaper-num'),
    fsTitle: document.getElementById('fs-wallpaper-title'),
    fsCloseBtn: document.getElementById('fs-close-btn'),
    fsPrevBtn: document.getElementById('fs-prev-btn'),
    fsNextBtn: document.getElementById('fs-next-btn'),
    fsToggleOverlayBtn: document.getElementById('fs-toggle-overlay-btn'),
    fsRecordVideoBtn: document.getElementById('fs-record-video-btn'),
    fsSavePngBtn: document.getElementById('fs-save-png-btn'),
    mockupOverlay: document.getElementById('phone-mockup-overlay'),
    mockupTime: document.getElementById('mockup-time'),
    mockupDate: document.getElementById('mockup-date'),

    exportModal: document.getElementById('export-progress-modal'),
    progressRingFill: document.getElementById('progress-ring-fill'),
    exportPercent: document.getElementById('export-percent'),
    exportTitle: document.getElementById('export-title'),
    exportSubtitle: document.getElementById('export-subtitle'),
    exportCancelBtn: document.getElementById('export-cancel-btn'),
    exportCanvas: document.getElementById('export-canvas'),

    galleryToast: document.getElementById('gallery-toast'),
    galleryToastText: document.getElementById('gallery-toast-text')
  };

  const TAU = Math.PI * 2;
  const RING_CIRCUMFERENCE = 289.026;

  // Deterministic fast hash helper for seeded procedural particles
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  /* ------------------------------------------------------------------------
     3. POINTER / TOUCH INTERACTION & VISIBILITY TRACKING
     ------------------------------------------------------------------------ */
  const canvasInstances = new Map();
  const visibleCanvases = new Set();

  const defaultPointer = () => ({
    x: 0.5,
    y: 0.5,
    tx: 0.5,
    ty: 0.5,
    active: false,
    ripples: []
  });

  const fsPointer = defaultPointer();

  function attachPointerEvents(canvas, ptrObj) {
    const updateCoords = (clientX, clientY, spawnRipple = false) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ptrObj.tx = clamp((clientX - rect.left) / rect.width, 0, 1);
      ptrObj.ty = clamp((clientY - rect.top) / rect.height, 0, 1);
      if (spawnRipple) {
        ptrObj.ripples.push({ x: ptrObj.tx, y: ptrObj.ty, age: 0 });
        if (ptrObj.ripples.length > 6) ptrObj.ripples.shift();
      }
    };

    canvas.addEventListener('pointerdown', (e) => {
      ptrObj.active = true;
      updateCoords(e.clientX, e.clientY, true);
    }, { passive: true });

    canvas.addEventListener('pointermove', (e) => {
      updateCoords(e.clientX, e.clientY, false);
    }, { passive: true });

    canvas.addEventListener('pointerup', () => {
      ptrObj.active = false;
    }, { passive: true });

    canvas.addEventListener('pointerleave', () => {
      ptrObj.active = false;
      ptrObj.tx = 0.5;
      ptrObj.ty = 0.5;
    }, { passive: true });
  }

  function stepPointer(ptr, dt) {
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 8);
    ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 8);
    for (let i = ptr.ripples.length - 1; i >= 0; i--) {
      ptr.ripples[i].age += dt;
      if (ptr.ripples[i].age > 2.4) {
        ptr.ripples.splice(i, 1);
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. THE 25 BESPOKE PROCEDURAL 60FPS LIVE WALLPAPER ENGINES
     ------------------------------------------------------------------------ */
  const ENGINES = {
    /* ======================================================================
       #01: GARGANTUA INTERSTELLAR BLACK HOLE
       ====================================================================== */
    1(ctx, w, h, t, ptr, q) {
      const cx = w * (0.5 + (ptr.x - 0.5) * 0.08);
      const cy = h * (0.48 + (ptr.y - 0.5) * 0.08);
      const minD = Math.min(w, h);
      const bhRadius = minD * 0.17;

      // Deep space background
      const bg = ctx.createRadialGradient(cx, cy, bhRadius * 0.5, cx, cy, Math.max(w, h) * 0.85);
      bg.addColorStop(0, '#1a0c02');
      bg.addColorStop(0.35, '#09050d');
      bg.addColorStop(1, '#020205');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Gravitational lensed starfield
      const starCount = Math.floor(110 * q);
      ctx.save();
      for (let i = 0; i < starCount; i++) {
        const angle = hash(i * 3.1) * TAU + t * (0.04 + hash(i) * 0.05);
        const rawDist = (0.14 + hash(i * 7.3) * 0.85) * Math.max(w, h) * 0.6;
        // Einstein lensing deflection near event horizon
        const lensedDist = rawDist + (bhRadius * bhRadius * 1.4) / Math.max(rawDist, bhRadius * 0.8);
        const sx = cx + Math.cos(angle) * lensedDist;
        const sy = cy + Math.sin(angle) * lensedDist;
        const alpha = 0.25 + 0.65 * Math.sin(t * 2 + i);
        const size = (1 + hash(i * 5.7) * 1.8) * (minD / 420);
        ctx.fillStyle = i % 3 === 0 ? `rgba(255,215,150,${alpha})` : `rgba(200,225,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, TAU);
        ctx.fill();
      }

      // Upper & Lower Relativistic Lensed Photon Halo Arches
      ctx.globalCompositeOperation = 'lighter';
      for (let arch = -1; arch <= 1; arch += 2) {
        for (let k = 0; k < 5; k++) {
          const r = bhRadius * (1.15 + k * 0.14);
          ctx.strokeStyle = `hsla(${34 + k * 4}, 100%, ${65 - k * 6}%, ${0.34 - k * 0.05})`;
          ctx.lineWidth = (4 + k * 3.5) * (minD / 400);
          ctx.beginPath();
          ctx.ellipse(cx, cy + arch * bhRadius * 0.18, r * 1.15, r * 0.92, 0, arch > 0 ? 0.15 : Math.PI + 0.15, arch > 0 ? Math.PI - 0.15 : TAU - 0.15);
          ctx.stroke();
        }
      }

      // Swirling Accretion Disk (Tilted 3D perspective)
      const tilt = -0.22 + (ptr.y - 0.5) * 0.18;
      ctx.translate(cx, cy);
      ctx.rotate(tilt);

      const ringCount = Math.floor(28 * q);
      for (let i = 0; i < ringCount; i++) {
        const frac = i / ringCount;
        const rx = bhRadius * (1.35 + frac * 2.15);
        const ry = rx * 0.27;
        const rot = t * (2.6 - frac * 1.7) + i * 1.4;
        const hue = 24 + frac * 24;
        const light = 80 - frac * 35;

        ctx.strokeStyle = `hsla(${hue}, 100%, ${light}%, ${0.55 * (1 - frac * 0.65)})`;
        ctx.lineWidth = (2.2 + (1 - frac) * 3.5) * (minD / 400);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, rot, rot + Math.PI * 1.35);
        ctx.stroke();
      }

      // Orbiting hot plasma sparks in disk
      const sparkCount = Math.floor(75 * q);
      for (let i = 0; i < sparkCount; i++) {
        const frac = hash(i * 11.1);
        const rx = bhRadius * (1.3 + frac * 2.1);
        const ry = rx * 0.27;
        const a = t * (3.2 - frac * 2.0) + hash(i * 4.9) * TAU;
        const px = Math.cos(a) * rx;
        const py = Math.sin(a) * ry;
        // Doppler beaming: brighter on approaching left side
        const doppler = 0.6 + 0.4 * (-Math.cos(a));
        ctx.fillStyle = `hsla(${38 + frac * 15}, 100%, 75%, ${doppler * 0.85})`;
        ctx.beginPath();
        ctx.arc(px, py, (1.5 + (1 - frac) * 2.2) * (minD / 400), 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // Event Horizon Black Core & Photon Ring
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, bhRadius, 0, TAU);
      ctx.fillStyle = '#000000';
      ctx.shadowColor = '#ff9d2e';
      ctx.shadowBlur = 28 * (minD / 400);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 235, 190, 0.92)';
      ctx.lineWidth = 2.2 * (minD / 400);
      ctx.stroke();
      ctx.restore();
    },

    /* ======================================================================
       #02: 24K MOLTEN LIQUID GOLD SILK
       ====================================================================== */
    2(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      // Obsidian Velvet Base
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#050402');
      bg.addColorStop(0.5, '#120d04');
      bg.addColorStop(1, '#040301');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Flowing Metallic Gold Silk Folds
      const ribbonCount = Math.floor(18 * q);
      for (let i = 0; i < ribbonCount; i++) {
        const frac = i / ribbonCount;
        const yBase = h * (0.08 + frac * 0.86);
        const grad = ctx.createLinearGradient(0, yBase - minD * 0.18, w, yBase + minD * 0.18);
        grad.addColorStop(0, 'rgba(65, 42, 6, 0.15)');
        grad.addColorStop(0.3, 'rgba(212, 160, 36, 0.55)');
        grad.addColorStop(0.52, 'rgba(255, 236, 158, 0.88)');
        grad.addColorStop(0.75, 'rgba(184, 131, 24, 0.55)');
        grad.addColorStop(1, 'rgba(45, 28, 4, 0.15)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        const step = Math.max(18, Math.floor(w / 28));
        for (let x = -step; x <= w + step; x += step) {
          const nx = x / w;
          const dx = nx - ptr.x;
          const dy = frac - ptr.y;
          const touchPush = Math.exp(-(dx * dx + dy * dy) * 10) * minD * 0.08;
          const wave =
            Math.sin(nx * 4.5 + t * 1.1 + i * 0.55) * minD * 0.07 +
            Math.cos(nx * 7.2 - t * 0.8 + i * 0.35) * minD * 0.035 +
            touchPush;
          const y = yBase + wave;
          if (x === -step) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(w + step, yBase + minD * 0.24);
        ctx.lineTo(-step, yBase + minD * 0.24);
        ctx.closePath();
        ctx.fill();

        // Specular 24K ridge highlight
        ctx.strokeStyle = `rgba(255, 244, 195, ${0.28 + 0.25 * Math.sin(t + i)})`;
        ctx.lineWidth = 1.4 * (minD / 400);
        ctx.stroke();
      }

      // Floating 24K Gold Dust Sparkles
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const dustCount = Math.floor(65 * q);
      for (let i = 0; i < dustCount; i++) {
        const px = ((hash(i * 4.1) + t * 0.025 * (0.4 + hash(i))) % 1) * w;
        const py = ((hash(i * 8.7) - t * 0.018 * (0.5 + hash(i * 2))) % 1 + 1) % 1 * h;
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.5 + i * 1.7));
        const r = (1.2 + hash(i * 3.3) * 2.6) * (minD / 400);
        ctx.fillStyle = `rgba(255, 224, 130, ${twinkle * 0.8})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    },

    /* ======================================================================
       #03: CYBERPUNK 2099 NEON RAIN MATRIX
       ====================================================================== */
    3(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      // Night cyber city backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#04030c');
      bg.addColorStop(0.55, '#110622');
      bg.addColorStop(1, '#051322');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Out-of-focus Neon Bokeh City Lights
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bokehColors = ['#ff007f', '#00f0ff', '#9d4edd', '#ffbe0b', '#ff2a85'];
      const bokehCount = Math.floor(28 * q);
      for (let i = 0; i < bokehCount; i++) {
        const bx = (hash(i * 5.1) + (ptr.x - 0.5) * 0.08 * (i % 3)) * w;
        const by = (0.15 + hash(i * 9.3) * 0.72) * h + Math.sin(t * 0.7 + i) * 12;
        const br = (16 + hash(i * 2.7) * 42) * (minD / 400);
        const col = bokehColors[i % bokehColors.length];
        const g = ctx.createRadialGradient(bx, by, br * 0.1, bx, by, br);
        g.addColorStop(0, col + '66');
        g.addColorStop(0.7, col + '22');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, TAU);
        ctx.fill();
      }

      // High-velocity Neon Rain Streaks
      const rainCount = Math.floor(95 * q);
      const slant = (ptr.x - 0.5) * 0.25 - 0.08;
      for (let i = 0; i < rainCount; i++) {
        const speed = 0.65 + hash(i * 3.7) * 0.85;
        const prog = (hash(i * 6.1) + t * speed) % 1;
        const rx = ((hash(i * 13.7) + prog * slant) % 1 + 1) % 1 * w;
        const ry = prog * (h + 80) - 40;
        const len = (24 + hash(i * 2.1) * 38) * (minD / 400);
        const isCyan = i % 2 === 0;
        ctx.strokeStyle = isCyan ? 'rgba(0, 240, 255, 0.55)' : 'rgba(255, 0, 128, 0.55)';
        ctx.lineWidth = (1 + hash(i) * 1.2) * (minD / 400);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + slant * len, ry + len);
        ctx.stroke();
      }

      // Glass Water Droplets trickling down screen
      const dropCount = Math.floor(32 * q);
      for (let i = 0; i < dropCount; i++) {
        const dx = hash(i * 19.3) * w + Math.sin(t * 1.5 + i) * 4;
        const dy = ((hash(i * 7.9) + t * (0.08 + hash(i) * 0.09)) % 1) * h;
        const dr = (2.8 + hash(i * 4.3) * 3.8) * (minD / 400);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(180, 250, 255, 0.78)' : 'rgba(255, 180, 230, 0.78)';
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    },

    /* ======================================================================
       #04: COSMIC SUPERNOVA NEBULA VORTEX
       ====================================================================== */
    4(ctx, w, h, t, ptr, q) {
      const cx = w * (0.5 + (ptr.x - 0.5) * 0.1);
      const cy = h * (0.5 + (ptr.y - 0.5) * 0.1);
      const minD = Math.min(w, h);

      ctx.fillStyle = '#030108';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Spiral Nebula Gas Clouds
      const cloudCount = Math.floor(42 * q);
      for (let i = 0; i < cloudCount; i++) {
        const frac = i / cloudCount;
        const arm = i % 3;
        const angle = frac * Math.PI * 4 + (arm * TAU) / 3 - t * 0.55;
        const dist = frac * minD * 0.58;
        const nx = cx + Math.cos(angle) * dist;
        const ny = cy + Math.sin(angle) * dist;
        const rad = (28 + frac * 75) * (minD / 400);
        const hue = (260 + frac * 130 + arm * 25) % 360;

        const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, rad);
        g.addColorStop(0, `hsla(${hue}, 95%, 60%, 0.22)`);
        g.addColorStop(0.5, `hsla(${(hue + 30) % 360}, 90%, 45%, 0.09)`);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(nx, ny, rad, 0, TAU);
        ctx.fill();
      }

      // Spiralling Stardust Particles into Newborn Pulsar Core
      const starCount = Math.floor(160 * q);
      for (let i = 0; i < starCount; i++) {
        const seed = hash(i * 7.7);
        const progress = ((seed - t * 0.14) % 1 + 1) % 1;
        const radius = (0.03 + progress * 0.65) * minD;
        const theta = hash(i * 3.3) * TAU + (1 - progress) * 7.5 + t * 0.8;
        const sx = cx + Math.cos(theta) * radius;
        const sy = cy + Math.sin(theta) * radius;
        const hue = i % 3 === 0 ? 45 : i % 3 === 1 ? 190 : 295;
        const sz = (1.2 + (1 - progress) * 2.4) * (minD / 400);

        ctx.fillStyle = `hsla(${hue}, 100%, 75%, ${0.35 + (1 - progress) * 0.65})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sz, 0, TAU);
        ctx.fill();
      }

      // Blinding Newborn Pulsar Core & Volumetric Rays
      const corePulse = 1 + 0.15 * Math.sin(t * 4);
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, minD * 0.25 * corePulse);
      coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      coreGrad.addColorStop(0.25, 'rgba(0, 240, 255, 0.65)');
      coreGrad.addColorStop(0.6, 'rgba(180, 60, 255, 0.25)');
      coreGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, minD * 0.25 * corePulse, 0, TAU);
      ctx.fill();
      ctx.restore();
    },

    /* ======================================================================
       #05: INTERACTIVE AURORA BOREALIS SKY
       ====================================================================== */
    5(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      // Arctic Night Sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#01030a');
      sky.addColorStop(0.55, '#041222');
      sky.addColorStop(0.8, '#07222c');
      sky.addColorStop(1, '#020910');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Twinkling Arctic Stars
      const stars = Math.floor(80 * q);
      for (let i = 0; i < stars; i++) {
        const sx = hash(i * 11.3) * w;
        const sy = hash(i * 4.7) * h * 0.68;
        const a = 0.25 + 0.7 * Math.abs(Math.sin(t * 1.8 + i));
        ctx.fillStyle = `rgba(230, 245, 255, ${a})`;
        ctx.fillRect(sx, sy, 1.6 * (minD / 400), 1.6 * (minD / 400));
      }

      // Undulating Aurora Curtains
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const curtains = 3;
      const strips = Math.floor(58 * q);
      for (let c = 0; c < curtains; c++) {
        const baseHue = c === 0 ? 152 : c === 1 ? 182 : 275;
        for (let i = 0; i < strips; i++) {
          const frac = i / strips;
          const x = frac * w;
          const wave =
            Math.sin(frac * 5 + t * (0.7 + c * 0.2) + c * 2) * h * 0.07 +
            Math.cos(frac * 9 - t * 0.5) * h * 0.03 +
            (ptr.y - 0.5) * h * 0.08;
          const topY = h * (0.14 + c * 0.07) + wave;
          const streakH = h * (0.26 + 0.08 * Math.sin(frac * 8 + t + c));

          const g = ctx.createLinearGradient(x, topY, x, topY + streakH);
          g.addColorStop(0, 'transparent');
          g.addColorStop(0.3, `hsla(${baseHue + 25}, 95%, 60%, 0.14)`);
          g.addColorStop(0.7, `hsla(${baseHue}, 100%, 55%, 0.28)`);
          g.addColorStop(1, 'transparent');

          ctx.fillStyle = g;
          ctx.fillRect(x, topY, (w / strips) * 1.45, streakH);
        }
      }
      ctx.restore();

      // Mountain Ridge Silhouette & Fjord Reflection
      ctx.fillStyle = '#030811';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78);
      for (let x = 0; x <= w; x += w / 16) {
        const mh = Math.sin(x * 0.012) * h * 0.045 + Math.cos(x * 0.028) * h * 0.025;
        ctx.lineTo(x, h * 0.74 - Math.abs(mh));
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    },

    /* ======================================================================
       #06: ABYSSAL BIOLUMINESCENT JELLYFISH
       ====================================================================== */
    6(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#010613');
      bg.addColorStop(0.5, '#021024');
      bg.addColorStop(1, '#000308');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Floating Bioluminescent Plankton Spores
      const spores = Math.floor(75 * q);
      for (let i = 0; i < spores; i++) {
        const sx = ((hash(i * 9.1) + Math.sin(t * 0.4 + i) * 0.05) % 1 + 1) % 1 * w;
        const sy = ((hash(i * 3.7) - t * 0.03 * (0.5 + hash(i))) % 1 + 1) % 1 * h;
        const r = (1.2 + hash(i * 2.3) * 2.5) * (minD / 400);
        const hue = i % 3 === 0 ? 188 : i % 3 === 1 ? 210 : 300;
        ctx.fillStyle = `hsla(${hue}, 100%, 68%, ${0.3 + 0.5 * Math.sin(t * 2 + i)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, TAU);
        ctx.fill();
      }

      // 3 Translucent Glowing Jellyfish
      for (let j = 0; j < 3; j++) {
        const phase = t * 1.8 + j * 2.1;
        const pulse = Math.sin(phase);
        const jx = w * (j === 0 ? 0.5 : j === 1 ? 0.25 : 0.76) + Math.sin(t * 0.6 + j) * minD * 0.06 + (ptr.x - 0.5) * minD * 0.1;
        const jy = h * (j === 0 ? 0.38 : j === 1 ? 0.56 : 0.28) + Math.cos(t * 0.8 + j) * minD * 0.04;
        const scale = (j === 0 ? 1 : 0.68) * (minD / 400);
        const bellW = (52 - pulse * 7) * scale;
        const bellH = (38 + pulse * 6) * scale;
        const hue = j === 0 ? 190 : j === 1 ? 285 : 172;

        // Flowing Tentacles
        const tentacleCount = 10;
        for (let k = 0; k < tentacleCount; k++) {
          const txOffset = ((k / (tentacleCount - 1)) - 0.5) * bellW * 1.4;
          ctx.strokeStyle = `hsla(${hue + k * 4}, 100%, 65%, 0.42)`;
          ctx.lineWidth = (1.3 + (k % 2) * 0.8) * scale;
          ctx.beginPath();
          ctx.moveTo(jx + txOffset, jy + bellH * 0.2);
          for (let seg = 1; seg <= 8; seg++) {
            const sf = seg / 8;
            const waveX = Math.sin(t * 2.4 - sf * 4 + k + j) * 18 * scale * sf;
            ctx.lineTo(jx + txOffset + waveX, jy + bellH * 0.2 + sf * 135 * scale);
          }
          ctx.stroke();
        }

        // Translucent Glowing Bell Dome
        const bellGrad = ctx.createRadialGradient(jx, jy - bellH * 0.2, bellW * 0.1, jx, jy, bellW * 1.2);
        bellGrad.addColorStop(0, `hsla(${hue + 20}, 100%, 85%, 0.85)`);
        bellGrad.addColorStop(0.5, `hsla(${hue}, 100%, 58%, 0.45)`);
        bellGrad.addColorStop(1, `hsla(${hue - 15}, 100%, 45%, 0.05)`);

        ctx.fillStyle = bellGrad;
        ctx.beginPath();
        ctx.ellipse(jx, jy, bellW, bellH, 0, Math.PI, TAU);
        ctx.bezierCurveTo(jx + bellW * 0.5, jy + bellH * 0.35, jx - bellW * 0.5, jy + bellH * 0.35, jx - bellW, jy);
        ctx.fill();

        ctx.strokeStyle = `hsla(${hue + 15}, 100%, 80%, 0.75)`;
        ctx.lineWidth = 2 * scale;
        ctx.stroke();
      }
      ctx.restore();
    },

    /* ======================================================================
       #07: SACRED ROYAL SRI-YANTRA MANDALA
       ====================================================================== */
    7(ctx, w, h, t, ptr, q) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const minD = Math.min(w, h);

      const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.7);
      bg.addColorStop(0, '#18102c');
      bg.addColorStop(0.5, '#090614');
      bg.addColorStop(1, '#030208');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalCompositeOperation = 'lighter';

      // Harmonic Expanding Light Rings
      for (let r = 0; r < 4; r++) {
        const prog = ((t * 0.25 + r * 0.25) % 1);
        const rad = prog * minD * 0.48;
        ctx.strokeStyle = `rgba(245, 196, 81, ${(1 - prog) * 0.45})`;
        ctx.lineWidth = 2 * (minD / 400);
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, TAU);
        ctx.stroke();
      }

      // Lotus Petal Concentric Rings
      const rings = [
        { rad: minD * 0.41, petals: 16, speed: 0.22, color: 'rgba(245, 196, 81, 0.65)' },
        { rad: minD * 0.31, petals: 12, speed: -0.32, color: 'rgba(0, 240, 255, 0.58)' },
        { rad: minD * 0.22, petals: 8, speed: 0.42, color: 'rgba(255, 220, 130, 0.72)' }
      ];

      rings.forEach((ring) => {
        ctx.save();
        ctx.rotate(t * ring.speed + (ptr.x - 0.5) * 0.6);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1.8 * (minD / 400);
        for (let i = 0; i < ring.petals; i++) {
          const a = (i / ring.petals) * TAU;
          ctx.save();
          ctx.rotate(a);
          ctx.beginPath();
          ctx.moveTo(0, ring.rad * 0.72);
          ctx.quadraticCurveTo(ring.rad * 0.18, ring.rad * 0.9, 0, ring.rad);
          ctx.quadraticCurveTo(-ring.rad * 0.18, ring.rad * 0.9, 0, ring.rad * 0.72);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      });

      // Interlocking 9 Sacred Sri-Yantra Triangles (Shiva & Shakti)
      for (let i = 0; i < 9; i++) {
        ctx.save();
        const dir = i % 2 === 0 ? 1 : -1;
        ctx.rotate(t * 0.18 * dir + i * 0.35);
        const triR = minD * (0.1 + (i / 9) * 0.24);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 208, 92, 0.78)' : 'rgba(0, 240, 255, 0.68)';
        ctx.lineWidth = 2 * (minD / 400);
        ctx.beginPath();
        for (let v = 0; v < 3; v++) {
          const ang = (v * TAU) / 3 - Math.PI / 2 * dir;
          const vx = Math.cos(ang) * triR;
          const vy = Math.sin(ang) * triR;
          if (v === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Bindu Sacred Golden Point
      const binduG = ctx.createRadialGradient(0, 0, 0, 0, 0, minD * 0.08);
      binduG.addColorStop(0, '#ffffff');
      binduG.addColorStop(0.4, '#f5c451');
      binduG.addColorStop(1, 'transparent');
      ctx.fillStyle = binduG;
      ctx.beginPath();
      ctx.arc(0, 0, minD * 0.08, 0, TAU);
      ctx.fill();
      ctx.restore();
    },

    /* ======================================================================
       #08: ZERO-GRAVITY MAGNETIC FERROFLUID
       ====================================================================== */
    8(ctx, w, h, t, ptr, q) {
      const cx = w * (0.5 + (ptr.x - 0.5) * 0.18);
      const cy = h * (0.5 + (ptr.y - 0.5) * 0.18);
      const minD = Math.min(w, h);

      const bg = ctx.createRadialGradient(cx, cy, minD * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      bg.addColorStop(0, '#13192b');
      bg.addColorStop(0.6, '#070912');
      bg.addColorStop(1, '#020306');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Spiky Magnetic Ferrofluid Rose Core
      const baseR = minD * 0.21;
      const spikes = 22;
      ctx.save();
      ctx.translate(cx, cy);

      for (let layer = 2; layer >= 0; layer--) {
        const lScale = 1 + layer * 0.16;
        ctx.beginPath();
        const steps = 180;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * TAU;
          const spikeWave =
            Math.pow(0.5 + 0.5 * Math.sin(a * spikes + t * 2.4 + layer), 3) * minD * 0.085 +
            Math.sin(a * 7 - t * 1.8) * minD * 0.025;
          const r = (baseR + spikeWave) * lScale;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();

        const chrome = ctx.createLinearGradient(-baseR, -baseR, baseR, baseR);
        if (layer === 2) {
          chrome.addColorStop(0, 'rgba(0, 240, 255, 0.32)');
          chrome.addColorStop(1, 'rgba(245, 196, 81, 0.32)');
        } else if (layer === 1) {
          chrome.addColorStop(0, '#2a334d');
          chrome.addColorStop(0.5, '#0d101a');
          chrome.addColorStop(1, '#4b5a80');
        } else {
          chrome.addColorStop(0, '#e8f1ff');
          chrome.addColorStop(0.28, '#202638');
          chrome.addColorStop(0.55, '#07090f');
          chrome.addColorStop(0.82, '#8fa6cb');
          chrome.addColorStop(1, '#f5c451');
        }
        ctx.fillStyle = chrome;
        ctx.fill();

        ctx.strokeStyle = layer === 0 ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 240, 255, 0.45)';
        ctx.lineWidth = 1.6 * (minD / 400);
        ctx.stroke();
      }

      // Orbiting Satellite Chrome Droplets
      const dropCount = Math.floor(14 * q);
      for (let i = 0; i < dropCount; i++) {
        const ang = (i / dropCount) * TAU + t * (0.6 + (i % 3) * 0.25);
        const dist = baseR * (1.55 + 0.35 * Math.sin(t * 2 + i * 1.7));
        const dx = Math.cos(ang) * dist;
        const dy = Math.sin(ang) * dist;
        const dr = (5 + (i % 4) * 3.5) * (minD / 400);

        const dg = ctx.createRadialGradient(dx - dr * 0.3, dy - dr * 0.3, dr * 0.1, dx, dy, dr);
        dg.addColorStop(0, '#ffffff');
        dg.addColorStop(0.4, '#47597a');
        dg.addColorStop(0.85, '#080b12');
        dg.addColorStop(1, '#00f0ff');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    },

    /* ======================================================================
       #09: EMERALD CYBERNETIC MATRIX RAIN 3D
       ====================================================================== */
    9(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      ctx.fillStyle = '#010803';
      ctx.fillRect(0, 0, w, h);

      const glyphs = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&*+<>';
      const cols = Math.floor(24 * q);
      const colW = w / cols;

      ctx.save();
      ctx.textAlign = 'center';

      for (let c = 0; c < cols; c++) {
        const depth = 0.45 + hash(c * 7.1) * 0.85; // 3D depth layer
        const fontSize = Math.max(10, Math.floor(13 * depth * (minD / 380)));
        ctx.font = `800 ${fontSize}px monospace`;

        const speed = (0.28 + hash(c * 3.9) * 0.45) * depth;
        const headY = ((hash(c * 11.3) + t * speed) % 1.35) * h;
        const x = (c + 0.5) * colW + (ptr.x - 0.5) * 28 * (depth - 0.7);
        const trailLen = 14;

        for (let r = 0; r < trailLen; r++) {
          const y = headY - r * fontSize * 1.15;
          if (y < -fontSize || y > h + fontSize) continue;
          const charIdx = Math.floor(hash(c * 19 + r * 31 + Math.floor(t * 8)) * glyphs.length);
          const ch = glyphs[charIdx];
          const frac = 1 - r / trailLen;

          if (r === 0) {
            ctx.fillStyle = `rgba(230, 255, 240, ${0.95 * depth})`;
          } else {
            ctx.fillStyle = `rgba(0, 255, 102, ${frac * 0.78 * depth})`;
          }
          ctx.fillText(ch, x, y);
        }
      }
      ctx.restore();
    },

    /* ======================================================================
       #10: CRIMSON MAGMA TECTONIC CORE
       ====================================================================== */
    10(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      // Dark Volcanic Obsidian Base
      ctx.fillStyle = '#090302';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Surging Molten Lava Rivers (Multi-pass glow + white-hot core)
      const veins = 7;
      for (let v = 0; v < veins; v++) {
        const frac = (v + 0.5) / veins;
        const baseX = frac * w;
        const passes = [
          { width: 22, color: 'rgba(180, 15, 0, 0.28)' },
          { width: 10, color: 'rgba(255, 85, 0, 0.55)' },
          { width: 3.5, color: 'rgba(255, 230, 110, 0.9)' }
        ];

        passes.forEach((p) => {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.width * (minD / 400);
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (let y = 0; y <= h; y += h / 24) {
            const ny = y / h;
            const offset =
              Math.sin(ny * 6 + t * 0.9 + v * 1.7) * minD * 0.08 +
              Math.cos(ny * 13 - t * 1.4 + v) * minD * 0.03 +
              (ptr.x - 0.5) * minD * 0.06;
            const x = baseX + offset;
            if (y === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
      }

      // Rising Incandescent Volcanic Embers
      const embers = Math.floor(85 * q);
      for (let i = 0; i < embers; i++) {
        const prog = ((hash(i * 5.3) - t * (0.08 + hash(i) * 0.12)) % 1 + 1) % 1;
        const ex = (hash(i * 13.1) + Math.sin(prog * 8 + i) * 0.06) * w;
        const ey = prog * h;
        const er = (1.4 + hash(i * 2.9) * 3.2) * (minD / 400);
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 190, 60, ${1 - prog * 0.7})` : `rgba(255, 65, 10, ${1 - prog * 0.7})`;
        ctx.beginPath();
        ctx.arc(ex, ey, er, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    },

    /* ======================================================================
       #11: DIAMOND PRISM RAINBOW CAUSTICS
       ====================================================================== */
    11(ctx, w, h, t, ptr, q) {
      const cx = w * (0.5 + (ptr.x - 0.5) * 0.12);
      const cy = h * (0.48 + (ptr.y - 0.5) * 0.12);
      const minD = Math.min(w, h);

      ctx.fillStyle = '#05060b';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Refracted Spectral Rainbow Caustic Ribbons
      const rays = Math.floor(14 * q);
      for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * TAU + t * 0.25;
        const hue = (i * (360 / rays) + t * 40) % 360;
        const len = Math.max(w, h) * 0.75;

        const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
        g.addColorStop(0, `hsla(${hue}, 100%, 75%, 0.42)`);
        g.addColorStop(0.5, `hsla(${(hue + 40) % 360}, 100%, 60%, 0.16)`);
        g.addColorStop(1, 'transparent');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle - 0.14) * len, cy + Math.sin(angle - 0.14) * len);
        ctx.lineTo(cx + Math.cos(angle + 0.14) * len, cy + Math.sin(angle + 0.14) * len);
        ctx.closePath();
        ctx.fill();
      }

      // Rotating Faceted Diamond Crystal Lattice
      ctx.translate(cx, cy);
      for (let ring = 1; ring <= 3; ring++) {
        ctx.save();
        ctx.rotate(t * 0.35 * (ring % 2 === 0 ? -1 : 1));
        const r = minD * 0.09 * ring;
        const sides = 8;
        ctx.strokeStyle = `hsla(${(t * 60 + ring * 90) % 360}, 100%, 82%, ${0.85 - ring * 0.18})`;
        ctx.lineWidth = 2 * (minD / 400);
        ctx.beginPath();
        for (let s = 0; s <= sides; s++) {
          const a = (s / sides) * TAU;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
          ctx.lineTo(0, 0);
          ctx.moveTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },

    /* ======================================================================
       #12: QUANTUM PLASMA ARC REACTOR
       ====================================================================== */
    12(ctx, w, h, t, ptr, q) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const minD = Math.min(w, h);
      const outerR = minD * 0.37;

      ctx.fillStyle = '#03040c';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Outer Containment Ring & Coils
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
      ctx.lineWidth = 8 * (minD / 400);
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, TAU);
      ctx.stroke();

      const coils = 12;
      for (let i = 0; i < coils; i++) {
        const a = (i / coils) * TAU + t * 0.2;
        ctx.strokeStyle = 'rgba(155, 90, 255, 0.75)';
        ctx.lineWidth = 12 * (minD / 400);
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, a, a + 0.22);
        ctx.stroke();
      }

      // High-Voltage Branching Plasma Arcs from Core to Outer Ring
      const arcCount = Math.floor(14 * q);
      for (let i = 0; i < arcCount; i++) {
        const targetAngle = (i / arcCount) * TAU + Math.sin(t * 2.5 + i) * 0.35;
        const isCyan = i % 2 === 0;
        ctx.strokeStyle = isCyan ? 'rgba(0, 240, 255, 0.85)' : 'rgba(185, 95, 255, 0.85)';
        ctx.lineWidth = (1.6 + (i % 3) * 0.8) * (minD / 400);
        ctx.beginPath();
        ctx.moveTo(cx, cy);

        const segments = 9;
        for (let s = 1; s <= segments; s++) {
          const sf = s / segments;
          const r = sf * outerR;
          const jitter = s < segments ? (Math.sin(t * 18 + i * 7 + s * 13) * 0.18) : 0;
          const px = cx + Math.cos(targetAngle + jitter) * r;
          const py = cy + Math.sin(targetAngle + jitter) * r;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Glowing Quantum Core
      const coreG = ctx.createRadialGradient(cx, cy, 0, cx, cy, outerR * 0.38);
      coreG.addColorStop(0, '#ffffff');
      coreG.addColorStop(0.4, '#00f0ff');
      coreG.addColorStop(0.75, '#7b2cbf');
      coreG.addColorStop(1, 'transparent');
      ctx.fillStyle = coreG;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 0.38, 0, TAU);
      ctx.fill();
      ctx.restore();
    },

    /* ======================================================================
       #13: SYNTHWAVE 1984 RETRO HORIZON
       ====================================================================== */
    13(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      const horizonY = h * 0.56;

      // Retro Twilight Sky
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, '#070214');
      sky.addColorStop(0.55, '#24083b');
      sky.addColorStop(1, '#ff007f');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizonY);

      // Segmented Outrun Sunset
      const sunR = minD * 0.25;
      const sunX = w * (0.5 + (ptr.x - 0.5) * 0.08);
      const sunY = horizonY - sunR * 0.35;
      const sunG = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
      sunG.addColorStop(0, '#ffee55');
      sunG.addColorStop(0.5, '#ff5500');
      sunG.addColorStop(1, '#ff0066');

      ctx.save();
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, TAU);
      ctx.fill();

      // Horizontal Scanline Cutouts across the Sun
      ctx.fillStyle = '#200733';
      for (let s = 0; s < 7; s++) {
        const sy = sunY + (s / 7) * sunR;
        const sh = (1.5 + s * 1.4) * (minD / 400);
        ctx.fillRect(sunX - sunR * 1.1, sy, sunR * 2.2, sh);
      }
      ctx.restore();

      // Ground Void below Horizon
      ctx.fillStyle = '#080212';
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Scrolling 3D Perspective Neon Grid
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, w, h - horizonY);
      ctx.clip();

      ctx.strokeStyle = 'rgba(0, 240, 255, 0.72)';
      ctx.lineWidth = 1.6 * (minD / 400);

      // Perspective Radial Lines
      const vLines = 16;
      for (let i = -vLines; i <= vLines; i++) {
        ctx.beginPath();
        ctx.moveTo(sunX + i * (w * 0.025), horizonY);
        ctx.lineTo(sunX + i * (w * 0.28), h);
        ctx.stroke();
      }

      // Scrolling Horizontal Depth Lines
      const hLines = 14;
      const scroll = (t * 0.75) % 1;
      for (let i = 0; i < hLines; i++) {
        const f = Math.pow((i + scroll) / hLines, 2.3);
        const y = horizonY + f * (h - horizonY);
        ctx.strokeStyle = `rgba(255, 0, 128, ${0.25 + f * 0.75})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();
    },

    /* ======================================================================
       #14: GOLDEN PHOENIX FIRE ASCENT
       ====================================================================== */
    14(ctx, w, h, t, ptr, q) {
      const cx = w * (0.5 + (ptr.x - 0.5) * 0.12);
      const minD = Math.min(w, h);

      const bg = ctx.createRadialGradient(cx, h * 0.75, 10, cx, h * 0.5, Math.max(w, h) * 0.85);
      bg.addColorStop(0, '#2a0800');
      bg.addColorStop(0.55, '#0c0302');
      bg.addColorStop(1, '#020101');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Swirling Dual-Wing Fire Feather Streams
      const particles = Math.floor(150 * q);
      for (let i = 0; i < particles; i++) {
        const wing = i % 2 === 0 ? 1 : -1;
        const prog = ((hash(i * 3.7) + t * (0.22 + hash(i) * 0.18)) % 1);
        const y = h * (0.92 - prog * 0.84);
        const wingSpread = Math.sin(prog * Math.PI) * minD * 0.38 * wing;
        const swirl = Math.cos(prog * 10 - t * 3 + i) * minD * 0.05;
        const x = cx + wingSpread + swirl;
        const r = (2.5 + (1 - prog) * 8) * (minD / 400);
        const hue = 12 + (1 - prog) * 38;

        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
        g.addColorStop(0, `hsla(${hue + 15}, 100%, 80%, ${0.85 * (1 - prog * 0.6)})`);
        g.addColorStop(0.5, `hsla(${hue}, 100%, 55%, ${0.45 * (1 - prog * 0.6)})`);
        g.addColorStop(1, 'transparent');

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.2, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    },

    /* ======================================================================
       #15: IRIDESCENT HOLOGRAPHIC LIQUID FOIL
       ====================================================================== */
    15(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      ctx.fillStyle = '#070612';
      ctx.fillRect(0, 0, w, h);

      const bands = Math.floor(22 * q);
      for (let i = 0; i < bands; i++) {
        const frac = i / bands;
        const yCenter = frac * h;
        const hue1 = (frac * 260 + t * 45) % 360;
        const hue2 = (hue1 + 75) % 360;

        const grad = ctx.createLinearGradient(0, yCenter - minD * 0.15, w, yCenter + minD * 0.15);
        grad.addColorStop(0, `hsla(${hue1}, 95%, 62%, 0.45)`);
        grad.addColorStop(0.5, `hsla(${hue2}, 100%, 78%, 0.65)`);
        grad.addColorStop(1, `hsla(${(hue2 + 65) % 360}, 95%, 60%, 0.45)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        const step = Math.max(18, Math.floor(w / 24));
        for (let x = -step; x <= w + step; x += step) {
          const nx = x / w;
          const wave =
            Math.sin(nx * 5 + t * 1.2 + i * 0.45) * minD * 0.08 +
            Math.cos(nx * 8 - t * 0.9 + ptr.x * 4) * minD * 0.04;
          const y = yCenter + wave;
          if (x === -step) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(w + step, yCenter + minD * 0.25);
        ctx.lineTo(-step, yCenter + minD * 0.25);
        ctx.closePath();
        ctx.fill();
      }
    },

    /* ======================================================================
       #16: GALACTIC MILKY WAY HYPER-DRIVE
       ====================================================================== */
    16(ctx, w, h, t, ptr, q) {
      const cx = w * (0.5 + (ptr.x - 0.5) * 0.22);
      const cy = h * (0.5 + (ptr.y - 0.5) * 0.22);
      const minD = Math.min(w, h);
      const maxR = Math.hypot(w, h) * 0.75;

      ctx.fillStyle = '#02030a';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const stars = Math.floor(140 * q);
      for (let i = 0; i < stars; i++) {
        const angle = hash(i * 9.7) * TAU;
        const z = ((hash(i * 3.1) + t * (0.45 + hash(i) * 0.45)) % 1);
        const r1 = Math.pow(z, 2.2) * maxR;
        const r2 = Math.pow(Math.min(1, z + 0.09), 2.2) * maxR;

        const x1 = cx + Math.cos(angle) * r1;
        const y1 = cy + Math.sin(angle) * r1;
        const x2 = cx + Math.cos(angle) * r2;
        const y2 = cy + Math.sin(angle) * r2;

        const hue = i % 3 === 0 ? 190 : i % 3 === 1 ? 320 : 45;
        ctx.strokeStyle = `hsla(${hue}, 100%, 75%, ${0.15 + z * 0.85})`;
        ctx.lineWidth = (1 + z * 2.8) * (minD / 400);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    },

    /* ======================================================================
       #17: ZEN KOI POND & LOTUS RIPPLES
       ====================================================================== */
    17(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      const pond = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      pond.addColorStop(0, '#072922');
      pond.addColorStop(0.6, '#031512');
      pond.addColorStop(1, '#010807');
      ctx.fillStyle = pond;
      ctx.fillRect(0, 0, w, h);

      // 2 Swimming Procedural Koi Fish (Gold & Platinum)
      for (let f = 0; f < 2; f++) {
        const orbitR = minD * (0.23 + f * 0.08);
        const dir = f === 0 ? 1 : -1;
        const baseA = t * 0.65 * dir + f * Math.PI;
        const segments = 14;

        for (let s = segments; s >= 0; s--) {
          const sf = s / segments;
          const lagA = baseA - sf * 0.42 * dir;
          const wag = Math.sin(t * 6 - sf * 5 + f) * minD * 0.018 * sf;
          const fx = w * 0.5 + Math.cos(lagA) * (orbitR + wag);
          const fy = h * 0.5 + Math.sin(lagA) * (orbitR + wag);
          const size = Math.sin((1 - sf * 0.85) * Math.PI * 0.85) * 14 * (minD / 400);

          ctx.fillStyle = f === 0
            ? (s % 4 === 0 ? '#fff3d6' : '#ff6a00')
            : (s === 2 ? '#ff2a00' : '#f4f8ff');
          ctx.beginPath();
          ctx.arc(fx, fy, Math.max(2, size), 0, TAU);
          ctx.fill();
        }
      }

      // Concentric Water Ripples (Ambient + Touch Ripples)
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const prog = ((t * 0.35 + i * 0.2) % 1);
        const rx = w * (0.25 + hash(i * 5) * 0.5);
        const ry = h * (0.25 + hash(i * 9) * 0.5);
        ctx.strokeStyle = `rgba(140, 255, 225, ${(1 - prog) * 0.35})`;
        ctx.lineWidth = 1.6 * (minD / 400);
        ctx.beginPath();
        ctx.arc(rx, ry, prog * minD * 0.28, 0, TAU);
        ctx.stroke();
      }
      ptr.ripples.forEach((rip) => {
        const p = rip.age / 2.4;
        ctx.strokeStyle = `rgba(245, 196, 81, ${(1 - p) * 0.65})`;
        ctx.lineWidth = 2.2 * (minD / 400);
        ctx.beginPath();
        ctx.arc(rip.x * w, rip.y * h, p * minD * 0.38, 0, TAU);
        ctx.stroke();
      });
      ctx.restore();
    },

    /* ======================================================================
       #18: MECHANICAL TOURBILLON LUXURY GEARS
       ====================================================================== */
    18(ctx, w, h, t, ptr, q) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const minD = Math.min(w, h);

      ctx.fillStyle = '#08090e';
      ctx.fillRect(0, 0, w, h);

      const gears = [
        { x: 0, y: 0, r: minD * 0.26, teeth: 24, speed: 0.35, color: '#f5c451' },
        { x: -minD * 0.22, y: -minD * 0.24, r: minD * 0.15, teeth: 14, speed: -0.6, color: '#c4cad8' },
        { x: minD * 0.22, y: minD * 0.24, r: minD * 0.16, teeth: 16, speed: -0.52, color: '#e6a17e' },
        { x: minD * 0.2, y: -minD * 0.2, r: minD * 0.12, teeth: 12, speed: 0.7, color: '#f5c451' }
      ];

      gears.forEach((g) => {
        ctx.save();
        ctx.translate(cx + g.x, cy + g.y);
        ctx.rotate(t * g.speed);
        ctx.strokeStyle = g.color;
        ctx.lineWidth = 3 * (minD / 400);

        // Gear Teeth
        const toothDepth = 7 * (minD / 400);
        ctx.beginPath();
        for (let i = 0; i < g.teeth; i++) {
          const a1 = (i / g.teeth) * TAU;
          const a2 = ((i + 0.5) / g.teeth) * TAU;
          ctx.lineTo(Math.cos(a1) * (g.r + toothDepth), Math.sin(a1) * (g.r + toothDepth));
          ctx.lineTo(Math.cos(a2) * g.r, Math.sin(a2) * g.r);
        }
        ctx.closePath();
        ctx.stroke();

        // Inner Rim & Spokes
        ctx.beginPath();
        ctx.arc(0, 0, g.r * 0.78, 0, TAU);
        ctx.stroke();

        for (let s = 0; s < 5; s++) {
          const sa = (s / 5) * TAU;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(sa) * g.r * 0.78, Math.sin(sa) * g.r * 0.78);
          ctx.stroke();
        }

        // Ruby Jewel Bearing
        ctx.fillStyle = '#ff1744';
        ctx.beginPath();
        ctx.arc(0, 0, g.r * 0.12, 0, TAU);
        ctx.fill();
        ctx.restore();
      });
    },

    /* ======================================================================
       #19: THUNDERSTORM SUPERCELL LIGHTNING
       ====================================================================== */
    19(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      const flash = Math.pow(Math.max(0, Math.sin(t * 2.7) * Math.cos(t * 6.3)), 6);

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, `rgb(${6 + flash * 80}, ${10 + flash * 100}, ${24 + flash * 140})`);
      sky.addColorStop(1, '#02040a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Branching Lightning Bolts
      for (let b = 0; b < 2; b++) {
        const boltSeed = Math.floor(t * 2.2) + b * 17;
        const boltAlpha = 0.35 + flash * 0.65;
        let lx = w * (0.25 + hash(boltSeed) * 0.5);
        let ly = 0;

        ctx.strokeStyle = `rgba(210, 240, 255, ${boltAlpha})`;
        ctx.lineWidth = (2.4 - b * 0.6) * (minD / 400);
        ctx.beginPath();
        ctx.moveTo(lx, ly);

        const steps = 14;
        for (let s = 1; s <= steps; s++) {
          lx += (hash(boltSeed + s * 11.3) - 0.5) * minD * 0.16;
          ly = (s / steps) * h * 0.88;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
      }
      ctx.restore();
    },

    /* ======================================================================
       #20: NEON DNA HELIX BIO-CORE
       ====================================================================== */
    20(ctx, w, h, t, ptr, q) {
      const cx = w * 0.5;
      const minD = Math.min(w, h);

      ctx.fillStyle = '#030510';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const pairs = Math.floor(22 * q);
      const amp = minD * 0.24;

      for (let i = 0; i < pairs; i++) {
        const frac = (i + 0.5) / pairs;
        const y = frac * h;
        const phase = frac * Math.PI * 3.5 + t * 2.1 + (ptr.x - 0.5) * 2;

        const x1 = cx + Math.sin(phase) * amp;
        const z1 = Math.cos(phase);
        const x2 = cx + Math.sin(phase + Math.PI) * amp;
        const z2 = Math.cos(phase + Math.PI);

        // Base-pair connecting laser rung
        ctx.strokeStyle = 'rgba(160, 210, 255, 0.35)';
        ctx.lineWidth = 1.8 * (minD / 400);
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();

        // Strand A (Cyan) & Strand B (Ruby)
        const r1 = (4.5 + (z1 + 1) * 2.5) * (minD / 400);
        const r2 = (4.5 + (z2 + 1) * 2.5) * (minD / 400);

        ctx.fillStyle = `rgba(0, 240, 255, ${0.45 + (z1 + 1) * 0.27})`;
        ctx.beginPath();
        ctx.arc(x1, y, r1, 0, TAU);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 30, 110, ${0.45 + (z2 + 1) * 0.27})`;
        ctx.beginPath();
        ctx.arc(x2, y, r2, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    },

    /* ======================================================================
       #21: SOLAR FLARE CORONAL MASS EJECTION
       ====================================================================== */
    21(ctx, w, h, t, ptr, q) {
      const cx = w * 0.5;
      const cy = h * 0.52;
      const minD = Math.min(w, h);
      const sunR = minD * 0.24;

      ctx.fillStyle = '#050100';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Erupting Magnetic Plasma Loops
      const loops = 10;
      for (let i = 0; i < loops; i++) {
        const a = (i / loops) * TAU + t * 0.25;
        const loopH = sunR * (0.45 + 0.35 * Math.sin(t * 2 + i * 1.9));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.strokeStyle = 'rgba(255, 120, 20, 0.55)';
        ctx.lineWidth = 3.2 * (minD / 400);
        ctx.beginPath();
        ctx.moveTo(0, -sunR * 0.92);
        ctx.quadraticCurveTo(sunR * 0.35, -sunR - loopH, 0, -sunR * 0.92);
        ctx.stroke();
        ctx.restore();
      }

      // Blazing Photosphere & Corona
      const corona = ctx.createRadialGradient(cx, cy, sunR * 0.2, cx, cy, sunR * 2.1);
      corona.addColorStop(0, '#ffffff');
      corona.addColorStop(0.32, '#ffdd44');
      corona.addColorStop(0.55, '#ff4d00');
      corona.addColorStop(1, 'transparent');

      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(cx, cy, sunR * 2.1, 0, TAU);
      ctx.fill();
      ctx.restore();
    },

    /* ======================================================================
       #22: CRYSTAL FROST & ICE FIREFLIES
       ====================================================================== */
    22(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#020816');
      bg.addColorStop(0.5, '#071a38');
      bg.addColorStop(1, '#020b18');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 6-Fold Fractal Ice Crystals
      const crystals = Math.floor(14 * q);
      for (let i = 0; i < crystals; i++) {
        const cx = hash(i * 9.1) * w;
        const cy = ((hash(i * 4.3) + t * 0.04 * (0.4 + hash(i))) % 1) * h;
        const cr = (14 + hash(i * 7.7) * 24) * (minD / 400);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.35 + i);
        ctx.strokeStyle = 'rgba(170, 235, 255, 0.55)';
        ctx.lineWidth = 1.4 * (minD / 400);
        for (let b = 0; b < 6; b++) {
          ctx.rotate(TAU / 6);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, cr);
          ctx.moveTo(0, cr * 0.55);
          ctx.lineTo(cr * 0.25, cr * 0.78);
          ctx.moveTo(0, cr * 0.55);
          ctx.lineTo(-cr * 0.25, cr * 0.78);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Drifting Warm Golden Fireflies
      const flies = Math.floor(38 * q);
      for (let i = 0; i < flies; i++) {
        const fx = (hash(i * 15.3) + Math.sin(t * 0.8 + i) * 0.08) * w;
        const fy = (hash(i * 6.9) + Math.cos(t * 0.6 + i * 2) * 0.08) * h;
        const r = (4 + 3 * Math.sin(t * 3 + i)) * (minD / 400);
        const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, r * 2.5);
        fg.addColorStop(0, 'rgba(255, 240, 150, 0.95)');
        fg.addColorStop(0.5, 'rgba(245, 180, 40, 0.45)');
        fg.addColorStop(1, 'transparent');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fx, fy, r * 2.5, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    },

    /* ======================================================================
       #23: SONIC RGB EQUALIZER SPECTRUM WAVE
       ====================================================================== */
    23(ctx, w, h, t, ptr, q) {
      const cy = h * 0.52;
      const minD = Math.min(w, h);

      ctx.fillStyle = '#04030a';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const bars = 48;
      const barW = (w * 0.86) / bars;
      const startX = w * 0.07;

      for (let i = 0; i < bars; i++) {
        const frac = i / bars;
        const energy =
          Math.abs(Math.sin(frac * 6 + t * 3.2)) * 0.55 +
          Math.abs(Math.cos(frac * 15 - t * 4.8)) * 0.45;
        const bh = (0.04 + energy * 0.32) * h;
        const x = startX + i * barW;
        const hue = (frac * 300 + t * 50) % 360;

        // Upper Main Frequency Bar
        ctx.fillStyle = `hsla(${hue}, 100%, 60%, 0.88)`;
        ctx.fillRect(x, cy - bh, barW * 0.72, bh);

        // Mirrored Floor Reflection Bar
        ctx.fillStyle = `hsla(${hue}, 100%, 50%, 0.28)`;
        ctx.fillRect(x, cy + 4, barW * 0.72, bh * 0.55);
      }
      ctx.restore();
    },

    /* ======================================================================
       #24: OBSIDIAN & ROSE-GOLD MARBLE WAVES
       ====================================================================== */
    24(ctx, w, h, t, ptr, q) {
      const minD = Math.min(w, h);
      ctx.fillStyle = '#060508';
      ctx.fillRect(0, 0, w, h);

      const veins = Math.floor(20 * q);
      for (let i = 0; i < veins; i++) {
        const frac = i / veins;
        const yBase = frac * h;
        const isPearl = i % 3 === 0;

        ctx.strokeStyle = isPearl
          ? 'rgba(255, 240, 232, 0.45)'
          : 'rgba(244, 172, 152, 0.55)';
        ctx.lineWidth = (2.5 + (i % 4) * 2.5) * (minD / 400);
        ctx.beginPath();

        for (let x = 0; x <= w; x += Math.max(16, w / 28)) {
          const nx = x / w;
          const y =
            yBase +
            Math.sin(nx * 4.5 + t * 0.8 + i) * minD * 0.08 +
            Math.cos(nx * 9 - t * 0.6 + i * 0.5) * minD * 0.035;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },

    /* ======================================================================
       #25: ASTRAL CHAKRA ENERGY PORTAL
       ====================================================================== */
    25(ctx, w, h, t, ptr, q) {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const minD = Math.min(w, h);

      ctx.fillStyle = '#03020a';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalCompositeOperation = 'lighter';

      const chakraHues = [0, 28, 52, 140, 192, 245, 285];
      chakraHues.forEach((hue, idx) => {
        const r = minD * (0.08 + idx * 0.055);
        const dir = idx % 2 === 0 ? 1 : -1;
        ctx.save();
        ctx.rotate(t * (0.35 + idx * 0.06) * dir);

        ctx.strokeStyle = `hsla(${hue}, 100%, 62%, 0.78)`;
        ctx.lineWidth = 3 * (minD / 400);
        ctx.beginPath();
        for (let p = 0; p <= 24; p++) {
          const a = (p / 24) * TAU;
          const wave = Math.sin(a * (6 + idx)) * minD * 0.014;
          const px = Math.cos(a) * (r + wave);
          const py = Math.sin(a) * (r + wave);
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    }
  };

  function renderWallpaper(id, ctx, w, h, t, ptr, quality) {
    const fn = ENGINES[id] || ENGINES[1];
    fn(ctx, w, h, t, ptr, quality);
  }

  /* ------------------------------------------------------------------------
     5. INITIALIZE ALL 25 PREVIEW CANVASES & INTERSECTION OBSERVER
     ------------------------------------------------------------------------ */
  function resizePreviewCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
  }

  function initPreviewGrid() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = Number(entry.target.dataset.engine);
          if (entry.isIntersecting) {
            visibleCanvases.add(id);
            resizePreviewCanvas(entry.target);
          } else {
            visibleCanvases.delete(id);
          }
        });
      },
      { rootMargin: '180px 0px' }
    );

    dom.previewCanvases.forEach((canvas) => {
      const id = Number(canvas.dataset.engine);
      const ctx = canvas.getContext('2d', { alpha: false });
      const ptr = defaultPointer();
      attachPointerEvents(canvas, ptr);
      resizePreviewCanvas(canvas);
      canvasInstances.set(id, { canvas, ctx, ptr });
      observer.observe(canvas);
    });

    attachPointerEvents(dom.fsCanvas, fsPointer);
  }

  /* ------------------------------------------------------------------------
     6. MASTER 60FPS ANIMATION LOOP & TELEMETRY
     ------------------------------------------------------------------------ */
  function animate(now) {
    const dt = Math.min(0.05, (now - state.lastFrameTime) / 1000);
    state.lastFrameTime = now;
    state.masterTime += dt * state.speedMultiplier;

    // FPS Telemetry
    state.fpsFrames++;
    if (now - state.fpsLastCheck >= 500) {
      state.currentFps = Math.min(60, Math.round((state.fpsFrames * 1000) / (now - state.fpsLastCheck)));
      dom.fpsCounter.textContent = `${state.currentFps} FPS`;
      state.fpsFrames = 0;
      state.fpsLastCheck = now;
    }

    // If Fullscreen Modal is open, render Fullscreen Canvas at max sharpness
    if (state.fullscreenId !== null) {
      stepPointer(fsPointer, dt);
      const fsCtx = dom.fsCanvas.getContext('2d', { alpha: false });
      renderWallpaper(
        state.fullscreenId,
        fsCtx,
        dom.fsCanvas.width,
        dom.fsCanvas.height,
        state.masterTime,
        fsPointer,
        state.qualityTier
      );
    } else {
      // Render all visible preview cards
      visibleCanvases.forEach((id) => {
        const inst = canvasInstances.get(id);
        if (!inst) return;
        stepPointer(inst.ptr, dt);
        renderWallpaper(
          id,
          inst.ctx,
          inst.canvas.width,
          inst.canvas.height,
          state.masterTime,
          inst.ptr,
          state.qualityTier
        );
      });
    }

    requestAnimationFrame(animate);
  }

  /* ------------------------------------------------------------------------
     7. FULLSCREEN EDGE-TO-EDGE PREVIEW MODAL & LOCK SCREEN MOCKUP
     ------------------------------------------------------------------------ */
  function updateLockScreenClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    dom.mockupTime.textContent = `${hh}:${mm}`;
    dom.mockupDate.textContent = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });
  }

  function resizeFullscreenCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dom.fsCanvas.width = Math.round(window.innerWidth * dpr);
    dom.fsCanvas.height = Math.round(window.innerHeight * dpr);
  }

  function openFullscreen(id) {
    const meta = WALLPAPERS.find((w) => w.id === Number(id)) || WALLPAPERS[0];
    state.fullscreenId = meta.id;
    dom.fsNum.textContent = meta.num;
    dom.fsTitle.textContent = meta.title;
    resizeFullscreenCanvas();
    updateLockScreenClock();
    dom.fsModal.classList.add('active');
    dom.fsModal.setAttribute('aria-hidden', 'false');
  }

  function closeFullscreen() {
    state.fullscreenId = null;
    dom.fsModal.classList.remove('active');
    dom.fsModal.setAttribute('aria-hidden', 'true');
  }

  /* ------------------------------------------------------------------------
     8. ZERO-CROP DIRECT-TO-GALLERY VIDEO & 4K PNG EXPORT ENGINE
     ------------------------------------------------------------------------ */
  let toastTimeout = null;
  function showGalleryToast(msg) {
    dom.galleryToastText.textContent = msg;
    dom.galleryToast.classList.remove('hidden');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      dom.galleryToast.classList.add('hidden');
    }, 4200);
  }

  function triggerFileDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function sanitizeName(str) {
    return str.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  }

  // INSTANT 4K ULTRA-HD (.PNG) ZERO-CROP DOWNLOAD
  function export4KPng(id) {
    const meta = WALLPAPERS.find((w) => w.id === Number(id)) || WALLPAPERS[0];
    const expW = state.aspectWidth;
    const expH = state.aspectHeight;

    dom.exportCanvas.width = expW;
    dom.exportCanvas.height = expH;
    const expCtx = dom.exportCanvas.getContext('2d', { alpha: false });

    // Render crisp high-tier frame with zero UI buttons or cropping
    renderWallpaper(meta.id, expCtx, expW, expH, state.masterTime, defaultPointer(), 1.7);

    dom.exportCanvas.toBlob((blob) => {
      if (!blob) return;
      const filename = `AETHER-4K_${String(meta.id).padStart(2, '0')}_${sanitizeName(meta.title)}_${expW}x${expH}_4K.png`;
      triggerFileDownload(blob, filename);
      showGalleryToast(`Saved ${expW}×${expH} 4K PNG directly to your Gallery!`);
    }, 'image/png');
  }

  // 60FPS LIVE VIDEO LOOP (5-SECOND 12 MBPS ZERO-CROP) DOWNLOAD
  function getSupportedMimeType() {
    const candidates = [
      { mime: 'video/mp4;codecs=avc1', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' }
    ];
    if (typeof MediaRecorder === 'undefined') return null;
    for (const c of candidates) {
      if (!MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(c.mime)) {
        return c;
      }
    }
    return { mime: '', ext: 'webm' };
  }

  function updateExportProgressRing(percent) {
    const p = clamp(percent, 0, 100);
    dom.exportPercent.textContent = `${Math.round(p)}%`;
    const offset = RING_CIRCUMFERENCE - (p / 100) * RING_CIRCUMFERENCE;
    dom.progressRingFill.style.strokeDashoffset = String(offset);
  }

  function exportLiveVideo(id) {
    if (state.isExporting) return;
    const meta = WALLPAPERS.find((w) => w.id === Number(id)) || WALLPAPERS[0];
    const expW = state.aspectWidth;
    const expH = state.aspectHeight;

    if (!dom.exportCanvas.captureStream || typeof MediaRecorder === 'undefined') {
      export4KPng(id);
      return;
    }

    state.isExporting = true;
    state.cancelExportRequested = false;

    dom.exportCanvas.width = expW;
    dom.exportCanvas.height = expH;
    const expCtx = dom.exportCanvas.getContext('2d', { alpha: false });

    dom.exportTitle.textContent = `Recording ${meta.num} // ${meta.title}`;
    dom.exportSubtitle.textContent = `${expW}×${expH} Native Fullscreen • 60FPS Loop • 0% UI Crop`;
    updateExportProgressRing(0);
    dom.exportModal.classList.remove('hidden');
    dom.exportModal.setAttribute('aria-hidden', 'false');

    const format = getSupportedMimeType();
    const stream = dom.exportCanvas.captureStream(60);
    const options = { videoBitsPerSecond: 12000000 };
    if (format && format.mime) options.mimeType = format.mime;

    let recorder;
    try {
      recorder = new MediaRecorder(stream, options);
    } catch (err) {
      recorder = new MediaRecorder(stream);
    }

    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      stream.getTracks().forEach((trk) => trk.stop());
      dom.exportModal.classList.add('hidden');
      dom.exportModal.setAttribute('aria-hidden', 'true');
      state.isExporting = false;

      if (state.cancelExportRequested || chunks.length === 0) return;

      const ext = format ? format.ext : 'webm';
      const blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
      const filename = `AETHER-4K_${String(meta.id).padStart(2, '0')}_${sanitizeName(meta.title)}_${expW}x${expH}_60FPS.${ext}`;
      triggerFileDownload(blob, filename);
      showGalleryToast(`Saved 60FPS Live Wallpaper Video (${expW}×${expH}) to Gallery!`);
    };

    const durationMs = 5000;
    const startRecTime = performance.now();
    let simTime = state.masterTime;

    recorder.start(100);

    function stepExportFrame(now) {
      if (state.cancelExportRequested) {
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }

      const elapsed = now - startRecTime;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      updateExportProgressRing(pct);

      simTime += (1 / 60) * state.speedMultiplier;
      renderWallpaper(meta.id, expCtx, expW, expH, simTime, defaultPointer(), 1.5);

      if (elapsed < durationMs) {
        requestAnimationFrame(stepExportFrame);
      } else {
        updateExportProgressRing(100);
        if (recorder.state !== 'inactive') recorder.stop();
      }
    }

    requestAnimationFrame(stepExportFrame);
  }

  /* ------------------------------------------------------------------------
     9. UI EVENT LISTENERS & STUDIO CONTROLS
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Aspect Ratio Selector
    dom.aspectSelect.addEventListener('change', (e) => {
      const [wStr, hStr] = e.target.value.split('x');
      state.aspectWidth = Number(wStr) || 1080;
      state.aspectHeight = Number(hStr) || 2400;
      const label = state.aspectHeight === 2400 ? '1080×2400 4K' : '1080×1920 HD';
      dom.resTags.forEach((tag) => {
        tag.textContent = label;
      });
    });

    // Motion Speed Multiplier
    dom.speedRange.addEventListener('input', (e) => {
      state.speedMultiplier = parseFloat(e.target.value) || 1.0;
      dom.speedValue.textContent = `${state.speedMultiplier.toFixed(1)}x`;
    });

    // Particle & Bloom Quality Tier
    dom.qualitySelect.addEventListener('change', (e) => {
      state.qualityTier = parseFloat(e.target.value) || 1.35;
    });

    // Category Filter Bar
    dom.filterChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        dom.filterChips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        const filter = chip.dataset.filter;
        state.activeFilter = filter;

        dom.cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('hidden', !match);
        });
      });
    });

    // Delegated Card Actions (Full Preview, Save Live Video, Save 4K PNG)
    document.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        const action = actionBtn.dataset.action;
        const id = Number(actionBtn.dataset.id);
        if (action === 'preview') openFullscreen(id);
        else if (action === 'record-video') exportLiveVideo(id);
        else if (action === 'save-png') export4KPng(id);
        return;
      }

      // Double-tap / click on preview canvas opens fullscreen preview
      const canvasEl = e.target.closest('.preview-canvas');
      if (canvasEl && e.detail === 2) {
        openFullscreen(Number(canvasEl.dataset.engine));
      }
    });

    // Fullscreen Modal Controls
    dom.fsCloseBtn.addEventListener('click', closeFullscreen);

    dom.fsPrevBtn.addEventListener('click', () => {
      if (state.fullscreenId === null) return;
      const prevId = state.fullscreenId <= 1 ? 25 : state.fullscreenId - 1;
      openFullscreen(prevId);
    });

    dom.fsNextBtn.addEventListener('click', () => {
      if (state.fullscreenId === null) return;
      const nextId = state.fullscreenId >= 25 ? 1 : state.fullscreenId + 1;
      openFullscreen(nextId);
    });

    dom.fsToggleOverlayBtn.addEventListener('click', () => {
      state.overlayVisible = !state.overlayVisible;
      dom.mockupOverlay.classList.toggle('hidden', !state.overlayVisible);
      dom.fsToggleOverlayBtn.classList.toggle('active', state.overlayVisible);
      updateLockScreenClock();
    });

    dom.fsRecordVideoBtn.addEventListener('click', () => {
      if (state.fullscreenId !== null) exportLiveVideo(state.fullscreenId);
    });

    dom.fsSavePngBtn.addEventListener('click', () => {
      if (state.fullscreenId !== null) export4KPng(state.fullscreenId);
    });

    // Cancel Video Export
    dom.exportCancelBtn.addEventListener('click', () => {
      state.cancelExportRequested = true;
    });

    // Responsive Resize Handling
    window.addEventListener('resize', () => {
      if (state.fullscreenId !== null) {
        resizeFullscreenCanvas();
      }
      visibleCanvases.forEach((id) => {
        const inst = canvasInstances.get(id);
        if (inst) resizePreviewCanvas(inst.canvas);
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. BOOTSTRAP ENGINE
     ------------------------------------------------------------------------ */
  initPreviewGrid();
  bindEvents();
  requestAnimationFrame(animate);
})();
