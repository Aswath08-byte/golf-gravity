"use strict";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const gameShell = document.querySelector(".game-shell");
const titleScreen = document.getElementById("titleScreen");
const levelSelect = document.getElementById("levelSelect");
const howToPlay = document.getElementById("howToPlay");
const levelGrid = document.getElementById("levelGrid");
const gameHud = document.getElementById("gameHud");
const restartButton = document.getElementById("restartButton");
const flipButton = document.getElementById("flipButton");
const hudHolesButton = document.getElementById("hudHolesButton");
const holeName = document.getElementById("holeName");
const gravityDirection = document.getElementById("gravityDirection");
const strokeCount = document.getElementById("strokeCount");
const parCount = document.getElementById("parCount");
const liveScore = document.getElementById("liveScore");
const completionRings = document.getElementById("completionRings");
const firstShotTip = document.getElementById("firstShotTip");
const stormMeter = document.getElementById("stormMeter");
const stormMeterFill = document.getElementById("stormMeterFill");
const resultScreen = document.getElementById("resultScreen");
const resultEyebrow = document.getElementById("resultEyebrow");
const resultTitle = document.getElementById("resultTitle");
const resultLabel = document.getElementById("resultLabel");
const resultStarsElement = document.getElementById("resultStars");
const finalScore = document.getElementById("finalScore");
const resultStrokes = document.getElementById("resultStrokes");
const resultTime = document.getElementById("resultTime");
const resultFlips = document.getElementById("resultFlips");
const recordScore = document.getElementById("recordScore");
const resultCompletionRings = document.getElementById("resultCompletionRings");
const normalResultActions = document.getElementById("normalResultActions");
const finalResultActions = document.getElementById("finalResultActions");
const themeToggle = document.getElementById("themeToggle");
const themeText = document.getElementById("themeText");
const muteButton = document.getElementById("muteButton");
const muteText = document.getElementById("muteText");
const FIXED_STEP = 1000 / 60;
let audioContext = null;
let muted = false;
const STATE = Object.freeze({ MENU: "MENU", PLAY: "PLAY", RESULT: "RESULT" });
const course = {
  name: "First Swing",
  par: 2,
  ball: { x: 170, y: 640, radius: 10 },
  cup: { x: 1110, y: 634, radius: 20 },
  flag: { x: 1110, baseY: 634, height: 90 },
  floor: [[0, 650], [1280, 650], [1280, 720], [0, 720]],
  ceiling: [[0, 70], [1280, 70], [1280, 0], [0, 0]],
  leftWall: [[0, 70], [28, 70], [28, 650], [0, 650]],
  rightWall: [[1252, 70], [1280, 70], [1280, 650], [1252, 650]],
  bump: [[360, 650], [430, 610], [495, 650]]
};
const gravityStormCourse = {
  name: "Gravity Storm",
  par: 3,
  ball: { x: 170, y: 640, radius: 10 },
  cup: { x: 1110, y: 634, radius: 20 },
  flag: { x: 1110, baseY: 634, height: 90 },
  floor: [[0, 650], [1280, 650], [1280, 720], [0, 720]],
  ceiling: [[0, 70], [1280, 70], [1280, 0], [0, 0]],
  leftWall: [[0, 70], [28, 70], [28, 650], [0, 650]],
  rightWall: [[1252, 70], [1280, 70], [1280, 650], [1252, 650]],
  bump: [[360, 650], [430, 610], [495, 650]],
  hangingWall: [[580, 70], [650, 70], [650, 330], [580, 330]]
};
const lookingUpCourse = {
  name: "Looking Up",
  par: 2,
  ball: { x: 170, y: 640, radius: 10 },
  cup: { x: 1110, y: 86, radius: 20 },
  flag: { x: 1110, baseY: 86, height: 90 },
  floor: [[0, 650], [1280, 650], [1280, 720], [0, 720]],
  ceiling: [[0, 70], [1280, 70], [1280, 0], [0, 0]],
  leftWall: [[0, 70], [28, 70], [28, 650], [0, 650]],
  rightWall: [[1252, 70], [1280, 70], [1280, 650], [1252, 650]],
  bump: []
};
const theWallCourse = {
  name: "The Wall",
  par: 3,
  ball: { x: 170, y: 640, radius: 10 },
  cup: { x: 1110, y: 634, radius: 20 },
  flag: { x: 1110, baseY: 634, height: 90 },
  floor: [[0, 650], [1280, 650], [1280, 720], [0, 720]],
  ceiling: [[0, 70], [1280, 70], [1280, 0], [0, 0]],
  leftWall: [[0, 70], [28, 70], [28, 650], [0, 650]],
  rightWall: [[1252, 70], [1280, 70], [1280, 650], [1252, 650]],
  bump: [],
  wall: [[580, 650], [650, 650], [650, 240], [580, 240]]
};
const theVaultCourse = {
  name: "The Vault",
  par: 4,
  ball: { x: 170, y: 640, radius: 10 },
  cup: { x: 1110, y: 634, radius: 20 },
  flag: { x: 1110, baseY: 634, height: 90 },
  floor: [[0, 650], [1280, 650], [1280, 720], [0, 720]],
  ceiling: [[0, 70], [1280, 70], [1280, 0], [0, 0]],
  leftWall: [[0, 70], [28, 70], [28, 650], [0, 650]],
  rightWall: [[1252, 70], [1280, 70], [1280, 650], [1252, 650]],
  bump: [],
  switch: { x: 640, y: 82, radius: 24 },
  gate: [[840, 650], [900, 650], [900, 430], [840, 430]]
};

const levels = [
  { name: "First Swing", unlocked: true, par: 2, hint: "Use a small bump to reach the floor cup." },
  { name: "Looking Up", unlocked: false, par: 2, hint: "Flip up and aim for the ceiling cup." },
  { name: "The Wall", unlocked: false, par: 3, hint: "Take the clear ceiling route over the wall." },
  { name: "The Vault", unlocked: false, par: 4, hint: "Touch the ceiling switch to open the gate." },
  { name: "Gravity Storm", unlocked: false, par: 3, hint: "Plan around automatic gravity flips." }
];

