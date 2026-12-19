/* Vamika — family page logic. No libraries, no build step. */
(() => {
  "use strict";
  const C = window.VAMIKA_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = n => String(n).padStart(2, "0");
  const IST = 330 * 60000;                       // +05:30
  const BIRTH = new Date(C.birth || "2026-10-02T12:11:00+05:30");
  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // ---------- date helpers (all in IST) ----------
  const istParts = d => { const x = new Date(d.getTime() + IST); return { y: x.getUTCFullYear(), m: x.getUTCMonth(), d: x.getUTCDate() }; };
  const bp = istParts(BIRTH);
  /** start of the IST day of monthiversary n (n=12 → first birthday) */
  const monthDay = n => new Date(Date.UTC(bp.y, bp.m + n, bp.d) - IST);
  const fmt = d => { const p = istParts(d); return `${p.d} ${MONTHS[p.m]} ${p.y}`; };
  function monthsOld(now = new Date()) {
    let n = 0; while (n < 400 && monthDay(n + 1) <= now) n++; return n;
  }
  const DAY = 864e5;

  // ---------- reveal on scroll ----------
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -40px" });
  const observe = root => $$(".reveal", root).forEach(el => io.observe(el));

  // ---------- nav ----------
  const toggle = $(".nav-toggle"), links = $("#nav-links");
  toggle.addEventListener("click", () => { const o = links.classList.toggle("open"); toggle.setAttribute("aria-expanded", o); });
  links.addEventListener("click", e => { if (e.target.closest("a")) { links.classList.remove("open"); toggle.setAttribute("aria-expanded", false); } });
  const navMap = new Map($$("#nav-links a[href^='#']").map(a => [a.getAttribute("href").slice(1), a]));
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    const a = navMap.get(e.target.id); if (!a) return;
    if (e.isIntersecting) { navMap.forEach(x => x.classList.remove("active")); a.classList.add("active"); }
  }), { rootMargin: "-45% 0px -50% 0px" });
  navMap.forEach((_, id) => { const s = document.getElementById(id); s && navIO.observe(s); });

  // ---------- age + countdown ----------
  function ageText(now) {
    const m = monthsOld(now), last = monthDay(m), d = Math.floor((now - last) / DAY);
    const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
    if (m === 0) return plural(Math.floor((now - BIRTH) / DAY), "day");
    if (m >= 12) { const y = Math.floor(m / 12), mm = m % 12; return plural(y, "year") + (mm ? ` ${plural(mm, "month")}` : ""); }
    return plural(m, "month") + (d ? ` ${plural(d, "day")}` : "");
  }
  const cdEl = $("#countdown"), cd = Object.fromEntries($$("b", cdEl).map(b => [b.dataset.u, b]));
  function tick() {
    const now = new Date();
    $("#age-text").textContent = ageText(now);
    $("#days-count").textContent = Math.floor((now - BIRTH) / DAY).toLocaleString("en-IN");
    $("#smiles-count").textContent = Math.floor((now - BIRTH) / 36e5).toLocaleString("en-IN");
    const m = monthsOld(now), cur = monthDay(m), isToday = m > 0 && now - cur < DAY;
    const nextN = m + 1, target = monthDay(nextN);
    let label;
    if (isToday) label = m === 12 ? "🎂 Today is her first birthday!" : `🎉 Today she turns ${m} month${m > 1 ? "s" : ""}!`;
    else label = nextN === 12 ? `Next: her 1st birthday · ${fmt(target)}` : nextN > 12 ? "Next birthday" : `Next: Month ${nextN} celebration · ${fmt(target)}`;
    $("#next-label").textContent = label;
    cdEl.classList.toggle("today", isToday);
    let s = Math.max(0, Math.floor((target - now) / 1000));
    cd.d.textContent = pad(Math.floor(s / 86400)); s %= 86400;
    cd.h.textContent = pad(Math.floor(s / 3600)); s %= 3600;
    cd.m.textContent = pad(Math.floor(s / 60)); cd.s.textContent = pad(s % 60);
    const bdLeft = Math.ceil((monthDay(12) - now) / DAY);
    $("#bday-left").textContent = bdLeft > 0 ? `${bdLeft} days to go. We'll celebrate together!` : "Happy first birthday, Vamika! 🎂";
  }
  tick(); setInterval(tick, 1000);

  // ---------- journey bar ----------
  function journey() {
    const now = new Date(), total = monthDay(12) - BIRTH, p = Math.min(1, Math.max(0, (now - BIRTH) / total));
    requestAnimationFrame(() => { $("#journey-fill").style.width = p * 100 + "%"; $("#journey-dot").style.left = p * 100 + "%"; });
    const m = Math.min(12, monthsOld(now));
    $("#journey-text").textContent = m >= 12 ? "She's one! 🎉" : `${m} of 12 months · ${Math.round(p * 100)}% of the way to her 1st birthday`;
  }
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { journey(); o.disconnect(); } }).observe($(".journey"));

  // ---------- MONTHLY PHOTOS ----------
  const MP = C.monthlyPhotos || {};
  const ICONS = ["", "🌙", "🧸", "🌼", "🎈", "🦋", "🍚", "🌈", "🐥", "🌸", "🪁", "⭐", "🎂"];
  const driveImg = (id, w = 1200) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w}`;
  const driveAlt = (id, w = 1200) => `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${w}`;

  function monthFromName(str) {
    if (!str) return null;
    const s = String(str).trim().toLowerCase();
    if (/birthday|b'?day|^first\s*b|^1st\s*b/.test(s)) return 12;
    const m = s.match(/^(?:month|mon|m|నెల)?[\s._-]*0?(\d{1,2})(?!\d)/);
    if (m) { const n = +m[1]; if (n >= 1 && n <= 12) return n; }
    return null;
  }
  function monthFromDate(iso) {
    const d = new Date(iso); if (isNaN(d)) return null;
    const n = monthsOld(d); return n >= 1 && n <= 12 ? n : null;
  }
  const GENERIC = /^(img|dsc|pxl|photo|image|whatsapp image|screenshot|vid|mvimg|snapchat)[\s_-]*[\d\s_.-]*(at)?[\d\s_.-]*$/i;
  const cleanCaption = (name, desc) => { if (desc) return desc; const c = String(name || "").replace(/\.[a-z0-9]+$/i, "").replace(/^(?:month|m)?[\s._-]*\d{1,2}[\s._-]*/i, "").replace(/[_-]+/g, " ").trim(); return GENERIC.test(c) || /^\d+$/.test(c) ? "" : c; };

  async function fetchDriveFiles() {
    const key = "vamika-drive-v1", ttl = (MP.cacheMinutes ?? 20) * 6e4;
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(key) || "null"); } catch (_) {}
    if (cached && Date.now() - cached.t < ttl) return cached.files;
    let files = [];
    try {
      if (MP.appsScriptUrl) {
        const r = await fetch(MP.appsScriptUrl, { redirect: "follow" });
        const j = await r.json(); files = j.files || [];
      } else if (MP.apiKey && MP.folderId) {
        let pageToken = "";
        do {
          const q = encodeURIComponent(`'${MP.folderId}' in parents and trashed=false and mimeType contains 'image/'`);
          const u = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=nextPageToken,files(id,name,createdTime,description)&pageSize=1000&key=${MP.apiKey}${pageToken ? "&pageToken=" + pageToken : ""}`;
          const j = await (await fetch(u)).json();
          if (j.error) throw new Error(j.error.message);
          files.push(...j.files.map(f => ({ id: f.id, name: f.name, created: f.createdTime, description: f.description || "" })));
          pageToken = j.nextPageToken || "";
        } while (pageToken);
      } else return null;
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), files })); } catch (_) {}
      return files;
    } catch (err) {
      console.warn("Drive photos unavailable:", err);
      return cached ? cached.files : [];
    }
  }

  function groupByMonth(files) {
    const by = {};
    const driveMonths = new Set();
    (files || []).forEach(f => {
      const n = monthFromName(f.folder) ?? monthFromName(f.name) ?? monthFromDate(f.created);
      if (!n) return;
      driveMonths.add(n);
      (by[n] ||= []).push({ src: driveImg(f.id, 1600), thumb: driveImg(f.id, 700), alt: driveAlt(f.id, 1600), altThumb: driveAlt(f.id, 700), caption: cleanCaption(f.name, f.description), name: f.name || "" });
    });
    Object.values(by).forEach(a => a.sort((x, y) => x.name.localeCompare(y.name, undefined, { numeric: true })));
    // Repo photos fill in only for months that Drive doesn't have yet (no duplicates), in the order listed.
    (MP.local || []).forEach(p => { if (p.month >= 1 && p.month <= 12 && !driveMonths.has(p.month)) (by[p.month] ||= []).push({ src: p.src, thumb: p.src, caption: p.caption || "", name: p.src }); });
    return by;
  }

  function imgWithFallback(img, primary, alt) {
    img.src = primary; if (alt) img.onerror = () => { img.onerror = null; img.src = alt; };
  }

  // Only months that have photos are shown. An empty month stays hidden until its photos land in Drive.
  function renderMonths(by = {}, loaded = true) {
    const grid = $("#month-grid"), now = new Date();
    grid.innerHTML = "";
    const months = Object.keys(by).map(Number).filter(n => n >= 1 && n <= 12 && by[n].length).sort((a, b) => a - b);
    grid.classList.toggle("empty", !months.length);
    if (!months.length) {
      if (loaded) grid.innerHTML = `<div class="month-empty reveal"><span aria-hidden="true">📸</span><p>Her monthly photos will appear here soon.</p></div>`;
      observe(grid); return;
    }
    months.forEach(n => {
      const day = monthDay(n), photos = by[n], isToday = day <= now && now - day < DAY;
      const el = document.createElement("button");
      el.className = "month reveal has-photo" + (n === 12 ? " birthday" : "") + (isToday ? " today" : "");
      el.setAttribute("role", "listitem");
      el.innerHTML = `
        <span class="cover"><img alt="" loading="lazy"></span>${photos.length > 1 ? `<span class="count">${photos.length} photos</span>` : ""}
        <span class="m-body">
          <span class="m-num">${n === 12 ? "First Birthday" : n}${n === 12 ? "" : `<small>${n === 1 ? "month" : "months"}</small>`}</span>
          <span class="m-date">${fmt(day)}</span>
          <span class="m-state">${esc(photos[0].caption) || (photos.length > 1 ? "Tap to see the photos" : "Tap to open")}</span>
        </span>`;
      imgWithFallback($(".cover img", el), photos[0].thumb, photos[0].altThumb);
      el.setAttribute("aria-label", `${n === 12 ? "First birthday" : "Month " + n} celebration, ${photos.length} photo${photos.length > 1 ? "s" : ""}`);
      el.addEventListener("click", () => openLightbox(photos, 0, n === 12 ? "First birthday" : `Month ${n}`));
      grid.appendChild(el);
    });
    observe(grid);
  }
  const esc = t => String(t || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  renderMonths({}, false);
  (async () => {
    const status = $("#drive-status");
    const files = await fetchDriveFiles();
    const by = groupByMonth(files || []);
    renderMonths(by, true);
    const total = Object.values(by).reduce((a, b) => a + b.length, 0);
    status.textContent = total ? `${total} photo${total > 1 ? "s" : ""} so far · a new month appears here after each celebration` : "";
  })();

  // ---------- LIGHTBOX ----------
  const lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap");
  let lbList = [], lbI = 0, lbTitle = "", lastFocus = null;
  function showLb() {
    const p = lbList[lbI]; imgWithFallback(lbImg, p.src, p.alt);
    lbImg.alt = p.caption || lbTitle;
    lbCap.textContent = `${lbTitle}${p.caption ? " · " + p.caption : ""}${lbList.length > 1 ? `  (${lbI + 1}/${lbList.length})` : ""}`;
    $("#lb-prev").hidden = $("#lb-next").hidden = lbList.length < 2;
  }
  function openLightbox(list, i, title) { lbList = list; lbI = i; lbTitle = title; lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = "hidden"; showLb(); $("#lb-close").focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; lastFocus && lastFocus.focus(); }
  const lbStep = d => { lbI = (lbI + d + lbList.length) % lbList.length; showLb(); };
  $("#lb-close").onclick = closeLb; $("#lb-prev").onclick = () => lbStep(-1); $("#lb-next").onclick = () => lbStep(1);
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb(); else if (e.key === "ArrowLeft") lbStep(-1); else if (e.key === "ArrowRight") lbStep(1);
  });
  swipe(lb, d => lbStep(d));

  function swipe(el, cb) {
    let x0 = null, y0 = 0;
    el.addEventListener("pointerdown", e => { x0 = e.clientX; y0 = e.clientY; });
    el.addEventListener("pointerup", e => {
      if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) cb(dx < 0 ? 1 : -1);
    });
  }

  // ---------- ALBUM ----------
  const A = C.album || {}, N = A.pages || 24, folder = A.folder || "vamika/album/cradle/";
  const spreadSrc = i => `${folder}spread-${pad(i)}.jpg`, thumbSrc = i => `${folder}thumbs/spread-${pad(i)}.jpg`;
  const chapters = (A.chapters || []).slice().sort((a, b) => a.page - b.page);
  const chapterOf = sp => chapters.reduce((c, ch) => (ch.page <= sp ? ch : c), chapters[0] || { en: "" });
  const mq = matchMedia("(max-width:760px) and (orientation:portrait)");
  let half = mq.matches, pos = 0;                      // pos indexes pages (spreads, or halves on phones)
  const pageCount = () => (half ? N * 2 : N);
  const spreadOfPos = p => (half ? Math.floor(p / 2) + 1 : p + 1);
  const imgs = [$("#spread-a"), $("#spread-b")]; let front = 0;
  if (A.draft === false) $("#draft-ribbon").hidden = true;

  const chapEl = $("#chapters");
  chapters.forEach(ch => {
    const b = document.createElement("button"); b.setAttribute("role", "tab");
    b.innerHTML = `<span lang="te">${ch.te}</span>${ch.en}`; b.dataset.page = ch.page;
    b.onclick = () => goSpread(ch.page); chapEl.appendChild(b);
  });
  const thumbsEl = $("#thumbs");
  for (let i = 1; i <= N; i++) {
    const b = document.createElement("button"); b.setAttribute("aria-label", `Page ${i}`);
    b.innerHTML = `<img src="${thumbSrc(i)}" alt="" loading="lazy">`; b.onclick = () => goSpread(i); thumbsEl.appendChild(b);
  }
  function goSpread(sp) { go(half ? (sp - 1) * 2 : sp - 1); }
  function go(p, instant) {
    const total = pageCount(); pos = (p + total) % total;
    const sp = spreadOfPos(pos), next = imgs[1 - front], cur = imgs[front];
    next.style.setProperty("--pos", half ? (pos % 2 ? "100%" : "0%") : "50%");
    const ch = chapterOf(sp);
    next.alt = `Cradle ceremony album, page ${sp}: ${ch.en}`;
    const swap = () => { next.classList.add("show"); cur.classList.remove("show"); front = 1 - front; };
    if (next.dataset.src === spreadSrc(sp)) swap();
    else { next.dataset.src = spreadSrc(sp); next.onload = swap; next.src = spreadSrc(sp); if (instant && next.complete) swap(); }
    [sp + 1, sp - 1].forEach(k => { if (k >= 1 && k <= N) { const im = new Image(); im.src = spreadSrc(k); } });
    $("#page-label").textContent = half ? `${pos + 1} / ${total}` : `${sp} / ${N}`;
    $("#chapter-now").textContent = ch.en;
    $$("button", chapEl).forEach(b => b.classList.toggle("on", +b.dataset.page === ch.page));
    const activeChip = $(`button.on`, chapEl); activeChip && activeChip.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    $$("button", thumbsEl).forEach((b, i) => b.classList.toggle("on", i + 1 === sp));
    const t = thumbsEl.children[sp - 1];
    if (t) thumbsEl.scrollTo({ left: t.offsetLeft - thumbsEl.clientWidth / 2 + t.clientWidth / 2, behavior: "smooth" });
  }
  // Only load the album once it's near the viewport
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { go(0, true); o.disconnect(); } }, { rootMargin: "600px" }).observe($("#viewer"));
  $("#prev").onclick = () => { stopAuto(); go(pos - 1); };
  $("#next").onclick = () => { stopAuto(); go(pos + 1); };
  const viewer = $("#viewer");
  viewer.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { stopAuto(); go(pos - 1); } if (e.key === "ArrowRight") { stopAuto(); go(pos + 1); } });
  swipe($("#stage"), d => { stopAuto(); go(pos + d); });
  mq.addEventListener("change", () => { const sp = spreadOfPos(pos); half = mq.matches; imgs.forEach(i => i.dataset.src = ""); goSpread(sp); });
  let auto = null; const autoBtn = $("#autoplay");
  function stopAuto() { clearInterval(auto); auto = null; autoBtn.setAttribute("aria-pressed", false); autoBtn.textContent = "▶ Slideshow"; }
  autoBtn.onclick = () => {
    if (auto) return stopAuto();
    auto = setInterval(() => go(pos + 1), 4200); autoBtn.setAttribute("aria-pressed", true); autoBtn.textContent = "❚❚ Pause";
  };
  $("#fullscreen").onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (viewer.requestFullscreen) viewer.requestFullscreen().then(() => { try { screen.orientation.lock("landscape"); } catch (_) {} }).catch(() => {});
    else if (viewer.webkitRequestFullscreen) viewer.webkitRequestFullscreen();
  };
  document.addEventListener("fullscreenchange", () => {
    const fs = !!document.fullscreenElement; const want = fs ? false : mq.matches;
    if (want !== half) { const sp = spreadOfPos(pos); half = want; imgs.forEach(i => i.dataset.src = ""); goSpread(sp); }
  });

  // ---------- HER PEOPLE (kinship cards) ----------
  const PP = "vamika/photos/people/";
  const KIN = [
    { img: "photos/mother.png", pos: "50% 20%", who: "Vasavi", rel: "her mother", te: "అమ్మ", en: "Amma" },
    { img: "photos/father.png", pos: "50% 20%", who: "Venu", rel: "her father", te: "నాన్న", en: "Nanna" },
    { img: PP + "nanna-parents.jpg", who: "Nanna's parents", rel: "Narsimha & Laxmi", te: "తాతయ్య & నానమ్మ", en: "Tatayya & Nanamma" },
    { img: PP + "amma-parents.jpg", who: "Amma's parents", rel: "her maternal grandparents", te: "తాతయ్య & అమ్మమ్మ", en: "Tatayya & Ammamma" },
    { img: PP + "thathammas.jpg", who: "Nanna's grandmothers", rel: "her great-grandmothers", te: "తాతమ్మ", en: "Thathamma" },
    { img: PP + "atthamma-mamayya.jpg", who: "Nanna's sister & her husband", rel: "her aunt & uncle", te: "అత్తమ్మ & మామయ్య", en: "Atthamma & Mamayya" },
    { img: PP + "peddamma-peddananna.jpg", who: "Amma's elder sister & her husband", rel: "her aunt & uncle", te: "పెద్దమ్మ & పెద్దనాన్న", en: "Peddamma & Peddananna" },
    { img: PP + "mamayya-atthamma.jpg", who: "Amma's brother & his wife", rel: "her uncle & aunt", te: "మామయ్య & అత్తమ్మ", en: "Mamayya & Atthamma" },
    { img: PP + "chinna-tatayya-nanamma.jpg", who: "Nanna's babai & pinni", rel: "her grand-uncle & grand-aunt", te: "చిన్న తాతయ్య & చిన్న నానమ్మ", en: "Chinna Tatayya & Chinna Nanamma" },
    { img: PP + "chinna-tatayya-nanamma.jpg", who: "Their son & daughter", rel: "Nanna's cousins", te: "బాబాయ్ & అత్తమ్మ", en: "Babai & Atthamma" },
    { img: PP + "chinna-tatayya-ammamma.jpg", who: "Nanna's mama & his wife", rel: "her grand-uncle & grand-aunt", te: "చిన్న తాతయ్య & చిన్న అమ్మమ్మ", en: "Chinna Tatayya & Chinna Ammamma" },
    { img: PP + "family-friends.jpg", who: "Every friend who blesses her", rel: "her extended family", te: "మా బంధుమిత్రులు", en: "Family, forever" }
  ];
  const kg = $("#kin-grid");
  KIN.forEach(k => {
    const b = document.createElement("button"); b.className = "kin reveal"; b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<span class="kin-in"><span class="kin-f"><img src="${k.img}" alt="${k.who}" loading="lazy" style="object-position:${k.pos || "50% 35%"}"><span class="kin-t"><p>${k.who}</p><small>${k.rel}</small></span></span><span class="kin-b"><span class="te" lang="te">${k.te}</span><span class="en">${k.en}</span></span></span>`;
    b.onclick = () => { const f = b.classList.toggle("flip"); b.setAttribute("aria-pressed", f); };
    b.setAttribute("aria-label", `${k.who}: Vamika calls you ${k.en}`);
    kg.appendChild(b);
  });

  // ---------- FIRSTS ----------
  const fg = $("#firsts-grid");
  (C.firsts || []).forEach(f => {
    const done = !!f.date, d = done ? new Date(f.date + "T12:00:00+05:30") : null;
    const el = document.createElement("div"); el.className = "first reveal" + (done ? " done" : "");
    el.innerHTML = `<span class="ic">${f.icon}</span><span><b>${f.en}</b><small lang="te">${f.te}</small><small class="when">${done ? `${fmt(d)} · ${ageText(d)}${f.note ? " · " + f.note : ""}` : "waiting for this one…"}</small></span>`;
    fg.appendChild(el);
  });

  // ---------- FAMILY TREE ----------
  $$(".person").forEach(p => { p.setAttribute("aria-expanded", "false"); p.onclick = () => p.setAttribute("aria-expanded", p.classList.toggle("open")); });

  // ---------- PEEK-A-BOO HEART ----------
  const frame = $("#peek-frame"), sharp = $("#peek-sharp"), heart = $("#peek-heart"), size = $("#heart-size");
  const setPeek = (x, y) => { sharp.style.setProperty("--x", x + "px"); sharp.style.setProperty("--y", y + "px"); heart.style.left = x + "px"; heart.style.top = y + "px"; };
  const centerPeek = () => setPeek(frame.clientWidth / 2, frame.clientHeight / 2);
  let dragging = false;
  const fromEvt = e => { const r = frame.getBoundingClientRect(); setPeek(Math.max(0, Math.min(r.width, e.clientX - r.left)), Math.max(0, Math.min(r.height, e.clientY - r.top))); };
  frame.addEventListener("pointerdown", e => { dragging = true; frame.setPointerCapture(e.pointerId); sharp.classList.remove("all"); fromEvt(e); });
  frame.addEventListener("pointermove", e => { if (dragging || e.pointerType === "mouse") fromEvt(e); });
  frame.addEventListener("pointerup", () => dragging = false);
  size.oninput = () => sharp.style.setProperty("--s", size.value + "px");
  $("#peek-all").onclick = () => { sharp.classList.add("all"); heart.style.opacity = 0; };
  $("#peek-reset").onclick = () => { sharp.classList.remove("all"); heart.style.opacity = ""; size.value = 150; size.oninput(); centerPeek(); };
  new ResizeObserver(centerPeek).observe(frame);

  // ---------- PETALS ----------
  const cv = $("#petals"), ctx = cv.getContext("2d"); let parts = [], raf = null;
  const COLORS = ["#f4b400", "#f9a825", "#ff8f00", "#e75480", "#f48fb1", "#ffffff"];
  function sizeCanvas() { const r = devicePixelRatio || 1; cv.width = innerWidth * r; cv.height = innerHeight * r; ctx.setTransform(r, 0, 0, r, 0, 0); }
  sizeCanvas(); addEventListener("resize", sizeCanvas);
  function burst(n) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .6, r: 5 + Math.random() * 7, vy: 1.2 + Math.random() * 2.2, vx: -.6 + Math.random() * 1.2, a: Math.random() * 6.3, va: -.06 + Math.random() * .12, c: COLORS[i % COLORS.length], w: Math.random() * 6.3 });
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.y < innerHeight + 30);
    parts.forEach(p => {
      p.w += .03; p.x += p.vx + Math.sin(p.w) * .6; p.y += p.vy; p.a += p.va;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.globalAlpha = .9;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    raf = parts.length ? requestAnimationFrame(draw) : null;
    if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
  }
  // a gentle welcome shower, bigger on celebration days
  setTimeout(() => { const m = monthsOld(new Date()); burst(m > 0 && new Date() - monthDay(m) < DAY ? 150 : 26); }, 700);

  // ---------- WISHES ----------
  let showers = 0;
  try { showers = +localStorage.getItem("vamika-showers") || 0; } catch (_) {}
  const sc = $("#shower-count");
  const showShowers = () => sc.textContent = showers ? `You've showered Vamika with flowers ${showers} time${showers > 1 ? "s" : ""} 🌼` : "";
  showShowers();
  $("#shower").onclick = () => { burst(120); showers++; try { localStorage.setItem("vamika-showers", showers); } catch (_) {} showShowers(); };
  const email = C.wishesEmail || "";
  $("#wish-mail").href = `mailto:${email}?subject=${encodeURIComponent("Blessings for Vamika 💕")}&body=${encodeURIComponent("Dear Vamika,\n\n")}`;
  $("#share").onclick = async () => {
    const data = { title: "Vamika Narasimham", text: "Watch our little Vamika grow, a new photo every month 💕", url: location.href.split("#")[0] };
    if (navigator.share) { try { await navigator.share(data); } catch (_) {} }
    else { try { await navigator.clipboard.writeText(data.url); $("#share").textContent = "✅ Link copied"; } catch (_) { prompt("Copy this link:", data.url); } }
  };

  // ---------- LETTERS TO HER FUTURE SELF ----------
  const FUT = C.futureEmail || "vamikajkvenk@gmail.com";
  const addr = $("#future-addr"); addr.textContent = FUT; addr.href = `mailto:${FUT}`;
  const fName = $("#f-name"), fMsg = $("#f-msg"), fWhen = $("#f-when"), fNote = $("#f-note");
  try { fName.value = localStorage.getItem("vamika-writer") || ""; } catch (_) {}
  const count = () => $("#f-count").textContent = `${fMsg.value.length} / 4000`;
  fMsg.addEventListener("input", count);
  $$(".prompts button").forEach(b => b.onclick = () => { fMsg.value = (fMsg.value ? fMsg.value.trimEnd() + "\n\n" : "") + b.dataset.p; fMsg.focus(); fMsg.setSelectionRange(fMsg.value.length, fMsg.value.length); count(); });
  function letter() {
    const name = fName.value.trim(), msg = fMsg.value.trim();
    fName.classList.toggle("bad", !name); fMsg.classList.toggle("bad", !msg);
    if (!name || !msg) { fNote.classList.remove("ok"); fNote.textContent = !name ? "Please add your name so she knows who wrote to her 💕" : "Please write a few words for her first."; (!name ? fName : fMsg).focus(); return null; }
    try { localStorage.setItem("vamika-writer", name); } catch (_) {}
    const now = new Date(), when = fWhen.value;
    const subject = `💌 For Vamika (open ${when === "Anytime" ? "anytime" : "when you're " + when}) · from ${name}`;
    const body = `Dear Vamika,\n\n${msg}\n\nWith love,\n${name}\n\n—\nWritten on ${fmt(now)}, when you were ${ageText(now)} old.\nOpen: ${when}\n(Sent from your family page: ${location.href.split("#")[0]})`;
    return { subject, body };
  }
  $("#future-form").addEventListener("submit", e => {
    e.preventDefault(); const L = letter(); if (!L) return;
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(FUT)}&su=${encodeURIComponent(L.subject)}&body=${encodeURIComponent(L.body)}`;
    const w = window.open(url, "_blank");
    if (w) { try { w.opener = null; } catch (_) {} } else location.href = url;
    fNote.classList.add("ok");
    fNote.textContent = "Gmail opened in a new tab ✨ Attach photos with 📎, then press Send. Thank you for writing to her!";
  });
  $("#f-other").onclick = () => {
    const L = letter(); if (!L) return;
    location.href = `mailto:${FUT}?subject=${encodeURIComponent(L.subject)}&body=${encodeURIComponent(L.body)}`;
    fNote.classList.add("ok"); fNote.textContent = "Your email app should open with the letter ready. Attach photos there, then send.";
  };

  observe(document);
})();
