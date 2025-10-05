/* =========================
   Preload + Skeleton toggle
   ========================= */
(function preloadAssets() {
  const root = document.body;
  root.setAttribute('aria-busy', 'true');

  const assets = ['images/logo.png', 'images/chip.png'];
  const loadImg = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve(); // fail open
    img.src = src;
  });

  const minDelay = new Promise((r) => setTimeout(r, 800)); // ensure shimmer is visible
  const imgs = Promise.all(assets.map(loadImg));

  let done = false;
  function finish() {
    if (done) return;
    done = true;
    root.classList.remove('is-loading');
    root.removeAttribute('aria-busy');
    resizeConfettiCanvas();
  }

  Promise.all([imgs, minDelay]).then(finish);
  setTimeout(finish, 3500); // safety timeout
})();

/* Year in footer */
const yearSpan = document.getElementById('year');
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

/* =========================
   Mobile nav toggle
   ========================= */
(function setupNavToggle(){
  const btn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      document.body.classList.remove('nav-open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
})();

/* =========================
   Flip behavior + subtle click sound
   ========================= */
const card = document.getElementById('card3d');
const flipBtn = document.getElementById('flipBtn');

let audioCtx = null;
function playClick() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'square';
    o.frequency.value = 900;
    g.gain.value = 0.04;
    o.connect(g).connect(audioCtx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.12);
    o.stop(audioCtx.currentTime + 0.13);
  } catch { /* ignore */ }
}
function flip(force) {
  const willFlip = typeof force === 'boolean' ? force : !card.classList.contains('flipped');
  card.classList.toggle('flipped', willFlip);
  card.setAttribute('aria-pressed', willFlip ? 'true' : 'false');
  playClick();
}
card.addEventListener('click', () => flip());
card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
flipBtn?.addEventListener('click', () => flip());

/* =========================
   Live form bindings
   ========================= */
const uiName   = document.getElementById('uiName');
const uiNumber = document.getElementById('uiNumber');
const uiExpiry = document.getElementById('uiExpiry');
const uiCVV    = document.getElementById('uiCVV');
const uiBIN    = document.getElementById('uiBIN');
const uiType   = document.getElementById('uiType');

const nameI   = document.getElementById('name');
const numberI = document.getElementById('number');
const expiryI = document.getElementById('expiry');
const cvvI    = document.getElementById('cvv');
const tierI   = document.getElementById('tier');
const themeI  = document.getElementById('theme');
const numberHelp = document.getElementById('numberHelp');

const onlyDigits = (v) => v.replace(/\D/g, '');
const chunk = (str, n) => (str.match(new RegExp(`.{1,${n}}`, 'g')) || []).join(' ');
const luhnValid = (num) => {
  const arr = onlyDigits(num).split('').reverse().map(x => +x);
  const sum = arr.reduce((acc, d, i) => acc + (i % 2 ? ((d *= 2) > 9 ? d - 9 : d) : d), 0);
  return sum % 10 === 0 && onlyDigits(num).length >= 12;
};
function detectBIN(num) {
  const n = onlyDigits(num);
  const bin = n.slice(0, 6);
  let type = 'Credit';
  if (/^4/.test(n)) type = 'Visa • Contactless';
  else if (/^5[1-5]/.test(n) || /^2(2[2-9]|[3-6]\d|7[01]|720)/.test(n)) type = 'Mastercard • Contactless';
  else if (/^3[47]/.test(n)) type = 'Amex • Contactless';
  return { bin: bin.replace(/(\d{4})(\d{2})/, '$1 $2'), type };
}
function toUpperTR(str){ return str.replace(/i/g,'İ').replace(/ı/g,'I').toUpperCase('tr-TR'); }

nameI?.addEventListener('input', () => {
  uiName.textContent = (nameI.value ? toUpperTR(nameI.value) : 'PREM KUMAR SHAHI');
});
numberI?.addEventListener('input', () => {
  const digits = onlyDigits(numberI.value).slice(0, 19);
  const formatted = chunk(digits, 4);
  numberI.value = formatted;
  uiNumber.innerHTML = formatted.replace(/ /g, '&nbsp;') || '8050&nbsp;2030&nbsp;3020&nbsp;5040';
  if (digits.length >= 12) {
    const ok = luhnValid(digits);
    numberHelp.textContent = ok ? 'Looks valid ✓' : 'Number fails Luhn check';
    numberHelp.style.color = ok ? '#9cffad' : '#ff9d9d';
  } else {
    numberHelp.textContent = '';
  }
  const meta = detectBIN(digits);
  if (meta.bin) uiBIN.textContent = meta.bin || '—';
  if (meta.type) uiType.textContent = meta.type || 'Credit';
});
expiryI?.addEventListener('input', () => {
  let v = onlyDigits(expiryI.value).slice(0, 4);
  if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
  expiryI.value = v; uiExpiry.textContent = v || '05/28';
});
cvvI?.addEventListener('focus', () => flip(true));
cvvI?.addEventListener('blur', () => flip(false));
cvvI?.addEventListener('input', () => {
  const v = onlyDigits(cvvI.value).slice(0, 4);
  cvvI.value = v; uiCVV.textContent = `CVV ${v || '005'}`;
});
tierI?.addEventListener('change', () => { document.querySelector('.issuer-small').textContent = tierI.value; });
themeI?.addEventListener('change', () => { document.body.setAttribute('data-theme', themeI.value); });

