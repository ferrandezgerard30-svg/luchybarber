/* ============================================================
   LUCHYBARBER · motion engine — vanilla, 60fps, accessible
   One master rAF loop for pointer springs + parallax.
   3D tilt waits for each card's reveal to finish first.
   ============================================================ */
(function () {
  "use strict";
  window.__luchyReady = true;
  var mm = function (q) { return window.matchMedia(q).matches; };
  var reduce = mm("(prefers-reduced-motion: reduce)");
  var fine = mm("(hover: hover) and (pointer: fine)");
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var docEl = document.documentElement;
  docEl.classList.add("anim");

  /* ---------------- PRELOADER / intro ---------------- */
  var pl = document.getElementById("preloader");
  if (pl) {
    if (reduce) { if (pl.parentNode) pl.parentNode.removeChild(pl); }
    else {
      document.body.classList.add("loading");
      var hidePl = function () {
        pl.classList.add("done");
        document.body.classList.remove("loading");
        setTimeout(function () { if (pl.parentNode) pl.parentNode.removeChild(pl); }, 950);
      };
      if (document.readyState === "complete") setTimeout(hidePl, 500);
      else window.addEventListener("load", function () { setTimeout(hidePl, 500); });
    }
  }

  /* ---------------- KINETIC TEXT ---------------- */
  document.querySelectorAll("[data-kin]").forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = "";
    el.classList.add("kin");
    words.forEach(function (w, i) {
      var s = document.createElement("span");
      s.className = "w"; s.textContent = w;
      s.style.transitionDelay = Math.min(i * 55, 600) + "ms";
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  /* ---------------- STAGGER ---------------- */
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    var step = parseInt(group.getAttribute("data-stagger"), 10) || 70;
    group.querySelectorAll("[data-reveal]").forEach(function (k, i) {
      k.style.transitionDelay = Math.min(i * step, 520) + "ms";
    });
  });

  /* ---------------- TILT state (built first so reveal can arm it) ---------------- */
  var tiltMap = new Map();
  var tilts = [];
  if (fine && !reduce) {
    document.querySelectorAll(".tilt").forEach(function (el) {
      var st = { el: el, rx: 0, ry: 0, trx: 0, tryy: 0, ready: !el.hasAttribute("data-reveal") };
      tilts.push(st); tiltMap.set(el, st);
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        st.tryy = (x - 0.5) * 12; st.trx = -(y - 0.5) * 12;
        el.style.setProperty("--mx", (x * 100) + "%");
        el.style.setProperty("--my", (y * 100) + "%");
      });
      el.addEventListener("pointerleave", function () { st.trx = 0; st.tryy = 0; });
    });
  }

  /* ---------------- REVEAL + KINETIC ---------------- */
  var revealEls = document.querySelectorAll("[data-reveal], [data-kin]");
  function armTilt(el) {
    var st = tiltMap.get(el);
    if (st) setTimeout(function () { st.ready = true; }, 1150);
  }
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          armTilt(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- COUNTERS + progress ---------------- */
  function runCount(el) {
    var raw = el.getAttribute("data-count");
    var target = parseFloat(raw.replace(",", "."));
    var dec = /[.,]/.test(raw) ? 1 : 0;
    var suf = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = (dec ? target.toFixed(1).replace(".", ",") : target) + suf; return; }
    var dur = 1400, t0 = performance.now();
    (function tick(now) {
      var p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3), v = target * e;
      el.textContent = (dec ? v.toFixed(1).replace(".", ",") : Math.round(v)) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }
  document.querySelectorAll(".stat[data-p]").forEach(function (stat) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          stat.style.setProperty("--p", stat.getAttribute("data-p"));
          var c = stat.querySelector("[data-count]"); if (c) runCount(c);
          sio.unobserve(stat);
        }
      });
    }, { threshold: 0.5 });
    sio.observe(stat);
  });

  /* ---------------- HEADER + scroll progress ---------------- */
  var header = document.querySelector(".site-header");
  var bar = document.querySelector(".scroll-bar");
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", y > 24);
      if (!document.body.classList.contains("nav-open")) {
        if (y > 260 && y > lastY + 4) header.classList.add("hide");
        else if (y < lastY - 4) header.classList.remove("hide");
      }
    }
    if (bar) {
      var max = docEl.scrollHeight - window.innerHeight || 1;
      bar.style.transform = "scaleX(" + clamp(y / max, 0, 1) + ")";
    }
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- PARALLAX + SPRINGS (master loop) ---------------- */
  var parallax = [].map.call(document.querySelectorAll("[data-parallax]"), function (el) {
    return { el: el, speed: parseFloat(el.getAttribute("data-parallax")) || 0.1 };
  });
  var mags = fine && !reduce ? [].map.call(document.querySelectorAll(".magnetic"), function (el) {
    return { el: el, x: 0, y: 0, tx: 0, ty: 0 };
  }) : [];
  mags.forEach(function (m) {
    m.el.addEventListener("pointermove", function (e) {
      var r = m.el.getBoundingClientRect();
      m.tx = (e.clientX - (r.left + r.width / 2)) * 0.3;
      m.ty = (e.clientY - (r.top + r.height / 2)) * 0.45;
    });
    m.el.addEventListener("pointerleave", function () { m.tx = 0; m.ty = 0; });
  });

  var cursor = null, ring = null, px = window.innerWidth / 2, py = window.innerHeight / 2,
    cx = px, cy = py, rxp = px, ryp = py, cursorShown = false;
  if (fine && !reduce) {
    docEl.classList.add("has-cursor");
    cursor = document.createElement("div"); cursor.className = "cursor";
    ring = document.createElement("div"); ring.className = "cursor-ring";
    document.body.appendChild(ring); document.body.appendChild(cursor);
    window.addEventListener("pointermove", function (e) {
      px = e.clientX; py = e.clientY;
      if (!cursorShown) { cursor.classList.add("on"); ring.classList.add("on"); cursorShown = true; }
    }, { passive: true });
    document.querySelectorAll("a, button, .tilt, .gal-item, .chip").forEach(function (el) {
      el.addEventListener("pointerenter", function () { cursor.classList.add("lg"); ring.style.opacity = "0"; });
      el.addEventListener("pointerleave", function () { cursor.classList.remove("lg"); ring.style.opacity = ""; });
    });
  }

  var running = true;
  document.addEventListener("visibilitychange", function () {
    running = !document.hidden; if (running) requestAnimationFrame(frame);
  });
  function frame() {
    var vh = window.innerHeight, mid = vh / 2, i;
    for (i = 0; i < parallax.length; i++) {
      var p = parallax[i], r = p.el.getBoundingClientRect();
      if (r.bottom < -300 || r.top > vh + 300) continue;
      var off = (r.top + r.height / 2) - mid;
      p.el.style.transform = "translate3d(0," + (-off * p.speed).toFixed(2) + "px,0)";
    }
    if (fine && !reduce) {
      cx = lerp(cx, px, 0.32); cy = lerp(cy, py, 0.32);
      rxp = lerp(rxp, px, 0.16); ryp = lerp(ryp, py, 0.16);
      if (cursor) cursor.style.transform = "translate3d(" + cx + "px," + cy + "px,0) translate(-50%,-50%)";
      if (ring) ring.style.transform = "translate3d(" + rxp + "px," + ryp + "px,0) translate(-50%,-50%)";
      for (i = 0; i < tilts.length; i++) {
        var t = tilts[i]; if (!t.ready) continue;
        t.rx = lerp(t.rx, t.trx, 0.12); t.ry = lerp(t.ry, t.tryy, 0.12);
        t.el.style.transform = "perspective(820px) rotateX(" + t.rx.toFixed(2) + "deg) rotateY(" + t.ry.toFixed(2) + "deg)";
      }
      for (i = 0; i < mags.length; i++) {
        var m = mags[i];
        m.x = lerp(m.x, m.tx, 0.18); m.y = lerp(m.y, m.ty, 0.18);
        m.el.style.transform = "translate3d(" + m.x.toFixed(2) + "px," + m.y.toFixed(2) + "px,0)";
      }
    }
    if (running) requestAnimationFrame(frame);
  }
  if (!reduce && (parallax.length || (fine && (tilts.length || mags.length || cursor)))) requestAnimationFrame(frame);

  /* ---------------- SHOWCASE ---------------- */
  var sc = document.querySelector("[data-showcase]");
  if (sc) {
    var scSteps = [].slice.call(sc.querySelectorAll(".sc-step"));
    var scImgs = [].slice.call(sc.querySelectorAll(".showcase-stage img"));
    function setShowcase(idx) {
      scSteps.forEach(function (s, i) { s.classList.toggle("active", i === idx); });
      scImgs.forEach(function (im, i) { im.classList.toggle("show", i === idx); });
    }
    setShowcase(0);
    if (!("IntersectionObserver" in window)) {
      scSteps.forEach(function (s) { s.classList.add("active"); });
      scImgs.forEach(function (im) { im.classList.add("show"); });
    } else {
      var stepIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setShowcase(scSteps.indexOf(e.target)); });
      }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
      scSteps.forEach(function (s) { stepIO.observe(s); });
    }
  }

  /* ---------------- CAROUSELS ---------------- */
  document.querySelectorAll("[data-carousel]").forEach(function (car) {
    var track = car.querySelector(".track");
    var prev = car.querySelector(".cbtn.prev");
    var next = car.querySelector(".cbtn.next");
    if (!track) return;
    function step() {
      var first = track.querySelector(".slide");
      var g = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || 16);
      return first ? first.getBoundingClientRect().width + g : 320;
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (track.scrollWidth <= track.clientWidth + 4) car.setAttribute("data-fit", "");
      else car.removeAttribute("data-fit");
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    }
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: "smooth" }); });
    track.addEventListener("scroll", function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", update);
    update(); setTimeout(update, 350);
  });

  /* ---------------- GALLERY FILTERS ---------------- */
  var chips = document.querySelectorAll(".chip[data-filter]");
  var items = document.querySelectorAll(".gal-item[data-cat]");
  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        var f = chip.getAttribute("data-filter");
        items.forEach(function (it) { it.classList.toggle("hide", !(f === "all" || it.getAttribute("data-cat") === f)); });
      });
    });
  }

  /* ---------------- LIGHTBOX ---------------- */
  var lb = document.querySelector(".lightbox");
  var lbImg = lb ? lb.querySelector("img") : null;
  var sources = [], idx = 0;
  function collect() {
    sources = [];
    document.querySelectorAll("[data-lightbox]").forEach(function (el) {
      if (el.classList.contains("hide")) return;
      var im = el.querySelector("img");
      if (im) sources.push({ src: im.getAttribute("src"), alt: im.getAttribute("alt") || "" });
    });
  }
  function show(i) {
    if (!lb || !sources.length) return;
    idx = (i + sources.length) % sources.length;
    lbImg.setAttribute("src", sources[idx].src);
    lbImg.setAttribute("alt", sources[idx].alt);
    lb.classList.add("open");
    requestAnimationFrame(function () { lb.classList.add("in"); });
    document.body.style.overflow = "hidden";
  }
  function closeLb() {
    if (!lb) return;
    lb.classList.remove("in");
    setTimeout(function () { lb.classList.remove("open"); }, 280);
    document.body.style.overflow = "";
  }
  if (lb) {
    document.querySelectorAll("[data-lightbox]").forEach(function (el) {
      el.addEventListener("click", function () {
        collect();
        var src = el.querySelector("img").getAttribute("src");
        var f = sources.findIndex(function (s) { return s.src === src; });
        show(f < 0 ? 0 : f);
      });
    });
    lb.querySelector(".lb-close").addEventListener("click", closeLb);
    lb.querySelector(".lb-next").addEventListener("click", function () { show(idx + 1); });
    lb.querySelector(".lb-prev").addEventListener("click", function () { show(idx - 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowRight") show(idx + 1);
      if (e.key === "ArrowLeft") show(idx - 1);
    });
  }

  /* ---------------- NAV / DRAWER ---------------- */
  var toggle = document.querySelector(".nav-toggle");
  var drawer = document.querySelector(".mobile-drawer");
  function setNav(open) {
    document.body.classList.toggle("nav-open", open);
    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (toggle) toggle.addEventListener("click", function () { setNav(!document.body.classList.contains("nav-open")); });
  if (drawer) drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });

  /* ---------------- hours today + year ---------------- */
  var today = document.querySelector(".hours [data-day='" + new Date().getDay() + "']");
  if (today) today.classList.add("today");
  var yEl = document.querySelector("[data-year]");
  if (yEl) yEl.textContent = new Date().getFullYear();

  onScroll();
})();
