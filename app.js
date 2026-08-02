// State Management
const state = {
  orbitAngle: 0, // 0: 하지 (Summer), 90: 추분 (Autumn), 180: 동지 (Winter), 270: 춘분 (Spring)
  spinAngle: 0,  // 0 to 2*PI (Earth rotation around axis)
  spinSpeed: 1.0,
  isPlaying: true,
  showRays: true,
  showGrid: true,
  selectedSeason: 'summer'
};

// Canvas References
const earthCanvas = document.getElementById('earthCanvas');
const ctx = earthCanvas.getContext('2d');
const orbitCanvas = document.getElementById('orbitCanvas');
const orbitCtx = orbitCanvas.getContext('2d');

// DOM Elements
const btnPlayPause = document.getElementById('btn-play-pause');
const playIcon = document.getElementById('play-icon');
const playText = document.getElementById('play-text');
const spinSpeedInput = document.getElementById('spin-speed');
const orbitSlider = document.getElementById('orbit-slider');
const orbitAngleText = document.getElementById('orbit-angle-text');
const seasonBadge = document.getElementById('current-season-badge');
const seasonBtns = document.querySelectorAll('.season-btn');

const hoursEquator = document.getElementById('hours-equator');
const hoursArctic = document.getElementById('hours-arctic');
const progressEquator = document.getElementById('progress-equator');
const progressArctic = document.getElementById('progress-arctic');

const equatorStatus = document.getElementById('equator-status');
const arcticStatus = document.getElementById('arctic-status');

const teacherExp = document.getElementById('teacher-explanation');
const btnToggleRays = document.getElementById('btn-toggle-rays');
const btnToggleGrid = document.getElementById('btn-toggle-grid');

// Constants
const AXIAL_TILT = 23.5 * Math.PI / 180; // 23.5 degrees in radians
const EARTH_RADIUS = 180; // Large Earth radius for clear viewing!
const PITCH_ANGLE = 20 * Math.PI / 180; // 20-degree 3D perspective pitch angle

