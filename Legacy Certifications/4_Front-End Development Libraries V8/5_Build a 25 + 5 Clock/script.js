const breakLengthEl = document.getElementById('break-length');
const sessionLengthEl = document.getElementById('session-length');
const timerLabelEl = document.getElementById('timer-label');
const timeLeftEl = document.getElementById('time-left');
const timerPanelEl = document.querySelector('.timer-panel');
const beepEl = document.getElementById('beep');

const breakDecrementBtn = document.getElementById('break-decrement');
const breakIncrementBtn = document.getElementById('break-increment');
const sessionDecrementBtn = document.getElementById('session-decrement');
const sessionIncrementBtn = document.getElementById('session-increment');
const startStopBtn = document.getElementById('start_stop');
const resetBtn = document.getElementById('reset');

let breakLength = 5;
let sessionLength = 25;
let mode = 'Session'; // 'Session' | 'Break'
let timeLeftSeconds = sessionLength * 60;
let isRunning = false;
let intervalId = null;
let pendingSwitch = false;

function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}`;
}

function render() {
  breakLengthEl.innerText = String(breakLength);
  sessionLengthEl.innerText = String(sessionLength);
  timerLabelEl.innerText = mode;
  timeLeftEl.innerText = formatTime(timeLeftSeconds);

  if (timerPanelEl) {
    timerPanelEl.classList.toggle('is-low', timeLeftSeconds < 60);
  }
}

function playBeep() {
  if (!beepEl) return;
  beepEl.currentTime = 0;
  const promise = beepEl.play();
  if (promise && typeof promise.catch === 'function') {
    promise.catch(() => {});
  }
}

function stopBeep() {
  if (!beepEl) return;
  beepEl.pause();
  beepEl.currentTime = 0;
}

function tick() {
  if (pendingSwitch) {
    pendingSwitch = false;
    if (mode === 'Session') {
      mode = 'Break';
      timeLeftSeconds = breakLength * 60;
    } else {
      mode = 'Session';
      timeLeftSeconds = sessionLength * 60;
    }
    render();
    return;
  }

  if (timeLeftSeconds > 0) {
    timeLeftSeconds -= 1;
    render();

    if (timeLeftSeconds === 0) {
      playBeep();
      pendingSwitch = true;
    }
  }
}

function startTimer() {
  if (isRunning) return;
  isRunning = true;
  intervalId = window.setInterval(tick, 1000);
}

function pauseTimer() {
  isRunning = false;
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

function toggleStartStop() {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function resetClock() {
  pauseTimer();
  stopBeep();
  breakLength = 5;
  sessionLength = 25;
  mode = 'Session';
  pendingSwitch = false;
  timeLeftSeconds = sessionLength * 60;
  render();
}

breakDecrementBtn.addEventListener('click', () => {
  if (isRunning) return;
  if (breakLength > 1) {
    breakLength -= 1;
    if (mode === 'Break') {
      pendingSwitch = false;
      timeLeftSeconds = breakLength * 60;
    }
    render();
  }
});

breakIncrementBtn.addEventListener('click', () => {
  if (isRunning) return;
  if (breakLength < 60) {
    breakLength += 1;
    if (mode === 'Break') {
      pendingSwitch = false;
      timeLeftSeconds = breakLength * 60;
    }
    render();
  }
});

sessionDecrementBtn.addEventListener('click', () => {
  if (isRunning) return;
  if (sessionLength > 1) {
    sessionLength -= 1;
    if (mode === 'Session') {
      pendingSwitch = false;
      timeLeftSeconds = sessionLength * 60;
    }
    render();
  }
});

sessionIncrementBtn.addEventListener('click', () => {
  if (isRunning) return;
  if (sessionLength < 60) {
    sessionLength += 1;
    if (mode === 'Session') {
      pendingSwitch = false;
      timeLeftSeconds = sessionLength * 60;
    }
    render();
  }
});

startStopBtn.addEventListener('click', toggleStartStop);
resetBtn.addEventListener('click', resetClock);

render();


(function addBackToHubButton() {
  if (document.querySelector('.fcc-back-btn')) return;

  const bar = document.createElement('div');
  bar.className = 'fcc-hub-bar';

  const link = document.createElement('a');
  link.href = '../index.html';
  link.className = 'fcc-back-btn';
  link.textContent = '← Voltar aos Projetos';

  bar.appendChild(link);
  document.body.prepend(bar);
})();