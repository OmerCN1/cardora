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
   Helper Functions (needed for random card generation)
   ========================= */
const onlyDigits = (v) => v.replace(/\D/g, '');

function detectBIN(num) {
  const n = onlyDigits(num);
  const bin = n.slice(0, 6);
  let type = 'Kredi';
  if (/^4/.test(n)) type = 'Visa • Temassız';
  else if (/^5[1-5]/.test(n) || /^2(2[2-9]|[3-6]\d|7[01]|720)/.test(n)) type = 'Mastercard • Temassız';
  else if (/^3[47]/.test(n)) type = 'Amex • Temassız';
  return { bin: bin.replace(/(\d{4})(\d{2})/, '$1 $2'), type };
}

/* =========================
   Generate Random Card Data
   ========================= */
function generateRandomCardNumber() {
  // Generate a valid Luhn card number
  const prefixes = ['4', '5', '37', '6'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  let number = prefix;
  
  // Fill with random digits
  while (number.length < 15) {
    number += Math.floor(Math.random() * 10).toString();
  }
  
  // Calculate Luhn check digit
  const arr = number.split('').reverse().map(x => +x);
  const sum = arr.reduce((acc, d, i) => acc + (i % 2 ? ((d *= 2) > 9 ? d - 9 : d) : d), 0);
  const checkDigit = (10 - (sum % 10)) % 10;
  number += checkDigit.toString();
  
  return number;
}

function generateRandomName() {
  const firstNames = ['JAMES', 'MARY', 'JOHN', 'PATRICIA', 'ROBERT', 'JENNIFER', 'MICHAEL', 'LINDA', 'WILLIAM', 'ELIZABETH', 'DAVID', 'BARBARA', 'RICHARD', 'SUSAN', 'JOSEPH', 'JESSICA', 'THOMAS', 'SARAH', 'CHARLES', 'KAREN'];
  const lastNames = ['SMITH', 'JOHNSON', 'WILLIAMS', 'BROWN', 'JONES', 'GARCIA', 'MILLER', 'DAVIS', 'RODRIGUEZ', 'MARTINEZ', 'HERNANDEZ', 'LOPEZ', 'WILSON', 'ANDERSON', 'THOMAS', 'TAYLOR', 'MOORE', 'JACKSON', 'MARTIN', 'LEE'];
  
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  return `${firstName} ${lastName}`;
}

function generateRandomExpiry() {
  const now = new Date();
  const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
  const year = String((now.getFullYear() % 100) + Math.floor(Math.random() * 5) + 1).padStart(2, '0');
  return `${month}/${year}`;
}

function generateRandomCVV() {
  return String(Math.floor(Math.random() * 900) + 100);
}

// Initialize with random data (run after DOM is ready)
(function initializeRandomCard() {
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeRandomCard);
    return;
  }
  
  const randomNumber = generateRandomCardNumber();
  const randomName = generateRandomName();
  const randomExpiry = generateRandomExpiry();
  const randomCVV = generateRandomCVV();
  
  // Update UI elements
  const uiNumber = document.getElementById('uiNumber');
  const uiName = document.getElementById('uiName');
  const uiExpiry = document.getElementById('uiExpiry');
  const uiCVV = document.getElementById('uiCVV');
  
  if (uiNumber) {
    const formatted = randomNumber.match(/.{1,4}/g).join('&nbsp;');
    uiNumber.innerHTML = formatted;
  }
  
  if (uiName) {
    uiName.textContent = randomName;
  }
  
  if (uiExpiry) {
    uiExpiry.textContent = randomExpiry;
  }
  
  if (uiCVV) {
    uiCVV.textContent = `CVV ${randomCVV}`;
  }
  
  // Update form inputs 
  const numberI = document.getElementById('number');
  const nameI = document.getElementById('name');
  const expiryI = document.getElementById('expiry');
  const cvvI = document.getElementById('cvv');
  
  if (numberI) {
    numberI.value = randomNumber.match(/.{1,4}/g).join(' ');
  }
  
  if (nameI) {
    nameI.value = randomName;
  }
  
  if (expiryI) {
    expiryI.value = randomExpiry;
  }
  
  if (cvvI) {
    cvvI.value = randomCVV;
  }
  
  // Update BIN and Type
  const meta = detectBIN(randomNumber);
  const uiBIN = document.getElementById('uiBIN');
  const uiType = document.getElementById('uiType');
  
  if (meta.bin && uiBIN) {
    uiBIN.textContent = meta.bin;
  }
  if (meta.type && uiType) {
    uiType.textContent = meta.type;
  }
})();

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