// Season Data Dictionary
const SEASONS = {
  summer: {
    name: '하지 (여름)',
    badgeClass: 'summer',
    angle: 0,
    emoji: '☀️',
    date: '6월 21일경',
    exp: `
      <strong>☀️ 하지(여름) 핵심 설명:</strong><br>
      지구의 자전축(빨간 점선)이 태양 쪽으로 <mark>23.5도 기울어져</mark> 있습니다.<br>
      • <strong>동선 일치 확인</strong>: 캐릭터 핀(🏝️ 적도, ❄️ 북위 70도)이 점선 궤도를 따라 정확히 이동합니다.<br>
      • <strong>적도(0°) 주황색 점선</strong>: 자전하는 동안 12시간은 낮(빛 영역), 12시간은 밤(그림자 영역)을 지납니다.<br>
      • <strong>북위 70° 하늘색 점선</strong>: 자전축이 기울어져 있어 <strong>하늘색 점선 궤도 전체가 하루 24시간 내내 태양 빛 구역에만 존재합니다!</strong><br>
      👉 해가 지지 않는 <mark style="background:rgba(56,189,248,0.3); color:#7dd3fc;">백야(Midnight Sun)</mark> 현상이 일어납니다! (하루 24시간 내내 낮)
    `,
    quiz: {
      q: '여름(하지)에는 북위 70도의 하늘색 점선 궤도가 24시간 내내 어디에 위치할까요?',
      options: ['① 밤(그림자) 영역 안', '② 낮(태양 빛) 영역 안', '③ 우주 밖'],
      correct: 2,
      exp: '맞았습니다! 👏 하지 때 북위 70도 점선 동선은 전체가 낮 영역 안에 있어 24시간 백야 현상이 일어납니다.'
    }
  },
  autumn: {
    name: '추분 (가을)',
    badgeClass: 'autumn',
    angle: 90,
    emoji: '🍁',
    date: '9월 23일경',
    exp: `
      <strong>🍁 추분(가을) 핵심 설명:</strong><br>
      자전축이 태양과 정면이나 반대가 아닌 <mark>옆을 향하고 있어</mark> 태양 빛이 적도를 직각으로 비춥니다.<br>
      • <strong>적도(0°) 주황색 점선</strong>: 낮 12시간, 밤 12시간.<br>
      • <strong>북위 70° 하늘색 점선</strong>: 궤도 동선의 반은 낮, 반은 밤을 지나 <strong>낮 12시간, 밤 12시간</strong>으로 동일해집니다.<br>
      👉 전 세계 모든 위도에서 낮과 밤의 길이가 12시간으로 같아집니다!
    `,
    quiz: {
      q: '추분(가을)이나 춘분(봄)에는 북위 70도와 적도에서 낮의 길이가 어떻게 될까요?',
      options: ['① 적도만 24시간 낮이다.', '② 두 곳 모두 12시간으로 똑같다.', '③ 북위 70도가 0시간이다.'],
      correct: 2,
      exp: '정답입니다! 🎉 춘분과 추분에는 지구 전 세계의 낮과 밤 길이가 12시간으로 같아져요.'
    }
  },
  winter: {
    name: '동지 (겨울)',
    badgeClass: 'winter',
    angle: 180,
    emoji: '❄️',
    date: '12월 22일경',
    exp: `
      <strong>❄️ 동지(겨울) 핵심 설명:</strong><br>
      지구 자전축(빨간 점선)이 태양 반대쪽으로 <mark>23.5도 기울어져</mark> 있습니다.<br>
      • <strong>적도(0°) 주황색 점선</strong>: 변함없이 12시간 낮, 12시간 밤.<br>
      • <strong>북위 70° 하늘색 점선</strong>: <strong>하늘색 점선 궤도 전체가 하루 종일 그림자(밤) 구역 안에만 있게 됩니다!</strong><br>
      👉 하루 종일 해가 뜨지 않는 <mark style="background:rgba(239,68,68,0.3); color:#f87171;">극야(Polar Night)</mark> 현상이 일어납니다! (하루 0시간 낮)
    `,
    quiz: {
      q: '겨울(동지)에 북위 70도 하늘색 점선 동선 전체가 그림자 영역에만 들어가는 현상은?',
      options: ['① 극야 현상', '② 백야 현상', '③ 개기일식'],
      correct: 1,
      exp: '딩동댕! ❄️ 겨울철 하루 종일 해가 뜨지 않는 현상을 "극야 현상"이라고 해요.'
    }
  },
  spring: {
    name: '춘분 (봄)',
    badgeClass: 'spring',
    angle: 270,
    emoji: '🌸',
    date: '3월 21일경',
    exp: `
      <strong>🌸 춘분(봄) 핵심 설명:</strong><br>
      추분과 마찬가지로 태양 빛이 적도면을 정면으로 비춥니다.<br>
      • <strong>적도(0°)</strong>: 낮 12시간 / 밤 12시간.<br>
      • <strong>북위 70° (고위도)</strong>: 낮 12시간 / 밤 12시간.<br>
      👉 겨울에서 여름으로 넘어가는 길목으로, 점선 궤도를 따라 다시 낮의 길이가 점차 길어집니다!
    `,
    quiz: {
      q: '위도에 따라 태양을 보는 시간(낮의 길이)이 달라지는 가장 결정적인 이유는 무엇일까요?',
      options: ['① 지구가 스스로 자전해서', '② 지구 자전축이 23.5도 기울어진 채 공전해서', '③ 태양이 멈춰 있어서'],
      correct: 2,
      exp: '훌륭해요! 🌟 자전축이 23.5도 기울어진 채로 태양 둘레를 공전하기 때문에 위도별 낮의 길이가 변하게 됩니다.'
    }
  }
};

// Initialize Application
function init() {
  setupEventListeners();
  updateSeasonUI('summer');
  requestAnimationFrame(loop);
}

