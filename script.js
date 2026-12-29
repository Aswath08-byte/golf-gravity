"use strict";

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");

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
  background.addColorStop(0, "#090b20");
  background.addColorStop(0.55, "#17113a");
  background.addColorStop(1, "#090b20");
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

  context.save();
  context.textAlign = "center";
  context.fillStyle = "#ffffff";
  context.shadowColor = "#7d5cff";
  context.shadowBlur = 22;
  context.font = "700 78px Arial, Helvetica, sans-serif";
  context.fillText("GOLF GRAVITY", 640, 208);
  context.shadowBlur = 0;
  context.fillStyle = "#b8a8ff";
  context.font = "600 22px Arial, Helvetica, sans-serif";
  context.fillText("5-HOLE SPACE STATION PUZZLE", 640, 250);
  context.restore();
}

drawTitleScreen();
