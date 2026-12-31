
const countdownScreen = document.getElementById("countdownScreen");
const finalScreen = document.getElementById("finalCountdown");
const celebrationScreen = document.getElementById("celebration");

const bigNumber = document.getElementById("bigNumber");

let celebrationStarted = false;
let previousSecond = -1;

// Midnight on 1 January 2027, Indian Standard Time.
const targetTime = new Date("2027-01-01T00:00:00+05:30").getTime();

function pad(number) {
  return String(number).padStart(2, "0");
}

function startCelebration() {
  if (celebrationStarted) return;

  celebrationStarted = true;

  countdownScreen.classList.add("hidden");
  finalScreen.classList.add("hidden");
  celebrationScreen.classList.remove("hidden");

  // Automatic opening fireworks!
  for (let i = 0; i < 12; i++) {
    setTimeout(() => {
      createFirework(
        Math.random() * window.innerWidth,
        Math.random() * window.innerHeight * 0.75
      );
    }, i * 220);
  }

  // Continue random celebration fireworks.
  const celebrationInterval = setInterval(() => {
    if (!celebrationStarted) {
      clearInterval(celebrationInterval);
      return;
    }

    createFirework(
      Math.random() * window.innerWidth,
      Math.random() * window.innerHeight * 0.65
    );
  }, 900);
}

function updateTimer() {
  const now = Date.now();
  const difference = targetTime - now;

  if (difference <= 0) {
    startCelebration();
    return;
  }

  const totalSeconds = Math.floor(difference / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  document.getElementById("days").textContent = pad(days);
  document.getElementById("hours").textContent = pad(hours);
  document.getElementById("minutes").textContent = pad(minutes);
  document.getElementById("seconds").textContent = pad(seconds);

  // Last 10 seconds countdown.
  if (difference <= 10000) {
    countdownScreen.classList.add("hidden");
    finalScreen.classList.remove("hidden");

    if (totalSeconds !== previousSecond) {
      bigNumber.textContent = totalSeconds;
      bigNumber.style.animation = "none";
      void bigNumber.offsetWidth;
      bigNumber.style.animation = "numberPop .9s ease";
      previousSecond = totalSeconds;
    }
  }
}

// Check frequently so the transition happens right at midnight.
updateTimer();
setInterval(updateTimer, 100);

// FIREWORKS ENGINE

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let particles = [];
let width = window.innerWidth;
let height = window.innerHeight;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * ratio;
  canvas.height = height * ratio;

  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const colours = [
  "#00f7ff",
  "#ff2bd6",
  "#9d4edd",
  "#ffffff",
  "#ffcc00",
  "#00ff99"
];

function createFirework(x, y) {
  const colour = colours[
    Math.floor(Math.random() * colours.length)
  ];

  const amount = 65 + Math.floor(Math.random() * 35);

  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 5 + 1.5;

    particles.push({
      x: x,
      y: y,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      life: 65 + Math.random() * 25,
      maxLife: 90,

      size: Math.random() * 2.5 + 1,
      colour: Math.random() > 0.25
        ? colour
        : colours[Math.floor(Math.random() * colours.length)]
    });
  }
}

// Every mouse click or finger touch creates fireworks.
document.addEventListener("pointerdown", (event) => {
  createFirework(event.clientX, event.clientY);
});

// Fireworks animation.
function animateFireworks() {
  ctx.clearRect(0, 0, width, height);

  particles = particles.filter(p => p.life > 0);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;

    p.vy += 0.035;
    p.vx *= 0.985;

    p.life--;

    const opacity = Math.max(0, p.life / p.maxLife);

    ctx.beginPath();

    ctx.globalAlpha = opacity;
    ctx.fillStyle = p.colour;

    ctx.shadowBlur = 15;
    ctx.shadowColor = p.colour;

    ctx.arc(
      p.x,
      p.y,
      p.size,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  requestAnimationFrame(animateFireworks);
}

animateFireworks();