if (card) {
  card.addEventListener('click', () => flip());
  card.addEventListener('keydown', (e) => { 
    if (e.key === 'Enter' || e.key === ' ') { 
      e.preventDefault(); 
      flip(); 
    } 
  });
}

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
const resetBtn = document.getElementById('resetBtn');

const chunk = (str, n) => (str.match(new RegExp(`.{1,${n}}`, 'g')) || []).join(' ');

const luhnValid = (num) => {
  const arr = onlyDigits(num).split('').reverse().map(x => +x);
  const sum = arr.reduce((acc, d, i) => acc + (i % 2 ? ((d *= 2) > 9 ? d - 9 : d) : d), 0);
  return sum % 10 === 0 && onlyDigits(num).length >= 12;
};

function toUpperTR(str) { 
  return str.replace(/i/g,'İ').replace(/ı/g,'I').toUpperCase('tr-TR'); 
}

// Reset form
resetBtn?.addEventListener('click', () => {
  if (nameI) nameI.value = '';
  if (numberI) numberI.value = '';
  if (expiryI) expiryI.value = '';
  if (cvvI) cvvI.value = '';
  if (tierI) tierI.value = 'World • Platinum';
  if (themeI) themeI.value = 'purple-red';
  
  // Trigger updates
  if (nameI) nameI.dispatchEvent(new Event('input'));
  if (numberI) numberI.dispatchEvent(new Event('input'));
  if (expiryI) expiryI.dispatchEvent(new Event('input'));
  if (cvvI) cvvI.dispatchEvent(new Event('input'));
  if (tierI) tierI.dispatchEvent(new Event('change'));
  if (themeI) themeI.dispatchEvent(new Event('change'));
  
  flip(false);
});

nameI?.addEventListener('input', () => {
  if (uiName) {
    uiName.textContent = (nameI.value ? toUpperTR(nameI.value) : '');
  }
});

numberI?.addEventListener('input', () => {
  const digits = onlyDigits(numberI.value).slice(0, 19);
  const formatted = chunk(digits, 4);
  numberI.value = formatted;
  
  if (uiNumber) {
    uiNumber.innerHTML = formatted.replace(/ /g, '&nbsp;') || '';
  }
  
  if (digits.length >= 12) {
    const ok = luhnValid(digits);
    if (numberHelp) {
      numberHelp.textContent = ok ? '✓ Geçerli görünüyor' : '✗ Luhn kontrolü başarısız';
      numberHelp.style.color = ok ? '#9cffad' : '#ff9d9d';
    }
  } else {
    if (numberHelp) numberHelp.textContent = '';
  }
  
  const meta = detectBIN(digits);
  if (meta.bin && uiBIN) uiBIN.textContent = meta.bin || '—';
  if (meta.type && uiType) uiType.textContent = meta.type || 'Kredi';
});

expiryI?.addEventListener('input', () => {
  let v = onlyDigits(expiryI.value).slice(0, 4);
  if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
  expiryI.value = v;
  if (uiExpiry) uiExpiry.textContent = v || '';
});

cvvI?.addEventListener('focus', () => flip(true));
cvvI?.addEventListener('blur', () => flip(false));
cvvI?.addEventListener('input', () => {
  const v = onlyDigits(cvvI.value).slice(0, 4);
  cvvI.value = v;
  if (uiCVV) uiCVV.textContent = v ? `CVV ${v}` : 'CVV';
});

tierI?.addEventListener('change', () => { 
  const tierEl = document.querySelector('.issuer-small');
  if (tierEl) tierEl.textContent = tierI.value; 
});

themeI?.addEventListener('change', () => { 
  document.body.setAttribute('data-theme', themeI.value); 
});

/* =========================
   Parallax Tilt (desktop & most emulators)
   ========================= */
