/**
 * ============================================================
 *  HŨ KẸO LỜI KHEN — Main Interactive Application
 *  Vật lý kẹo trong hũ, hiệu ứng mở nắp/pháo tim, sổ kẹo,
 *  tải ảnh thẻ lời khen, cảm biến lắc điện thoại & tùy chỉnh.
 * ============================================================
 */

(() => {
  const CONFIG = window.CANDY_JAR_CONFIG;
  const AUDIO = window.candyAudio;
  const STORAGE_KEY = "hu_keo_loi_khen_state_v1";

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------
  const state = {
    openedIds: [],
    favoriteIds: [],
    customJarTag: "",
    customSignature: "",
    customCompliments: [],
    selectedCategory: "all",
    activeTab: "opened",
    currentCompliment: null,
    lastDrawnId: null,
    isDrawing: false,
    secretJustNotified: false
  };

  // ----------------------------------------------------------
  // DOM ELEMENTS
  // ----------------------------------------------------------
  const els = {
    ambientCanvas: document.getElementById("ambientCanvas"),
    confettiCanvas: document.getElementById("confettiCanvas"),
    jarCanvas: document.getElementById("jarCanvas"),

    musicToggleBtn: document.getElementById("musicToggleBtn"),
    musicBtnLabel: document.getElementById("musicBtnLabel"),
    sfxToggleBtn: document.getElementById("sfxToggleBtn"),
    sfxIcon: document.getElementById("sfxIcon"),

    secretLetterBtn: document.getElementById("secretLetterBtn"),
    secretBtnLabel: document.getElementById("secretBtnLabel"),
    collectionBtn: document.getElementById("collectionBtn"),
    progressBadge: document.getElementById("progressBadge"),

    mainTitle: document.getElementById("mainTitle"),
    mainSubtitle: document.getElementById("mainSubtitle"),
    jarTagText: document.getElementById("jarTagText"),

    moodButtons: Array.from(document.querySelectorAll(".mood-pill")),
    jarWrapper: document.getElementById("jarWrapper"),
    jarLid: document.getElementById("jarLid"),
    flyingCandy: document.getElementById("flyingCandy"),
    drawCandyBtn: document.getElementById("drawCandyBtn"),

    // Note modal
    noteOverlay: document.getElementById("noteOverlay"),
    noteCard: document.getElementById("noteCard"),
    closeNoteBtn: document.getElementById("closeNoteBtn"),
    noteCategoryBadge: document.getElementById("noteCategoryBadge"),
    noteNumber: document.getElementById("noteNumber"),
    noteText: document.getElementById("noteText"),
    noteSignature: document.getElementById("noteSignature"),
    favoriteBtn: document.getElementById("favoriteBtn"),
    favBtnLabel: document.getElementById("favBtnLabel"),
    saveCardBtn: document.getElementById("saveCardBtn"),
    drawAnotherBtn: document.getElementById("drawAnotherBtn"),

    // Collection drawer
    drawerOverlay: document.getElementById("drawerOverlay"),
    closeDrawerBtn: document.getElementById("closeDrawerBtn"),
    drawerProgressText: document.getElementById("drawerProgressText"),
    drawerProgressFill: document.getElementById("drawerProgressFill"),
    secretBannerTitle: document.getElementById("secretBannerTitle"),
    secretBannerDesc: document.getElementById("secretBannerDesc"),
    openSecretFromBannerBtn: document.getElementById("openSecretFromBannerBtn"),
    drawerTabs: Array.from(document.querySelectorAll(".drawer-tab")),
    openedTabCount: document.getElementById("openedTabCount"),
    favTabCount: document.getElementById("favTabCount"),
    collectionList: document.getElementById("collectionList"),
    openCustomizeBtn: document.getElementById("openCustomizeBtn"),

    // Secret letter modal
    secretOverlay: document.getElementById("secretOverlay"),
    closeSecretBtn: document.getElementById("closeSecretBtn"),
    secretLetterTitle: document.getElementById("secretLetterTitle"),
    secretLetterBody: document.getElementById("secretLetterBody"),
    secretLetterClosing: document.getElementById("secretLetterClosing"),
    secretLetterSign: document.getElementById("secretLetterSign"),

    // Customize modal
    customizeOverlay: document.getElementById("customizeOverlay"),
    closeCustomizeBtn: document.getElementById("closeCustomizeBtn"),
    customizeForm: document.getElementById("customizeForm"),
    inputJarTag: document.getElementById("inputJarTag"),
    inputSignature: document.getElementById("inputSignature"),
    inputNewCompliment: document.getElementById("inputNewCompliment"),
    inputNewCategory: document.getElementById("inputNewCategory"),
    resetCustomBtn: document.getElementById("resetCustomBtn"),

    toast: document.getElementById("toast")
  };

  // ----------------------------------------------------------
  // PERSISTENCE & DATA HELPERS
  // ----------------------------------------------------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.openedIds)) state.openedIds = saved.openedIds;
      if (Array.isArray(saved.favoriteIds)) state.favoriteIds = saved.favoriteIds;
      if (typeof saved.customJarTag === "string") state.customJarTag = saved.customJarTag;
      if (typeof saved.customSignature === "string") state.customSignature = saved.customSignature;
      if (Array.isArray(saved.customCompliments)) state.customCompliments = saved.customCompliments;
      if (typeof saved.secretJustNotified === "boolean") state.secretJustNotified = saved.secretJustNotified;
    } catch {
      // Ignore storage errors (private mode, etc.)
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        openedIds: state.openedIds,
        favoriteIds: state.favoriteIds,
        customJarTag: state.customJarTag,
        customSignature: state.customSignature,
        customCompliments: state.customCompliments,
        secretJustNotified: state.secretJustNotified
      }));
    } catch {
      // Ignore storage errors
    }
  }

  function getAllCompliments() {
    return [...CONFIG.compliments, ...state.customCompliments];
  }

  function getActiveJarTag() {
    return state.customJarTag.trim() || CONFIG.jarTag;
  }

  function getActiveSignature() {
    return state.customSignature.trim() || CONFIG.signature;
  }

  function isSecretUnlocked() {
    return state.openedIds.length >= CONFIG.secretUnlockCount;
  }

  // ----------------------------------------------------------
  // TOAST NOTIFICATION
  // ----------------------------------------------------------
  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("show");
    }, duration);
  }

  // ----------------------------------------------------------
  // 1. AMBIENT BACKGROUND PARTICLES (Bokeh + Mini Hearts)
  // ----------------------------------------------------------
  const ambientCtx = els.ambientCanvas.getContext("2d");
  let ambientParticles = [];

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [els.ambientCanvas, els.confettiCanvas].forEach((canvas) => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
  }

  function initAmbientParticles() {
    const count = window.innerWidth < 600 ? 22 : 34;
    const palette = [
      "rgba(255, 182, 206, 0.36)",
      "rgba(255, 209, 224, 0.45)",
      "rgba(255, 232, 198, 0.36)",
      "rgba(218, 194, 235, 0.34)",
      "rgba(255, 255, 255, 0.55)"
    ];
    ambientParticles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 3 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.15 - Math.random() * 0.32,
      kind: Math.random() < 0.28 ? "heart" : Math.random() < 0.5 ? "sparkle" : "orb",
      color: palette[Math.floor(Math.random() * palette.length)],
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.01 + Math.random() * 0.02
    }));
  }

  function drawMiniHeart(ctx, x, y, size, color, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size, -size * 0.45, -size * 0.5, -size * 1.15, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.5, -size * 1.15, size, -size * 0.45, 0, size * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function renderAmbient() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ambientCtx.clearRect(0, 0, w, h);

    for (const p of ambientParticles) {
      p.phase += p.phaseSpeed;
      p.x += p.vx + Math.sin(p.phase) * 0.18;
      p.y += p.vy;

      if (p.y < -20) {
        p.y = h + 20;
        p.x = Math.random() * w;
      }
      if (p.x < -20) p.x = w + 20;
      if (p.x > w + 20) p.x = -20;

      if (p.kind === "heart") {
        drawMiniHeart(ambientCtx, p.x, p.y, p.r * 0.9, p.color, Math.sin(p.phase) * 0.25);
      } else if (p.kind === "sparkle") {
        ambientCtx.save();
        ambientCtx.translate(p.x, p.y);
        ambientCtx.fillStyle = p.color;
        const s = p.r * (0.65 + 0.35 * Math.sin(p.phase * 1.6));
        ambientCtx.beginPath();
        ambientCtx.moveTo(0, -s);
        ambientCtx.quadraticCurveTo(0, 0, s, 0);
        ambientCtx.quadraticCurveTo(0, 0, 0, s);
        ambientCtx.quadraticCurveTo(0, 0, -s, 0);
        ambientCtx.quadraticCurveTo(0, 0, 0, -s);
        ambientCtx.fill();
        ambientCtx.restore();
      } else {
        ambientCtx.beginPath();
        ambientCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ambientCtx.fillStyle = p.color;
        ambientCtx.fill();
      }
    }
  }

  // ----------------------------------------------------------
  // 2. CONFETTI & HEART BURST CANVAS
  // ----------------------------------------------------------
  const confettiCtx = els.confettiCanvas.getContext("2d");
  let confettiPieces = [];

  function spawnConfettiBurst(originX, originY, count = 34, themeColor = "#FF8FAB") {
    const colors = [themeColor, "#FF8FAB", "#FFB396", "#FFD166", "#CDB4DB", "#FFFFFF", "#FF6B9A"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 3.2 + Math.random() * 6.8;
      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        gravity: 0.14 + Math.random() * 0.06,
        size: 5 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.008,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() < 0.52 ? "heart" : Math.random() < 0.78 ? "circle" : "star"
      });
    }
  }

  function renderConfetti() {
    if (confettiPieces.length === 0) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    confettiCtx.clearRect(0, 0, w, h);

    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const c = confettiPieces[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += c.gravity;
      c.vx *= 0.985;
      c.rotation += c.vRot;
      c.alpha -= c.decay;

      if (c.alpha <= 0.02 || c.y > h + 30) {
        confettiPieces.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, c.alpha);
      if (c.shape === "heart") {
        drawMiniHeart(confettiCtx, c.x, c.y, c.size, c.color, c.rotation);
      } else if (c.shape === "star") {
        drawStarShape(confettiCtx, c.x, c.y, 5, c.size * 0.85, c.size * 0.42, c.color, c.rotation);
      } else {
        confettiCtx.fillStyle = c.color;
        confettiCtx.beginPath();
        confettiCtx.arc(c.x, c.y, c.size * 0.52, 0, Math.PI * 2);
        confettiCtx.fill();
      }
      confettiCtx.restore();
    }

    if (confettiPieces.length === 0) {
      confettiCtx.clearRect(0, 0, w, h);
    }
  }

  // ----------------------------------------------------------
  // 3. JAR INNER PHYSICS SIMULATION (2D Candies inside Glass)
  // ----------------------------------------------------------
  const jarCtx = els.jarCanvas.getContext("2d");
  const JAR_W = 280;
  const JAR_H = 320;
  let jarCandies = [];

  function setupJarCanvasHiDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    els.jarCanvas.width = JAR_W * dpr;
    els.jarCanvas.height = JAR_H * dpr;
    jarCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Trả về biên trái & phải của lòng hũ tại tọa độ y (khớp với SVG)
  function getJarInnerBounds(y) {
    // Cổ hũ: y từ 40..72 hẹp dần; vai hũ: 72..112 phình ra; thân: 112..255; đáy bo tròn: 255..300
    if (y < 64) {
      return { left: 82, right: 198 };
    }
    if (y < 112) {
      const t = (y - 64) / 48;
      const ease = 1 - Math.pow(1 - t, 2);
      const half = 58 + ease * 48;
      return { left: 140 - half, right: 140 + half };
    }
    if (y <= 254) {
      return { left: 36, right: 244 };
    }
    // Bo góc đáy hũ
    const t = Math.min(1, (y - 254) / 46);
    const half = 104 - Math.pow(t, 2.2) * 34;
    return { left: 140 - half, right: 140 + half };
  }

  function initJarCandies() {
    const catKeys = Object.keys(CONFIG.categories);
    const totalVisualCandies = 30;
    jarCandies = [];

    for (let i = 0; i < totalVisualCandies; i++) {
      const catKey = catKeys[i % catKeys.length];
      const cat = CONFIG.categories[catKey];
      const radius = 15 + (i % 3) * 1.6;
      const row = Math.floor(i / 5);
      const col = i % 5;

      jarCandies.push({
        x: 68 + col * 34 + (Math.random() - 0.5) * 14,
        y: 274 - row * 28 + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.8,
        vy: 0,
        r: radius,
        angle: (Math.random() - 0.5) * 1.2,
        vAngle: (Math.random() - 0.5) * 0.03,
        category: catKey,
        color: cat.color,
        lightColor: cat.lightColor,
        accentColor: cat.accentColor,
        shape: cat.shape
      });
    }
  }

  function shakeJarPhysics(strength = 1) {
    for (const c of jarCandies) {
      c.vx += (Math.random() - 0.5) * 12 * strength;
      c.vy -= (5.5 + Math.random() * 8.5) * strength;
      c.vAngle += (Math.random() - 0.5) * 0.35 * strength;
    }
  }

  function stepJarPhysics() {
    const gravity = 0.36;
    const floorY = 296;
    const topY = 62;

    for (const c of jarCandies) {
      c.vy += gravity;
      c.x += c.vx;
      c.y += c.vy;
      c.angle += c.vAngle;

      // Ma sát không khí nhẹ
      c.vx *= 0.982;
      c.vy *= 0.99;
      c.vAngle *= 0.96;

      // Chạm đáy & trần hũ
      if (c.y + c.r > floorY) {
        c.y = floorY - c.r;
        if (Math.abs(c.vy) > 1.1) {
          c.vy *= -0.34;
        } else {
          c.vy = 0;
        }
        c.vx *= 0.86;
      }
      if (c.y - c.r < topY) {
        c.y = topY + c.r;
        c.vy = Math.abs(c.vy) * 0.4;
      }

      // Chạm thành hũ cong
      const bounds = getJarInnerBounds(c.y);
      if (c.x - c.r < bounds.left) {
        c.x = bounds.left + c.r;
        c.vx = Math.abs(c.vx) * 0.45;
      } else if (c.x + c.r > bounds.right) {
        c.x = bounds.right - c.r;
        c.vx = -Math.abs(c.vx) * 0.45;
      }
    }

    // Xử lý va chạm giữa các viên kẹo (2 vòng cho ổn định, không chồng lấn)
    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < jarCandies.length; i++) {
        for (let j = i + 1; j < jarCandies.length; j++) {
          const a = jarCandies[i];
          const b = jarCandies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const minDist = a.r + b.r - 1.5;

          if (dist < minDist) {
            const overlap = (minDist - dist) * 0.5;
            const nx = dx / dist;
            const ny = dy / dist;

            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;

            if (velAlongNormal < 0) {
              const impulse = -0.62 * velAlongNormal;
              a.vx -= impulse * nx * 0.5;
              a.vy -= impulse * ny * 0.5;
              b.vx += impulse * nx * 0.5;
              b.vy += impulse * ny * 0.5;
              a.vAngle += (Math.random() - 0.5) * 0.02;
              b.vAngle += (Math.random() - 0.5) * 0.02;
            }
          }
        }
      }
    }
  }

  function drawStarShape(ctx, cx, cy, spikes, outerR, innerR, color, rotation = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.beginPath();
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.moveTo(0, -outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(Math.cos(rot) * outerR, Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(Math.cos(rot) * innerR, Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function drawSingleCandy(ctx, c, dimmed) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.angle);
    if (dimmed) ctx.globalAlpha = 0.34;

    const r = c.r;

    if (c.shape === "wrapper") {
      // Kẹo gói 2 đầu (Kẹo Dâu Hồng)
      ctx.fillStyle = c.accentColor;
      // 2 tai giấy gói
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, 0);
      ctx.lineTo(-r * 1.28, -r * 0.45);
      ctx.lineTo(-r * 1.22, r * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(r * 0.72, 0);
      ctx.lineTo(r * 1.28, -r * 0.45);
      ctx.lineTo(r * 1.22, r * 0.45);
      ctx.closePath();
      ctx.fill();

      // Thân kẹo bầu dục
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.86, r * 0.64, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sọc trắng dễ thương
      ctx.strokeStyle = "rgba(255,255,255,0.58)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, -r * 0.5);
      ctx.lineTo(-r * 0.1, r * 0.5);
      ctx.moveTo(r * 0.15, -r * 0.5);
      ctx.lineTo(r * 0.4, r * 0.5);
      ctx.stroke();

      // Ánh bóng
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.ellipse(-r * 0.22, -r * 0.25, r * 0.34, r * 0.13, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.shape === "heart") {
      // Kẹo trái tim (Kẹo Đào Sữa)
      const s = r * 1.08;
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.65);
      ctx.bezierCurveTo(-s * 1.15, 0, -s * 0.95, -s * 0.95, 0, -s * 0.35);
      ctx.bezierCurveTo(s * 0.95, -s * 0.95, s * 1.15, 0, 0, s * 0.65);
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Chấm bóng
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.beginPath();
      ctx.ellipse(-s * 0.32, -s * 0.26, s * 0.16, s * 0.1, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.shape === "star") {
      // Ngôi sao giấy mũm mĩm (Kẹo Bơ Kem)
      drawStarShape(ctx, 0, 0, 5, r * 1.06, r * 0.56, c.color, 0);
      drawStarShape(ctx, -r * 0.08, -r * 0.08, 5, r * 0.55, r * 0.3, "rgba(255,255,255,0.45)", 0);
    } else {
      // Kẹo tròn bonbon (Kẹo Oải Hương)
      const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.15, 0, 0, r * 0.95);
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(0.28, c.lightColor);
      grad.addColorStop(0.75, c.color);
      grad.addColorStop(1, c.accentColor);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.fill();

      // Xoáy nhẹ
      ctx.strokeStyle = "rgba(255,255,255,0.52)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.45, 0.2, Math.PI * 1.35);
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderJarCanvas() {
    jarCtx.clearRect(0, 0, JAR_W, JAR_H);

    // Clip theo đúng biên lòng hũ thủy tinh
    jarCtx.save();
    jarCtx.beginPath();
    jarCtx.moveTo(76, 14);
    jarCtx.lineTo(204, 14);
    jarCtx.lineTo(204, 38);
    jarCtx.bezierCurveTo(204, 54, 246, 68, 248, 108);
    jarCtx.lineTo(248, 252);
    jarCtx.bezierCurveTo(248, 285, 222, 304, 184, 304);
    jarCtx.lineTo(96, 304);
    jarCtx.bezierCurveTo(58, 304, 32, 285, 32, 252);
    jarCtx.lineTo(32, 108);
    jarCtx.bezierCurveTo(34, 68, 76, 54, 76, 38);
    jarCtx.closePath();
    jarCtx.clip();

    for (const c of jarCandies) {
      const dimmed = state.selectedCategory !== "all" && c.category !== state.selectedCategory;
      drawSingleCandy(jarCtx, c, dimmed);
    }

    jarCtx.restore();
  }

  // ----------------------------------------------------------
  // MAIN ANIMATION LOOP
  // ----------------------------------------------------------
  function animate() {
    renderAmbient();
    stepJarPhysics();
    renderJarCanvas();
    renderConfetti();
    requestAnimationFrame(animate);
  }

  // ----------------------------------------------------------
  // DRAW COMPLIMENT LOGIC
  // ----------------------------------------------------------
  function pickNextCompliment() {
    const all = getAllCompliments();
    const pool = state.selectedCategory === "all"
      ? all
      : all.filter((item) => item.category === state.selectedCategory);

    if (pool.length === 0) return all[0];

    // Ưu tiên những viên kẹo chưa mở bao giờ
    const unopened = pool.filter((item) => !state.openedIds.includes(item.id));
    let candidates = unopened.length > 0 ? unopened : pool;

    // Tránh lặp lại đúng viên vừa rút ngay trước đó
    if (candidates.length > 1 && state.lastDrawnId !== null) {
      candidates = candidates.filter((item) => item.id !== state.lastDrawnId);
    }

    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    state.lastDrawnId = picked.id;
    return picked;
  }

  function triggerDrawCandy() {
    if (state.isDrawing) return;
    state.isDrawing = true;
    els.drawCandyBtn.disabled = true;

    // Đóng thẻ cũ nếu đang mở
    closeNoteModal(true);

    const chosen = pickNextCompliment();
    const cat = CONFIG.categories[chosen.category] || CONFIG.categories.sweet;

    // Bước 1: Lắc hũ + vật lý kẹo nảy + âm thanh thủy tinh lanh canh
    els.jarWrapper.classList.remove("shaking", "lid-open");
    void els.jarWrapper.offsetWidth; // Force reflow
    els.jarWrapper.classList.add("shaking");

    AUDIO.playJarShake();
    shakeJarPhysics(1.1);
    setTimeout(() => shakeJarPhysics(0.75), 220);

    // Bước 2: Mở nắp & bắn viên kẹo bay lên
    setTimeout(() => {
      els.jarWrapper.classList.remove("shaking");
      els.jarWrapper.classList.add("lid-open");
      AUDIO.playLidPop();

      els.flyingCandy.textContent = cat.emoji;
      els.flyingCandy.style.background = `radial-gradient(circle at 30% 30%, #FFFFFF, ${cat.lightColor} 40%, ${cat.color} 100%)`;
      els.flyingCandy.classList.remove("launching");
      void els.flyingCandy.offsetWidth;
      els.flyingCandy.classList.add("launching");
    }, 560);

    // Bước 3: Mở thẻ lời khen + chuông lấp lánh + pháo tim
    setTimeout(() => {
      els.jarWrapper.classList.remove("lid-open");
      els.flyingCandy.classList.remove("launching");

      // Đánh dấu đã mở
      const wasUnlockedBefore = isSecretUnlocked();
      if (!state.openedIds.includes(chosen.id)) {
        state.openedIds.push(chosen.id);
        saveState();
      }
      updateUIProgress();

      // Hiển thị thẻ lời khen
      AUDIO.playUnwrapChime();
      openNoteModal(chosen);
      spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.45, 36, cat.color);

      // Thông báo khi vừa đủ số kẹo mở khóa Bức Thư Bí Mật
      if (!wasUnlockedBefore && isSecretUnlocked() && !state.secretJustNotified) {
        state.secretJustNotified = true;
        saveState();
        setTimeout(() => {
          showToast("💌 Bức thư bí mật dưới đáy hũ vừa được mở khóa rồi nè!", 3800);
        }, 650);
      }

      state.isDrawing = false;
      els.drawCandyBtn.disabled = false;
    }, 1020);
  }

  // ----------------------------------------------------------
  // NOTE MODAL
  // ----------------------------------------------------------
  function openNoteModal(compliment) {
    state.currentCompliment = compliment;
    const all = getAllCompliments();
    const indexNum = all.findIndex((c) => c.id === compliment.id) + 1;
    const cat = CONFIG.categories[compliment.category] || CONFIG.categories.sweet;

    els.noteCategoryBadge.textContent = `${cat.emoji} ${cat.candyName} • ${cat.label}`;
    els.noteCategoryBadge.style.background = cat.lightColor;
    els.noteCategoryBadge.style.color = cat.accentColor;

    els.noteNumber.textContent = `#${String(indexNum).padStart(2, "0")} / ${all.length}`;
    els.noteText.textContent = `“${compliment.text}”`;
    els.noteSignature.textContent = getActiveSignature();

    updateFavoriteButtonUI();

    els.noteOverlay.classList.add("open");
    els.noteOverlay.setAttribute("aria-hidden", "false");
  }

  function closeNoteModal(silent = false) {
    if (!silent && els.noteOverlay.classList.contains("open")) {
      AUDIO.playSoftClick();
    }
    els.noteOverlay.classList.remove("open");
    els.noteOverlay.setAttribute("aria-hidden", "true");
  }

  function updateFavoriteButtonUI() {
    if (!state.currentCompliment) return;
    const isFav = state.favoriteIds.includes(state.currentCompliment.id);
    els.favoriteBtn.classList.toggle("favorited", isFav);
    els.favoriteBtn.querySelector(".fav-heart").textContent = isFav ? "♥" : "♡";
    els.favBtnLabel.textContent = isFav ? "Đã thả tim" : "Yêu thích";
  }

  function toggleFavoriteCurrent() {
    if (!state.currentCompliment) return;
    const id = state.currentCompliment.id;
    const idx = state.favoriteIds.indexOf(id);

    if (idx >= 0) {
      state.favoriteIds.splice(idx, 1);
      AUDIO.playSoftClick();
      showToast("Đã bỏ khỏi mục yêu thích");
    } else {
      state.favoriteIds.push(id);
      AUDIO.playHeartPop();
      const rect = els.favoriteBtn.getBoundingClientRect();
      spawnConfettiBurst(rect.left + rect.width / 2, rect.top, 16, "#FF6B9A");
      showToast("Đã lưu vào mục yêu thích ♡");
    }

    saveState();
    updateFavoriteButtonUI();
    renderCollectionList();
    updateUIProgress();
  }

  // ----------------------------------------------------------
  // SAVE COMPLIMENT CARD AS PNG IMAGE (100% Offline Canvas)
  // ----------------------------------------------------------
  function downloadCurrentNoteImage() {
    if (!state.currentCompliment) return;
    AUDIO.playSoftClick();

    const comp = state.currentCompliment;
    const cat = CONFIG.categories[comp.category] || CONFIG.categories.sweet;
    const canvas = document.createElement("canvas");
    const W = 960;
    const H = 1140;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1. Nền gradient hồng pastel
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#FFF7FA");
    bgGrad.addColorStop(0.5, "#FFE5EF");
    bgGrad.addColorStop(1, "#FDD9E9");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Các chấm bokeh trang trí
    const blobs = [
      [140, 170, 120, "rgba(255, 182, 206, 0.25)"],
      [830, 230, 150, "rgba(255, 255, 255, 0.45)"],
      [180, 960, 140, "rgba(255, 209, 102, 0.16)"],
      [810, 930, 170, "rgba(255, 143, 171, 0.22)"]
    ];
    blobs.forEach(([x, y, r, color]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Khung thẻ giấy trắng hồng ở giữa
    const cardX = 88;
    const cardY = 128;
    const cardW = W - 176;
    const cardH = H - 256;

    ctx.save();
    ctx.shadowColor = "rgba(199, 65, 108, 0.16)";
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = "#FFFDFD";
    roundRect(ctx, cardX, cardY, cardW, cardH, 44);
    ctx.fill();
    ctx.restore();

    // Viền ngoài + viền nét đứt bên trong
    ctx.strokeStyle = "#FFC9DC";
    ctx.lineWidth = 4;
    roundRect(ctx, cardX, cardY, cardW, cardH, 44);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = "rgba(246, 121, 159, 0.42)";
    ctx.lineWidth = 2.5;
    roundRect(ctx, cardX + 26, cardY + 26, cardW - 52, cardH - 52, 30);
    ctx.stroke();
    ctx.restore();

    // 4. Tiêu đề nhỏ & huy hiệu loại kẹo
    ctx.fillStyle = "#B08596";
    ctx.font = "700 24px Quicksand, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦  HŨ KẸO LỜI KHEN  ✦", W / 2, cardY + 95);

    // Pill badge
    const badgeText = `${cat.emoji}  ${cat.candyName} • ${cat.label}`;
    ctx.font = "700 26px Quicksand, sans-serif";
    const textW = ctx.measureText(badgeText).width;
    const pillW = textW + 58;
    const pillH = 54;
    ctx.fillStyle = cat.lightColor;
    roundRect(ctx, W / 2 - pillW / 2, cardY + 128, pillW, pillH, 27);
    ctx.fill();
    ctx.fillStyle = cat.accentColor;
    ctx.fillText(badgeText, W / 2, cardY + 164);

    // Đường trang trí trái tim
    ctx.strokeStyle = "rgba(246, 121, 159, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 120, cardY + 235);
    ctx.lineTo(W / 2 - 26, cardY + 235);
    ctx.moveTo(W / 2 + 26, cardY + 235);
    ctx.lineTo(W / 2 + 120, cardY + 235);
    ctx.stroke();
    ctx.fillStyle = "#F6799F";
    ctx.font = "600 28px Georgia, serif";
    ctx.fillText("♡", W / 2, cardY + 245);

    // 5. Nội dung lời khen (tự động xuống dòng mượt mà)
    ctx.fillStyle = "#5E3545";
    ctx.font = "600 40px 'Playfair Display', Georgia, serif";
    const maxLineW = cardW - 140;
    const lines = wrapText(ctx, `“${comp.text}”`, maxLineW);
    const lineHeight = 64;
    const totalTextH = lines.length * lineHeight;
    let startY = cardY + 280 + (400 - totalTextH) / 2;

    lines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, startY + idx * lineHeight);
    });

    // 6. Chữ ký
    ctx.fillStyle = "#E25A84";
    ctx.font = "700 48px 'Dancing Script', cursive, Georgia";
    ctx.textAlign = "right";
    ctx.fillText(getActiveSignature(), cardX + cardW - 76, cardY + cardH - 110);

    // Footer nhãn
    ctx.fillStyle = "#B08596";
    ctx.font = "600 22px Quicksand, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(getActiveJarTag(), W / 2, cardY + cardH - 48);

    // Tải file xuống
    const link = document.createElement("a");
    link.download = `hu-keo-loi-khen-${comp.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("Đã tải ảnh thẻ lời khen về máy 📸");
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxWidth) {
    const words = text.split(" ");
    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  // ----------------------------------------------------------
  // COLLECTION DRAWER & SECRET LETTER
  // ----------------------------------------------------------
  function updateUIProgress() {
    const all = getAllCompliments();
    const total = all.length;
    const opened = state.openedIds.filter((id) => all.some((c) => c.id === id)).length;
    const favs = state.favoriteIds.filter((id) => all.some((c) => c.id === id)).length;
    const pct = total > 0 ? Math.round((opened / total) * 100) : 0;

    els.progressBadge.textContent = `${opened}/${total}`;
    els.drawerProgressText.textContent = `Đã mở ${opened} / ${total} viên kẹo ngọt (${pct}%)`;
    els.drawerProgressFill.style.width = `${pct}%`;
    els.openedTabCount.textContent = opened;
    els.favTabCount.textContent = favs;

    // Cập nhật trạng thái Bức Thư Bí Mật
    const unlocked = isSecretUnlocked();
    els.secretLetterBtn.classList.toggle("unlocked", unlocked);
    els.secretLetterBtn.classList.toggle("locked", !unlocked);

    if (unlocked) {
      els.secretBtnLabel.textContent = "Đọc thư ♡";
      els.secretBannerTitle.textContent = "Bức thư bí mật đã mở khóa! ♡";
      els.secretBannerDesc.textContent = "Nhấn vào để đọc lời nhắn anh giấu dưới đáy hũ nhé.";
      els.openSecretFromBannerBtn.hidden = false;
    } else {
      const remain = Math.max(0, CONFIG.secretUnlockCount - opened);
      els.secretBtnLabel.textContent = `Thư (${opened}/${CONFIG.secretUnlockCount})`;
      els.secretBannerTitle.textContent = "Bức thư bí mật dưới đáy hũ";
      els.secretBannerDesc.textContent = `Mở thêm ${remain} viên kẹo nữa để mở khóa nhé!`;
      els.openSecretFromBannerBtn.hidden = true;
    }
  }

  function renderCollectionList() {
    const all = getAllCompliments();
    const ids = state.activeTab === "favorites" ? state.favoriteIds : state.openedIds;
    const items = ids
      .map((id) => all.find((c) => c.id === id))
      .filter(Boolean)
      .reverse();

    els.collectionList.innerHTML = "";

    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = state.activeTab === "favorites"
        ? "Chưa có viên kẹo yêu thích nào cả.\nHãy bấm thả tim ♡ những lời khen làm em mỉm cười nhất nhé!"
        : "Hũ kẹo vẫn còn đầy ắp!\nHãy chạm vào hũ để rút viên kẹo lời khen đầu tiên nào 🍬";
      empty.style.whiteSpace = "pre-line";
      els.collectionList.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const cat = CONFIG.categories[item.category] || CONFIG.categories.sweet;
      const isFav = state.favoriteIds.includes(item.id);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "collection-item";
      btn.innerHTML = `
        <div class="collection-item-top">
          <span style="color: ${cat.accentColor}">${cat.emoji} ${cat.candyName}</span>
          <span>${isFav ? "♥" : ""}</span>
        </div>
        <div class="collection-item-text">“${escapeHtml(item.text)}”</div>
      `;
      btn.addEventListener("click", () => {
        AUDIO.playSoftClick();
        closeDrawer();
        openNoteModal(item);
      });
      els.collectionList.appendChild(btn);
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function openDrawer() {
    AUDIO.playSoftClick();
    renderCollectionList();
    els.drawerOverlay.classList.add("open");
    els.drawerOverlay.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    els.drawerOverlay.classList.remove("open");
    els.drawerOverlay.setAttribute("aria-hidden", "true");
  }

  function openSecretLetter() {
    if (!isSecretUnlocked()) {
      const remain = Math.max(1, CONFIG.secretUnlockCount - state.openedIds.length);
      AUDIO.playSoftClick();
      showToast(`Mở thêm ${remain} viên kẹo nữa để đọc bức thư bí mật nhé 💌`);
      return;
    }
    closeDrawer();
    AUDIO.playUnwrapChime();

    els.secretLetterTitle.textContent = CONFIG.secretLetter.title;
    els.secretLetterBody.innerHTML = CONFIG.secretLetter.body
      .map((para) => `<p>${escapeHtml(para)}</p>`)
      .join("");
    els.secretLetterClosing.textContent = CONFIG.secretLetter.closing;
    els.secretLetterSign.textContent = getActiveSignature();

    els.secretOverlay.classList.add("open");
    els.secretOverlay.setAttribute("aria-hidden", "false");
    spawnConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.35, 42, "#FF8FAB");
  }

  function closeSecretLetter() {
    AUDIO.playSoftClick();
    els.secretOverlay.classList.remove("open");
    els.secretOverlay.setAttribute("aria-hidden", "true");
  }

  // ----------------------------------------------------------
  // CUSTOMIZATION MODAL
  // ----------------------------------------------------------
  function applyCustomTexts() {
    els.mainTitle.textContent = CONFIG.title;
    els.mainSubtitle.textContent = CONFIG.subtitle;
    els.jarTagText.textContent = getActiveJarTag();
  }

  function openCustomizeModal() {
    AUDIO.playSoftClick();
    closeDrawer();
    els.inputJarTag.value = getActiveJarTag();
    els.inputSignature.value = getActiveSignature();
    els.inputNewCompliment.value = "";
    els.customizeOverlay.classList.add("open");
    els.customizeOverlay.setAttribute("aria-hidden", "false");
  }

  function closeCustomizeModal() {
    els.customizeOverlay.classList.remove("open");
    els.customizeOverlay.setAttribute("aria-hidden", "true");
  }

  function handleSaveCustomization(e) {
    e.preventDefault();
    state.customJarTag = els.inputJarTag.value.trim();
    state.customSignature = els.inputSignature.value.trim();

    const newText = els.inputNewCompliment.value.trim();
    if (newText) {
      const nextId = Date.now();
      const cat = els.inputNewCategory.value || "sweet";
      state.customCompliments.push({
        id: nextId,
        category: cat,
        text: newText
      });
      showToast("Đã bỏ thêm viên kẹo mới vào hũ rồi nè 🍬");
    } else {
      showToast("Đã lưu tùy chỉnh hũ kẹo ♡");
    }

    saveState();
    applyCustomTexts();
    updateUIProgress();
    AUDIO.playHeartPop();
    closeCustomizeModal();
  }

  function handleResetCustomization() {
    state.customJarTag = "";
    state.customSignature = "";
    state.customCompliments = [];
    saveState();
    applyCustomTexts();
    updateUIProgress();
    AUDIO.playSoftClick();
    closeCustomizeModal();
    showToast("Đã khôi phục thiết lập mặc định");
  }

  // ----------------------------------------------------------
  // MOBILE SHAKE DETECTION
  // ----------------------------------------------------------
  let lastShakeTime = 0;
  function initShakeSensor() {
    if (!window.DeviceMotionEvent) return;
    window.addEventListener("devicemotion", (event) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const total = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
      const now = Date.now();
      if (total > 32 && now - lastShakeTime > 1800) {
        lastShakeTime = now;
        const anyModalOpen =
          els.noteOverlay.classList.contains("open") ||
          els.drawerOverlay.classList.contains("open") ||
          els.secretOverlay.classList.contains("open") ||
          els.customizeOverlay.classList.contains("open");
        if (!anyModalOpen && !state.isDrawing) {
          triggerDrawCandy();
        }
      }
    });
  }

  // ----------------------------------------------------------
  // EVENT BINDINGS
  // ----------------------------------------------------------
  function bindEvents() {
    window.addEventListener("resize", () => {
      resizeCanvases();
      initAmbientParticles();
    });

    // Rút kẹo khi bấm hũ hoặc bấm nút
    els.jarWrapper.addEventListener("click", triggerDrawCandy);
    els.jarWrapper.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerDrawCandy();
      }
    });
    els.drawCandyBtn.addEventListener("click", triggerDrawCandy);

    // Phím tắt Space để rút nhanh, Escape để đóng modal
    window.addEventListener("keydown", (e) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return;

      if (e.key === "Escape") {
        closeNoteModal();
        closeDrawer();
        closeSecretLetter();
        closeCustomizeModal();
      } else if (e.code === "Space") {
        const anyOpen =
          els.noteOverlay.classList.contains("open") ||
          els.drawerOverlay.classList.contains("open") ||
          els.secretOverlay.classList.contains("open") ||
          els.customizeOverlay.classList.contains("open");
        if (!anyOpen) {
          e.preventDefault();
          triggerDrawCandy();
        }
      }
    });

    // Lọc vị kẹo theo tâm trạng
    els.moodButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        AUDIO.playSoftClick();
        state.selectedCategory = btn.dataset.category;
        els.moodButtons.forEach((b) => b.classList.toggle("active", b === btn));
        shakeJarPhysics(0.45);
      });
    });

    // Bật/tắt hộp nhạc du dương
    els.musicToggleBtn.addEventListener("click", () => {
      const playing = AUDIO.toggleMusic();
      els.musicToggleBtn.classList.toggle("active", playing);
      els.musicToggleBtn.classList.toggle("playing", playing);
      els.musicBtnLabel.textContent = playing ? "Đang phát ♪" : "Nhạc hộp";
      showToast(playing ? "Đang bật hộp nhạc du dương ♪" : "Đã tạm tắt hộp nhạc");
    });

    // Bật/tắt âm thanh hiệu ứng
    els.sfxToggleBtn.addEventListener("click", () => {
      const next = !AUDIO.sfxEnabled;
      AUDIO.setSfxEnabled(next);
      els.sfxToggleBtn.classList.toggle("active", next);
      els.sfxIcon.textContent = next ? "🔊" : "🔇";
      if (next) AUDIO.playSoftClick();
      showToast(next ? "Đã bật âm thanh hiệu ứng" : "Đã tắt âm thanh hiệu ứng");
    });

    // Modal thẻ lời khen
    els.closeNoteBtn.addEventListener("click", () => closeNoteModal());
    els.noteOverlay.addEventListener("click", (e) => {
      if (e.target === els.noteOverlay) closeNoteModal();
    });
    els.favoriteBtn.addEventListener("click", toggleFavoriteCurrent);
    els.saveCardBtn.addEventListener("click", downloadCurrentNoteImage);
    els.drawAnotherBtn.addEventListener("click", () => {
      AUDIO.playSoftClick();
      triggerDrawCandy();
    });

    // Ngăn kéo Sổ Kẹo
    els.collectionBtn.addEventListener("click", openDrawer);
    els.closeDrawerBtn.addEventListener("click", () => {
      AUDIO.playSoftClick();
      closeDrawer();
    });
    els.drawerOverlay.addEventListener("click", (e) => {
      if (e.target === els.drawerOverlay) closeDrawer();
    });
    els.drawerTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        AUDIO.playSoftClick();
        state.activeTab = tab.dataset.tab;
        els.drawerTabs.forEach((t) => t.classList.toggle("active", t === tab));
        renderCollectionList();
      });
    });

    // Bức thư bí mật
    els.secretLetterBtn.addEventListener("click", openSecretLetter);
    els.openSecretFromBannerBtn.addEventListener("click", openSecretLetter);
    els.closeSecretBtn.addEventListener("click", closeSecretLetter);
    els.secretOverlay.addEventListener("click", (e) => {
      if (e.target === els.secretOverlay) closeSecretLetter();
    });

    // Tùy chỉnh
    els.openCustomizeBtn.addEventListener("click", openCustomizeModal);
    els.closeCustomizeBtn.addEventListener("click", closeCustomizeModal);
    els.customizeOverlay.addEventListener("click", (e) => {
      if (e.target === els.customizeOverlay) closeCustomizeModal();
    });
    els.customizeForm.addEventListener("submit", handleSaveCustomization);
    els.resetCustomBtn.addEventListener("click", handleResetCustomization);
  }

  // ----------------------------------------------------------
  // BOOTSTRAP
  // ----------------------------------------------------------
  function init() {
    loadState();
    applyCustomTexts();
    resizeCanvases();
    initAmbientParticles();
    setupJarCanvasHiDPI();
    initJarCandies();
    updateUIProgress();
    bindEvents();
    initShakeSensor();
    animate();
  }

  init();
})();
