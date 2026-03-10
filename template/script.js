const stopwatchTab = document.getElementById("stopwatchTab");
const countdownTab = document.getElementById("countdownTab");
const mainDisplay = document.getElementById("mainDisplay");
const modeLabel = document.getElementById("modeLabel");
const countdownInputs = document.getElementById("countdownInputs");
const helperText = document.getElementById("helperText");
const fullscreenBtn = document.getElementById("fullscreenBtn");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

const hoursInput = document.getElementById("hours");
const minutesInput = document.getElementById("minutes");
const secondsInput = document.getElementById("seconds");

const presetButtons = document.querySelectorAll("[data-preset]");
const timerCard = document.querySelector(".timer-card");

let mode = "stopwatch";
let intervalId = null;
let running = false;

let stopwatchElapsed = 0;
let stopwatchStartTime = 0;

let countdownRemaining = 0;
let countdownEndTime = 0;
let countdownInitial = 0;

function setMode(newMode) {
  mode = newMode;
  clearTimer();
  timerCard.classList.remove("finished");

  if (mode === "stopwatch") {
    stopwatchTab.classList.add("active");
    countdownTab.classList.remove("active");
    stopwatchTab.setAttribute("aria-selected", "true");
    countdownTab.setAttribute("aria-selected", "false");

    modeLabel.textContent = "Cronómetro";
    countdownInputs.classList.add("hidden");
    mainDisplay.textContent = formatStopwatch(0);
    helperText.textContent = "Pulsa iniciar para comenzar el cronómetro.";
  } else {
    countdownTab.classList.add("active");
    stopwatchTab.classList.remove("active");
    countdownTab.setAttribute("aria-selected", "true");
    stopwatchTab.setAttribute("aria-selected", "false");

    modeLabel.textContent = "Cuenta atrás";
    countdownInputs.classList.remove("hidden");
    updateCountdownFromInputs();
    helperText.textContent = "Configura el tiempo y pulsa iniciar.";
  }
}

function clearTimer() {
  clearInterval(intervalId);
  intervalId = null;
  running = false;
  stopwatchElapsed = 0;
  stopwatchStartTime = 0;
  countdownRemaining = 0;
  countdownEndTime = 0;
  countdownInitial = 0;
}

function startTimer() {
  if (running) return;

  timerCard.classList.remove("finished");

  if (mode === "stopwatch") {
    running = true;
    stopwatchStartTime = Date.now() - stopwatchElapsed;

    intervalId = setInterval(() => {
      stopwatchElapsed = Date.now() - stopwatchStartTime;
      mainDisplay.textContent = formatStopwatch(stopwatchElapsed);
    }, 100);

    helperText.textContent = "Cronómetro en marcha.";
  } else {
    if (!countdownRemaining) {
      updateCountdownFromInputs();
    }

    if (countdownRemaining <= 0) {
      helperText.textContent = "Introduce un tiempo mayor que cero.";
      return;
    }

    running = true;
    countdownEndTime = Date.now() + countdownRemaining;

    intervalId = setInterval(() => {
      countdownRemaining = Math.max(0, countdownEndTime - Date.now());
      mainDisplay.textContent = formatCountdown(countdownRemaining);

      if (countdownRemaining <= 0) {
        finishCountdown();
      }
    }, 100);

    helperText.textContent = "Cuenta atrás en marcha.";
  }
}

function pauseTimer() {
  if (!running) return;

  clearInterval(intervalId);
  intervalId = null;
  running = false;

  if (mode === "stopwatch") {
    stopwatchElapsed = Date.now() - stopwatchStartTime;
    helperText.textContent = "Cronómetro pausado.";
  } else {
    countdownRemaining = Math.max(0, countdownEndTime - Date.now());
    helperText.textContent = "Cuenta atrás pausada.";
  }
}

function resetTimer() {
  clearInterval(intervalId);
  intervalId = null;
  running = false;
  timerCard.classList.remove("finished");

  if (mode === "stopwatch") {
    stopwatchElapsed = 0;
    mainDisplay.textContent = formatStopwatch(0);
    helperText.textContent = "Cronómetro reiniciado.";
  } else {
    updateCountdownFromInputs();
    helperText.textContent = "Cuenta atrás reiniciada.";
  }
}

function updateCountdownFromInputs() {
  const hours = sanitize(hoursInput.value, 0, 99);
  const minutes = sanitize(minutesInput.value, 0, 59);
  const seconds = sanitize(secondsInput.value, 0, 59);

  hoursInput.value = hours;
  minutesInput.value = minutes;
  secondsInput.value = seconds;

  countdownRemaining = ((hours * 60 * 60) + (minutes * 60) + seconds) * 1000;
  countdownInitial = countdownRemaining;
  mainDisplay.textContent = formatCountdown(countdownRemaining);
}

function finishCountdown() {
  clearInterval(intervalId);
  intervalId = null;
  running = false;
  countdownRemaining = 0;
  mainDisplay.textContent = "00:00:00";
  helperText.textContent = "Tiempo finalizado.";
  timerCard.classList.add("finished");
  playBeep();
}

function sanitize(value, min, max) {
  const num = Number(value);
  if (Number.isNaN(num)) return min;
  return Math.min(max, Math.max(min, Math.floor(num)));
}

function formatStopwatch(ms) {
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(ms / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${tenths}`;
}

function formatCountdown(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function applyPreset(seconds) {
  if (mode !== "countdown") {
    setMode("countdown");
  }

  clearInterval(intervalId);
  intervalId = null;
  running = false;
  timerCard.classList.remove("finished");

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  hoursInput.value = hours;
  minutesInput.value = minutes;
  secondsInput.value = secs;

  updateCountdownFromInputs();
  helperText.textContent = `Preset cargado: ${seconds} segundos.`;
}

function playBeep() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.type = "square";
  oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
  gainNode.gain.setValueAtTime(0.12, audioContext.currentTime);

  oscillator.start();

  setTimeout(() => {
    oscillator.stop();
    audioContext.close();
  }, 350);
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    helperText.textContent = "No se pudo activar la pantalla completa.";
  }
}

stopwatchTab.addEventListener("click", () => setMode("stopwatch"));
countdownTab.addEventListener("click", () => setMode("countdown"));

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);
fullscreenBtn.addEventListener("click", toggleFullscreen);

[hoursInput, minutesInput, secondsInput].forEach(input => {
  input.addEventListener("input", () => {
    if (mode === "countdown" && !running) {
      updateCountdownFromInputs();
    }
  });
});

presetButtons.forEach(button => {
  button.addEventListener("click", () => {
    applyPreset(Number(button.dataset.preset));
  });
});

setMode("stopwatch");