(function setupParallaxTilt() {
  const el = document.getElementById('card3d');
  if (!el) return;

  const mqlPointer = window.matchMedia && window.matchMedia('(pointer: fine)');
  const isFine = mqlPointer ? mqlPointer.matches : !('ontouchstart' in window);
  if (!isFine) return;

  let raf = null;
  const MAX_RX = 12, MAX_RY = 15;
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
    if (Math.abs(nextRx - targetRx) < 0.2 && Math.abs(nextRy - targetRy) < 0.2) { 
      raf = null; 
      return; 
    }
    raf = requestAnimationFrame(applyTilt);
  }
  
  function resetTilt() { 
    targetRx = 0; 
    targetRy = 0; 
    if (!raf) raf = requestAnimationFrame(applyTilt); 
  }

  el.addEventListener('mousemove', onMove);
  el.addEventListener('mouseleave', resetTilt);
})();

/* =========================
   Installments + Payment Schedule
   ========================= */
const amtI  = document.getElementById('amt');
const instI = document.getElementById('inst');
const feeI  = document.getElementById('fee');
const totalAmountEl = document.getElementById('totalAmount');
const monthlyPaymentEl = document.getElementById('monthlyPayment');
const installmentCountEl = document.getElementById('installmentCount');
const approveBtn = document.getElementById('approveBtn');
const scheduleBtn = document.getElementById('scheduleBtn');
const scheduleList = document.getElementById('scheduleList');

const fmtTRY = (v) => new Intl.NumberFormat('tr-TR', { 
  style: 'currency', 
  currency: 'TRY',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}).format(v || 0);

let currentSchedule = [];

function calcInstallments() {
  const amt = parseFloat(amtI?.value || '0');
  const n   = parseInt(instI?.value || '1', 10);
  const fee = parseFloat(feeI?.value || '0') / 100;
  
  if (!amt || amt <= 0) { 
    if (totalAmountEl) totalAmountEl.textContent = '₺0,00';
    if (monthlyPaymentEl) monthlyPaymentEl.textContent = '₺0,00';
    if (installmentCountEl) installmentCountEl.textContent = '0';
    return { total: 0, monthly: 0, n: 1 }; 
  }
  
  const total = amt * (1 + fee);
  const monthly = n > 1 ? total / n : total;
  
  if (totalAmountEl) totalAmountEl.textContent = fmtTRY(total);
  if (monthlyPaymentEl) monthlyPaymentEl.textContent = fmtTRY(monthly);
  if (installmentCountEl) installmentCountEl.textContent = n.toString();
  
  return { total, monthly, n };
}

function generatePaymentSchedule(total, monthly, n) {
  if (n <= 1) {
    currentSchedule = [];
    return;
  }
  
  const schedule = [];
  const today = new Date();
  
  for (let i = 0; i < n; i++) {
    const paymentDate = new Date(today);
    paymentDate.setMonth(today.getMonth() + i + 1);
    paymentDate.setDate(1); // First day of month
    
    schedule.push({
      number: i + 1,
      date: paymentDate,
      amount: i === n - 1 ? total - (monthly * (n - 1)) : monthly // Adjust last payment
    });
  }
  
  currentSchedule = schedule;
  renderPaymentSchedule();
}