// Main Render Loop
function loop() {
  if (state.isPlaying) {
    state.spinAngle += 0.015 * state.spinSpeed;
    if (state.spinAngle >= Math.PI * 2) {
      state.spinAngle -= Math.PI * 2;
    }
  }

  drawBigEarth();
  drawOrbitMap();
  updateDaylightCalculations();

  requestAnimationFrame(loop);
}

// ------------------------------------------------------------------
// UNIFIED 3D LATITUDE PARAMETRIC ENGINE
// Computes exact (X, Y, Z) screen position for any (latitude, longitude)
// Guaranteed to perfectly align dotted latitude rings & character paths!
// ------------------------------------------------------------------
function getLatitudePoint(cx, cy, latDeg, lonRad, tiltAngle) {
  const radLat = latDeg * Math.PI / 180;
  const sinLat = Math.sin(radLat);
  const cosLat = Math.cos(radLat);

  const sinT = Math.sin(tiltAngle);
  const cosT = Math.cos(tiltAngle);

  // 1. Center of latitude circle along Red Axis Line
  const axisDist = EARTH_RADIUS * sinLat;
  const centerX = cx - axisDist * sinT;
  const centerY = cy - axisDist * cosT;

  // 2. Radius of latitude circle
  const rLat = EARTH_RADIUS * cosLat;

  // 3. Exact 3D parametric equations with perspective pitch
  const cosLon = Math.cos(lonRad);
  const sinLon = Math.sin(lonRad);

  const sinP = Math.sin(PITCH_ANGLE);
  const cosP = Math.cos(PITCH_ANGLE);

  // Screen 2D X and Y coordinates:
  const screenX = centerX + rLat * cosLon * cosT - rLat * sinLon * sinT * sinP;
  const screenY = centerY - rLat * cosLon * sinT - rLat * sinLon * cosT * sinP;
  
  // Depth Z: Positive (+Z) is front facing viewer, Negative (-Z) is back
  const depthZ = rLat * sinLon * cosP;

  return {
    x: screenX,
    y: screenY,
    z: depthZ,
    centerX: centerX,
    centerY: centerY,
    rLat: rLat,
    isFront: depthZ >= -5,
    isSunlit: screenX < cx // Left half of Earth center is sunlit
  };
}

// ----------------------------------------------------
// 1. BIG EARTH CANVAS RENDERING (Core Visualizer)
// ----------------------------------------------------
function drawBigEarth() {
  const width = earthCanvas.width;
  const height = earthCanvas.height;
  const cx = width / 2 + 40; // Shift slightly right for sun rays
  const cy = height / 2;

  ctx.clearRect(0, 0, width, height);

  // Effective tilt angle towards/away from Sun (Sun rays come from Left)
  const radOrbit = state.orbitAngle * Math.PI / 180;
  const sunTiltAngle = AXIAL_TILT * Math.cos(radOrbit);

  // A. Draw Sun Rays from Left
  if (state.showRays) {
    drawSunRays(ctx, cx, cy);
  }

  // B. Earth Outer Atmosphere Glow
  const atmosGlow = ctx.createRadialGradient(cx, cy, EARTH_RADIUS - 5, cx, cy, EARTH_RADIUS + 25);
  atmosGlow.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
  atmosGlow.addColorStop(0.5, 'rgba(56, 189, 248, 0.15)');
  atmosGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.beginPath();
  ctx.arc(cx, cy, EARTH_RADIUS + 25, 0, Math.PI * 2);
  ctx.fillStyle = atmosGlow;
  ctx.fill();

  // C. Earth Base Sphere (Ocean)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, EARTH_RADIUS, 0, Math.PI * 2);
  ctx.clip(); // Clip inside Earth sphere

  // Ocean Radial Shading
  const oceanGrad = ctx.createRadialGradient(cx - EARTH_RADIUS * 0.4, cy - EARTH_RADIUS * 0.4, 10, cx, cy, EARTH_RADIUS);
  oceanGrad.addColorStop(0, '#1e40af');
  oceanGrad.addColorStop(0.7, '#1e3a8a');
  oceanGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = oceanGrad;
  ctx.fill();

  // Draw Continents on Rotating Sphere
  drawEarthSurface(ctx, cx, cy, sunTiltAngle);

  // D. Night Shadow Overlay (Terminator)
  drawNightShadow(ctx, cx, cy);

  ctx.restore(); // End clipping region

  // E. Draw Red Dotted Axis Line (북극 N <-> 남극 S: Central Axis of Rotation!)
  drawAxisLine(ctx, cx, cy, sunTiltAngle);

  // F. Draw Dotted Latitude Rings & Characters (Synchronized on EXACT same path!)
  if (state.showGrid) {
    drawLatitudeLines(ctx, cx, cy, sunTiltAngle);
  }

  drawCharacters(ctx, cx, cy, sunTiltAngle);
}

