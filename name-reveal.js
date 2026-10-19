(() => {
  const launcher = document.getElementById('nameRevealLauncher');
  const dialog = document.getElementById('nameRevealDialog');
  const days = document.getElementById('nameRevealDays');
  const label = document.getElementById('nameRevealCountdownLabel');
  const defaultRevealDate = new Date('2026-10-22T12:00:00+05:30').getTime();
  let presented = false;
  let previousRevealDate;
  let revealDate = defaultRevealDate;
  let dateLabel = '';
  const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric',
    hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true
  });

  // Keep the confetti in the modal's top layer so it remains visible above its backdrop.
  const confetti = document.createElement('canvas');
  confetti.className = 'name-reveal-confetti';
  confetti.setAttribute('aria-hidden', 'true');
  confetti.hidden = true;
  dialog.appendChild(confetti);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let confettiFrame = 0;
  let particles = [];
  let previousFrame = 0;
  let nextBurst = 0;

  function stopBlasters() {
    cancelAnimationFrame(confettiFrame);
    confettiFrame = 0;
    particles = [];
    previousFrame = nextBurst = 0;
    confetti.hidden = true;
  }

  function syncBlasters() {
    const active = dialog.open && !document.getElementById('nameRevealPresentation').hidden
      && !document.hidden && !motion.matches;
    if (!active) { stopBlasters(); return; }
    if (confettiFrame) return;
    const ctx = confetti.getContext('2d');
    if (!ctx) return;
    confetti.hidden = false;
    const colors = ['#ee71a7', '#ffd166', '#a78bfa', '#66c9b1', '#f79077', '#74b9ef'];
    function animate(now) {
      const width = dialog.clientWidth;
      const height = dialog.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (confetti.width !== Math.round(width * ratio) || confetti.height !== Math.round(height * ratio)) {
        confetti.width = Math.round(width * ratio);
        confetti.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const step = previousFrame ? Math.min((now - previousFrame) / 1000, .04) : 0;
      previousFrame = now;
      if (now >= nextBurst) {
        nextBurst = now + 650;
        for (const side of [0, 1]) {
          for (let i = 0; i < 32; i++) {
            particles.push({
              x: side ? width : 0, y: height * .85,
              vx: (side ? -1 : 1) * (70 + Math.random() * 210),
              vy: -(220 + Math.random() * 300),
              age: 0, rotation: Math.random() * 6,
              spin: (Math.random() - .5) * 10,
              color: colors[i % colors.length]
            });
          }
        }
      }
      ctx.clearRect(0, 0, width, height);
      particles = particles.filter(p => p.age < 3 && p.y < height + 20);
      for (const p of particles) {
        p.age += step;
        p.vy += 260 * step;
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.rotation += p.spin * step;
        ctx.save();
        ctx.globalAlpha = Math.min(1, 3 - p.age);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-4, -2, 8, 4);
        ctx.restore();
      }
      confettiFrame = requestAnimationFrame(animate);
    }
    confettiFrame = requestAnimationFrame(animate);
  }
  motion.addEventListener('change', syncBlasters);

  function updatePresentation(remaining) {
    let name = '';
    let teluguName = '';
    try {
      const saved = JSON.parse(localStorage.getItem('vvtogether.babyNames') || 'null');
      name = typeof saved?.english === 'string' ? saved.english.trim() : (localStorage.getItem('vvtogether.babyName') || '').trim();
      teluguName = typeof saved?.telugu === 'string' ? saved.telugu.trim() : '';
    } catch { /* Countdown works without storage. */ }
    const ready = remaining === 0 && Boolean(name);
    document.getElementById('nameRevealPresentation').hidden = !ready;
    dialog.querySelector('.name-reveal-countdown').hidden = ready;
    dialog.querySelector('.name-reveal-timeline').hidden = ready;
    document.getElementById('revealedBabyName').textContent = ready ? name : '';
    document.getElementById('revealedBabyNameTelugu').textContent = ready ? teluguName : '';
    document.getElementById('nameRevealTitle').textContent = ready ? 'Introducing our little girl 💕' : 'Her name is worth the wait 💕';
    document.getElementById('nameRevealDescription').textContent = ready
      ? 'A tiny name. A lifetime of love.'
      : remaining === 0 ? 'Her beautiful name is coming soon' : `Our baby girl's name will be revealed on ${dateLabel}!`;
    launcher.querySelector('strong').textContent = ready ? 'Her beautiful name 💕' : 'A little secret…';
    if (remaining === 0 && !presented) {
      presented = true;
      if (!dialog.open) dialog.showModal();
      document.body.classList.add('name-reveal-open');
    }
    syncBlasters();
  }

  function updateCountdown() {
    revealDate = defaultRevealDate;
    try {
      const saved = JSON.parse(localStorage.getItem('vvtogether.babyNames') || 'null');
      if (typeof saved?.revealAt === 'string' && Number.isFinite(Date.parse(saved.revealAt))) revealDate = Date.parse(saved.revealAt);
    } catch { /* Use the event time when storage is unavailable. */ }
    if (revealDate !== previousRevealDate) {
      presented = false;
      previousRevealDate = revealDate;
    }
    dateLabel = dateFormatter.format(new Date(revealDate)) + ' IST';
    launcher.querySelector('small').textContent = `Name reveal - ${dateLabel}`;
    dialog.querySelector('.name-reveal-timeline-date').textContent = `Until ${dateLabel}`;
    const eventTime = dialog.querySelector('time[datetime*="T"]');
    eventTime.dateTime = new Date(revealDate).toISOString();
    eventTime.textContent = dateLabel;
    const remaining = Math.max(0, revealDate - Date.now());
    const minutesLeft = Math.floor(Math.ceil(remaining / 1000) / 60);
    const daysLeft = Math.floor(minutesLeft / 1440);
    const hoursLeft = Math.floor((minutesLeft % 1440) / 60);
    const minsLeft = minutesLeft % 60;
    days.textContent = remaining > 0 ? `${daysLeft}d ${hoursLeft}h ${minsLeft}m ${Math.ceil(remaining / 1000) % 60}s` : '💕';
    launcher.querySelector('small').textContent = remaining > 0
      ? `Name reveal in ${days.textContent}`
      : 'The reveal time has arrived!';
    launcher.title = `Name reveal - ${dateLabel}`;
    label.textContent = remaining > 0
      ? `until her name reveal - ${dateLabel}`
      : 'Our name reveal date has arrived!';
    updatePresentation(remaining);
  }

  launcher.addEventListener('click', () => {
    updateCountdown();
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('name-reveal-open');
    syncBlasters();
  });
  dialog.querySelector('.name-reveal-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    stopBlasters();
    document.body.classList.remove('name-reveal-open');
    launcher.focus();
  });
  updateCountdown();
  window.setInterval(updateCountdown, 1000);
  window.addEventListener('storage', updateCountdown);
  window.addEventListener('pagehide', stopBlasters);
  document.addEventListener('visibilitychange', updateCountdown);
})();
