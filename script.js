// Нежный снег: снежинки появляются с разной скоростью и плавно исчезают.
const snow = document.getElementById('snow');
const symbols = ['✦', '✧', '❄', '·'];

function makeSnowflake() {
  const flake = document.createElement('span');
  flake.className = 'snowflake';
  flake.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  const size = 8 + Math.random() * 12;
  const duration = 8 + Math.random() * 10;
  flake.style.left = `${Math.random() * 100}vw`;
  flake.style.fontSize = `${size}px`;
  flake.style.opacity = `${0.25 + Math.random() * 0.55}`;
  flake.style.animationDuration = `${duration}s`;
  flake.style.setProperty('--drift', `${-45 + Math.random() * 90}px`);
  snow.appendChild(flake);
  window.setTimeout(() => flake.remove(), duration * 1000);
}

for (let i = 0; i < 22; i++) {
  window.setTimeout(makeSnowflake, i * 260);
}
window.setInterval(makeSnowflake, 480);

// Небольшая подсветка подарка при наведении/касании.
const giftCard = document.querySelector('.gift-card');
giftCard.addEventListener('pointermove', (event) => {
  const rect = giftCard.getBoundingClientRect();
  giftCard.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
  giftCard.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
});


// Билет доступен для стирания с 00:00 1 января 2027 года
// по местному времени устройства посетителя. Тестовых режимов нет.
const unlockAt = new Date(2027, 0, 1, 0, 0, 0).getTime();
const countdownWrap = document.getElementById('countdown-wrap');
const scratchArea = document.getElementById('scratch-area');
const scratchCanvas = document.getElementById('scratch-canvas');
const scratchHint = document.getElementById('scratch-hint');
const giftNote = document.getElementById('gift-note');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
let ticketUnlocked = false;

function setupScratchCard() {
  const rect = scratchCanvas.getBoundingClientRect();
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  scratchCanvas.width = Math.round(rect.width * dpr);
  scratchCanvas.height = Math.round(rect.height * dpr);
  const ctx = scratchCanvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
  gradient.addColorStop(0, '#d6b77f');
  gradient.addColorStop(.48, '#a98250');
  gradient.addColorStop(1, '#e1c895');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, rect.width, rect.height);

  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(255,244,218,${Math.random() * .12})`;
    ctx.fillRect(Math.random() * rect.width, Math.random() * rect.height, 1.2, 1.2);
  }
  ctx.strokeStyle = 'rgba(255,239,202,.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(10, 10, rect.width - 20, rect.height - 20);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#513a27';
  ctx.font = '600 10px Manrope, sans-serif';
  ctx.fillText('СЕКРЕТНЫЙ НОВОГОДНИЙ БИЛЕТ', rect.width / 2, rect.height / 2 - 12);
  ctx.font = '22px Georgia, serif';
  ctx.fillText('✧  ✦  ✧', rect.width / 2, rect.height / 2 + 17);
  ctx.globalCompositeOperation = 'destination-out';

  let drawing = false;
  let scratched = false;
  let lastCheck = 0;

  function scratchAt(event) {
    if (!drawing || scratched) return;
    const box = scratchCanvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.arc(event.clientX - box.left, event.clientY - box.top, 19, 0, Math.PI * 2);
    ctx.fill();

    const now = Date.now();
    if (now - lastCheck > 450) {
      lastCheck = now;
      const pixels = ctx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
      let transparent = 0;
      for (let i = 3; i < pixels.length; i += 64) {
        if (pixels[i] < 80) transparent++;
      }
      if (transparent / (pixels.length / 64) > 0.38) {
        scratched = true;
        scratchArea.classList.add('scratched');
        scratchHint.textContent = '♡';
        giftNote.textContent = 'с новым годом! ♡';
      }
    }
  }

  scratchCanvas.addEventListener('pointerdown', (event) => {
    drawing = true;
    scratchCanvas.setPointerCapture(event.pointerId);
    scratchAt(event);
  });
  scratchCanvas.addEventListener('pointermove', scratchAt);
  scratchCanvas.addEventListener('pointerup', () => { drawing = false; });
  scratchCanvas.addEventListener('pointercancel', () => { drawing = false; });
}

function unlockTicket() {
  if (ticketUnlocked) return;
  ticketUnlocked = true;
  scratchArea.classList.add('unlocked-ticket');
  scratchCanvas.classList.remove('locked');
  scratchHint.textContent = '✧ потри, чтобы увидеть подарок ✧';
  giftNote.textContent = 'теперь можно потереть билетик ♡';
}

function updateCountdown() {
  const remaining = unlockAt - Date.now();
  if (remaining <= 0) {
    countdownWrap.hidden = true;
    unlockTicket();
    window.clearInterval(countdownTimer);
    return;
  }

  const totalSeconds = Math.floor(remaining / 1000);
  hoursEl.textContent = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  minutesEl.textContent = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  secondsEl.textContent = String(totalSeconds % 60).padStart(2, '0');
}

setupScratchCard();
updateCountdown();
const countdownTimer = window.setInterval(updateCountdown, 250);