// Draw Sun Rays coming from Left
function drawSunRays(ctx, cx, cy) {
  ctx.save();
  const sunX = 30;
  
  // Big Sun Icon/Glow on the left edge
  const sunGlow = ctx.createRadialGradient(sunX, cy, 10, sunX, cy, 120);
  sunGlow.addColorStop(0, '#fef08a');
  sunGlow.addColorStop(0.3, 'rgba(251, 191, 36, 0.6)');
  sunGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, cy, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(sunX, cy, 35, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '700 13px Noto Sans KR';
  ctx.fillStyle = '#fef08a';
  ctx.fillText('☀️ 태양 빛', sunX + 45, cy - 140);

  // Parallel Ray Lines
  const rayYPositions = [-140, -90, -40, 0, 40, 90, 140];
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);

  rayYPositions.forEach(yOffset => {
    ctx.beginPath();
    ctx.moveTo(sunX + 40, cy + yOffset);
    ctx.lineTo(cx - EARTH_RADIUS - 10, cy + yOffset);
    ctx.stroke();

    // Arrow head
    ctx.fillStyle = 'rgba(253, 224, 71, 0.6)';
    ctx.beginPath();
    ctx.moveTo(cx - EARTH_RADIUS - 10, cy + yOffset);
    ctx.lineTo(cx - EARTH_RADIUS - 20, cy + yOffset - 5);
    ctx.lineTo(cx - EARTH_RADIUS - 20, cy + yOffset + 5);
    ctx.closePath();
    ctx.fill();
  });

  ctx.restore();
}

