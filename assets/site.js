// TOKIO FRAMES site: logo, dark/light switch, video grid, filters, viewer and the motion layer.
// Every animation is skipped when the visitor asks the system for reduced motion.
(() => {
  const root = document.documentElement;
  const W = window.WORK || [];
  const motion = root.classList.contains("motion");
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const pad = n => String(n).padStart(2, "0");
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  // ---------- logo mark: Gold Bevel (assets/marks.js no. 15); ?logo=1..15 previews another one ----------
  const DEF = 15, pick = +new URLSearchParams(location.search).get("logo"), M = window.TF_MARKS[pick] || window.TF_MARKS[DEF];
  $$("[data-mark]").forEach(el => el.innerHTML = M.svg);
  if (pick && pick !== DEF && window.TF_MARKS[pick]) {
    const cs = getComputedStyle(root), gold = ["--g1", "--g2", "--g3", "--g4"].map(v => cs.getPropertyValue(v).trim());
    // tab icon: copy the drawn mark with its final colours and line settings baked in (no animation state)
    const live = $(".top [data-mark] svg"), copy = live.cloneNode(true), src = [...live.querySelectorAll("*")], dst = [...copy.querySelectorAll("*")];
    src.forEach((el, k) => { const s = getComputedStyle(el), d = dst[k];
      ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "paint-order"].forEach(p => d.setAttribute(p, s.getPropertyValue(p)));
      d.removeAttribute("class"); d.removeAttribute("pathLength"); d.removeAttribute("style"); });
    copy.removeAttribute("class");
    const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="tfGold" gradientUnits="userSpaceOnUse" x2="64" y2="64">' +
      [0, .45, .72, 1].map((o, k) => '<stop offset="' + o + '" stop-color="' + gold[k] + '"/>').join("") + '</linearGradient></defs>' +
      '<rect width="64" height="64" rx="14" fill="' + cs.getPropertyValue("--canvas").trim() + '"/><g transform="translate(8 8) scale(.75)">' +
      copy.innerHTML.replace(/url\((?:&quot;|")?[^)]*?#tfGold(?:&quot;|")?\)/g, "url(#tfGold)") + '</g></svg>';
    $('link[rel="icon"]').href = "data:image/svg+xml," + encodeURIComponent(icon);
  }

  // ---------- 46. opening curtain (first visit in a session; any click or key skips it) ----------
  let T0 = 0;
  if (root.classList.contains("cover")) {
    T0 = 1150;
    try { sessionStorage.setItem("tf-intro", "1"); } catch (e) {}
    const cur = document.createElement("div");
    cur.className = "curtain"; cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = '<i class="c-top"></i><i class="c-bot"></i><span class="c-mark">' + M.svg + '</span>';
    document.body.append(cur); root.classList.remove("cover");
    requestAnimationFrame(() => $(".c-mark", cur).classList.add("draw"));
    const lift = () => { if (cur.classList.contains("open")) return; cur.classList.add("open"); setTimeout(() => cur.remove(), 950); };
    setTimeout(lift, T0);
    addEventListener("pointerdown", lift, { once: true }); addEventListener("keydown", lift, { once: true });
  }

  // ---------- dark / light ----------
  const modeBtn = $(".mode"), themeMeta = $('meta[name="theme-color"]');
  const syncMode = () => {
    const dark = root.dataset.mode === "dark";
    modeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeMeta.content = dark ? "#241A15" : "#F8F2E7";
  };
  syncMode();
  const swapMode = () => {
    root.dataset.mode = root.dataset.mode === "dark" ? "light" : "dark";
    try { localStorage.setItem("tf-mode", root.dataset.mode); } catch (e) {}
    syncMode();
  };
  modeBtn.addEventListener("click", () => {
    // 64. new look opens in a circle from the switch; older browsers get the soft colour fade instead
    if (motion && document.startViewTransition) {
      const r = modeBtn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(swapMode).ready.then(() => root.animate(
        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + rad + "px at " + x + "px " + y + "px)"] },
        { duration: 750, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
      return;
    }
    root.classList.add("theming"); swapMode();
    setTimeout(() => root.classList.remove("theming"), 650);
  });

  // ---------- counts + touch text ----------
  $$("[data-count]").forEach(el => el.textContent = W.length);
  if (!canHover) $$("[data-tip]").forEach(el => el.textContent = el.dataset.tip);

  // ticker: second copy so the loop is seamless
  const track = $(".ticker .track");
  if (track) { const c = track.firstElementChild.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.append(c); }

  // ---------- autoplay videos (hero) ----------
  const autos = $$("video[data-auto]");
  autos.forEach(v => { const w = W.find(x => x.id === v.dataset.auto); if (w) { v.src = w.video; v.poster = w.thumb; } });
  if (motion) { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .2 }); autos.forEach(v => io.observe(v)); }

  // ---------- grid ----------
  const grid = $("#grid");
  grid.innerHTML = W.map((w, i) =>
    (i && !w.wide && W[i - 1].wide ? '<span class="rowbreak" aria-hidden="true"></span>' : "") +
    '<button class="item' + (w.wide ? " wide" : "") + (motion ? " wait" : "") + '" type="button" data-i="' + i + '" data-g="' + w.group + '" aria-label="Watch ' + esc(w.title) + '">' +
      '<span class="media"><img src="' + w.thumb + '" alt="" loading="lazy"><video muted loop playsinline preload="none" data-src="' + w.video + '"></video>' +
      '<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z"/></svg></span></span>' +
      '<span class="meta"><span class="num">' + pad(i + 1) + '</span><span class="cat">' + esc(w.cat) + '</span><span class="title">' + esc(w.title) + '</span></span>' +
    '</button>').join("");
  const items = $$(".item", grid);
  items.forEach(it => it.addEventListener("animationend", e => { if (e.animationName === "popIn") it.classList.remove("pop"); }));

  if (canHover && motion) items.forEach(it => {
    const v = $("video", it);
    it.addEventListener("mouseenter", () => { if (!v.src) v.src = v.dataset.src; v.currentTime = 0; v.play().then(() => it.classList.add("playing")).catch(() => {}); });
    it.addEventListener("mouseleave", () => { v.pause(); it.classList.remove("playing"); });
  });

  // cards arrive one after another
  if (motion) {
    const io = new IntersectionObserver(es => {
      es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((e, k) => { const it = e.target; io.unobserve(it); it.style.setProperty("--d", (k * .07) + "s"); it.classList.remove("wait"); it.classList.add("pop"); });
    }, { threshold: .15 });
    items.forEach(it => io.observe(it));
  }

  // ---------- filters with sliding gold pill ----------
  const fl = $("#filters");
  fl.innerHTML = '<span class="ind" aria-hidden="true"></span>' + [["all", "All"], ["explain", "Explainers"], ["brand", "Ads & brands"], ["story", "Stories"]]
    .map(([k, t], j) => '<button type="button" data-f="' + k + '" aria-pressed="' + (j === 0) + '">' + esc(t) + '</button>').join("");
  const ind = $(".ind", fl);
  const moveInd = () => { const b = $('[aria-pressed="true"]', fl); ind.style.width = b.offsetWidth + "px"; ind.style.height = b.offsetHeight + "px"; ind.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)"; };
  moveInd(); addEventListener("resize", moveInd); if (document.fonts) document.fonts.ready.then(moveInd);
  let filterTimer;
  fl.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", fl).forEach(x => x.setAttribute("aria-pressed", x === b)); moveInd();
    const f = b.dataset.f, keep = it => f === "all" || it.dataset.g === f;
    if (!motion) { items.forEach(it => it.hidden = !keep(it)); return; }
    const leaving = items.filter(it => !it.hidden && !keep(it));
    leaving.forEach(it => it.classList.add("out"));
    clearTimeout(filterTimer);
    filterTimer = setTimeout(() => {
      items.forEach(it => { it.classList.remove("out"); it.hidden = !keep(it); });
      items.filter(keep).forEach((it, k) => { it.classList.remove("wait"); it.style.setProperty("--d", (k * .05) + "s"); restart(it, "pop"); });
    }, leaving.length ? 280 : 0);
  });

  // ---------- viewer ----------
  const V = document.createElement("div");
  V.className = "viewer"; V.hidden = true; V.setAttribute("role", "dialog"); V.setAttribute("aria-modal", "true"); V.setAttribute("aria-label", "Film");
  const ic = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  V.innerHTML = '<div class="vpanel"><div class="vvid"><video controls playsinline></video></div><div class="vtext"></div>' +
    '<div class="vbar"><button class="vprev" type="button" aria-label="Previous film">' + ic("M15 5l-7 7 7 7") + '</button><span class="vpos"></span><button class="vnext" type="button" aria-label="Next film">' + ic("M9 5l7 7-7 7") + '</button></div>' +
    '<button class="vclose" type="button" aria-label="Close">' + ic("M6 6l12 12M18 6L6 18") + '</button></div>';
  document.body.append(V);
  const vid = $("video", V), txt = $(".vtext", V), pos = $(".vpos", V);
  let cur = -1, last = null;
  const visible = () => items.filter(it => !it.hidden).map(it => +it.dataset.i);
  const sec = (h, body) => body ? '<h4>' + h + '</h4>' + body : "";
  const show = (i, dir) => {
    cur = i; const w = W[i], vis = visible();
    $(".vpanel", V).classList.toggle("wide", !!w.wide);
    vid.src = w.video; vid.poster = w.thumb; vid.play().catch(() => {});
    if (dir) { vid.style.setProperty("--dir", dir); restart(vid, "swap"); }
    pos.textContent = pad(vis.indexOf(i) + 1) + " / " + pad(vis.length);
    txt.innerHTML = '<p class="vcat">' + esc(w.cat) + '</p><h3>' + esc(w.title) + '</h3><p class="vline">' + esc(w.line) + '</p>' +
      sec("Shot by shot", w.shots.length ? '<ol>' + w.shots.map(s => '<li>' + esc(cap(s)) + '</li>').join("") + '</ol>' : "") +
      sec("Style", w.style && '<p>' + esc(cap(w.style)) + '</p>') +
      sec("Motion graphics &amp; effects", w.fx && '<p>' + esc(cap(w.fx)) + '</p>') +
      sec("Sound", w.sound && '<p>' + esc(cap(w.sound)) + '</p>') +
      sec("Made with", w.made && '<p>' + esc(cap(w.made)) + '</p>');
    [...txt.children].forEach((el, k) => el.style.setProperty("--i", k));
    txt.scrollTop = 0;
  };
  const open = i => { last = document.activeElement; V.hidden = false; requestAnimationFrame(() => V.classList.add("open")); root.style.overflow = "hidden"; show(i); $(".vclose", V).focus(); };
  const close = () => { V.classList.remove("open"); vid.pause(); root.style.overflow = ""; setTimeout(() => { V.hidden = true; vid.removeAttribute("src"); vid.load(); }, 350); if (last) last.focus(); };
  const step = d => { const vis = visible(), k = vis.indexOf(cur); show(vis[(k + d + vis.length) % vis.length], d); };
  grid.addEventListener("click", e => { const it = e.target.closest("[data-i]"); if (it) open(+it.dataset.i); });
  $(".vclose", V).addEventListener("click", close);
  $(".vprev", V).addEventListener("click", () => step(-1));
  $(".vnext", V).addEventListener("click", () => step(1));
  V.addEventListener("click", e => { if (e.target === V) close(); });
  addEventListener("keydown", e => { if (V.hidden) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });

  // ---------- scroll: progress line, header, back-to-top ring, section tracking ----------
  const bar = $(".progress"), top = $(".top"), totop = $(".totop"), ring = $(".totop circle");
  const navLinks = $$(".top nav a"), sections = navLinks.map(a => $(a.getAttribute("href")));
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
    bar.style.setProperty("--p", p);
    ring.style.strokeDashoffset = String(1 - p);
    top.classList.toggle("scrolled", scrollY > 20);
    totop.classList.toggle("show", scrollY > 700);
    let on = -1; sections.forEach((s, k) => { if (s && s.getBoundingClientRect().top < innerHeight * .45) on = k; });
    navLinks.forEach((a, k) => a.classList.toggle("on", k === on));
    if (!motion) return;
    // 50-51. hero parallax + headline fade; 63. bottom wordmark fills with gold
    heroEl.style.setProperty("--hs", Math.min(1, scrollY / Math.max(1, innerHeight)).toFixed(3));
    if (endmark) { const r = endmark.getBoundingClientRect(); endmark.style.setProperty("--ef", Math.max(0, Math.min(1, (innerHeight - r.top) / (r.height * 1.6))).toFixed(3)); }
  };
  const heroEl = $(".hero"), endmark = $(".endmark");
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  totop.addEventListener("click", () => scrollTo({ top: 0, behavior: motion ? "smooth" : "auto" }));

  if (!motion) return;

  // ---------- intro sequence ----------
  const h1 = $(".hero h1");
  let wi = 0;
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map(word => '<span class="w"><span style="--i:' + (wi++) + '">' + esc(word) + '</span></span>').join(" ");
  const headMark = $(".top [data-mark]"), headWm = $(".top .wm"), headFoil = $(".top .foil");
  setTimeout(() => headMark.classList.add("draw"), T0 + 150);
  setTimeout(() => headWm.classList.add("in"), T0 + 450);
  setTimeout(() => restart(headFoil, "shine"), T0 + 1700);
  requestAnimationFrame(() => setTimeout(() => h1.classList.add("in"), T0 + 100));

  // 59. "Your film next?" split into words (keeps the gold "next?")
  const ch2 = $(".contact h2");
  if (ch2) { let k = 0; ch2.innerHTML = [...ch2.childNodes].map(n => n.nodeType === 3
    ? n.textContent.trim().split(/\s+/).filter(Boolean).map(w => '<span class="w"><span style="--i:' + (k++) + '">' + esc(w) + '</span></span>').join(" ")
    : '<span class="w"><span style="--i:' + (k++) + '">' + n.outerHTML + '</span></span>').join(" "); }

  // 55. section labels type themselves out
  $$(".sh .k").forEach(el => { const t = el.textContent; el.setAttribute("aria-label", t);
    el.innerHTML = [...t].map((c, i) => '<span class="ch" aria-hidden="true" style="--i:' + i + '">' + esc(c) + '</span>').join("");
    el.style.setProperty("--blinks", Math.ceil((.15 + t.length * .045) / .55) + 3); });

  // 62. menu words roll up and come back in gold
  navLinks.forEach(a => { a.innerHTML = '<span class="rt"><span>' + esc(a.textContent) + '</span></span>'; });

  // 47-49. camera timecode follows the middle hero film (HH:MM:SS:FF at 24 fps)
  const tc = $(".hud .tc"), tcv = tc && tc.closest("figure").querySelector("video");
  if (tc && tcv) { let tcTimer;
    const draw = () => { const f = Math.floor(tcv.currentTime * 24); tc.textContent = ["00", pad(Math.floor(f / 1440) % 60), pad(Math.floor(f / 24) % 60), pad(f % 24)].join(":"); };
    tcv.addEventListener("playing", () => { clearInterval(tcTimer); tcTimer = setInterval(draw, 1000 / 24); });
    tcv.addEventListener("pause", () => clearInterval(tcTimer)); }

  // 52. big buttons lean toward the mouse; 60. click ripple
  if (canHover) $$(".btn:not(.sm)").forEach(b => {
    b.addEventListener("mousemove", e => { const r = b.getBoundingClientRect();
      b.style.setProperty("--bx", ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + "px"); b.style.setProperty("--by", ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + "px"); });
    b.addEventListener("mouseleave", () => { b.style.setProperty("--bx", "0px"); b.style.setProperty("--by", "0px"); });
  });
  addEventListener("pointerdown", e => { const b = e.target.closest(".btn"); if (!b) return;
    const r = b.getBoundingClientRect(), s = document.createElement("span");
    s.className = "ripple"; s.style.left = (e.clientX - r.left) + "px"; s.style.top = (e.clientY - r.top) + "px"; s.style.setProperty("--rs", Math.ceil(Math.hypot(r.width, r.height) / 8));
    b.append(s); s.addEventListener("animationend", () => s.remove()); });

  // 53-54. card light + tilt follow the mouse
  if (canHover) items.forEach(it => {
    it.addEventListener("mousemove", e => { const r = it.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      it.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); it.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      it.style.setProperty("--ty", ((x - .5) * 8).toFixed(2) + "deg"); it.style.setProperty("--tx", ((.5 - y) * 6).toFixed(2) + "deg"); });
    it.addEventListener("mouseleave", () => { it.style.setProperty("--tx", "0deg"); it.style.setProperty("--ty", "0deg"); });
  });

  // 56-57. scrolling speeds up the ticker and film strips (scrolling up runs them backwards), then they ease back
  const spinners = document.getAnimations().filter(a => a.animationName === "tick" || a.animationName === "film");
  let lastY = scrollY, rate = 1, spinRaf = 0;
  const spin = () => { rate += (1 - rate) * .06; if (Math.abs(rate - 1) < .02) rate = 1;
    spinners.forEach(a => a.playbackRate = rate); spinRaf = rate === 1 ? 0 : requestAnimationFrame(spin); };
  addEventListener("scroll", () => { const dy = scrollY - lastY; lastY = scrollY; if (!dy) return;
    const want = Math.sign(dy) * (1 + Math.min(Math.abs(dy) / 8, 5));
    if (Math.sign(want) !== Math.sign(rate) || Math.abs(want) > Math.abs(rate)) rate = want;
    if (!spinRaf) spinRaf = requestAnimationFrame(spin); }, { passive: true });
  $(".top .brand").addEventListener("mouseenter", () => restart(headFoil, "shine"));
  headFoil.addEventListener("animationend", () => headFoil.classList.remove("shine"));

  // logo: shine on hover / theme switch, coin flip on click, big contact logo leans toward the mouse
  const replay = (el, cls, ms) => { el.classList.remove(cls); el.getBoundingClientRect(); el.classList.add(cls); clearTimeout(el["t" + cls]); el["t" + cls] = setTimeout(() => el.classList.remove(cls), ms); };
  $$(".brand, .lockup .mark").forEach(b => {
    const svg = $(".bevel", b); if (!svg) return;
    b.addEventListener("mouseenter", () => replay(svg, "glow", 750));
    b.addEventListener("click", () => replay(svg, "flip", 950));
  });
  modeBtn.addEventListener("click", () => $$("[data-mark] .bevel").forEach(svg => replay(svg, "glow", 750)));
  const lock = $(".lockup .mark"), contact = $("#contact");
  if (canHover && lock && contact) {
    contact.addEventListener("mousemove", e => {
      const r = lock.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / innerWidth, y = (e.clientY - r.top - r.height / 2) / innerHeight;
      lock.style.setProperty("--ly", (Math.max(-1, Math.min(1, x * 2)) * 18).toFixed(1) + "deg");
      lock.style.setProperty("--lx", (Math.max(-1, Math.min(1, y * 2)) * -14).toFixed(1) + "deg");
    });
    contact.addEventListener("mouseleave", () => { lock.style.setProperty("--lx", "0deg"); lock.style.setProperty("--ly", "0deg"); });
  }

  // ---------- Email me menu ----------
  const mailBtn = $("#mail-btn"), mailPop = $("#mail-pop");
  if (mailBtn && mailPop) {
    const setMail = open => { mailPop.hidden = !open; mailBtn.setAttribute("aria-expanded", open); };
    mailBtn.addEventListener("click", e => { e.stopPropagation(); setMail(mailPop.hidden); });
    document.addEventListener("click", e => { if (!e.target.closest(".mail-wrap")) setMail(false); });
    addEventListener("keydown", e => { if (e.key === "Escape") setMail(false); });
    $("#mail-copy").addEventListener("click", async e => {
      const t = e.currentTarget.querySelector("span");
      try { await navigator.clipboard.writeText("padilla.calvo0@gmail.com"); t.textContent = "Copied!"; } catch (err) { t.textContent = "padilla.calvo0@gmail.com"; }
      setTimeout(() => { t.textContent = "Copy email address"; }, 2000);
    });
  }

  // ---------- reveal on scroll ----------
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target; rio.unobserve(el); el.classList.add("in");
    if (el.matches("[data-draw-view]")) {
      el.classList.add("draw");
      const f = el.parentElement.querySelector(".foil"); if (f) setTimeout(() => restart(f, "shine"), 1300);
    }
    if (el.matches(".ticker")) countUp();
  }), { threshold: .12 });
  setTimeout(() => {
    $$(".rv, .trip-wrap, [data-draw-view], .ticker").forEach(el => rio.observe(el));
    // the wipe headings start fully clipped, so Chrome reports ratio 0: reveal on any overlap instead
    const wio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; wio.unobserve(e.target); e.target.classList.add("in");
    }), { threshold: 0 });
    $$(".wipe").forEach(el => wio.observe(el));
  }, T0);

  // film count counts up
  function countUp() {
    $$("[data-countup]").forEach(el => {
      const end = W.length, t0 = performance.now(), dur = 1200;
      const tick = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * e); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }

  // three hero films tilt toward the mouse
  const trip = $(".trip"), hero = $(".hero");
  if (canHover && trip) {
    hero.addEventListener("mousemove", e => {
      const r = trip.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      trip.style.setProperty("--ry", (Math.max(-.5, Math.min(.5, x)) * 6).toFixed(2) + "deg");
      trip.style.setProperty("--rx", (Math.max(-.5, Math.min(.5, y)) * -5).toFixed(2) + "deg");
    });
    hero.addEventListener("mouseleave", () => { trip.style.setProperty("--rx", "0deg"); trip.style.setProperty("--ry", "0deg"); });
  }
})();
