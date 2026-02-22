/* ============================================================
   HEKSHITH GOWDA M — main.js
   Features:
   - Star particle canvas
   - Real-time Age Tracker
   - Birthday Countdown + auto-celebration mode
   - Confetti animation
   - Scroll reveal (IntersectionObserver)
   - Photo gallery lightbox
   - Mobile nav toggle
   ============================================================ */

/* ---------- BIRTH DATE CONFIG ---------- */
// DOB: 23 Feb 2024, 2:31 PM IST (UTC+5:30 = UTC 09:01)
const DOB = new Date('2024-02-23T14:31:00+05:30');
const BIRTHDAY_MONTH = 2;   // Feb (1-indexed)
const BIRTHDAY_DAY = 23;

/* ============================================================
   1. STAR PARTICLE CANVAS
   ============================================================ */
(function initStars() {
  const canvas = document.getElementById('stars-canvas');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let W, H;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    createStars();
  }

  function createStars() {
    stars = [];
    const count = Math.floor((W * H) / 3500);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.6 + 0.2,
        a: Math.random(),
        da: (Math.random() - 0.5) * 0.006,
        dx: (Math.random() - 0.5) * 0.15,
        dy: (Math.random() - 0.5) * 0.15,
        color: pickStarColor()
      });
    }
  }

  function pickStarColor() {
    const colors = ['#ffffff', '#FFD60A', '#E63946', '#2DC653', '#9b5de5', '#00bbf9'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  function drawStars() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.a += s.da;
      if (s.a <= 0 || s.a >= 1) s.da *= -1;
      s.x += s.dx;
      s.y += s.dy;
      if (s.x < 0) s.x = W;
      if (s.x > W) s.x = 0;
      if (s.y < 0) s.y = H;
      if (s.y > H) s.y = 0;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.abs(s.a);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(drawStars);
  }

  window.addEventListener('resize', resize);
  resize();
  drawStars();
})();


/* ============================================================
   2. REAL-TIME AGE TRACKER
   ============================================================ */
function computeAge(from, to) {
  let years = to.getFullYear() - from.getFullYear();
  let months = to.getMonth() - from.getMonth();
  let days = to.getDate() - from.getDate();
  let hours = to.getHours() - from.getHours();
  let minutes = to.getMinutes() - from.getMinutes();
  let seconds = to.getSeconds() - from.getSeconds();

  if (seconds < 0) { seconds += 60; minutes--; }
  if (minutes < 0) { minutes += 60; hours--; }
  if (hours < 0) { hours += 24; days--; }
  if (days < 0) {
    const prevMonth = new Date(to.getFullYear(), to.getMonth(), 0);
    days += prevMonth.getDate();
    months--;
  }
  if (months < 0) { months += 12; years--; }

  return { years, months, days, hours, minutes, seconds };
}

function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = String(val).padStart(2, '0');
}

function updateAge() {
  const now = new Date();
  const age = computeAge(DOB, now);
  setEl('age-years', age.years);
  setEl('age-months', age.months);
  setEl('age-days', age.days);
  setEl('age-hours', age.hours);
  setEl('age-minutes', age.minutes);
  setEl('age-seconds', age.seconds);
}


/* ============================================================
   3. BIRTHDAY COUNTDOWN / CELEBRATION
   ============================================================ */
function getNextBirthday() {
  const now = new Date();
  const year = now.getFullYear();
  let next = new Date(year, BIRTHDAY_MONTH - 1, BIRTHDAY_DAY,
    DOB.getHours(), DOB.getMinutes(), 0);
  if (next <= now) {
    next = new Date(year + 1, BIRTHDAY_MONTH - 1, BIRTHDAY_DAY,
      DOB.getHours(), DOB.getMinutes(), 0);
  }
  return next;
}

function isBirthdayToday() {
  const now = new Date();
  return now.getMonth() + 1 === BIRTHDAY_MONTH && now.getDate() === BIRTHDAY_DAY;
}