// Draw Rotating Earth Continents
function drawEarthSurface(ctx, cx, cy, tiltAngle) {
  ctx.save();

  const continents = [
    // Asia/Korea continent group
    { lat: 35, lonOffset: 0, scale: 0.8, color: '#22c55e' },
    { lat: 20, lonOffset: 45, scale: 1.1, color: '#16a34a' },
    { lat: 65, lonOffset: -40, scale: 1.2, color: '#15803d' },
    // Americas
    { lat: 40, lonOffset: 180, scale: 1.3, color: '#22c55e' },
    { lat: -15, lonOffset: 210, scale: 1.1, color: '#15803d' },
    // Europe/Africa
    { lat: 50, lonOffset: -90, scale: 0.9, color: '#16a34a' },
    { lat: 0, lonOffset: -80, scale: 1.4, color: '#eab308' }, // Sahara/Africa
    // Australia
    { lat: -25, lonOffset: 80, scale: 0.7, color: '#ca8a04' }
  ];

  continents.forEach(cont => {
    const currentLonRad = state.spinAngle + (cont.lonOffset * Math.PI / 180);
    const pt = getLatitudePoint(cx, cy, cont.lat, currentLonRad, tiltAngle);

    if (pt.isFront) {
      const alpha = Math.max(0, Math.min(1, (pt.z / pt.rLat) + 0.3));
      ctx.fillStyle = cont.color;
      ctx.globalAlpha = alpha;

      const radius = 32 * cont.scale * (0.6 + 0.4 * (pt.z / (pt.rLat || 1)));

      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, Math.max(4, radius), Math.max(4, radius * 0.75), tiltAngle, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  ctx.restore();
}

// Draw Night Shadow Overlay (Right half is dark night)
function drawNightShadow(ctx, cx, cy) {
  ctx.save();
  
  // Sunlight comes from LEFT.
  // So hemisphere X > cx is in shadow (Night).
  const nightGrad = ctx.createLinearGradient(cx - 15, cy, cx + 45, cy);
  nightGrad.addColorStop(0, 'rgba(3, 7, 18, 0)');
  nightGrad.addColorStop(0.35, 'rgba(3, 7, 18, 0.75)');
  nightGrad.addColorStop(1, 'rgba(3, 7, 18, 0.92)');

  ctx.fillStyle = nightGrad;
  ctx.fillRect(cx - 15, cy - EARTH_RADIUS - 10, EARTH_RADIUS + 30, (EARTH_RADIUS + 10) * 2);

  // Label Day / Night regions
  ctx.font = 'bold 16px Noto Sans KR';
  ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
  ctx.fillText('☀️ 낮 (DAY)', cx - EARTH_RADIUS * 0.65, cy + EARTH_RADIUS * 0.85);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.9)';
  ctx.fillText('🌙 밤 (NIGHT)', cx + EARTH_RADIUS * 0.3, cy + EARTH_RADIUS * 0.85);

  ctx.restore();
}

// Draw Red Dotted Axis Line (북극 N <-> 남극 S: Central Axis of Rotation!)
function drawAxisLine(ctx, cx, cy, tiltAngle) {
  ctx.save();

  const axisLen = EARTH_RADIUS + 45;
  const sinT = Math.sin(tiltAngle);
  const cosT = Math.cos(tiltAngle);

  // North Pole N (Top) and South Pole S (Bottom) along exact rotational axis vector
  const topX = cx - axisLen * sinT;
  const topY = cy - axisLen * cosT;
  const botX = cx + axisLen * sinT;
  const botY = cy + axisLen * cosT;

  // Red Dotted Axis Line
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([8, 5]);

  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.lineTo(botX, botY);
  ctx.stroke();

  // Pole Labels N / S
  ctx.font = 'bold 15px Noto Sans KR';
  ctx.fillStyle = '#f87171';
  ctx.fillText('북극 (N)', topX - 28, topY - 12);
  ctx.fillText('남극 (S)', botX - 28, botY + 24);

  // True vertical reference line for angle visualization
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([2, 3]);

  ctx.beginPath();
  ctx.moveTo(cx, cy - axisLen);
  ctx.lineTo(cx, cy + axisLen);
  ctx.stroke();

  // Angle arc annotation (23.5°)
  ctx.fillStyle = '#fde047';
  ctx.font = '700 13px Outfit';
  ctx.fillText('23.5° 기울임', cx - 35, cy - axisLen + 20);

  ctx.restore();
}

// Draw Dotted Latitude Rings (Rendered by stepping getLatitudePoint from 0 to 2*PI)
function drawLatitudeLines(ctx, cx, cy, tiltAngle) {
  ctx.save();

  // 1. Equator (0°) Orange Dotted Ring
  drawLatitudeRing(ctx, cx, cy, 0, tiltAngle, '#f97316', '적도 (0°)');

  // 2. North 70° (70° N) Sky-blue Dotted Ring
  drawLatitudeRing(ctx, cx, cy, 70, tiltAngle, '#38bdf8', '북위 70°');

  ctx.restore();
}

function drawLatitudeRing(ctx, cx, cy, latDeg, tiltAngle, color, label) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8;
  ctx.setLineDash([6, 4]);

  ctx.beginPath();
  const STEPS = 90;
  for (let i = 0; i <= STEPS; i++) {
    const lonRad = (i / STEPS) * Math.PI * 2;
    const pt = getLatitudePoint(cx, cy, latDeg, lonRad, tiltAngle);
    if (i === 0) {
      ctx.moveTo(pt.x, pt.y);
    } else {
      ctx.lineTo(pt.x, pt.y);
    }
  }
  ctx.stroke();

  // Label text placed on the rightmost point of the ring (lonRad = 0)
  const labelPt = getLatitudePoint(cx, cy, latDeg, 0, tiltAngle);
  ctx.fillStyle = color;
  ctx.font = 'bold 13px Noto Sans KR';
  ctx.fillText(label, labelPt.x + 10, labelPt.y + 4);

  ctx.restore();
}

// Draw Interactive Pin Characters (100% Perfectly Riding on Dotted Latitude Rings!)
function drawCharacters(ctx, cx, cy, tiltAngle) {
  // A. Equator Character (Lat 0°)
  const eqPt = getLatitudePoint(cx, cy, 0, state.spinAngle, tiltAngle);
  drawPinCharacter(ctx, eqPt.x, eqPt.y, '🏝️', '적도', eqPt.isFront, eqPt.isSunlit, '#f97316');

  // B. North 70° Character (Lat 70°)
  const arcPt = getLatitudePoint(cx, cy, 70, state.spinAngle, tiltAngle);
  drawPinCharacter(ctx, arcPt.x, arcPt.y, '❄️', '북위 70°', arcPt.isFront, arcPt.isSunlit, '#38bdf8');
}

function drawPinCharacter(ctx, x, y, icon, label, isFront, isSunlit, color) {
  ctx.save();
  ctx.globalAlpha = isFront ? 1.0 : 0.38;

  // Outer glowing ring around character pin
  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);
  ctx.fillStyle = isSunlit ? 'rgba(251, 191, 36, 0.45)' : 'rgba(15, 23, 42, 0.8)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Icon inside pin
  ctx.font = '16px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(icon, x, y);

  // Status Indicator Dot (Light ☀️ / Dark 🌙)
  ctx.beginPath();
  ctx.arc(x + 12, y - 12, 7, 0, Math.PI * 2);
  ctx.fillStyle = isSunlit ? '#fbbf24' : '#64748b';
  ctx.fill();
  ctx.font = '9px Outfit';
  ctx.fillStyle = isSunlit ? '#000' : '#fff';
  ctx.fillText(isSunlit ? '☀️' : '🌙', x + 12, y - 11);

  ctx.restore();
}