let currentLevel = 0;
let activeCourse = course;
let switchActivated = false;
let gateOpen = false;
let switchFlash = 0;
let stormTimer = 0;
let stormWarning = false;
let shakeTimer = 0;
let gravity = "DOWN";
let gameState = STATE.MENU;
let accumulator = 0;
let previousTime = performance.now();
let resultTimer = 0;
let resultStars = 0;
let restTimer = 0;
let strokes = 0;
let flips = 0;
let directionFlashTimer = 0;
let elapsedSeconds = 0;
let finalScoreValue = 0;
let records = {};
let bestStars = {};
let unlockedLevels = 1;
let selectedLevelIndex = 0;
let shrinkTimer = 0;
let isShrinking = false;
let previousGravity = "DOWN";
let aimPoint = null;
let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const particles = [];
const floatingMessages = [];
const trail = [];
const physics = {
  gravity: 900,
  speedCap: 1300,
  substeps: 6,
  restitution: 0.42,
  impactRestitutionThreshold: 60,
  friction: 1.4,
  restSpeedThreshold: 14,
  restDuration: 0.35
};
const ball = {
  x: course.ball.x,
  y: course.ball.y,
  vx: 0,
  vy: 0,
  radius: course.ball.radius,
  resting: true
};
let lastShotPosition = { x: course.ball.x, y: course.ball.y };

function ensureAudio() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function playTone(frequency, duration, type = "sine", volume = 0.12, slide = 0) {
  if (muted) return;
  const audio = ensureAudio();
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
  if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, frequency + slide), audio.currentTime + duration);
  gain.gain.setValueAtTime(volume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + duration);
}

function playNoise(duration, volume = 0.08) {
  if (muted) return;
  const audio = ensureAudio();
  if (!audio) return;
  const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * duration), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = buffer;
  gain.gain.setValueAtTime(volume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
  source.connect(gain);
  gain.connect(audio.destination);
  source.start();
}

function playSound(name) {
  if (muted) return;
  if (name === "shot") {
    playNoise(0.09, 0.08);
    playTone(120, 0.12, "sine", 0.08, 80);
  } else if (name === "bounce") {
    playTone(180, 0.07, "triangle", 0.07, -40);
  } else if (name === "flip") {
    playTone(260, 0.18, "sine", 0.08, 180);
  } else if (name === "storm") {
    playNoise(0.38, 0.11);
    playTone(90, 0.45, "sawtooth", 0.08, -40);
  } else if (name === "penalty") {
    playTone(160, 0.28, "square", 0.07, -90);
  } else if (name === "switch") {
    playTone(440, 0.16, "square", 0.06, 180);
    playTone(660, 0.16, "square", 0.05, 180);
  } else if (name === "cup") {
    playTone(520, 0.32, "sine", 0.08, 320);
    playTone(780, 0.35, "sine", 0.06, 220);
  }
}

  function addParticles(x, y, color, count = 10) {
    if (reducedMotion) return;
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * 100;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.55 + Math.random() * 0.35,
        color
      });
    }
  }

  function addFloatingMessage(text, color = "#ffe45e") {
    floatingMessages.push({ text, color, life: 1.2, x: canvas.width / 2, y: 230 });
  }

  function drawEffects(delta) {
    context.save();
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.life -= delta / 1000;
      if (particle.life <= 0) {
        particles.splice(index, 1);
        continue;
      }
      particle.x += particle.vx * delta / 1000;
      particle.y += particle.vy * delta / 1000;
      context.globalAlpha = Math.min(1, particle.life * 2);
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
      context.fill();
    }
    context.textAlign = "center";
    context.font = "700 22px Orbitron, Arial, sans-serif";
    for (let index = floatingMessages.length - 1; index >= 0; index -= 1) {
      const message = floatingMessages[index];
      message.life -= delta / 1000;
      if (message.life <= 0) {
        floatingMessages.splice(index, 1);
        continue;
      }
      message.y -= reducedMotion ? 0 : delta / 1000 * 30;
      context.globalAlpha = Math.min(1, message.life * 2);
      context.fillStyle = message.color;
      context.fillText(message.text, message.x, message.y);
    }
    context.restore();
  }

function drawStar(x, y, radius, alpha) {
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.restore();
}
function checkSwitch() {
  if (!activeCourse.switch || switchActivated || gameState !== STATE.PLAY) return;
  const distance = Math.hypot(ball.x - activeCourse.switch.x, ball.y - activeCourse.switch.y);
  if (distance < ball.radius + activeCourse.switch.radius) {
    switchActivated = true;
    gateOpen = true;
    switchFlash = 280;
    playSound("switch");
    addParticles(ball.x, ball.y, "#ffcf55", 18);
    addFloatingMessage("GATE OPEN", "#ffcf55");
  }

}

function drawStormWarning() {
  if (!stormWarning || currentLevel !== 4) return;
  context.save();
  context.globalAlpha = 0.16 + Math.sin(performance.now() / 90) * 0.08;
  context.fillStyle = "#ff3d9d";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.restore();
}

function drawTitleScreen() {
  context.clearRect(0, 0, canvas.width, canvas.height);

  const background = context.createLinearGradient(0, 0, 0, canvas.height);
  const isLight = gameShell.dataset.theme === "light";
  background.addColorStop(0, isLight ? "#d8def7" : "#090b20");
  background.addColorStop(0.55, isLight ? "#eef0ff" : "#17113a");
  background.addColorStop(1, isLight ? "#b9c2eb" : "#090b20");
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const stars = [
    [74, 92, 1.4, 0.85], [142, 184, 1, 0.55], [220, 76, 1.8, 0.9],
    [316, 142, 1.1, 0.65], [408, 54, 1.5, 0.75], [516, 118, 1, 0.5],
    [622, 73, 1.8, 0.95], [745, 148, 1.2, 0.7], [858, 64, 1.5, 0.8],
    [968, 126, 1, 0.55], [1084, 72, 1.7, 0.9], [1192, 168, 1.2, 0.65],
    [116, 330, 1.2, 0.6], [252, 408, 1.6, 0.85], [374, 292, 1, 0.5],
    [494, 384, 1.5, 0.75], [610, 306, 1.1, 0.65], [726, 434, 1.8, 0.9],
    [842, 318, 1, 0.55], [956, 396, 1.4, 0.75], [1108, 302, 1.2, 0.65],
    [1222, 446, 1.6, 0.85], [92, 578, 1.5, 0.75], [204, 642, 1, 0.55],
    [326, 536, 1.8, 0.9], [446, 628, 1.2, 0.65], [572, 562, 1.5, 0.75],
    [690, 650, 1, 0.55], [812, 566, 1.7, 0.85], [930, 636, 1.2, 0.65],
    [1048, 544, 1.5, 0.75], [1174, 622, 1, 0.55]
  ];

  stars.forEach(([x, y, radius, alpha]) => drawStar(x, y, radius, alpha));

  context.save();
  context.translate(640, 408);
  context.fillStyle = "#2c68a5";
  context.beginPath();
  context.arc(0, 0, 84, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#88bfe8";
  context.lineWidth = 5;
  context.stroke();
  context.fillStyle = "#63a66f";
  context.beginPath();
  context.ellipse(-30, -24, 28, 16, -0.4, 0, Math.PI * 2);
  context.ellipse(20, 24, 34, 18, 0.3, 0, Math.PI * 2);
  context.fill();
  context.restore();

}

function drawLevelPlaceholder() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  const isLight = gameShell.dataset.theme === "light";
  gradient.addColorStop(0, isLight ? "#d8def7" : "#090b20");
  gradient.addColorStop(0.55, isLight ? "#eef0ff" : "#19123d");
  gradient.addColorStop(1, isLight ? "#b9c2eb" : "#090b20");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#6d5bc2";
  context.fillRect(0, canvas.height - 86, canvas.width, 86);
  context.fillStyle = "#1a1640";
  context.fillRect(0, 0, canvas.width, 7);
  context.fillRect(0, canvas.height - 93, canvas.width, 7);

  context.save();
  context.textAlign = "center";
  context.fillStyle = "#ffffff";
  context.font = "600 30px Orbitron, Arial, sans-serif";
  context.fillText(levels[currentLevel].name.toUpperCase(), canvas.width / 2, 150);
  context.fillStyle = "#b9acff";
  context.font = "500 18px Barlow, Arial, sans-serif";
  context.fillText(`HOLE ${currentLevel + 1}`, canvas.width / 2, 185);
  context.restore();
}