function updateBirthday() {
  if (isBirthdayToday()) {
    // CELEBRATION MODE
    document.getElementById('birthday-celebration').style.display = 'block';
    document.getElementById('birthday-normal').style.display = 'none';

    const now = new Date();
    // For the birthday banner, show the age based on calendar year
    const ageYears = now.getFullYear() - DOB.getFullYear();
    const ageEl = document.getElementById('bday-age');
    if (ageEl) ageEl.textContent = ageYears;

    startConfetti();
    return;
  }

  // NORMAL COUNTDOWN
  document.getElementById('birthday-normal').style.display = 'block';
  document.getElementById('birthday-celebration').style.display = 'none';

  const now = new Date();
  const next = getNextBirthday();
  const diff = next - now;

  const totalSec = Math.floor(diff / 1000);
  const s = totalSec % 60;
  const m = Math.floor(totalSec / 60) % 60;
  const h = Math.floor(totalSec / 3600) % 24;
  const d = Math.floor(totalSec / 86400);

  // Update label with next birthday age
  const nextAge = computeAge(DOB, next).years;
  const label = document.getElementById('next-bday-label');
  if (label) label.textContent = `Until Hekshith's ${nextAge}${ordinal(nextAge)} Birthday on 23rd Feb ${next.getFullYear()}...`;

  setEl('bday-days', String(d).padStart(2, '0'));
  setEl('bday-hours', String(h).padStart(2, '0'));
  setEl('bday-minutes', String(m).padStart(2, '0'));
  setEl('bday-seconds', String(s).padStart(2, '0'));
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}


/* ============================================================
   4. CONFETTI (Canvas-based, colorful)
   ============================================================ */
let confettiRunning = false;

function startConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas || confettiRunning) return;
  confettiRunning = true;
  canvas.style.display = 'block';
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];
  const colors = ['#E63946', '#FFD60A', '#2DC653', '#9b5de5', '#00bbf9', '#f15bb5', '#ffffff'];

  for (let i = 0; i < 200; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      drot: (Math.random() - 0.5) * 0.2,
      dy: Math.random() * 3 + 1.5,
      dx: (Math.random() - 0.5) * 2
    });
  }

  let frame = 0;
  function draw() {
    if (frame > 500) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.display = 'none';
      confettiRunning = false;
      return;
    }
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.y += p.dy;
      p.x += p.dx;
      p.rot += p.drot;
      if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  }
  draw();
}


/* ============================================================
   5. TICK EVERY SECOND
   ============================================================ */
function tick() {
  updateAge();
  updateBirthday();
}
tick();
setInterval(tick, 1000);


/* ============================================================
   6. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
(function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 80);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();


/* ============================================================
   7. GALLERY LIGHTBOX
   ============================================================ */
function openLightbox(src, caption) {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');
  img.src = src;
  cap.textContent = caption || '';
  lb.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('active');
  document.body.style.overflow = '';
}

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

// Prevent closing when clicking image itself
document.getElementById('lightbox-img')
  .addEventListener('click', e => e.stopPropagation());


/* ============================================================
   8. GALLERY IMAGE FALLBACK
   ============================================================ */
function showPlaceholder(imgEl, emoji, label) {
  imgEl.style.display = 'none';
  const ph = document.createElement('div');
  ph.className = 'photo-placeholder';
  ph.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;gap:.4rem;font-size:3rem';
  ph.innerHTML = `<span>${emoji}</span><span style="font-size:.8rem">${label}</span>`;
  imgEl.parentElement.prepend(ph);
}


/* ============================================================
   9. MOBILE NAV TOGGLE
   ============================================================ */
function toggleNav() {
  document.querySelector('.nav-links').classList.toggle('open');
}

// Close nav when a link is clicked
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', () => {
    document.querySelector('.nav-links').classList.remove('open');
  });
});


/* ============================================================
   10. NAVBAR SCROLL SHADOW
   ============================================================ */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (window.scrollY > 50) {
    nav.style.boxShadow = '0 4px 30px rgba(230,57,70,0.15)';
  } else {
    nav.style.boxShadow = 'none';
  }
});