// ----------------------------------------------------
// 2. ORBIT MINI MAP CANVAS (Revolution Map)
// ----------------------------------------------------
function drawOrbitMap() {
  const width = orbitCanvas.width;
  const height = orbitCanvas.height;
  const cx = width / 2;
  const cy = height / 2;
  const rx = 240;
  const ry = 40;

  orbitCtx.clearRect(0, 0, width, height);

  // Orbit Ellipse Line
  orbitCtx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  orbitCtx.lineWidth = 1.5;
  orbitCtx.setLineDash([4, 4]);
  orbitCtx.beginPath();
  orbitCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  orbitCtx.stroke();
  orbitCtx.setLineDash([]);

  // Central Sun
  const sunGrad = orbitCtx.createRadialGradient(cx, cy, 4, cx, cy, 22);
  sunGrad.addColorStop(0, '#fef08a');
  sunGrad.addColorStop(0.5, '#fbbf24');
  sunGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  orbitCtx.fillStyle = sunGrad;
  orbitCtx.beginPath();
  orbitCtx.arc(cx, cy, 22, 0, Math.PI * 2);
  orbitCtx.fill();
  orbitCtx.fillStyle = '#fbbf24';
  orbitCtx.beginPath();
  orbitCtx.arc(cx, cy, 10, 0, Math.PI * 2);
  orbitCtx.fill();

  // 4 Season Orbit Hotspots
  const seasonHotspots = [
    { season: 'summer', angle: 0, label: '하지 (6월)', emoji: '☀️' },
    { season: 'autumn', angle: 90, label: '추분 (9월)', emoji: '🍁' },
    { season: 'winter', angle: 180, label: '동지 (12월)', emoji: '❄️' },
    { season: 'spring', angle: 270, label: '춘분 (3월)', emoji: '🌸' }
  ];

  seasonHotspots.forEach(hs => {
    const rad = hs.angle * Math.PI / 180;
    const hx = cx - rx * Math.cos(rad); // Sun light comes from Left when orbit = 0
    const hy = cy + ry * Math.sin(rad);

    const isCurrent = state.selectedSeason === hs.season;

    orbitCtx.beginPath();
    orbitCtx.arc(hx, hy, isCurrent ? 8 : 4, 0, Math.PI * 2);
    orbitCtx.fillStyle = isCurrent ? '#38bdf8' : 'rgba(255, 255, 255, 0.4)';
    orbitCtx.fill();

    orbitCtx.font = isCurrent ? 'bold 11px Noto Sans KR' : '10px Noto Sans KR';
    orbitCtx.fillStyle = isCurrent ? '#38bdf8' : 'rgba(255, 255, 255, 0.6)';
    orbitCtx.fillText(`${hs.emoji} ${hs.label}`, hx - 24, hy + 18);
  });

  // Current Earth Position on Orbit
  const currentRad = state.orbitAngle * Math.PI / 180;
  const ex = cx - rx * Math.cos(currentRad);
  const ey = cy + ry * Math.sin(currentRad);

  // Earth Mini Sphere
  orbitCtx.fillStyle = '#38bdf8';
  orbitCtx.beginPath();
  orbitCtx.arc(ex, ey, 10, 0, Math.PI * 2);
  orbitCtx.fill();

  // Tilted axis line on mini earth (fixed direction pointing towards top-left)
  orbitCtx.strokeStyle = '#ef4444';
  orbitCtx.lineWidth = 2;
  orbitCtx.beginPath();
  orbitCtx.moveTo(ex - 6, ey - 12);
  orbitCtx.lineTo(ex + 6, ey + 12);
  orbitCtx.stroke();
}

