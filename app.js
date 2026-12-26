(function () {
  "use strict";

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

  var lightbox = document.getElementById("lightbox");
  var lightboxImage = document.getElementById("lightbox-image");
  var lightboxTitle = document.getElementById("lightbox-title");
  var galleryGrid = document.getElementById("gallery-grid");
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var visiblePages = PAGES.slice();
  var lightboxIndex = 0;
  var lastFocus = null;
  var currentFilter = "all";

  function pageByFile(file) {
    for (var i = 0; i < PAGES.length; i += 1) {
      if (PAGES[i].file === file) return PAGES[i];
    }
    return null;
  }

  function renderGallery() {
    if (!galleryGrid) return;
    galleryGrid.innerHTML = "";
    visiblePages = PAGES.filter(function (page) {
      return currentFilter === "all" || page.group === currentFilter;
    });
    visiblePages.forEach(function (page) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "gallery-card";
      card.setAttribute("data-file", page.file);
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
        openLightbox(page.file);
      });
      galleryGrid.appendChild(card);
    });
  }

  function showLightboxPage(index) {
    if (!visiblePages.length) return;
    lightboxIndex = (index + visiblePages.length) % visiblePages.length;
    var page = visiblePages[lightboxIndex];
    lightboxImage.src = "screenshots/" + page.file;
    lightboxImage.alt = page.alt;
    lightboxTitle.textContent = page.title;
  }

  function openLightbox(file) {
    var page = pageByFile(file);
    if (!page) return;
    var found = 0;
    for (var i = 0; i < visiblePages.length; i += 1) {
      if (visiblePages[i].file === file) {
        found = i;
        break;
      }
    }
    if (!visiblePages.some(function (item) { return item.file === file; })) {
      visiblePages = PAGES.slice();
      found = PAGES.indexOf(page);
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

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      currentFilter = button.getAttribute("data-filter");
      filterButtons.forEach(function (other) {
        var on = other === button;
        other.classList.toggle("is-active", on);
        other.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderGallery();
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-shot]"), function (button) {
    button.addEventListener("click", function () {
      openLightbox(button.getAttribute("data-shot"));
    });
  });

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

  renderGallery();
})();
