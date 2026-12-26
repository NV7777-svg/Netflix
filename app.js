(function () {
  "use strict";

  var REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)");
  var CHAPTERS = [
    { id: 1, start: 0.0, end: 0.16, settle: 0.06, hint: "Scroll into the report" },
    { id: 2, start: 0.16, end: 0.34, settle: 0.25, hint: "Next: the back catalog" },
    { id: 3, start: 0.34, end: 0.52, settle: 0.43, hint: "Next: the financial hurdle" },
    { id: 4, start: 0.52, end: 0.68, settle: 0.6, hint: "Next: walkthrough and pages" },
    { id: 5, start: 0.68, end: 0.86, settle: 0.77, hint: "Next: download and credits" },
    { id: 6, start: 0.86, end: 1.0, settle: 0.94, hint: "Download the public snapshot" }
  ];
  var CAMERA = [
    { t: 0.0, x: 0, y: 10, z: -180, ry: 0 },
    { t: 0.14, x: 0, y: 0, z: 220, ry: 0 },
    { t: 0.25, x: -18, y: 0, z: 760, ry: 4 },
    { t: 0.43, x: 16, y: -4, z: 1460, ry: -3 },
    { t: 0.6, x: -14, y: 4, z: 2160, ry: 3 },
    { t: 0.74, x: 0, y: 0, z: 2280, ry: 0 },
    { t: 1.0, x: 0, y: 10, z: 1680, ry: 0 }
  ];
  var PLANES = {
    portal: { z: 0, x: 0, y: 0, ry: 0 },
    briefing: { z: -900, x: 0, y: 0, ry: -4 },
    franchise: { z: -1600, x: 0, y: 0, ry: 3 },
    simulator: { z: -2300, x: 0, y: 0, ry: -3 }
  };
  var PAGES = [
    { file: "01-studio.png", title: "01 · Studio", group: "catalog", alt: "Studio page: Who's exploring? Starting points for Executive, Content Strategy, and Marketing." },
    { file: "02-home.png", title: "02 · Home", group: "catalog", alt: "Home page showing Top 10 TV shows and Top 10 movies for July–December 2025." },
    { file: "03-tv.png", title: "03 · TV Shows", group: "catalog", alt: "TV Shows page highlighting Wednesday Season 2 as number one by views." },
    { file: "04-movies.png", title: "04 · Movies", group: "catalog", alt: "Movies page highlighting KPop Demon Hunters as number one by views." },
    { file: "05-investment.png", title: "05 · Investment", group: "strategy", alt: "Investment page comparing franchise development, series discovery, and catalogue placement." },
    { file: "06-rankings.png", title: "06 · Rankings", group: "catalog", alt: "Rankings page listing the top 10 TV shows and movies by views." },
    { file: "07-compare.png", title: "07 · Compare", group: "detail", alt: "Compare page showing Wednesday Season 2 head to head with KPop Demon Hunters." },
    { file: "08-chart.png", title: "08 · Chart detail", group: "detail", alt: "Chart detail scatter plot of views versus watch time for top TV shows and movies." },
    { file: "09-index.png", title: "09 · Title index", group: "catalog", alt: "Title index covering 16,468 entries for July–December 2025." },
    { file: "10-briefing.png", title: "10 · Executive Briefing", group: "strategy", alt: "Executive Briefing page with H2 2025 headline metrics and two investment prompts." },
    { file: "11-simulator.png", title: "11 · Investment Simulator", group: "strategy", alt: "Investment Simulator showing a $100 million budget split of 70 percent TV and 30 percent movies." },
    { file: "12-dna.png", title: "12 · Content DNA", group: "strategy", alt: "Content DNA page comparing genre catalog efficiency, with Animation at 1.89 times proportional demand." },
    { file: "13-global.png", title: "13 · Global Intelligence", group: "strategy", alt: "Global Intelligence page for the United States with film and TV chart leaders." },
    { file: "14-history.png", title: "14 · History", group: "detail", alt: "History page of returning titles, led by Stranger Things season one at 56.6 million views." },
    { file: "15-franchise.png", title: "15 · Franchise", group: "detail", alt: "Franchise page for Stranger Things with season art and H1 to H2 view change." },
    { file: "16-shortlist.png", title: "16 · Continue Exploring", group: "catalog", alt: "Continue Exploring shortlist page featuring Wednesday Season 2." },
    { file: "17-presentation.png", title: "17 · Presentation", group: "strategy", alt: "Presentation slide stating that the ten most viewed films earned 8.95 percent of ranked film views." },
    { file: "18-title-detail.png", title: "18 · Title detail", group: "detail", alt: "Title detail for Stranger Things 5 with 93.5 million views and 879.7 million hours." },
    { file: "19-behind.png", title: "19 · Behind the Dashboard", group: "detail", alt: "Behind the Dashboard page describing DuckDB ranking, Power BI filters, and HTML plus SVG rendering." }
  ];

  var runway = document.getElementById("runway");
  var world = document.getElementById("world");
  var chapterCount = document.getElementById("chapter-count");
  var nextHint = document.getElementById("next-hint");
  var copies = Array.prototype.slice.call(document.querySelectorAll("[data-copy]"));
  var planes = {
    portal: document.querySelector('[data-plane="portal"]'),
    briefing: document.querySelector('[data-plane="briefing"]'),
    franchise: document.querySelector('[data-plane="franchise"]'),
    simulator: document.querySelector('[data-plane="simulator"]')
  };
  var dots = Array.prototype.slice.call(document.querySelectorAll(".rail-dot"));
  var lightbox = document.getElementById("lightbox");
  var lightboxImage = document.getElementById("lightbox-image");
  var lightboxTitle = document.getElementById("lightbox-title");
  var targetProgress = 0;
  var smoothProgress = 0;
  var rafId = 0;
  var motionOn = false;
  var lightboxIndex = 0;
  var visiblePages = PAGES.slice();
  var lastFocus = null;
  var lockedChapter = 0;
  var jumpDest = null;
  var reduceScrollBound = false;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function chapterAt(progress) {
    var best = CHAPTERS[0];
    var bestOpacity = -1;
    var bestDistance = Infinity;
    for (var i = 0; i < CHAPTERS.length; i += 1) {
      var chapter = CHAPTERS[i];
      var opacity = chapterOpacity(progress, chapter);
      var distance = Math.abs(progress - chapter.settle);
      if (opacity > bestOpacity + 0.0001) {
        best = chapter;
        bestOpacity = opacity;
        bestDistance = distance;
      } else if (Math.abs(opacity - bestOpacity) <= 0.0001 && distance < bestDistance) {
        best = chapter;
        bestDistance = distance;
      }
    }
    return best;
  }

  function chapterById(id) {
    return CHAPTERS[id - 1] || CHAPTERS[0];
  }

  function runwayMax() {
    if (!runway) return 0;
    return Math.max(0, runway.offsetHeight - window.innerHeight);
  }

  function updateHud(chapter) {
    if (chapterCount) {
      chapterCount.textContent = pad(chapter.id) + " / 06";
    }
    if (nextHint) {
      nextHint.textContent = chapter.hint;
    }
    dots.forEach(function (dot) {
      var active = Number(dot.getAttribute("data-jump")) === chapter.id;
      dot.classList.toggle("is-active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }

  function staticChapterAtScroll() {
    var focusY = window.innerHeight * 0.32;
    var bestId = 1;
    var bestScore = -Infinity;
    for (var id = 1; id <= 6; id += 1) {
      var section = document.getElementById("static-" + id);
      if (!section) continue;
      var rect = section.getBoundingClientRect();
      var visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      var score = visible - Math.abs(rect.top - focusY) * 0.15;
      if (rect.top <= focusY && rect.bottom >= focusY) score += 1000;
      if (score > bestScore) {
        bestScore = score;
        bestId = id;
      }
    }
    if (window.scrollY <= 2) return chapterById(1);
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      return chapterById(6);
    }
    return chapterById(bestId);
  }

  function syncNavFromScroll() {
    if (REDUCE.matches || !motionOn) {
      updateHud(lockedChapter ? chapterById(lockedChapter) : staticChapterAtScroll());
      return;
    }
    if (lockedChapter) {
      updateHud(chapterById(lockedChapter));
      return;
    }
    updateHud(chapterAt(targetProgress));
  }

  function chapterOpacity(progress, chapter) {
    var span = chapter.end - chapter.start;
    var fade = span * 0.18;
    if (progress < chapter.start || progress > chapter.end) {
      if (chapter.id === 1 && progress < chapter.start) return 1;
      if (chapter.id === 6 && progress > chapter.end) return 1;
      return 0;
    }
    if (chapter.id !== 1 && progress < chapter.start + fade) {
      return (progress - chapter.start) / fade;
    }
    if (chapter.id !== 6 && progress > chapter.end - fade) {
      return (chapter.end - progress) / fade;
    }
    return 1;
  }

  function sampleCamera(progress) {
    var i = 0;
    while (i < CAMERA.length - 2 && progress > CAMERA[i + 1].t) {
      i += 1;
    }
    var a = CAMERA[i];
    var b = CAMERA[i + 1];
    var local = b.t === a.t ? 0 : (progress - a.t) / (b.t - a.t);
    var t = smoothstep(clamp(local, 0, 1));
    return {
      x: lerp(a.x, b.x, t),
      y: lerp(a.y, b.y, t),
      z: lerp(a.z, b.z, t),
      ry: lerp(a.ry, b.ry, t)
    };
  }

  function readScrollProgress() {
    var max = runwayMax();
    if (max <= 0) return 0;
    return clamp(window.scrollY / max, 0, 1);
  }

  function applyScene(progress, navProgress) {
    var cam = sampleCamera(progress);
    var chapterProgress = typeof navProgress === "number" ? navProgress : progress;
    var chapter = lockedChapter ? chapterById(lockedChapter) : chapterAt(chapterProgress);
    var reelMix = clamp((progress - 0.66) / 0.06, 0, 1);
    var finaleMix = clamp((progress - 0.86) / 0.05, 0, 1);
    var hideWorld = Math.max(reelMix, finaleMix);

    if (world) {
      world.style.transform =
        "translate3d(" +
        (-cam.x).toFixed(2) +
        "px," +
        (-cam.y).toFixed(2) +
        "px," +
        cam.z.toFixed(2) +
        "px) rotateY(" +
        (-cam.ry).toFixed(2) +
        "deg)";
      world.style.opacity = String(1 - hideWorld);
    }

    Object.keys(planes).forEach(function (key) {
      var el = planes[key];
      var rest = PLANES[key];
      if (!el) return;
      var effective = rest.z + cam.z;
      var scale = clamp(1.0 - effective * 0.00022, 0.84, 1.08);
      var opacity = 1;
      if (key === "portal") {
        opacity = cam.z < 140 ? 1 : clamp(1 - (cam.z - 140) / 260, 0, 1);
      } else {
        opacity = clamp(1 - Math.abs(effective) / 360, 0, 1);
      }
      el.style.transform =
        "translate3d(" +
        rest.x +
        "px," +
        rest.y +
        "px," +
        rest.z +
        "px) rotateY(" +
        (rest.ry + cam.x * 0.04).toFixed(2) +
        "deg) scale(" +
        scale.toFixed(3) +
        ")";
      el.style.opacity = String(opacity * (1 - hideWorld));
    });

    copies.forEach(function (node) {
      var id = Number(node.getAttribute("data-copy"));
      var chapterDef = CHAPTERS[id - 1];
      var opacity = chapterOpacity(chapterProgress, chapterDef);
      node.style.opacity = String(opacity);
      node.style.pointerEvents = opacity > 0.55 ? "auto" : "none";
    });

    updateHud(chapter);
  }

  function tick() {
    smoothProgress = lerp(smoothProgress, targetProgress, 0.08);
    if (Math.abs(smoothProgress - targetProgress) < 0.00015) {
      smoothProgress = targetProgress;
    }
    applyScene(smoothProgress, targetProgress);
    rafId = window.requestAnimationFrame(tick);
  }

  function releaseLockIfArrived() {
    if (!lockedChapter || jumpDest === null) return;
    if (Math.abs(window.scrollY - jumpDest) <= 2) {
      lockedChapter = 0;
      jumpDest = null;
    }
  }

  function onScroll() {
    targetProgress = readScrollProgress();
    releaseLockIfArrived();
    syncNavFromScroll();
  }

  function onReduceScroll() {
    releaseLockIfArrived();
    syncNavFromScroll();
  }

  function onScrollEnd() {
    lockedChapter = 0;
    jumpDest = null;
    if (motionOn) targetProgress = readScrollProgress();
    syncNavFromScroll();
  }

  function jumpToChapter(id) {
    var chapter = chapterById(id);
    lockedChapter = chapter.id;
    updateHud(chapter);
    if (REDUCE.matches || !motionOn) {
      var staticTarget = document.getElementById("static-" + chapter.id);
      if (staticTarget) {
        var top = staticTarget.getBoundingClientRect().top + window.scrollY - 88;
        jumpDest = Math.max(0, top);
        window.scrollTo({ top: jumpDest, behavior: "smooth" });
        releaseLockIfArrived();
      }
      return;
    }
    if (!runway) return;
    var dest = chapter.settle * runwayMax();
    if (chapter.id === 1) dest = 0;
    if (chapter.id === 6) dest = Math.max(dest, runwayMax());
    jumpDest = dest;
    window.scrollTo({ top: dest, behavior: "smooth" });
    targetProgress = readScrollProgress();
    releaseLockIfArrived();
  }

  function renderFilmstrips() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-filmstrip]"), function (root) {
      var strip = root.querySelector(".filmstrip");
      var buttons = Array.prototype.slice.call(root.querySelectorAll("[data-filter]"));
      if (!strip) return;

      function paint(filter) {
        strip.innerHTML = "";
        PAGES.forEach(function (page, index) {
          if (filter !== "all" && page.group !== filter) return;
          var card = document.createElement("button");
          card.type = "button";
          card.className = "film-card";
          card.setAttribute("data-index", String(index));
          var img = document.createElement("img");
          img.src = "screenshots/" + page.file;
          img.alt = page.alt;
          img.width = 2720;
          img.height = 1600;
          img.loading = "lazy";
          var label = document.createElement("span");
          label.textContent = page.title;
          card.appendChild(img);
          card.appendChild(label);
          card.addEventListener("click", function () {
            openLightbox(index);
          });
          strip.appendChild(card);
        });
      }

      buttons.forEach(function (button) {
        button.addEventListener("click", function () {
          buttons.forEach(function (other) {
            var on = other === button;
            other.classList.toggle("is-active", on);
            other.setAttribute("aria-pressed", on ? "true" : "false");
          });
          paint(button.getAttribute("data-filter"));
        });
      });

      paint("all");
    });
  }

  function currentVisiblePages() {
    var openStrip = document.querySelector(".panel-reel .filmstrip, .static-flow .filmstrip");
    if (REDUCE.matches) {
      openStrip = document.querySelector(".static-flow .filmstrip");
    } else if (motionOn) {
      openStrip = document.querySelector(".panel-reel .filmstrip");
    }
    if (!openStrip) return PAGES.slice();
    var cards = Array.prototype.slice.call(openStrip.querySelectorAll(".film-card"));
    return cards.map(function (card) {
      return PAGES[Number(card.getAttribute("data-index"))];
    });
  }

  function showLightboxPage(index) {
    visiblePages = currentVisiblePages();
    if (!visiblePages.length) return;
    lightboxIndex = (index + visiblePages.length) % visiblePages.length;
    var page = visiblePages[lightboxIndex];
    lightboxImage.src = "screenshots/" + page.file;
    lightboxImage.alt = page.alt;
    lightboxTitle.textContent = page.title;
  }

  function openLightbox(pageIndex) {
    visiblePages = currentVisiblePages();
    var found = 0;
    for (var i = 0; i < visiblePages.length; i += 1) {
      if (PAGES[pageIndex] === visiblePages[i]) {
        found = i;
        break;
      }
    }
    lastFocus = document.activeElement;
    lightbox.hidden = false;
    showLightboxPage(found);
    var closeBtn = lightbox.querySelector(".lightbox-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function bindLightbox() {
    lightbox.addEventListener("click", function (event) {
      if (event.target.hasAttribute("data-close-lightbox")) closeLightbox();
    });
    document.getElementById("lightbox-prev").addEventListener("click", function () {
      showLightboxPage(lightboxIndex - 1);
    });
    document.getElementById("lightbox-next").addEventListener("click", function () {
      showLightboxPage(lightboxIndex + 1);
    });
    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showLightboxPage(lightboxIndex - 1);
      if (event.key === "ArrowRight") showLightboxPage(lightboxIndex + 1);
    });
  }

  function startMotion() {
    motionOn = true;
    document.documentElement.classList.add("js-motion");
    targetProgress = readScrollProgress();
    smoothProgress = targetProgress;
    applyScene(smoothProgress, targetProgress);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("resize", onScroll);
    syncNavFromScroll();
    if (!rafId) rafId = window.requestAnimationFrame(tick);
  }

  function stopMotion() {
    motionOn = false;
    document.documentElement.classList.remove("js-motion");
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("scrollend", onScrollEnd);
    window.removeEventListener("resize", onScroll);
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function startReduceNav() {
    if (reduceScrollBound) return;
    reduceScrollBound = true;
    window.addEventListener("scroll", onReduceScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("resize", onReduceScroll);
    syncNavFromScroll();
  }

  function stopReduceNav() {
    if (!reduceScrollBound) return;
    reduceScrollBound = false;
    window.removeEventListener("scroll", onReduceScroll);
    window.removeEventListener("scrollend", onScrollEnd);
    window.removeEventListener("resize", onReduceScroll);
  }

  function syncMotionPreference() {
    lockedChapter = 0;
    if (REDUCE.matches) {
      stopMotion();
      startReduceNav();
    } else {
      stopReduceNav();
      startMotion();
    }
  }

  dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      jumpToChapter(Number(dot.getAttribute("data-jump")));
    });
  });

  var crumb = document.querySelector(".crumb");
  if (crumb) {
    crumb.addEventListener("click", function (event) {
      event.preventDefault();
      jumpToChapter(1);
    });
  }

  renderFilmstrips();
  bindLightbox();
  syncMotionPreference();
  if (REDUCE.addEventListener) {
    REDUCE.addEventListener("change", syncMotionPreference);
  } else if (REDUCE.addListener) {
    REDUCE.addListener(syncMotionPreference);
  }
})();