/* =========================
   Parallax Tilt (desktop & most emulators)
   ========================= */
(function setupParallaxTilt() {
  const el = document.getElementById('card3d');
  if (!el) return;

  // Enable if pointer is fine OR device does not expose touch events (covers most desktop emulators)
  const mqlPointer = window.matchMedia && window.matchMedia('(pointer: fine)');
  const isFine = mqlPointer ? mqlPointer.matches : !('ontouchstart' in window);
  if (!isFine) return;

  let raf = null;
  const MAX_RX = 10, MAX_RY = 12;
  let targetRx = 0, targetRy = 0;

  function onMove(e) {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = (x - rect.width/2) / (rect.width/2);
    const ny = (y - rect.height/2) / (rect.height/2);
    targetRx = (-ny) * MAX_RX;
    targetRy = (nx) * MAX_RY;
    if (!raf) raf = requestAnimationFrame(applyTilt);
  }
  function applyTilt() {
    const styles = getComputedStyle(el);
    const currentRx = parseFloat(styles.getPropertyValue('--rx')) || 0;
    const currentRy = parseFloat(styles.getPropertyValue('--ry')) || 0;
    const nextRx = currentRx + (targetRx - currentRx) * 0.18;
    const nextRy = currentRy + (targetRy - currentRy) * 0.18;
    el.style.setProperty('--rx', `${nextRx}deg`);
    el.style.setProperty('--ry', `${nextRy}deg`);
    if (Math.abs(nextRx - targetRx) < 0.2 && Math.abs(nextRy - targetRy) < 0.2) { raf = null; return; }
    raf = requestAnimationFrame(applyTilt);
  }
  function resetTilt(){ targetRx = 0; targetRy = 0; if (!raf) raf = requestAnimationFrame(applyTilt); }

  el.addEventListener('mousemove', onMove);
  el.addEventListener('mouseleave', resetTilt);
})();

/* =========================
   Installments + Confetti
   ========================= */
const amtI  = document.getElementById('amt');
const instI = document.getElementById('inst');
const feeI  = document.getElementById('fee');
const outEl = document.getElementById('instOut');
const approveBtn = document.getElementById('approveBtn');

const fmtTRY = (v) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(v || 0);

function calcInstallments() {
  const amt = parseFloat(amtI.value || '0');
  const n   = parseInt(instI.value || '1', 10);
  const fee = parseFloat(feeI.value || '0') / 100;
  if (!amt || amt <= 0) { outEl.textContent = 'Enter an amount to see totals.'; return { total:0, monthly:0, n:1 }; }
  const total = amt * (1 + fee);
  const monthly = n > 1 ? total / n : total;
  outEl.innerHTML = `Total: <b>${fmtTRY(total)}</b> • Monthly: <b>${fmtTRY(monthly)}</b> • Terms: <b>${n}</b>`;
  return { total, monthly, n };
}
['input','change'].forEach(evt => {
  amtI?.addEventListener(evt, calcInstallments);
  instI?.addEventListener(evt, calcInstallments);
  feeI?.addEventListener(evt, calcInstallments);
});
calcInstallments();

/* Confetti */
const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas.getContext('2d');
function resizeConfettiCanvas(){ confettiCanvas.width = window.innerWidth; confettiCanvas.height = window.innerHeight; }
window.addEventListener('resize', resizeConfettiCanvas);

function confettiBurst() {
  resizeConfettiCanvas();
  const colors = ['#ff6a00','#f44336','#ffd54f','#66bb6a','#29b6f6','#ab47bc'];
  const particles = [];
  const count = 160;
  const originX = window.innerWidth / 2;
  const originY = Math.min(window.innerHeight * 0.35, 400);

  for (let i = 0; i < count; i++) {
    particles.push({
      x: originX + (Math.random() - 0.5) * 120,
      y: originY + (Math.random() - 0.5) * 40,
      r: 2 + Math.random() * 4,
      c: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 6,
      vy: - (2 + Math.random() * 6),
      g: 0.18 + Math.random() * 0.12,
      a: 1
    });
  }

  const start = performance.now();
  function frame(t) {
    const elapsed = t - start;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles.forEach(p => {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.a -= 0.008;
      ctx.globalAlpha = Math.max(p.a, 0);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c; ctx.fill();
    });
    ctx.globalAlpha = 1;
    if (elapsed < 1600) requestAnimationFrame(frame); else ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
  }
  requestAnimationFrame(frame);
}

approveBtn?.addEventListener('click', () => {
  const digits = onlyDigits(numberI?.value || '');
  const valid = luhnValid(digits);
  calcInstallments();
  if (valid) { confettiBurst(); outEl.innerHTML += ' • <b>Approved</b> 🎉'; }
  else { outEl.innerHTML += ' • <b>Card number looks invalid</b>'; }
});