// ----------------------------------------------------
// 3. DAYLIGHT & SUN EXPOSURE CALCULATIONS
// ----------------------------------------------------
function updateDaylightCalculations() {
  const orbitRad = state.orbitAngle * Math.PI / 180;
  
  // Subsolar latitude declination delta (in radians)
  // Delta varies between +23.5° (Summer) and -23.5° (Winter)
  const delta = (23.5 * Math.PI / 180) * Math.cos(orbitRad);

  // Equator (0°): Always 12.0 hours daylight
  const eqHours = 12.0;

  // North 70° (70° N):
  const phi70 = 70 * Math.PI / 180;
  const tanProduct = Math.tan(phi70) * Math.tan(delta);

  let arcticHours = 12.0;
  if (tanProduct >= 1.0) {
    arcticHours = 24.0; // Midnight Sun (백야)
  } else if (tanProduct <= -1.0) {
    arcticHours = 0.0;  // Polar Night (극야)
  } else {
    const hourAngle = Math.acos(-tanProduct);
    arcticHours = (24.0 / Math.PI) * hourAngle;
  }

  // Format UI text & progress bars
  hoursEquator.textContent = formatHours(eqHours);
  progressEquator.style.width = `${(eqHours / 24) * 100}%`;
  equatorStatus.textContent = `낮 ${eqHours.toFixed(0)}시간 / 밤 ${(24 - eqHours).toFixed(0)}시간`;

  const arcticFormatted = formatHours(arcticHours);
  if (arcticHours >= 23.9) {
    hoursArctic.textContent = `${arcticFormatted} (백야! ☀️)`;
    hoursArctic.style.color = '#fde047';
    arcticStatus.textContent = `24시간 내내 낮 (백야 현상! ☀️)`;
  } else if (arcticHours <= 0.1) {
    hoursArctic.textContent = `${arcticFormatted} (극야! 🌙)`;
    hoursArctic.style.color = '#f87171';
    arcticStatus.textContent = `24시간 내내 밤 (극야 현상! 🌙)`;
  } else {
    hoursArctic.textContent = arcticFormatted;
    hoursArctic.style.color = '#38bdf8';
    arcticStatus.textContent = `낮 ${arcticHours.toFixed(1)}시간 / 밤 ${(24 - arcticHours).toFixed(1)}시간`;
  }

  progressArctic.style.width = `${(arcticHours / 24) * 100}%`;
}