function renderPaymentSchedule() {
  if (!scheduleList) return;
  
  if (currentSchedule.length === 0) {
    scheduleList.innerHTML = '<p class="empty-state">Ödeme takvimi görüntülemek için planı onaylayın</p>';
    return;
  }
  
  scheduleList.innerHTML = currentSchedule.map(item => {
    const dateStr = item.date.toLocaleDateString('tr-TR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    return `
      <div class="schedule-item">
        <div class="schedule-number">${item.number}</div>
        <div class="schedule-date">${dateStr}</div>
        <div class="schedule-amount">${fmtTRY(item.amount)}</div>
      </div>
    `;
  }).join('');
}

['input', 'change'].forEach(evt => {
  amtI?.addEventListener(evt, calcInstallments);
  instI?.addEventListener(evt, calcInstallments);
  feeI?.addEventListener(evt, calcInstallments);
});

scheduleBtn?.addEventListener('click', () => {
  const result = calcInstallments();
  if (result.total > 0) {
    generatePaymentSchedule(result.total, result.monthly, result.n);
  }
});

calcInstallments();

/* =========================
   Confetti
   ========================= */
const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas?.getContext('2d');

function resizeConfettiCanvas() { 
  if (confettiCanvas) {
    confettiCanvas.width = window.innerWidth; 
    confettiCanvas.height = window.innerHeight; 
  }
}

window.addEventListener('resize', resizeConfettiCanvas);

function confettiBurst() {
  if (!confettiCanvas || !ctx) return;
  
  resizeConfettiCanvas();
  const colors = ['#ff6a00', '#f44336', '#ffd54f', '#66bb6a', '#29b6f6', '#ab47bc', '#9c27b0', '#e53935'];
  const particles = [];
  const count = 200;
  const originX = window.innerWidth / 2;
  const originY = Math.min(window.innerHeight * 0.35, 400);

  for (let i = 0; i < count; i++) {
    particles.push({
      x: originX + (Math.random() - 0.5) * 150,
      y: originY + (Math.random() - 0.5) * 50,
      r: 3 + Math.random() * 5,
      c: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 8,
      vy: -(3 + Math.random() * 8),
      g: 0.2 + Math.random() * 0.15,
      a: 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.2
    });
  }

  const start = performance.now();
  function frame(t) {
    const elapsed = t - start;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    particles.forEach(p => {
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.a -= 0.006;
      p.rotation += p.rotationSpeed;
      
      ctx.save();
      ctx.globalAlpha = Math.max(p.a, 0);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    
    ctx.globalAlpha = 1;
    if (elapsed < 2000) {
      requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }
  requestAnimationFrame(frame);
}

approveBtn?.addEventListener('click', () => {
  const digits = onlyDigits(numberI?.value || '');
  const valid = luhnValid(digits);
  const result = calcInstallments();
  
  if (result.total > 0) {
    generatePaymentSchedule(result.total, result.monthly, result.n);
  }
  
  if (valid && result.total > 0) { 
    confettiBurst();
    if (monthlyPaymentEl) {
      monthlyPaymentEl.style.animation = 'pulse 0.5s ease';
      setTimeout(() => {
        if (monthlyPaymentEl) monthlyPaymentEl.style.animation = '';
      }, 500);
    }
  }
});

/* =========================
   Interest Calculator
   ========================= */
const debtAmountI = document.getElementById('debtAmount');
const interestRateI = document.getElementById('interestRate');
const paymentMonthsI = document.getElementById('paymentMonths');
const calcInterestBtn = document.getElementById('calcInterestBtn');
const interestResult = document.getElementById('interestResult');

calcInterestBtn?.addEventListener('click', () => {
  const debt = parseFloat(debtAmountI?.value || '0');
  const rate = parseFloat(interestRateI?.value || '0') / 100;
  const months = parseInt(paymentMonthsI?.value || '1', 10);
  
  if (!debt || debt <= 0 || !rate || rate <= 0 || !months || months <= 0) {
    if (interestResult) {
      interestResult.innerHTML = '<p style="color: var(--muted);">Lütfen geçerli değerler girin</p>';
    }
    return;
  }
  
  // Compound interest calculation
  const monthlyRate = rate;
  const totalWithInterest = debt * Math.pow(1 + monthlyRate, months);
  const totalInterest = totalWithInterest - debt;
  const monthlyPayment = totalWithInterest / months;
  
  if (interestResult) {
    interestResult.innerHTML = `
      <div class="calc-result-item">
        <span>Toplam Borç:</span>
        <strong>${fmtTRY(totalWithInterest)}</strong>
      </div>
      <div class="calc-result-item">
        <span>Toplam Faiz:</span>
        <strong>${fmtTRY(totalInterest)}</strong>
      </div>
      <div class="calc-result-item">
        <span>Aylık Ödeme:</span>
        <strong>${fmtTRY(monthlyPayment)}</strong>
      </div>
      <div class="calc-result-item">
        <span>Faiz Oranı (Toplam):</span>
        <strong>${((totalInterest / debt) * 100).toFixed(2)}%</strong>
      </div>
    `;
  }
});

/* =========================
   Credit Limit Calculator
   ========================= */
const monthlyIncomeI = document.getElementById('monthlyIncome');
const creditScoreI = document.getElementById('creditScore');
const calcLimitBtn = document.getElementById('calcLimitBtn');
const limitResult = document.getElementById('limitResult');

const creditMultipliers = {
  excellent: 0.5,
  good: 0.4,
  fair: 0.3,
  poor: 0.2
};

calcLimitBtn?.addEventListener('click', () => {
  const income = parseFloat(monthlyIncomeI?.value || '0');
  const score = creditScoreI?.value || 'good';
  const multiplier = creditMultipliers[score] || 0.4;
  
  if (!income || income <= 0) {
    if (limitResult) {
      limitResult.innerHTML = '<p style="color: var(--muted);">Lütfen aylık gelirinizi girin</p>';
    }
    return;
  }
  
  const estimatedLimit = income * multiplier * 12; // Annual income * multiplier
  const minLimit = estimatedLimit * 0.8;
  const maxLimit = estimatedLimit * 1.2;
  
  if (limitResult) {
    limitResult.innerHTML = `
      <div class="calc-result-item">
        <span>Tahmini Limit:</span>
        <strong>${fmtTRY(estimatedLimit)}</strong>
      </div>
      <div class="calc-result-item">
        <span>Minimum:</span>
        <strong>${fmtTRY(minLimit)}</strong>
      </div>
      <div class="calc-result-item">
        <span>Maksimum:</span>
        <strong>${fmtTRY(maxLimit)}</strong>
      </div>
      <div class="calc-result-item">
        <span>Kredi Notu:</span>
        <strong>${creditScoreI?.selectedOptions[0]?.text || score}</strong>
      </div>
    `;
  }
});

/* =========================
   Rewards Calculator
   ========================= */
const monthlySpendI = document.getElementById('monthlySpend');
const rewardRateI = document.getElementById('rewardRate');
const calcRewardsBtn = document.getElementById('calcRewardsBtn');
const rewardsResult = document.getElementById('rewardsResult');

calcRewardsBtn?.addEventListener('click', () => {
  const spend = parseFloat(monthlySpendI?.value || '0');
  const rate = parseFloat(rewardRateI?.value || '0') / 100;
  
  if (!spend || spend <= 0 || !rate || rate <= 0) {
    if (rewardsResult) {
      rewardsResult.innerHTML = '<p style="color: var(--muted);">Lütfen geçerli değerler girin</p>';
    }
    return;
  }
  
  const monthlyPoints = spend * rate;
  const yearlyPoints = monthlyPoints * 12;
  const pointValue = yearlyPoints * 0.01; // Assuming 1 point = 0.01 TRY
  
  if (rewardsResult) {
    rewardsResult.innerHTML = `
      <div class="calc-result-item">
        <span>Aylık Puan:</span>
        <strong>${Math.round(monthlyPoints).toLocaleString('tr-TR')}</strong>
      </div>
      <div class="calc-result-item">
        <span>Yıllık Puan:</span>
        <strong>${Math.round(yearlyPoints).toLocaleString('tr-TR')}</strong>
      </div>
      <div class="calc-result-item">
        <span>Tahmini Değer:</span>
        <strong>${fmtTRY(pointValue)}</strong>
      </div>
      <div class="calc-result-item">
        <span>Puan Oranı:</span>
        <strong>%${(rate * 100).toFixed(1)}</strong>
      </div>
    `;
  }
});

/* =========================
   Comparison Tool
   ========================= */
const compareAmountI = document.getElementById('compareAmount');
const comparisonBody = document.getElementById('comparisonBody');

const installmentOptions = [1, 2, 3, 6, 9, 12, 18, 24];
const feeRates = {
  1: 0,
  2: 0.5,
  3: 1.0,
  6: 1.5,
  9: 1.8,
  12: 2.0,
  18: 2.5,
  24: 3.0
};

function updateComparison() {
  if (!comparisonBody) return;
  
  const amount = parseFloat(compareAmountI?.value || '0');
  
  if (!amount || amount <= 0) {
    comparisonBody.innerHTML = '<div class="comparison-row"><div class="comp-cell" style="grid-column: 1/-1; text-align: center; color: var(--muted);">Lütfen bir tutar girin</div></div>';
    return;
  }
  
  comparisonBody.innerHTML = installmentOptions.map(inst => {
    const feeRate = feeRates[inst] || 2.0;
    const total = amount * (1 + feeRate / 100);
    const monthly = total / inst;
    
    return `
      <div class="comparison-row">
        <div class="comp-cell" data-label="Taksit">${inst === 1 ? 'Peşin' : inst + ' Taksit'}</div>
        <div class="comp-cell" data-label="Toplam">${fmtTRY(total)}</div>
        <div class="comp-cell" data-label="Aylık">${fmtTRY(monthly)}</div>
        <div class="comp-cell" data-label="Komisyon">%${feeRate.toFixed(1)}</div>
      </div>
    `;
  }).join('');
}

compareAmountI?.addEventListener('input', updateComparison);
updateComparison();

/* =========================
   Smooth Scroll
   ========================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

/* =========================
   Add pulse animation for highlights
   ========================= */
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
`;
document.head.appendChild(style);