function drawPolygon(points, fillStyle, strokeStyle = "#4f3d91", lineWidth = 3) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => context.lineTo(x, y));
  context.closePath();
  context.fillStyle = fillStyle;
  context.fill();
  context.strokeStyle = strokeStyle;
  context.lineWidth = lineWidth;
  context.stroke();
}

function drawCourse() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  const isLight = gameShell.dataset.theme === "light";
  const background = context.createLinearGradient(0, 0, 0, canvas.height);
  background.addColorStop(0, isLight ? "#d8def7" : "#090b20");
  background.addColorStop(0.55, isLight ? "#eef0ff" : "#17113a");
  background.addColorStop(1, isLight ? "#b9c2eb" : "#090b20");
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const hallPhase = (performance.now() / 1200) % 1;
  context.save();
  context.fillStyle = isLight ? "#aeb7df" : "#17113a";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = isLight ? "#d8def7" : "#090b20";
  context.fillRect(0, 0, canvas.width, 70);
  context.fillRect(0, 650, canvas.width, 70);
  context.strokeStyle = isLight ? "#7d6bc0" : "#4f3d91";
  context.lineWidth = 2;
  for (let x = -80 + hallPhase * 80; x < canvas.width; x += 80) {
    context.beginPath();
    context.moveTo(x, 70);
    context.lineTo(x + 45, 650);
    context.stroke();
  }
  context.restore();

  const stars = [[92, 120], [230, 180], [350, 95], [510, 160], [660, 98],
    [805, 165], [955, 105], [1100, 185], [1220, 112], [118, 310],
    [300, 360], [455, 285], [620, 340], [785, 290], [945, 365], [1150, 310]];
  context.fillStyle = isLight ? "#5b4a86" : "#ffffff";
  stars.forEach(([x, y], index) => {
    context.globalAlpha = index % 3 === 0 ? 0.8 : 0.45;
    context.beginPath();
    context.arc(x, y, index % 2 ? 1.2 : 2, 0, Math.PI * 2);
    context.fill();
  });
  context.globalAlpha = 1;

  context.save();
  context.translate(1100, 142);
  context.fillStyle = "#2c68a5";
  context.beginPath();
  context.arc(0, 0, 52, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#88bfe8";
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = "#63a66f";
  context.beginPath();
  context.ellipse(-18, -12, 18, 10, -0.4, 0, Math.PI * 2);
  context.ellipse(14, 15, 22, 11, 0.3, 0, Math.PI * 2);
  context.fill();
  context.restore();

  const directionGlow = gravity === "DOWN" ? "#63a66f" : "#8a72ff";
  context.save();
  context.globalAlpha = 0.16;
  context.fillStyle = directionGlow;
  context.shadowColor = directionGlow;
  context.shadowBlur = 36;
  context.fillRect(28, 70, 1224, 580);
  context.restore();

  const courseColor = currentLevel === 1 ? "#4a2a75" : currentLevel === 2 ? "#1d5f68" : currentLevel === 3 ? "#6b351c" : currentLevel === 4 ? "#6b2452" : "#31285f";
  const courseEdge = currentLevel === 1 ? "#9d65d1" : currentLevel === 2 ? "#55d8df" : currentLevel === 3 ? "#ff9b45" : currentLevel === 4 ? "#ff65bd" : "#7561bb";
  drawPolygon(activeCourse.ceiling, courseColor, courseEdge);
  drawPolygon(activeCourse.leftWall, courseColor, courseEdge);
  drawPolygon(activeCourse.rightWall, courseColor, courseEdge);
  drawPolygon(activeCourse.floor, courseColor, courseEdge);
  if (activeCourse.bump.length) drawPolygon(activeCourse.bump, "#4d3e85", "#9180db");
  if (activeCourse.wall) drawPolygon(activeCourse.wall, "#235a62", "#55d8df");
  if (activeCourse.hangingWall) drawPolygon(activeCourse.hangingWall, "#74275a", "#ff65bd");

  context.save();
  context.globalAlpha = 0.5;
  context.fillStyle = directionGlow;
  context.shadowColor = directionGlow;
  context.shadowBlur = 18;
  const panelOffset = (performance.now() / 900) % 1;
  for (let x = 60; x < canvas.width - 60; x += 160) {
    context.fillRect(x + panelOffset * 30, 76, 70, 5);
    context.fillRect(x - panelOffset * 30, 639, 70, 5);
  }
  context.restore();
  if (activeCourse.switch) {
    context.save();
    context.fillStyle = switchActivated ? "#ffcf55" : "#ff9b45";
    context.shadowColor = switchActivated ? "#ffcf55" : "#ff6f61";
    context.shadowBlur = switchActivated ? 22 : 10;
    context.beginPath();
    context.arc(activeCourse.switch.x, activeCourse.switch.y, activeCourse.switch.radius, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#ffffff";
    context.lineWidth = 3;
    context.stroke();
    context.restore();
  }
  if (activeCourse.gate && !gateOpen) {
    drawPolygon(activeCourse.gate, "#8a3d22", "#ff9b45");
    context.save();
    context.strokeStyle = "#ffcf55";
    context.lineWidth = 8;
    for (let y = 445; y < 650; y += 42) {
      context.beginPath();
      context.moveTo(835, y);
      context.lineTo(905, y + 28);
      context.stroke();
    }
    context.restore();
  }

  context.fillStyle = "#090b20";
  context.beginPath();
  context.ellipse(activeCourse.cup.x, activeCourse.cup.y, activeCourse.cup.radius + 4, 8, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#b7a6ff";
  context.lineWidth = 3;
  context.stroke();

  context.fillStyle = "#ff6f61";
  const flagTop = currentLevel === 1
    ? activeCourse.flag.baseY + activeCourse.flag.height
    : activeCourse.flag.baseY - activeCourse.flag.height;
  context.fillRect(activeCourse.flag.x - 2, currentLevel === 1 ? activeCourse.flag.baseY : flagTop, 4, activeCourse.flag.height);
  context.beginPath();
  context.moveTo(activeCourse.flag.x + 2, flagTop);
  context.lineTo(activeCourse.flag.x + 58, flagTop + (currentLevel === 1 ? -18 : 18));
  context.lineTo(activeCourse.flag.x + 2, flagTop + (currentLevel === 1 ? -36 : 36));
  context.closePath();
  context.fill();

  const shrinkScale = isShrinking ? Math.max(0, 1 - shrinkTimer / 0.9) : 1;
  context.save();
  context.translate(ball.x, ball.y);
  context.scale(shrinkScale, shrinkScale);
  context.translate(-ball.x, -ball.y);
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  context.fill();
  context.restore();
  context.strokeStyle = "#7d5cff";
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = "#9d8aff";
  context.beginPath();
  context.arc(ball.x - 4, ball.y - 4, 3, 0, Math.PI * 2);
  context.fill();
}

function drawTrajectoryPreview() {
  if (!aimPoint || !ball.resting) return;
  const pullX = ball.x - aimPoint.x;
  const pullY = ball.y - aimPoint.y;
  const distance = Math.hypot(pullX, pullY);
  const scale = distance > 170 ? 170 / distance : 1;
  const vx = pullX * scale * 7;
  const vy = pullY * scale * 7;
  const speed = Math.hypot(vx, vy);
  if (speed < 60) return;

  let previewX = ball.x;
  let previewY = ball.y;
  let previewVx = vx;
  let previewVy = vy;
  const previewBall = { x: previewX, y: previewY, vx: previewVx, vy: previewVy, radius: ball.radius, resting: false };
  const previewStep = (FIXED_STEP / 1000) / physics.substeps;

  context.save();
  context.strokeStyle = "#ffe45e";
  context.lineWidth = 3;
  context.setLineDash([7, 8]);
  context.beginPath();
  context.moveTo(ball.x, ball.y);
  for (let frameIndex = 0; frameIndex < 120; frameIndex += 1) {
    for (let substep = 0; substep < physics.substeps; substep += 1) {
      previewBall.vy += (gravity === "DOWN" ? physics.gravity : -physics.gravity) * previewStep;
      previewBall.x += previewBall.vx * previewStep;
      previewBall.y += previewBall.vy * previewStep;
      const savedBall = { ...ball };
      const savedRestTimer = restTimer;
      Object.assign(ball, previewBall);
      collideWithCourse();
      Object.assign(previewBall, ball);
      Object.assign(ball, savedBall);
      restTimer = savedRestTimer;
    }
    context.lineTo(previewBall.x, previewBall.y);
  }
  context.stroke();
  context.restore();
}

function drawAimingFeedback() {
  if (!aimPoint || !ball.resting) return;
  const dx = ball.x - aimPoint.x;
  const dy = ball.y - aimPoint.y;
  const distance = Math.hypot(dx, dy);
  const pullScale = distance > 170 ? 170 / distance : 1;
  const pullDistance = Math.min(170, distance);
  const power = Math.min(1, pullDistance / 170);
  const color = power > 0.85 ? "#ff6f61" : "#ffe45e";

  context.save();
  context.strokeStyle = "#ffe45e";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(ball.x, ball.y);
  context.lineTo(ball.x - dx * pullScale, ball.y - dy * pullScale);
  context.stroke();

  context.fillStyle = "rgba(9, 11, 32, 0.82)";
  context.fillRect(48, 665, 220, 18);
  context.fillStyle = color;
  context.fillRect(48, 665, 220 * power, 18);
  context.strokeStyle = "#b9acff";
  context.lineWidth = 2;
  context.strokeRect(48, 665, 220, 18);
  context.restore();
}

function drawTrail() {
  context.save();
  trail.forEach((point, index) => {
    context.globalAlpha = (index + 1) / trail.length * 0.42;
    context.fillStyle = "#b9acff";
    context.beginPath();
    context.arc(point.x, point.y, 2 + (index / trail.length) * 4, 0, Math.PI * 2);
    context.fill();
  });
  context.restore();
}

function drawReadyArrow() {
  if (!ball.resting || gameState !== STATE.PLAY) return;
  const bounce = Math.sin(performance.now() / 180) * 7;
  context.save();
  context.fillStyle = "#ffe45e";
  context.beginPath();
  context.moveTo(ball.x, ball.y - ball.radius - 24 + bounce);
  context.lineTo(ball.x - 8, ball.y - ball.radius - 38 + bounce);
  context.lineTo(ball.x + 8, ball.y - ball.radius - 38 + bounce);
  context.closePath();
  context.fill();
  context.restore();
}

function drawDirectionFlash() {
  if (directionFlashTimer <= 0) return;
  const alpha = Math.min(0.38, directionFlashTimer / 280 * 0.38);
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = gravity === "DOWN" ? "#65a9db" : "#b9acff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.restore();
}

function calculateLiveScore() {
  const extraStrokes = Math.max(0, strokes - activeCourse.par);
  const fullSeconds = Math.floor(elapsedSeconds);
  return Math.max(100, 1000 - 120 * extraStrokes - 4 * fullSeconds);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function showResult() {
  finalScoreValue = calculateLiveScore();
  const stars = strokes < activeCourse.par ? 3 : strokes === activeCourse.par ? 2 : 1;
  const label = strokes < activeCourse.par - 1
    ? "Eagle"
    : strokes < activeCourse.par
      ? "Birdie"
      : strokes === activeCourse.par
        ? "Par"
        : strokes === activeCourse.par + 1
          ? "Bogey"
          : "Double Bogey";
  const recordKey = String(currentLevel);
  const previousRecord = records[recordKey] || 0;
  if (finalScoreValue > previousRecord) {
    records[recordKey] = finalScoreValue;
    saveLocal("golfGravityRecords", records);
  }
  const previousStars = bestStars[recordKey] || 0;
  if (stars > previousStars) {
    bestStars[recordKey] = stars;
    saveLocal("golfGravityBestStars", bestStars);
  }
  if (currentLevel === 0 && !levels[1].unlocked) {
    levels[1].unlocked = true;
    unlockedLevels = Math.max(unlockedLevels, 2);
    saveLocal("golfGravityUnlockedLevels", unlockedLevels);
  } else if (currentLevel === 2 && !levels[3].unlocked) {
    levels[3].unlocked = true;
    unlockedLevels = Math.max(unlockedLevels, 4);
    saveLocal("golfGravityUnlockedLevels", unlockedLevels);
  } else if (currentLevel === 3 && !levels[4].unlocked) {
    levels[4].unlocked = true;
    unlockedLevels = Math.max(unlockedLevels, 5);
    saveLocal("golfGravityUnlockedLevels", unlockedLevels);
  } else if (currentLevel === 1 && !levels[2].unlocked) {
    levels[2].unlocked = true;
    unlockedLevels = Math.max(unlockedLevels, 3);
    saveLocal("golfGravityUnlockedLevels", unlockedLevels);
  }
  const finalHole = currentLevel === levels.length - 1;
  resultTitle.textContent = finalHole ? "Gravity Restored" : levels[currentLevel].name;
  resultLabel.textContent = finalHole ? "Station Gravity Restored" : label;
  resultEyebrow.textContent = finalHole ? "STATION RESTORED" : "HOLE COMPLETE";
  resultStarsElement.textContent = "★".repeat(stars);
  finalScore.textContent = finalScoreValue;
  resultStrokes.textContent = strokes;
  resultTime.textContent = formatTime(elapsedSeconds);
  resultFlips.textContent = flips;
  recordScore.textContent = Math.max(previousRecord, finalScoreValue);
  Array.from(resultCompletionRings.children).forEach((ring, index) => {
    ring.classList.toggle("complete", finalHole || index <= currentLevel);
  });
  normalResultActions.hidden = finalHole;
  finalResultActions.hidden = !finalHole;
  resultScreen.hidden = false;
  gameHud.hidden = true;
  gameState = STATE.RESULT;
  playSound("cup");
  addParticles(activeCourse.cup.x, activeCourse.cup.y, "#ffcf55", 26);
  addFloatingMessage(finalHole ? "GRAVITY RESTORED" : "HOLE COMPLETE", "#ffcf55");
}

function nextUnlockedLevel() {
  for (let index = currentLevel + 1; index < levels.length; index += 1) {
    if (levels[index].unlocked) return index;
  }
  return currentLevel;
}

function returnToMenu() {
  gameState = STATE.MENU;
  titleScreen.hidden = false;
  gameHud.hidden = true;
  resultScreen.hidden = true;
  levelSelect.hidden = true;
  drawTitleScreen();
  canvas.focus({ preventScroll: true });
}

function drawResult() {
  context.save();
  context.fillStyle = "rgba(4, 6, 20, 0.88)";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.textAlign = "center";
  context.fillStyle = "#ffffff";
  context.font = "700 58px Orbitron, Arial, sans-serif";
  context.fillText("HOLE COMPLETE", canvas.width / 2, 270);
  context.fillStyle = "#b9acff";
  context.font = "600 24px Orbitron, Arial, sans-serif";
  context.fillText(`PAR ${activeCourse.par}`, canvas.width / 2, 330);
  context.fillStyle = "#ffcf55";
  context.font = "700 52px Orbitron, Arial, sans-serif";
  context.fillText("★".repeat(resultStars), canvas.width / 2, 410);
  context.restore();
}

function update(delta) {
  if (gameState === STATE.PLAY) {
    elapsedSeconds += delta / 1000;
    liveScore.textContent = calculateLiveScore();
    const step = delta / 1000 / physics.substeps;
    for (let substep = 0; substep < physics.substeps; substep += 1) {
      ball.vy += (gravity === "DOWN" ? physics.gravity : -physics.gravity) * step;
      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > physics.speedCap) {
        ball.vx = (ball.vx / speed) * physics.speedCap;
        ball.vy = (ball.vy / speed) * physics.speedCap;
      }
      ball.x += ball.vx * step;
      ball.y += ball.vy * step;
      collideWithCourse();
      checkCup();
      checkOutOfBounds();
      checkSwitch();
    }
    trail.push({ x: ball.x, y: ball.y });
    if (trail.length > 28) trail.shift();
  }
  if (gameState === STATE.PLAY && currentLevel === 4) {
    stormTimer += delta;
    const stormProgress = Math.min(1, stormTimer / 3000);
    stormMeterFill.style.width = `${stormProgress * 100}%`;
    stormWarning = stormTimer >= 2250;
    stormMeter.classList.toggle("warning", stormWarning);
    if (stormTimer >= 3000) {
      stormTimer = 0;
      flipGravity();
      playSound("storm");
      shakeTimer = 220;
    }
  }
  if (shakeTimer > 0) {
    shakeTimer -= delta;
    const shakeX = (Math.random() - 0.5) * 8;
    const shakeY = (Math.random() - 0.5) * 8;
    canvas.style.transform = `translate(${shakeX}px, ${shakeY}px)`;
  } else {
    canvas.style.transform = "";
  }
  if (gameState === STATE.RESULT) {
    resultTimer += delta;
  }
  if (directionFlashTimer > 0) {
    directionFlashTimer -= delta;
  }
  if (switchFlash > 0) switchFlash -= delta;
  if (isShrinking) {
    shrinkTimer += delta / 1000;
    if (shrinkTimer >= 0.9) {
      isShrinking = false;
      shrinkTimer = 0;
      showResult();
    }
    drawEffects(delta);
  }

  function pointInPolygon(x, y, points) {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
      const xi = points[i][0];
      const yi = points[i][1];
      const xj = points[j][0];
      const yj = points[j][1];
      const intersects = ((yi > y) !== (yj > y))
        && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
      if (intersects) inside = !inside;
    }

    return inside;
  }

  function checkCup() {
    if (isShrinking || gameState !== STATE.PLAY) return;
    const distance = Math.hypot(ball.x - activeCourse.cup.x, ball.y - activeCourse.cup.y);
    const speed = Math.hypot(ball.vx, ball.vy);
    if (distance < activeCourse.cup.radius && speed < 450) {
      isShrinking = true;
      shrinkTimer = 0;
      ball.vx = 0;
      ball.vy = 0;
    }
  }

  function checkOutOfBounds() {
    if (gameState !== STATE.PLAY || isShrinking) return;
    const outside = ball.x < -30 || ball.x > canvas.width + 30
      || ball.y < -30 || ball.y > canvas.height + 30;
    if (!outside) return;
    strokes += 1;
    playSound("penalty");
    addParticles(ball.x, ball.y, "#ff6f61", 14);
    addFloatingMessage("OUT OF BOUNDS +1", "#ff6f61");
    strokeCount.textContent = strokes;
    ball.x = lastShotPosition.x;
    ball.y = lastShotPosition.y;
    ball.vx = 0;
    ball.vy = 0;
    ball.resting = true;
    restTimer = 0;
    gravity = previousGravity;
    gravityDirection.textContent = gravity;
    gravityDirection.style.color = gravity === "DOWN" ? "#65a9db" : "#b9acff";
  }

  function closestPointOnSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared));
    return { x: ax + t * dx, y: ay + t * dy };
  }

  function resolvePolygonCollision(points) {
    let closest = null;
    let closestDistance = Infinity;
    for (let i = 0; i < points.length; i += 1) {
      const next = (i + 1) % points.length;
      const point = closestPointOnSegment(ball.x, ball.y, points[i][0], points[i][1], points[next][0], points[next][1]);
      const dx = ball.x - point.x;
      const dy = ball.y - point.y;
      const distance = Math.hypot(dx, dy);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = { x: point.x, y: point.y, dx, dy, distance };
      }
    }
    if (!closest || closestDistance > ball.radius) return false;
    const inside = pointInPolygon(ball.x, ball.y, points);
    let nx;
    let ny;
    if (closestDistance > 0) {
      nx = closest.dx / closestDistance;
      ny = closest.dy / closestDistance;
    } else {
      const edgeX = points[1][0] - points[0][0];
      const edgeY = points[1][1] - points[0][1];
      nx = -edgeY;
      ny = edgeX;
      const normalLength = Math.hypot(nx, ny);
      nx /= normalLength;
      ny /= normalLength;
    }
    if (inside) {
      nx = -nx;
      ny = -ny;
    }
    const penetration = ball.radius - closestDistance;
    ball.x += nx * penetration;
    ball.y += ny * penetration;
    const normalVelocity = ball.vx * nx + ball.vy * ny;
    if (normalVelocity < 0) {
      const impactSpeed = Math.abs(normalVelocity);
      const restitution = impactSpeed > physics.impactRestitutionThreshold
        ? physics.restitution
        : 0;
      ball.vx -= (1 + restitution) * normalVelocity * nx;
      ball.vy -= (1 + restitution) * normalVelocity * ny;
      const tangentX = -ny;
      const tangentY = nx;
      const tangentVelocity = ball.vx * tangentX + ball.vy * tangentY;
      const frictionAmount = Math.min(1, physics.friction * 0.016);
      ball.vx -= tangentVelocity * tangentX * frictionAmount;
      ball.vy -= tangentVelocity * tangentY * frictionAmount;
      if (impactSpeed > 90) playSound("bounce");
    }
    return true;
  }

  function collideWithCourse() {
    const polygons = [activeCourse.floor, activeCourse.ceiling, activeCourse.leftWall, activeCourse.rightWall, activeCourse.bump, activeCourse.wall, activeCourse.hangingWall, gateOpen ? null : activeCourse.gate].filter((polygon) => polygon && polygon.length);
    polygons.forEach(resolvePolygonCollision);
    let bumpSurfaceY = null;
    if (ball.x >= 360 && ball.x <= 430) {
      bumpSurfaceY = 650 - 0.5714286 * (ball.x - 360);
    } else if (ball.x > 430 && ball.x <= 495) {
      bumpSurfaceY = 610 + 0.6153846 * (ball.x - 430);
    }
    const gravityFacingSurface = gravity === "DOWN"
      ? ball.y + ball.radius >= activeCourse.floor[0][1] - 1
        || (bumpSurfaceY !== null && Math.abs(ball.y + ball.radius - bumpSurfaceY) < 2)
      : ball.y - ball.radius <= activeCourse.ceiling[0][1] + 1;
    const lowSpeed = Math.hypot(ball.vx, ball.vy) < physics.restSpeedThreshold;
    if (gravityFacingSurface && lowSpeed) {
      restTimer += (FIXED_STEP / 1000) / physics.substeps;
    } else {
      restTimer = 0;
    }
    ball.resting = restTimer >= physics.restDuration;
    if (ball.resting) {
      ball.vx = 0;
      ball.vy = 0;
    }
  }
}