function formatHours(h) {
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  return `${hrs}시간 ${mins < 10 ? '0' : ''}${mins}분`;
}

// ----------------------------------------------------
// 4. EVENT HANDLERS & UI CONTROLS
// ----------------------------------------------------
function setupEventListeners() {
  // Play/Pause Button
  btnPlayPause.addEventListener('click', () => {
    state.isPlaying = !state.isPlaying;
    playIcon.textContent = state.isPlaying ? '⏸️' : '▶️';
    playText.textContent = state.isPlaying ? '자전 일시정지' : '자전 시작';
  });

  // Spin Speed Input
  spinSpeedInput.addEventListener('input', (e) => {
    state.spinSpeed = parseFloat(e.target.value);
  });

  // Orbit Slider
  orbitSlider.addEventListener('input', (e) => {
    state.orbitAngle = parseInt(e.target.value, 10);
    updateOrbitAngleUI();
  });

  // Season Buttons
  seasonBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const seasonKey = btn.dataset.season;
      updateSeasonUI(seasonKey);
    });
  });

  // Display Toggles
  btnToggleRays.addEventListener('click', () => {
    state.showRays = !state.showRays;
    btnToggleRays.classList.toggle('active', state.showRays);
  });

  btnToggleGrid.addEventListener('click', () => {
    state.showGrid = !state.showGrid;
    btnToggleGrid.classList.toggle('active', state.showGrid);
  });

  // Quiz Option Buttons
  const quizBtns = document.querySelectorAll('.quiz-btn');
  const quizFeedback = document.getElementById('quiz-feedback');

  quizBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const selected = parseInt(btn.dataset.ans, 10);
      const currentQuiz = SEASONS[state.selectedSeason].quiz;

      quizFeedback.classList.remove('hidden', 'correct', 'incorrect');
      if (selected === currentQuiz.correct) {
        quizFeedback.classList.add('correct');
        quizFeedback.textContent = currentQuiz.exp;
      } else {
        quizFeedback.classList.add('incorrect');
        quizFeedback.textContent = '❌ 다시 생각해 볼까요? 자전축 기울기와 점선 궤도의 위치를 관찰해 보세요!';
      }
    });
  });
}

function updateSeasonUI(seasonKey) {
  state.selectedSeason = seasonKey;
  const sData = SEASONS[seasonKey];

  state.orbitAngle = sData.angle;
  orbitSlider.value = sData.angle;
  updateOrbitAngleUI();

  // Active button state
  seasonBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.season === seasonKey);
  });

  // Season Badge
  seasonBadge.className = `season-badge ${sData.badgeClass}`;
  seasonBadge.textContent = `${sData.emoji} ${sData.name}`;

  // Teacher Note Update
  teacherExp.innerHTML = sData.exp;

  // Quiz Question Update
  document.getElementById('quiz-question').textContent = sData.quiz.q;
  const quizBtns = document.querySelectorAll('.quiz-btn');
  sData.quiz.options.forEach((optText, idx) => {
    if (quizBtns[idx]) quizBtns[idx].textContent = optText;
  });
  document.getElementById('quiz-feedback').classList.add('hidden');
}

function updateOrbitAngleUI() {
  const angle = state.orbitAngle;
  let seasonName = '';

  if (angle >= 340 || angle < 20) {
    seasonName = ' (여름 하지 부근)';
  } else if (angle >= 70 && angle < 110) {
    seasonName = ' (가을 추분 부근)';
  } else if (angle >= 160 && angle < 200) {
    seasonName = ' (겨울 동지 부근)';
  } else if (angle >= 250 && angle < 290) {
    seasonName = ' (봄 춘분 부근)';
  }

  orbitAngleText.textContent = `${angle}°${seasonName}`;
}

// Start App when DOM ready
window.addEventListener('DOMContentLoaded', init);
