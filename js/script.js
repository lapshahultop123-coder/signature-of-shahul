(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const loader = $("pageLoader");
  const siteContent = $("siteContent");
  const hero = document.querySelector(".hero");
  const grid = $("grid");
  const pageSize = 18;
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const safeWebUrl = (value) => {
    if (typeof value !== "string" || !/^https?:\/\//i.test(value)) return "";
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  };
  const safeAsset = (value, folder) => {
    if (typeof value !== "string" || !value) return "";
    if (value.startsWith(folder) && !value.includes("..")) return value;
    return safeWebUrl(value);
  };
  const categoryFor = (project) => {
    const title = String(project.title || "");
    if (project.category === "Heroes" || /^(?:hero|batman|iron man|spider-man)\b/i.test(title)) return "Heroes";
    if (project.category === "iOS") return "Desktop";
    if (project.category) return project.category;
    if (/^Car wallpaper\s+\d+/i.test(title)) return "Cars";
    if (/^(?:Desktop|iOS) wallpaper\s+\d+/i.test(title)) return "Desktop";
    return "Other";
  };
  const external = (link) => {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  };

  const readTable = async (table, params) => {
    const config = window.SUPABASE_CONFIG;
    if (!config?.url || !config?.publishableKey) return [];
    const base = config.url.replace(/\/+$/, "");
    const response = await fetch(`${base}/rest/v1/${table}?${params.toString()}`, {
      headers: { apikey: config.publishableKey }
    });
    if (!response.ok) throw new Error(`Supabase returned ${response.status}`);
    return response.json();
  };

  const loadPortfolio = async () => {
    if (!window.SUPABASE_CONFIG?.url || !window.SUPABASE_CONFIG?.publishableKey || location.protocol === "file:") return null;
    const projectParams = new URLSearchParams({
      select: "title,project_type,description,link,download,size,image",
      is_visible: "eq.true",
      order: "sort_order.asc,id.asc"
    });
    const socialParams = new URLSearchParams({ select: "instagram,youtube,github", id: "eq.main", limit: "1" });
    try {
      const [rows, socialRows] = await Promise.all([
        readTable("portfolio_projects", projectParams),
        readTable("portfolio_settings", socialParams)
      ]);
      const projects = rows.map((row) => ({
        title: row.title,
        type: String(row.project_type || "").toLowerCase() === "wallpaper" ? "Wallpaper" : "",
        description: row.description,
        link: row.link,
        download: row.download,
        size: row.size,
        image: row.image,
        category: categoryFor({ title: row.title })
      })).filter((project) => project.type && project.category !== "Other" &&
        safeAsset(project.download, "downloads/") && safeAsset(project.image, "downloads/wallpapers/"));
      return { projects, social: socialRows[0] || SITE.social };
    } catch (error) {
      console.warn("Supabase data unavailable; using projects.js.", error);
      return null;
    }
  };

  const names = { instagram: "Instagram", youtube: "YouTube", github: "GitHub" };
  const svgNS = "http://www.w3.org/2000/svg";
  const socialShapes = {
    instagram: [
      ["rect", { x: 3.2, y: 3.2, width: 17.6, height: 17.6, rx: 5.1, fill: "none", stroke: "currentColor", "stroke-width": 1.9 }],
      ["circle", { cx: 12, cy: 12, r: 4.1, fill: "none", stroke: "currentColor", "stroke-width": 1.9 }],
      ["circle", { cx: 17.7, cy: 6.5, r: 1.15, fill: "currentColor" }]
    ],
    youtube: [
      ["rect", { x: 2.6, y: 5.2, width: 18.8, height: 13.6, rx: 4, fill: "none", stroke: "currentColor", "stroke-width": 1.9 }],
      ["path", { d: "M10 8.4 16 12l-6 3.6z", fill: "currentColor" }]
    ],
    github: [
      ["path", { d: "M12 0C5.37 0 0 5.373 0 12c0 5.302 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577v-2.234c-3.338.726-4.042-1.416-4.042-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.84 1.236 1.84 1.236 1.07 1.835 2.807 1.305 3.492.997.107-.776.418-1.305.762-1.605-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.655 1.652.243 2.873.12 3.176.77.84 1.235 1.91 1.235 3.221 0 4.609-2.807 5.624-5.479 5.922.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12", fill: "currentColor" }]
    ]
  };
  const socialIcon = (name) => {
    const mark = el("span", "social-mark");
    mark.setAttribute("aria-hidden", "true");
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "social-icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("focusable", "false");
    (socialShapes[name] || []).forEach(([tag, attrs]) => {
      const shape = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([key, value]) => shape.setAttribute(key, value));
      svg.append(shape);
    });
    mark.append(svg);
    return mark;
  };
  const renderSocial = (links) => {
    [$("social2"), $("heroSocial")].filter(Boolean).forEach((list) => list.replaceChildren());
    Object.entries(links || {}).forEach(([key, value]) => {
      const url = safeWebUrl(value);
      if (!url || !names[key]) return;
      [$("social2"), $("heroSocial")].filter(Boolean).forEach((list) => {
        const anchor = external(el("a", "", names[key]));
        anchor.dataset.s = key;
        anchor.href = url;
        anchor.prepend(socialIcon(key));
        const item = el("li");
        item.append(anchor);
        list.append(item);
      });
    });
  };

  let projects = Array.isArray(SITE.projects) ? [...SITE.projects] : [];
  let activeCategory = "All";
  let searchQuery = "";
  let sortMode = "featured";
  let visibleProjects = [];
  let renderedCount = 0;
  let previewIndex = 0;
  let filterFrame = 0;

  const categoryCounts = () => projects.reduce((counts, project) => {
    const category = categoryFor(project);
    counts[category] = (counts[category] || 0) + 1;
    return counts;
  }, {});

  const renderFilters = () => {
    const chips = $("chips");
    const counts = categoryCounts();
    const categories = ["Cars", "Desktop", "Heroes"].filter((category) => counts[category]);
    chips.replaceChildren();
    ["All", ...categories].forEach((category) => {
      const button = el("button", "", category);
      button.type = "button";
      button.setAttribute("aria-pressed", String(category === activeCategory));
      const count = el("span", "", String(category === "All" ? projects.length : counts[category] || 0));
      button.append(count);
      button.addEventListener("click", () => {
        activeCategory = category;
        renderFilters();
        renderGallery(true);
      });
      chips.append(button);
    });
  };

  const filteredProjects = () => {
    const query = searchQuery.trim().toLocaleLowerCase();
    const list = projects.filter((project) => {
      const category = categoryFor(project);
      const categoryMatch = activeCategory === "All" || category === activeCategory;
      const text = `${project.title || ""} ${project.description || ""} ${category}`.toLocaleLowerCase();
      return categoryMatch && (!query || text.includes(query));
    });
    if (sortMode === "name-asc") list.sort((a, b) => collator.compare(a.title, b.title));
    if (sortMode === "name-desc") list.sort((a, b) => collator.compare(b.title, a.title));
    return list;
  };

  const flashDownload = (link, originalText, duration = 1900) => {
    link.classList.add("is-downloading");
    link.setAttribute("aria-label", "Download started");
    const label = link.querySelector(".download-label");
    if (label) label.textContent = "Download started";
    else link.textContent = "Download started";
    window.setTimeout(() => {
      link.classList.remove("is-downloading");
      link.setAttribute("aria-label", originalText);
      if (label?.isConnected) label.textContent = originalText;
      else if (!label) link.textContent = originalText;
    }, duration);
  };

  const wallpaperCard = (project, index) => {
    const category = categoryFor(project);
    const imagePath = safeAsset(project.image, "downloads/wallpapers/") || safeAsset(project.image, "assets/images/");
    const previewImagePath = imagePath.startsWith("downloads/wallpapers/")
      ? imagePath.replace("downloads/wallpapers/", "downloads/wallpapers/previews/")
      : imagePath;
    const downloadPath = safeAsset(project.download, "downloads/");
    const article = el("article", "wallpaper-card");
    article.dataset.category = category;

    const isPortrait = /(?:^|\/)ios\//i.test(imagePath) || /^iOS wallpaper/i.test(project.title || "");
    const media = el("div", `media${isPortrait ? " media--portrait" : ""}`);
    if (imagePath) {
      const image = el("img");
      let usingFullImage = previewImagePath === imagePath;
      image.src = previewImagePath;
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      image.fetchPriority = "low";
      image.addEventListener("error", () => {
        if (!usingFullImage) {
          usingFullImage = true;
          image.src = imagePath;
          return;
        }
        image.remove();
        media.classList.add("media--missing");
        media.setAttribute("aria-label", "Wallpaper preview unavailable");
      });
      media.append(image);
    }
    const previewButton = el("button", "preview-trigger");
    previewButton.type = "button";
    previewButton.setAttribute("aria-label", `Preview ${project.title}`);
    previewButton.append(el("span", "preview-cue", "View preview "));
    previewButton.querySelector(".preview-cue").append(el("span", "", "↗"));
    previewButton.addEventListener("click", () => openPreview(index));
    media.append(previewButton);

    const body = el("div", "card-body");
    const meta = el("div", "card-meta");
    meta.append(el("span", "", category), el("span", "", project.size || "Wallpaper"));
    body.append(meta, el("h3", "", project.title), el("p", "", project.description || "A free wallpaper from my collection."));
    const actions = el("div", "card-actions");
    if (downloadPath) {
      const download = el("a", "card-download");
      download.href = downloadPath;
      download.setAttribute("download", "");
      download.setAttribute("aria-live", "polite");
      download.setAttribute("aria-label", "Download");
      download.append(el("span", "download-label", "Download"));
      download.append(el("span", "", "↓"));
      download.addEventListener("click", () => flashDownload(download, "Download"));
      actions.append(download);
    }
    if (project.size) actions.append(el("span", "file-size", project.size));
    body.append(actions);
    article.append(media, body);

    if (!reduceMotion && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      let tiltFrame = 0;
      let pointerX = 0;
      let pointerY = 0;
      article.addEventListener("pointermove", (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (tiltFrame) return;
        tiltFrame = requestAnimationFrame(() => {
          tiltFrame = 0;
          const bounds = article.getBoundingClientRect();
          const x = (pointerX - bounds.left) / bounds.width - .5;
          const y = (pointerY - bounds.top) / bounds.height - .5;
          article.style.setProperty("--card-x", `${(-y * 1.4).toFixed(2)}deg`);
          article.style.setProperty("--card-y", `${(x * 1.4).toFixed(2)}deg`);
        });
      }, { passive: true });
      article.addEventListener("pointerleave", () => {
        if (tiltFrame) cancelAnimationFrame(tiltFrame);
        tiltFrame = 0;
        article.style.setProperty("--card-x", "0deg");
        article.style.setProperty("--card-y", "0deg");
      }, { passive: true });
    }
    return article;
  };

  const updateResults = () => {
    const total = visibleProjects.length;
    const visible = Math.min(renderedCount, total);
    $("resultsCount").textContent = total
      ? `Showing ${visible} of ${total} wallpaper${total === 1 ? "" : "s"}`
      : "No wallpapers found";
    $("loadMoreWrap").hidden = visible >= total;
    $("loadMore").textContent = `Show ${Math.min(pageSize, total - visible)} more wallpapers ↓`;
    $("wallpaperCount").textContent = String(projects.length);
  };

  const renderGallery = (animate = false) => {
    if (filterFrame) cancelAnimationFrame(filterFrame);
    visibleProjects = filteredProjects();
    renderedCount = Math.min(pageSize, visibleProjects.length);
    grid.replaceChildren();
    if (!visibleProjects.length) {
      const empty = el("div", "empty-state");
      empty.append(el("strong", "", "No wallpapers match that search."), el("p", "", "Try a different name or collection."));
      grid.append(empty);
    } else {
      visibleProjects.slice(0, renderedCount).forEach((project, index) => grid.append(wallpaperCard(project, index)));
    }
    updateResults();
    if (animate && !reduceMotion && visibleProjects.length) {
      filterFrame = requestAnimationFrame(() => {
        filterFrame = 0;
        grid.classList.add("is-refreshing");
        window.setTimeout(() => grid.classList.remove("is-refreshing"), 180);
      });
    }
  };

  $("loadMore").addEventListener("click", () => {
    const start = renderedCount;
    renderedCount = Math.min(renderedCount + pageSize, visibleProjects.length);
    visibleProjects.slice(start, renderedCount).forEach((project, offset) => {
      grid.append(wallpaperCard(project, start + offset));
    });
    updateResults();
  });

  const dialog = $("previewDialog");
  const updatePreview = () => {
    const project = visibleProjects[previewIndex];
    if (!project) return;
    const image = safeAsset(project.image, "downloads/wallpapers/") || safeAsset(project.image, "assets/images/");
    const download = safeAsset(project.download, "downloads/");
    $("previewImage").src = image;
    $("previewImage").alt = `${project.title} wallpaper`;
    $("previewTitle").textContent = project.title;
    $("previewCategory").textContent = `${categoryFor(project)} · ${project.size || "Wallpaper"}`;
    $("previewDescription").textContent = project.description || "A free wallpaper from my collection.";
    const downloadLink = $("previewDownload");
    downloadLink.href = download || "#";
    downloadLink.hidden = !download;
    downloadLink.setAttribute("download", "");
    $("previewPrev").disabled = previewIndex <= 0;
    $("previewNext").disabled = previewIndex >= visibleProjects.length - 1;
  };
  function openPreview(index) {
    previewIndex = index;
    updatePreview();
    if (!dialog.open) dialog.showModal();
  }
  $("previewClose").addEventListener("click", () => dialog.close());
  $("previewPrev").addEventListener("click", () => {
    if (previewIndex > 0) { previewIndex -= 1; updatePreview(); }
  });
  $("previewNext").addEventListener("click", () => {
    if (previewIndex < visibleProjects.length - 1) { previewIndex += 1; updatePreview(); }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  $("previewDownload").addEventListener("click", (event) => flashDownload(event.currentTarget, "Download"));
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      event.preventDefault();
      $("wallpaperSearch").focus();
    }
    if (dialog.open && event.key === "ArrowLeft" && previewIndex > 0) { previewIndex -= 1; updatePreview(); }
    if (dialog.open && event.key === "ArrowRight" && previewIndex < visibleProjects.length - 1) { previewIndex += 1; updatePreview(); }
  });

  const search = $("wallpaperSearch");
  search.addEventListener("input", () => {
    searchQuery = search.value;
    renderGallery();
  });
  const sortPicker = $("sortPicker");
  const sortTrigger = $("sortTrigger");
  const sortMenu = $("sortMenu");
  const sortCurrent = $("sortCurrent");
  const sortOptions = [...sortMenu.querySelectorAll('[role="option"]')];
  const closeSortMenu = (restoreFocus = false) => {
    sortMenu.hidden = true;
    sortPicker.classList.remove("is-open");
    sortTrigger.setAttribute("aria-expanded", "false");
    if (restoreFocus) sortTrigger.focus();
  };
  const openSortMenu = () => {
    sortMenu.hidden = false;
    sortPicker.classList.add("is-open");
    sortTrigger.setAttribute("aria-expanded", "true");
    (sortOptions.find((option) => option.dataset.sort === sortMode) || sortOptions[0]).focus();
  };
  const setSortMode = (option) => {
    sortMode = option.dataset.sort;
    sortCurrent.textContent = option.querySelector(".sort-option-label").textContent;
    sortOptions.forEach((item) => item.setAttribute("aria-selected", String(item === option)));
    closeSortMenu(true);
    renderGallery();
  };
  sortTrigger.addEventListener("click", () => {
    if (sortMenu.hidden) openSortMenu();
    else closeSortMenu();
  });
  sortTrigger.addEventListener("keydown", (event) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      if (sortMenu.hidden) openSortMenu();
    }
  });
  sortMenu.addEventListener("click", (event) => {
    const option = event.target.closest('[role="option"]');
    if (option) setSortMode(option);
  });
  sortMenu.addEventListener("keydown", (event) => {
    const current = sortOptions.indexOf(document.activeElement);
    let next = current;
    if (event.key === "ArrowDown") next = (current + 1) % sortOptions.length;
    else if (event.key === "ArrowUp") next = (current - 1 + sortOptions.length) % sortOptions.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = sortOptions.length - 1;
    else if (event.key === "Escape") {
      event.preventDefault();
      closeSortMenu(true);
      return;
    } else if (event.key === "Tab") {
      closeSortMenu();
      return;
    } else return;
    event.preventDefault();
    sortOptions[next].focus();
  });
  document.addEventListener("pointerdown", (event) => {
    if (!sortPicker.contains(event.target)) closeSortMenu();
  });

  const menuToggle = $("menuToggle");
  const mainNav = $("mainNav");
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    mainNav.classList.remove("is-open");
  };
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    mainNav.classList.toggle("is-open", open);
  });
  mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  addEventListener("resize", () => { if (innerWidth > 680) closeMenu(); }, { passive: true });
  if ("IntersectionObserver" in window) {
    const sectionLinks = [...mainNav.querySelectorAll('a[href^="#"]')]
      .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
      .filter((item) => item.section);
    const navObserver = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!current) return;
      sectionLinks.forEach(({ link, section }) => {
        link.classList.toggle("is-current", section === current.target);
      });
    }, { rootMargin: "-18% 0px -70% 0px", threshold: [0, .1, .25, .5] });
    sectionLinks.forEach(({ section }) => navObserver.observe(section));
  }

  const signatureObject = $("signatureObject");
  const signatureRotator = $("signatureRotator");
  let rotateX = -8;
  let rotateY = -14;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let moved = false;
  let suppressClick = false;
  let suppressTimer = 0;
  let rotateFrame = 0;
  const paintRotation = () => {
    signatureRotator.style.setProperty("--object-rotate-x", `${rotateX.toFixed(1)}deg`);
    signatureRotator.style.setProperty("--object-rotate-y", `${rotateY.toFixed(1)}deg`);
  };
  const scheduleRotationPaint = () => {
    if (rotateFrame) return;
    rotateFrame = requestAnimationFrame(() => {
      rotateFrame = 0;
      paintRotation();
    });
  };
  signatureObject.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || pointerId !== null) return;
    pointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    moved = false;
    signatureObject.classList.add("is-dragging");
    signatureObject.setPointerCapture(pointerId);
  });
  signatureObject.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointerId) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 1) moved = true;
    rotateY += dx * .52;
    rotateX = Math.max(-60, Math.min(60, rotateX - dy * .4));
    scheduleRotationPaint();
  });
  const finishPointer = (event) => {
    if (event.pointerId !== pointerId) return;
    if (signatureObject.hasPointerCapture(pointerId)) signatureObject.releasePointerCapture(pointerId);
    pointerId = null;
    signatureObject.classList.remove("is-dragging");
    if (moved) {
      suppressClick = true;
      clearTimeout(suppressTimer);
      suppressTimer = window.setTimeout(() => { suppressClick = false; }, 350);
    }
  };
  signatureObject.addEventListener("pointerup", finishPointer);
  signatureObject.addEventListener("pointercancel", finishPointer);
  signatureObject.addEventListener("lostpointercapture", finishPointer);
  signatureObject.addEventListener("click", () => {
    if (suppressClick) { suppressClick = false; clearTimeout(suppressTimer); return; }
    rotateY += 180;
    paintRotation();
  });
  signatureObject.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 18 : 10;
    if (event.key === "ArrowLeft") rotateY -= step;
    else if (event.key === "ArrowRight") rotateY += step;
    else if (event.key === "ArrowUp") rotateX = Math.min(60, rotateX + step);
    else if (event.key === "ArrowDown") rotateX = Math.max(-60, rotateX - step);
    else if (event.key === "Home") { rotateX = -8; rotateY = -14; }
    else return;
    event.preventDefault();
    paintRotation();
  });

  const render = (social) => {
    renderSocial(social);
    renderFilters();
    renderGallery();
  };
  render(SITE.social);
  const portfolioReady = loadPortfolio();
  portfolioReady.then((remote) => {
    if (!remote) return;
    if (remote.projects.length) projects = remote.projects;
    render(remote.social || SITE.social);
  });

  const revealPage = async () => {
    if (siteContent) {
      siteContent.inert = true;
      siteContent.setAttribute("aria-hidden", "true");
    }
    const signature = $("loaderSignature");
    const firstPaint = new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (!reduceMotion) {
      const signatureReady = signature?.decode
        ? Promise.race([signature.decode().catch(() => {}), new Promise((resolve) => window.setTimeout(resolve, 420))])
        : Promise.resolve();
      const introAnimation = signature?.getAnimations?.().find((animation) => animation.animationName === "signature-write");
      const introReady = introAnimation
        ? introAnimation.finished.catch(() => {})
        : new Promise((resolve) => window.setTimeout(resolve, 300));
      await Promise.all([firstPaint, signatureReady, introReady]);
    } else {
      await firstPaint;
    }
    if (siteContent) {
      siteContent.inert = false;
      siteContent.removeAttribute("aria-hidden");
    }
    document.body.classList.add("is-ready");
    if (loader) window.setTimeout(() => loader.remove(), reduceMotion ? 0 : 320);
  };
  void revealPage();

  const progress = $("progress");
  const toTop = $("totop");
  let scrollFrame = 0;
  const onScroll = () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      const max = root.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      toTop.classList.toggle("on", scrollY > 650);
    });
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  $("year").textContent = new Date().getFullYear();

  const bulkDownload = document.querySelector(".bulk-download");
  bulkDownload.addEventListener("click", () => flashDownload(bulkDownload, "Download all", 2300));
})();