function render() {
  if (gameState === STATE.MENU) {
    drawTitleScreen();
  } else if (gameState === STATE.PLAY) {
    drawCourse();
    drawTrail();
    drawTrajectoryPreview();
    drawAimingFeedback();
    drawReadyArrow();
    drawDirectionFlash();
    drawStormWarning();
    drawEffects(0);
  } else if (gameState === STATE.RESULT) {
    drawCourse();
    drawResult();
  }

}

function frame(now) {
  const elapsed = Math.min(now - previousTime, 250);
  previousTime = now;
  accumulator += elapsed;
  while (accumulator >= FIXED_STEP) {
    update(FIXED_STEP);
    accumulator -= FIXED_STEP;
  }
  render();
  requestAnimationFrame(frame);
}

function renderLevelGrid() {
  levelGrid.replaceChildren();
  levels.forEach((level, index) => {
    const button = document.createElement("button");
    button.className = "level-card";
    button.type = "button";
    button.disabled = !level.unlocked;
    const record = records[String(index)] || 0;
    const stars = bestStars[String(index)] || 0;
    const lockedMessage = `LOCKED · Complete hole ${index} to unlock`;
    button.innerHTML = level.unlocked
      ? `<strong class="card-hole">${index + 1}</strong><span class="card-name">${level.name}</span><span class="card-hint">${level.hint}</span><span class="card-stats">PAR ${level.par} · ${"★".repeat(stars)}${"☆".repeat(3 - stars)} · BEST ${record || "—"}</span>`
      : `<strong class="card-hole">${index + 1}</strong><span class="card-name">${level.name}</span><span class="card-hint">${lockedMessage}</span><span class="card-stats">PAR ${level.par} · LOCKED</span>`;
    button.classList.toggle("selected", index === selectedLevelIndex);
    button.addEventListener("click", () => {
      if (level.unlocked) enterLevel(index);
    });
    button.addEventListener("focus", () => {
      selectedLevelIndex = index;
      updateSelectedCard();
    });
    levelGrid.appendChild(button);
  });
}

