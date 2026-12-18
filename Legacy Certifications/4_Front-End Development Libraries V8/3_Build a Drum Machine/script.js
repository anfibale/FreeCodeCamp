const pads = document.querySelectorAll('.drum-pad');
const display = document.getElementById('display');

function formatClipName(rawId) {
  return rawId.replace(/-/g, ' ');
}

function triggerPad(pad) {
  if (!pad) return;

  const audio = pad.querySelector('audio.clip');
  if (!audio) return;

  audio.currentTime = 0;
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {});
  }

  display.innerText = formatClipName(pad.id);

  pad.classList.add('is-active');
  window.setTimeout(() => {
    pad.classList.remove('is-active');
  }, 130);
}

pads.forEach((pad) => {
  pad.addEventListener('click', () => {
    triggerPad(pad);
  });
});

document.addEventListener('keydown', (event) => {
  if (event.repeat) return;

  const key = event.key.toUpperCase();
  const audio = document.getElementById(key);
  if (audio && audio.classList.contains('clip')) {
    const pad = audio.closest('.drum-pad');
    triggerPad(pad);
  }
});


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