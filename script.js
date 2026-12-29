"use strict";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const gameShell = document.querySelector(".game-shell");
const titleScreen = document.getElementById("titleScreen");
const levelSelect = document.getElementById("levelSelect");
const howToPlay = document.getElementById("howToPlay");
const levelGrid = document.getElementById("levelGrid");
const gameHud = document.getElementById("gameHud");
const holeName = document.getElementById("holeName");
const gravityDirection = document.getElementById("gravityDirection");
const themeToggle = document.getElementById("themeToggle");
const themeText = document.getElementById("themeText");

const levels = [
  { name: "First Swing", unlocked: true },
  { name: "Looking Up", unlocked: false },
  { name: "The Wall", unlocked: false },
  { name: "The Vault", unlocked: false },
  { name: "Gravity Storm", unlocked: false }
];

let currentLevel = 0;
let gravity = "DOWN";

function drawStar(x, y, radius, alpha) {
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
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

function renderLevelGrid() {
  levelGrid.replaceChildren();
  levels.forEach((level, index) => {
    const button = document.createElement("button");
    button.className = "level-card";
    button.type = "button";
    button.disabled = !level.unlocked;
    button.innerHTML = `<strong>${index + 1}</strong><span>${level.unlocked ? level.name : "LOCKED"}</span>`;
    button.addEventListener("click", () => enterLevel(index));
    levelGrid.appendChild(button);
  });
}

function enterLevel(index) {
  currentLevel = index;
  titleScreen.hidden = true;
  levelSelect.hidden = true;
  gameHud.hidden = false;
  holeName.textContent = levels[index].name;
  gravity = "DOWN";
  gravityDirection.textContent = gravity;
  drawLevelPlaceholder();
}

function openLevelSelect() {
  renderLevelGrid();
  levelSelect.hidden = false;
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
});
document.getElementById("hudHolesButton").addEventListener("click", openLevelSelect);
document.getElementById("restartButton").addEventListener("click", () => enterLevel(currentLevel));
document.getElementById("flipButton").addEventListener("click", () => {
  gravity = gravity === "DOWN" ? "UP" : "DOWN";
  gravityDirection.textContent = gravity;
});
themeToggle.addEventListener("click", () => {
  setTheme(gameShell.dataset.theme === "dark" ? "light" : "dark");
});

setTheme("dark");