function updateSelectedCard() {
  Array.from(levelGrid.children).forEach((card, index) => {
    card.classList.toggle("selected", index === selectedLevelIndex);
  });
}

function selectLevel(index) {
  selectedLevelIndex = Math.max(0, Math.min(levels.length - 1, index));
  updateSelectedCard();
  levelGrid.children[selectedLevelIndex]?.focus();
}

function enterLevel(index) {
  currentLevel = index;
  activeCourse = index === 0 ? course : index === 1 ? lookingUpCourse : index === 2 ? theWallCourse : index === 3 ? theVaultCourse : gravityStormCourse;
  titleScreen.hidden = true;
  levelSelect.hidden = true;
  gameHud.hidden = false;
  restartButton.disabled = false;
  flipButton.disabled = false;
  hudHolesButton.disabled = false;
  holeName.textContent = levels[index].name;
  parCount.textContent = activeCourse.par;
  strokeCount.textContent = "0";
  firstShotTip.hidden = index > 2 && index !== 4;
  stormMeter.hidden = index !== 4;
  stormTimer = 0;
  stormWarning = false;
  stormMeter.classList.remove("warning");
  stormMeterFill.style.width = "0";
  switchActivated = false;
  gateOpen = false;
  switchFlash = 0;
  Array.from(completionRings.children).forEach((ring, ringIndex) => {
    ring.classList.toggle("active", ringIndex === index);
    ring.classList.toggle("complete", ringIndex < index);
  });
  gravity = "DOWN";
  gravityDirection.textContent = gravity;
  gravityDirection.style.color = "#65a9db";
  ball.x = activeCourse.ball.x;
  ball.y = activeCourse.ball.y;
  ball.vx = 0;
  ball.vy = 0;
  ball.resting = true;
  lastShotPosition = { x: ball.x, y: ball.y };
  previousGravity = gravity;
  aimPoint = null;
  trail.length = 0;
  directionFlashTimer = 0;
  restTimer = 0;
  strokes = 0;
  flips = 0;
  elapsedSeconds = 0;
  isShrinking = false;
  shrinkTimer = 0;
  liveScore.textContent = "1000";
  strokeCount.textContent = "0";
  previousGravity = gravity;
  gameState = STATE.PLAY;
  resultScreen.hidden = true;
  firstShotTip.innerHTML = index === 1
    ? "<strong>LOOKING UP</strong><span>Flip gravity to rise. The ceiling cup is on the right.</span>"
    : index === 2
      ? "<strong>THE WALL</strong><span>Flip up, travel along the clear ceiling route, then drop beyond the wall.</span>"
      : index === 3
        ? "<strong>THE VAULT</strong><span>Flip up, touch the ceiling switch, then enter the floor cup beyond the open gate.</span>"
        : index === 4
          ? "<strong>GRAVITY STORM</strong><span>Gravity flips every 3 seconds. Use the storm meter and warning to plan your route.</span>"
      : "<strong>FIRST SHOT</strong><span>Drag backward from the resting ball, then release.</span>";
  accumulator = 0;
  drawCourse();
  canvas.focus({ preventScroll: true });
}

function openLevelSelect() {
  selectedLevelIndex = Math.max(0, levels.findIndex((level) => level.unlocked));
  renderLevelGrid();
  levelSelect.hidden = false;
  restartButton.disabled = true;
  flipButton.disabled = true;
  hudHolesButton.disabled = true;
  requestAnimationFrame(() => levelGrid.children[selectedLevelIndex]?.focus());
}

function setTheme(theme) {
  gameShell.dataset.theme = theme;
  const isLight = theme === "light";
  themeText.textContent = isLight ? "Dark" : "Light";
  themeToggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} theme`);
  drawTitleScreen();
}

document.getElementById("startButton").addEventListener("click", () => enterLevel(0));
document.getElementById("holesButton").addEventListener("click", openLevelSelect);
document.getElementById("howButton").addEventListener("click", () => {
  howToPlay.hidden = false;
});
document.getElementById("closeHowButton").addEventListener("click", () => {
  howToPlay.hidden = true;
});
document.getElementById("closeLevelsButton").addEventListener("click", () => {
  levelSelect.hidden = true;
  if (gameState === STATE.PLAY) {
    restartButton.disabled = false;
    flipButton.disabled = false;
    hudHolesButton.disabled = false;
  } else if (gameState === STATE.RESULT) {
    resultScreen.hidden = false;
    gameHud.hidden = true;
  }
  canvas.focus({ preventScroll: true });
});
document.getElementById("hudHolesButton").addEventListener("click", openLevelSelect);
document.getElementById("resultHolesButton").addEventListener("click", () => {
  resultScreen.hidden = true;
  openLevelSelect();
});
document.getElementById("restartButton").addEventListener("click", () => enterLevel(currentLevel));
document.getElementById("retryButton").addEventListener("click", () => enterLevel(currentLevel));
document.getElementById("nextButton").addEventListener("click", () => {
  enterLevel(nextUnlockedLevel());
});
document.getElementById("finalReplayButton").addEventListener("click", () => enterLevel(4));
document.getElementById("finalMenuButton").addEventListener("click", returnToMenu);
document.getElementById("flipButton").addEventListener("click", () => {
  flipGravity();
});
document.getElementById("gameCanvas").addEventListener("pointerdown", (event) => {
  if (gameState !== STATE.PLAY || !ball.resting) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const pointerX = (event.clientX - rect.left) * scaleX;
  const pointerY = (event.clientY - rect.top) * scaleY;
  const distance = Math.hypot(pointerX - ball.x, pointerY - ball.y);
  if (distance <= ball.radius + 18) {
    canvas.dataset.dragging = "true";
    aimPoint = { x: pointerX, y: pointerY };
    canvas.setPointerCapture(event.pointerId);
  }
});
canvas.addEventListener("pointermove", (event) => {
  if (canvas.dataset.dragging !== "true") return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const pointerX = (event.clientX - rect.left) * scaleX;
  const pointerY = (event.clientY - rect.top) * scaleY;
  aimPoint = { x: pointerX, y: pointerY };
  const dx = ball.x - pointerX;
  const dy = ball.y - pointerY;
  const distance = Math.hypot(dx, dy);
  const maxPull = 170;
  const scale = distance > maxPull ? maxPull / distance : 1;
  canvas.dataset.pullX = String(dx * scale);
  canvas.dataset.pullY = String(dy * scale);
});
function testStormRoute() {
  const route = [
    { time: 0, vx: 430, vy: -526.4940464455445, gravity: "UP" },
    { time: 0.1, gravity: "DOWN" },
    { time: 0.9, gravity: "UP" },
    { time: 1.0, gravity: "DOWN" },
    { time: 1.1, gravity: "UP" },
    { time: 1.2, gravity: "DOWN" },
    { time: 1.7, gravity: "UP" },
    { time: 2.2, gravity: "DOWN" }
  ];
  let x = gravityStormCourse.ball.x;
  let y = gravityStormCourse.ball.y;
  let vx = route[0].vx;
  let vy = route[0].vy;
  let direction = route[0].gravity;
  let previousTime = 0;
  const positionAt = (targetTime) => {
    let sampleX = gravityStormCourse.ball.x;
    let sampleY = gravityStormCourse.ball.y;
    let sampleVy = route[0].vy;
    let sampleDirection = route[0].gravity;
    let samplePreviousTime = 0;
    for (let index = 1; index < route.length; index += 1) {
      const nextTime = Math.min(route[index].time, targetTime);
      const duration = nextTime - samplePreviousTime;
      const acceleration = sampleDirection === "DOWN" ? 900 : -900;
      sampleX += route[0].vx * duration;
      sampleY += sampleVy * duration + 0.5 * acceleration * duration * duration;
      sampleVy += acceleration * duration;
      samplePreviousTime = nextTime;
      if (nextTime >= targetTime) break;
      sampleDirection = route[index].gravity;
    }
    if (samplePreviousTime < targetTime) {
      const duration = targetTime - samplePreviousTime;
      const acceleration = sampleDirection === "DOWN" ? 900 : -900;
      sampleX += route[0].vx * duration;
      sampleY += sampleVy * duration + 0.5 * acceleration * duration * duration;
    }
    return { x: sampleX, y: sampleY };
  };
  for (let index = 1; index < route.length; index += 1) {
    const duration = route[index].time - previousTime;
    const acceleration = direction === "DOWN" ? 900 : -900;
    x += vx * duration;
    y += vy * duration + 0.5 * acceleration * duration * duration;
    vy += acceleration * duration;
    direction = route[index].gravity;
    previousTime = route[index].time;
  }
  const duration = 2.35 - previousTime;
  const acceleration = direction === "DOWN" ? 900 : -900;
  x += vx * duration;
  y += vy * duration + 0.5 * acceleration * duration * duration;
  vy += acceleration * duration;
  const speed = Math.hypot(vx, vy);
  const cupDistance = Math.hypot(x - gravityStormCourse.cup.x, y - gravityStormCourse.cup.y);
  const entryY = positionAt(0.953).y;
  const exitY = positionAt(1.116).y;
  const wallClearance = entryY > 340 && exitY > 340;
  return { x, y, vx, vy, speed, cupDistance, wallClearance, solvable: cupDistance < 30 && speed < 450 && wallClearance };
}
canvas.addEventListener("pointerup", () => {
  if (canvas.dataset.dragging !== "true") return;
  const pullX = Number(canvas.dataset.pullX || 0);
  const pullY = Number(canvas.dataset.pullY || 0);
  const launchSpeed = Math.hypot(pullX, pullY) * 7;
  if (launchSpeed >= 60) {
    ball.vx = pullX * 7;
    ball.vy = pullY * 7;
    ball.resting = false;
    strokes += 1;
    playSound("shot");
    addParticles(ball.x, ball.y, "#ffe45e", 8);
    strokeCount.textContent = strokes;
    firstShotTip.hidden = true;
    lastShotPosition = { x: ball.x, y: ball.y };
    previousGravity = gravity;
  }

  restTimer = 0;
  delete canvas.dataset.dragging;
  delete canvas.dataset.pullX;
  delete canvas.dataset.pullY;
  aimPoint = null;
});
canvas.addEventListener("pointercancel", cancelAim);
window.addEventListener("blur", cancelAim);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) cancelAim();
});

function cancelAim() {
  delete canvas.dataset.dragging;
  delete canvas.dataset.pullX;
  delete canvas.dataset.pullY;
  aimPoint = null;
}
document.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  const isGameplayKey = ["r", "l", "m", "enter", " "].includes(key);
  if (isGameplayKey) event.preventDefault();
  if (levelSelect.hidden === false && key === "enter") return;
  if (key === "r" && gameState === STATE.PLAY && !restartButton.disabled) {
    enterLevel(currentLevel);
  } else if (key === "l" && gameState === STATE.PLAY && !hudHolesButton.disabled) {
    openLevelSelect();
  } else if (key === "m" && (gameState === STATE.PLAY || gameState === STATE.RESULT)) {
    returnToMenu();
  } else if (key === "enter" && gameState === STATE.MENU) {
    enterLevel(0);
  } else if (key === "enter" && gameState === STATE.RESULT) {
    if (currentLevel === levels.length - 1) {
      enterLevel(4);
    } else {
      enterLevel(nextUnlockedLevel());
    }
  }
});
document.addEventListener("keydown", (event) => {
  if (event.repeat || event.code !== "Space" || gameState !== STATE.PLAY) return;
  event.preventDefault();
  flipGravity();
});
canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  if (gameState === STATE.PLAY) {
    flipGravity();
  }
});
function flipGravity() {
  if (gameState !== STATE.PLAY) return;
  gravity = gravity === "DOWN" ? "UP" : "DOWN";
  gravityDirection.textContent = gravity;
  gravityDirection.style.color = gravity === "DOWN" ? "#65a9db" : "#b9acff";
  directionFlashTimer = 280;
  flips += 1;
  playSound("flip");
  addParticles(ball.x, ball.y, gravity === "DOWN" ? "#63a66f" : "#8a72ff", 12);
  addFloatingMessage(gravity, gravity === "DOWN" ? "#63a66f" : "#8a72ff");
  if (firstShotTip && !firstShotTip.hidden) firstShotTip.hidden = true;
  restTimer = 0;
  ball.resting = false;
}
themeToggle.addEventListener("click", () => {
  setTheme(gameShell.dataset.theme === "dark" ? "light" : "dark");
});
muteButton.addEventListener("click", () => {
  muted = !muted;
  saveLocal("golfGravityMuted", muted);
  muteText.textContent = muted ? "Unmute" : "Mute";
  muteButton.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
  ensureAudio();
});
document.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  if (levelSelect.hidden) return;
  if (/^[1-5]$/.test(event.key)) {
    event.preventDefault();
    selectLevel(Number(event.key) - 1);
  } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    event.preventDefault();
    selectLevel(selectedLevelIndex + 1);
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    event.preventDefault();
    selectLevel(selectedLevelIndex - 1);
  } else if (event.key === "Enter") {
    event.preventDefault();
    if (levels[selectedLevelIndex].unlocked) enterLevel(selectedLevelIndex);
  }
});

setTheme("dark");
muted = loadLocal("golfGravityMuted", false);
muteText.textContent = muted ? "Unmute" : "Mute";
muteButton.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
const stormRouteTest = testStormRoute();
if (!stormRouteTest.solvable) {
  throw new Error("Gravity Storm route test failed");
}
records = loadLocal("golfGravityRecords", {});
bestStars = loadLocal("golfGravityBestStars", {});
const storedUnlockedLevels = loadLocal("golfGravityUnlockedLevels", 1);
unlockedLevels = Math.max(1, Number(storedUnlockedLevels) || 1);
levels[0].unlocked = true;
for (let index = 1; index < unlockedLevels && index < levels.length; index += 1) {
  levels[index].unlocked = true;
}
requestAnimationFrame(frame);
