(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const themeToggle = $("themeToggle");
  const loader = $("pageLoader");
  const siteContent = $("siteContent");
  const grid = $("grid");
  const pageSize = 18;
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  const wallpaperUtils = window.WallpaperUtils;
  const wallpaperMetadata = window.WALLPAPER_METADATA || {};
  const favoritesStorageKey = "signature-of-shahul-favorites";
  const readFavorites = () => {
    try { return wallpaperUtils.readFavoriteKeys(localStorage.getItem(favoritesStorageKey) || "[]"); }
    catch { return new Set(); }
  };
  let favoriteKeys = readFavorites();
  const favoriteKeyFor = (project) => wallpaperUtils.projectKey(project);
  const isFavorite = (project) => favoriteKeys.has(favoriteKeyFor(project));
  const persistFavorites = () => {
    try { localStorage.setItem(favoritesStorageKey, JSON.stringify([...favoriteKeys])); }
    catch { /* Favorites remain available for this visit if browser storage is full or disabled. */ }
  };

  const followPanel = $("followPanel");
  const followCanvas = $("followParticles");
  const followContext = followCanvas?.getContext("2d", { alpha: true });
  let redrawStaticParticles = () => {};
  if (followPanel && followCanvas && followContext) {
    let width = 0;
    let height = 0;
    let ratio = 1;
    let particles = [];
    let pointer = null;
    let visible = !document.hidden;
    let frame = 0;
    let lastFrame = 0;
    let elapsed = 0;
    const resizeParticles = () => {
      const bounds = followPanel.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      followCanvas.width = Math.round(width * ratio);
      followCanvas.height = Math.round(height * ratio);
      followContext.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.max(16, Math.min(38, Math.round(width / 34)));
      particles = Array.from({ length: count }, (_, index) => ({
        x: ((index * 67.7 + 19) % 997) / 997 * width,
        y: ((index * 137.5 + 31) % 991) / 991 * height,
        radius: .8 + (index % 4) * .35,
        phase: index * 1.91,
        speed: .16 + (index % 5) * .035
      }));
      if (motion.matches) drawParticles(0, true);
      else startParticles();
    };
    const drawParticles = (time, staticFrame = false) => {
      followContext.clearRect(0, 0, width, height);
      const seconds = staticFrame ? 0 : time / 1000;
      const lightTheme = root.dataset.theme === "light";
      const particleColor = lightTheme ? "95, 68, 16" : "245, 223, 164";
      const connectorColor = lightTheme ? "119, 82, 12" : "226, 188, 88";
      const points = particles.map((particle) => {
        let x = particle.x + Math.sin(seconds * particle.speed + particle.phase) * 7;
        let y = particle.y + Math.cos(seconds * particle.speed * .8 + particle.phase) * 5;
        if (pointer && !motion.matches) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 105 && distance > 0) {
            const force = (1 - distance / 105) * (pointer.pressed ? 34 : 20);
            x += dx / distance * force;
            y += dy / distance * force;
          }
        }
        return { x, y, radius: particle.radius, phase: particle.phase };
      });
      followContext.lineWidth = 1;
      for (let i = 0; i < points.length; i += 1) {
        const point = points[i];
        if (pointer && !motion.matches) {
          const distance = Math.hypot(point.x - pointer.x, point.y - pointer.y);
          if (distance < 125) {
            followContext.strokeStyle = `rgba(${connectorColor}, ${(1 - distance / 125) * (lightTheme ? .34 : .2)})`;
            followContext.beginPath();
            followContext.moveTo(point.x, point.y);
            followContext.lineTo(pointer.x, pointer.y);
            followContext.stroke();
          }
        }
        const twinkle = staticFrame
          ? (lightTheme ? .38 : .2)
          : (lightTheme ? .24 : .13) + (Math.sin(seconds * 1.4 + point.phase) + 1) * (lightTheme ? .13 : .09);
        followContext.fillStyle = `rgba(${particleColor}, ${twinkle})`;
        followContext.beginPath();
        followContext.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
        followContext.fill();
      }
      if (pointer && !motion.matches) {
        const glow = followContext.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 145);
        glow.addColorStop(0, pointer.pressed
          ? `rgba(212, 175, 55, ${lightTheme ? .2 : .14})`
          : `rgba(212, 175, 55, ${lightTheme ? .14 : .09})`);
        glow.addColorStop(1, "rgba(212, 175, 55, 0)");
        followContext.fillStyle = glow;
        followContext.fillRect(0, 0, width, height);
      }
    };
    redrawStaticParticles = () => { if (motion.matches) drawParticles(0, true); };
    const animateParticles = (time) => {
      frame = 0;
      if (!visible || document.hidden || motion.matches) return;
      if (time - lastFrame < 30) { frame = requestAnimationFrame(animateParticles); return; }
      elapsed += Math.min(time - lastFrame, 50);
      lastFrame = time;
      drawParticles(elapsed);
      frame = requestAnimationFrame(animateParticles);
    };
    const startParticles = () => {
      if (visible && !document.hidden && !motion.matches && !frame) frame = requestAnimationFrame(animateParticles);
    };
    const updatePointer = (event, pressed = false) => {
      const bounds = followPanel.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top, pressed };
      if (motion.matches) drawParticles(0, true);
      else startParticles();
    };
    followPanel.addEventListener("pointermove", (event) => updatePointer(event, event.buttons > 0), { passive: true });
    followPanel.addEventListener("pointerdown", (event) => updatePointer(event, true), { passive: true });
    followPanel.addEventListener("pointerup", (event) => updatePointer(event, false), { passive: true });
    followPanel.addEventListener("pointerleave", () => { pointer = null; if (motion.matches) drawParticles(0, true); }, { passive: true });
    document.addEventListener("visibilitychange", () => {
      visible = !document.hidden;
      if (visible) startParticles();
      else if (frame) { cancelAnimationFrame(frame); frame = 0; }
    });
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startParticles();
        else if (frame) { cancelAnimationFrame(frame); frame = 0; }
      }, { threshold: .05 });
      observer.observe(followPanel);
    }
    if ("ResizeObserver" in window) new ResizeObserver(resizeParticles).observe(followPanel);
    else window.addEventListener("resize", resizeParticles, { passive: true });
    resizeParticles();
  }

  const applyTheme = (theme, persist = false) => {
    const isLight = theme === "light";
    root.dataset.theme = isLight ? "light" : "dark";
    redrawStaticParticles();
    themeToggle?.setAttribute("aria-pressed", String(isLight));
    themeToggle?.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to warm light theme");
    const themeLabel = themeToggle?.querySelector(".theme-toggle-label");
    if (themeLabel) themeLabel.textContent = isLight ? "Dark theme" : "Light theme";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isLight ? "#A84249" : "#080D18");
    if (persist) {
      try { localStorage.setItem("signature-of-shahul-theme", isLight ? "light" : "dark"); } catch {}
    }
  };
  if (themeToggle) {
    applyTheme(root.dataset.theme === "light" ? "light" : "dark");
    themeToggle.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "light" ? "dark" : "light", true);
    });
  }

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
  const subjectGroups = {
    cars: { Characters: [4, 11, 18], Nature: [19] },
    desktop: {
      Nature: [8, 19, 25, 49],
      Space: [4, 17, 20, 21],
      Tech: [18, 30, 31, 32, 33, 34, 35]
    },
    mobile: {
      Nature: [4, 5, 8, 13, 14, 15, 16, 17, 18, 21, 22, 24, 30],
      Travel: [1, 2, 10, 11, 12, 20, 27, 28, 29],
      Space: [19],
      Tech: [3],
      Abstract: [23, 25, 26]
    }
  };
  const collectionFor = (project) => {
    const imagePath = String(project.image || project.download || "").split(/[?#]/)[0].toLowerCase();
    const match = imagePath.match(/(?:^|\/)wallpapers\/(cars|desktop|mobile|patterns)\//);
    const filename = imagePath.split("/").at(-1) || "";
    if (match?.[1] === "cars" && /^car-(?:04|11|18)\.webp$/.test(filename)) return "Characters";
    if (match?.[1] === "cars" && filename === "car-19.webp") return "Nature";
    return ({ cars: "Cars", desktop: "Desktop", mobile: "Mobile", patterns: "Patterns" })[match?.[1]] || "";
  };
  const categoryFor = (project) => {
    const title = String(project.title || "");
    const type = String(project.type || project.project_type || "").toLowerCase();
    if (/^(?:app|apps)$/.test(type)) return "Apps";
    if (/^(?:game|games)$/.test(type)) return "Games";
    if (/^(?:content|other)$/.test(type)) return "More";

    const imagePath = String(project.image || project.download || "").split(/[?#]/)[0].toLowerCase();
    const parts = imagePath.split("/");
    const folder = parts.at(-2);
    const filename = parts.at(-1) || "";
    const match = filename.match(/^(?:car|desktop|mobile)-(\d+)\.webp$/);
    if (match && subjectGroups[folder]) {
      const index = Number(match[1]);
      const groups = subjectGroups[folder];
      const subject = Object.entries(groups).find(([, ids]) => ids.includes(index));
      if (subject) return subject[0];
      if (folder === "cars") return "Cars";
      return folder === "mobile" ? "Nature" : "Abstract";
    }
    if (folder === "patterns" && /^pattern-\d+\.webp$/.test(filename)) return "Patterns";
    if (project.category) return project.category;
    if (collectionFor(project) === "Patterns") return "Patterns";
    if (/^(?:hero|batman|iron man|spider-man)\b/i.test(title)) return "Characters";
    if (/^Car wallpaper\s+\d+/i.test(title)) return "Cars";
    if (/^(?:Desktop|Mobile) wallpaper\s+\d+/i.test(title)) return "Abstract";
    return "Other";
  };
  const categoriesFor = (project) => [...new Set([categoryFor(project), ...(Array.isArray(project.tags) ? project.tags : [])])];
  const displayTitle = (project) => {
    const title = String(project.title || "Wallpaper");
    const match = title.match(/^(?:Car|Desktop|Mobile) wallpaper\s+(\d+)$/i);
    if (!match) return title;
    const label = ({ Cars: "Car", Characters: "Character", Nature: "Nature", Travel: "Travel", Space: "Space", Abstract: "Abstract", Tech: "Tech", Patterns: "Pattern" })[categoryFor(project)] || "Wallpaper";
    return `${label} wallpaper ${match[1]}`;
  };
  const imageAltText = (project) => {
    const supplied = String(project.alt || "").trim();
    if (supplied) return supplied;
    return [displayTitle(project), String(project.description || "").trim()].filter(Boolean).join(". ");
  };
  const canonicalImage = (project) => String(project.image || project.download || project.title || "")
    .replace(/\/mobile-07\.webp(?=$|[?#])/i, "/mobile-06.webp")
    .replace(/\/mobile-15\.webp(?=$|[?#])/i, "/mobile-14.webp");
  const uniqueProjects = (items) => {
    const seen = new Set();
    return items.filter((project) => {
      if (categoryFor(project) === "Characters") return false;
      const key = canonicalImage(project);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  const addedTime = (project) => Date.parse(project.addedAt || project.createdAt || "") || 0;
  const isNewProject = (project) => {
    const added = Date.parse(project.addedAt || "") || 0;
    const age = Date.now() - added;
    return added > 0 && age >= 0 && age <= 14 * 24 * 60 * 60 * 1000;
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
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(`${base}/rest/v1/${table}?${params.toString()}`, {
        headers: { apikey: config.publishableKey },
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`Supabase returned ${response.status}`);
      return await response.json();
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const loadPortfolio = async () => {
    if (!window.SUPABASE_CONFIG?.url || !window.SUPABASE_CONFIG?.publishableKey || location.protocol === "file:") return null;
    const projectParams = new URLSearchParams({
      select: "title,project_type,description,link,download,size,image,created_at",
      is_visible: "eq.true",
      order: "sort_order.asc,id.asc"
    });
    const socialParams = new URLSearchParams({ select: "instagram,youtube,github", id: "eq.main", limit: "1" });
    try {
      const [projectResult, socialResult] = await Promise.allSettled([
        readTable("portfolio_projects", projectParams),
        readTable("portfolio_settings", socialParams)
      ]);
      if (projectResult.status === "rejected") throw projectResult.reason;
      const rows = projectResult.value;
      const socialRows = socialResult.status === "fulfilled" ? socialResult.value : [];
      const projects = rows.map((row) => ({
        title: row.title,
        type: ({ wallpaper: "Wallpaper", app: "Apps", game: "Games", content: /\bgame\b/i.test(row.title || "") ? "Games" : "More", other: "More" })[String(row.project_type || "").toLowerCase()] || "",
        description: row.description,
        link: row.link,
        download: row.download,
        size: row.size,
        image: row.image,
        createdAt: row.created_at,
        category: categoryFor({ title: row.title, image: row.image, project_type: row.project_type })
      })).filter((project) => {
        const category = categoryFor(project);
        const imagePath = safeAsset(project.image, "downloads/") || safeAsset(project.image, "assets/images/");
        const downloadable = safeAsset(project.download, "downloads/") || safeWebUrl(project.link);
        return project.type && category !== "Other" && imagePath && downloadable;
      });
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

  let projects = uniqueProjects(Array.isArray(SITE.projects) ? [...SITE.projects] : []);
  let activeCategory = "All";
  let searchQuery = "";
  let sortMode = "featured";
  let orientationMode = "all";
  let resolutionMode = "any";
  let visibleProjects = [];
  let renderedCount = 0;
  let previewIndex = 0;
  let filterFrame = 0;

  const categoryCounts = () => projects.reduce((counts, project) => {
    const categories = categoriesFor(project);
    const collection = collectionFor(project);
    categories.forEach((category) => { counts[category] = (counts[category] || 0) + 1; });
    if (collection && !categories.includes(collection)) counts[collection] = (counts[collection] || 0) + 1;
    return counts;
  }, {});

  const collectionCovers = {
    Cars: "cars/rainy-neon-hypercar-in-the-city",
    Desktop: "desktop/lanternlit-sakura-street-and-pagoda",
    Mobile: "mobile/rainy-sakura-lantern-street-to-the-pagoda"
  };
  const filterCollections = Object.keys(collectionCovers);
  const renderCollections = () => {
    const counts = categoryCounts();
    const grid = $("collectionGrid");
    grid.replaceChildren();
    Object.entries(collectionCovers).forEach(([name, cover]) => {
      if (!counts[name]) return;
      const button = el("button", "collection-cover");
      button.type = "button";
      button.dataset.collection = name;
      const image = el("img");
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      let usingOriginal = false;
      image.addEventListener("error", () => {
        if (!usingOriginal) {
          usingOriginal = true;
          image.src = `downloads/wallpapers/${cover}.webp`;
          return;
        }
        image.remove();
        button.classList.add("collection-cover--missing");
      });
      image.src = `downloads/wallpapers/previews/${cover}.webp`;
      const arrow = el("span", "collection-arrow", "↗");
      arrow.setAttribute("aria-hidden", "true");
      button.append(image, arrow, el("strong", "", name), el("span", "", `${counts[name]} wallpapers`));
      grid.append(button);
    });
  };
  document.querySelector(".collections").addEventListener("click", (event) => {
    const button = event.target.closest("[data-collection]");
    if (!button) return;
    search.value = searchQuery = "";
    selectCategory(button.dataset.collection);
    document.querySelector(".library-toolbar").scrollIntoView({ block: "start" });
  });

  const selectCategory = (category) => {
    activeCategory = category;
    const chips = $("chips");
    for (const button of chips.children) {
      button.setAttribute("aria-pressed", String(button.dataset.category === category));
    }
    const selected = chips.querySelector('[aria-pressed="true"]');
    selected?.focus({ preventScroll: true });
    if (selected) chips.scrollLeft = selected.offsetLeft - (chips.clientWidth - selected.offsetWidth) / 2;
    renderGallery(true);
  };
  const renderFilters = () => {
    const chips = $("chips");
    const counts = categoryCounts();
    const categories = [...new Set([...filterCollections, "Nature", "Travel", "Space", "Abstract", "Architecture", "Tech"])]
      .filter((category) => counts[category]);
    categories.push("Apps", "Games", "More");
    chips.replaceChildren();
    ["All", "Favorites", ...categories].forEach((category) => {
      const label = category === "More" ? "Content" : category === "Favorites" ? "Saved" : category;
      const button = el("button", "", label);
      button.type = "button";
      button.dataset.category = category;
      button.setAttribute("aria-pressed", String(category === activeCategory));
      const count = el("span", "", String(category === "All" ? projects.length : category === "Favorites" ? favoriteKeys.size : counts[category] || 0));
      button.append(count);
      button.addEventListener("click", () => selectCategory(category));
      chips.append(button);
    });
  };

  const filteredProjects = () => {
    const query = searchQuery.trim().toLocaleLowerCase();
    const categoryResults = projects.filter((project) => {
      const categories = categoriesFor(project);
      const categoryMatch = activeCategory === "All" || activeCategory === "Favorites" || categories.includes(activeCategory) || collectionFor(project) === activeCategory;
      const text = `${project.title || ""} ${project.description || ""} ${categories.join(" ")} ${collectionFor(project)}`.toLocaleLowerCase();
      return categoryMatch && (activeCategory !== "Favorites" || isFavorite(project)) && (!query || text.includes(query));
    });
    const list = wallpaperUtils.filterByDimensions(categoryResults, {
      metadata: wallpaperMetadata,
      orientation: orientationMode,
      resolution: resolutionMode
    });
    if (sortMode === "name-asc") list.sort((a, b) => collator.compare(displayTitle(a), displayTitle(b)));
    if (sortMode === "name-desc") list.sort((a, b) => collator.compare(displayTitle(b), displayTitle(a)));
    if (sortMode === "recent") list.sort((a, b) => addedTime(b) - addedTime(a) || collator.compare(displayTitle(a), displayTitle(b)));
    return list;
  };

  const paintFavoriteControl = (button, project) => {
    const saved = isFavorite(project);
    button.textContent = saved ? "★" : "☆";
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute("aria-label", `${saved ? "Remove from" : "Save to"} favorites: ${displayTitle(project)}`);
    button.title = saved ? "Remove from saved wallpapers" : "Save wallpaper";
  };
  const toggleFavorite = (project) => {
    const key = favoriteKeyFor(project);
    if (!key) return;
    if (favoriteKeys.has(key)) favoriteKeys.delete(key);
    else favoriteKeys.add(key);
    persistFavorites();
    document.querySelectorAll("[data-favorite-key]").forEach((button) => {
      if (button.dataset.favoriteKey === key) paintFavoriteControl(button, project);
    });
    const favoritesChip = document.querySelector('#chips [data-category="Favorites"] span');
    if (favoritesChip) favoritesChip.textContent = String(favoriteKeys.size);
    const previewProject = visibleProjects[previewIndex];
    if (dialog?.open && previewProject && favoriteKeyFor(previewProject) === key) paintFavoriteControl($("previewFavorite"), previewProject);
    if (activeCategory === "Favorites") renderGallery();
    else updateResults();
  };

  const flashDownload = (link, originalText, duration = 1900) => {
    link.classList.add("is-downloading");
    link.setAttribute("aria-label", "Download started");
    const label = link.querySelector(".download-label");
    if (label) label.textContent = "Download started";
    else link.textContent = "Download started";
    window.setTimeout(() => {
      link.classList.remove("is-downloading");
      link.setAttribute("aria-label", link.dataset.downloadAria || originalText);
      if (label?.isConnected) label.textContent = originalText;
      else if (!label) link.textContent = originalText;
    }, duration);
  };

  const bindDownloadCheck = (link, originalText) => {
    link.setAttribute("aria-live", "polite");
    link.dataset.downloadLabel = originalText;
    link.dataset.downloadAria = link.getAttribute("aria-label") || originalText;
    link.addEventListener("click", async (event) => {
      if (!link.hasAttribute("download")) return;
      const actionLabel = link.dataset.downloadLabel || originalText;
      if (!link.href || location.protocol === "file:") {
        flashDownload(link, actionLabel);
        return;
      }
      let target;
      try { target = new URL(link.href, location.href); } catch { return; }
      if (target.origin !== location.origin) {
        flashDownload(link, actionLabel);
        return;
      }
      event.preventDefault();
      if (link.dataset.checking === "true") return;
      link.dataset.checking = "true";
      link.setAttribute("aria-busy", "true");
      link.classList.remove("is-unavailable");
      const label = link.querySelector(".download-label");
      if (label) label.textContent = "Checking file…";
      else link.textContent = "Checking file…";
      link.setAttribute("aria-label", "Checking file availability");
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch(target.href, { method: "HEAD", credentials: "same-origin", signal: controller.signal });
        if (!response.ok) throw new Error(`File returned ${response.status}`);
        const transfer = document.createElement("a");
        transfer.href = target.href;
        transfer.download = link.getAttribute("download") || "";
        transfer.hidden = true;
        document.body.append(transfer);
        transfer.click();
        transfer.remove();
        if (label) label.textContent = "Download started";
        else link.textContent = "Download started";
        link.setAttribute("aria-label", "Download started");
        window.setTimeout(() => {
          if (label?.isConnected) label.textContent = link.dataset.downloadLabel || actionLabel;
          else if (!label) link.textContent = link.dataset.downloadLabel || actionLabel;
          link.setAttribute("aria-label", link.dataset.downloadAria || actionLabel);
        }, 1900);
      } catch (error) {
        console.warn("Wallpaper download is unavailable.", error);
        link.classList.add("is-unavailable");
        if (label) label.textContent = "File unavailable";
        else link.textContent = "File unavailable";
        link.setAttribute("aria-label", "File unavailable; activate to try again");
      } finally {
        window.clearTimeout(timeout);
        link.removeAttribute("aria-busy");
        delete link.dataset.checking;
      }
    });
  };

  const wallpaperCard = (project, index) => {
    const category = categoryFor(project);
    const imagePath = safeAsset(project.image, "downloads/") || safeAsset(project.image, "assets/images/");
    const previewImagePath = imagePath.startsWith("downloads/wallpapers/")
      ? imagePath.replace("downloads/wallpapers/", "downloads/wallpapers/previews/")
      : imagePath;
    const downloadPath = safeAsset(project.download, "downloads/");
    const externalLink = safeWebUrl(project.link);
    const article = el("article", "wallpaper-card");
    article.dataset.category = category;

    const isPortrait = /(?:^|\/)mobile\//i.test(imagePath) || /^Mobile wallpaper/i.test(project.title || "");
    const media = el("div", `media${isPortrait ? " media--portrait" : ""}`);
    let previewButton;
    const showImageFallback = () => {
      media.classList.remove("media--loading");
      media.setAttribute("aria-busy", "false");
      media.classList.add("media--missing");
      const fallback = el("span", "media-fallback");
      fallback.setAttribute("role", "status");
      fallback.setAttribute("aria-live", "polite");
      fallback.append(
        el("strong", "", "Wallpaper image unavailable"),
        el("span", "", downloadPath || externalLink
          ? "Check the download button to see whether the original file is available."
          : "The image and its download link are unavailable.")
      );
      media.append(fallback);
    };
    if (imagePath) {
      const image = el("img");
      let usingFullImage = previewImagePath === imagePath;
      media.classList.add("media--loading");
      media.setAttribute("aria-busy", "true");
      image.alt = imageAltText(project);
      image.width = isPortrait ? 400 : 640;
      image.height = isPortrait ? 640 : 400;
      image.loading = "lazy";
      image.decoding = "async";
      image.fetchPriority = index < 3 ? "high" : "low";
      image.addEventListener("load", () => {
        media.classList.remove("media--loading");
        media.setAttribute("aria-busy", "false");
      }, { once: true });
      image.addEventListener("error", () => {
        if (!usingFullImage) {
          usingFullImage = true;
          image.src = imagePath;
          return;
        }
        image.remove();
        showImageFallback();
      });
      image.src = previewImagePath;
      media.append(image);
      if (image.complete && image.naturalWidth) {
        media.classList.remove("media--loading");
        media.setAttribute("aria-busy", "false");
      }
    } else {
      showImageFallback();
    }
    previewButton = el("button", "preview-trigger");
    previewButton.type = "button";
    previewButton.setAttribute("aria-label", `Preview ${displayTitle(project)}`);
    previewButton.append(el("span", "preview-cue", "View preview "));
    previewButton.querySelector(".preview-cue").append(el("span", "", "↗"));
    previewButton.addEventListener("click", () => openPreview(index));
    const favoriteButton = el("button", "card-favorite");
    favoriteButton.type = "button";
    favoriteButton.dataset.favoriteKey = favoriteKeyFor(project);
    paintFavoriteControl(favoriteButton, project);
    favoriteButton.addEventListener("click", () => toggleFavorite(project));
    media.append(previewButton, favoriteButton);

    const body = el("div", "card-body");
    const meta = el("div", "card-meta");
    meta.append(el("span", "", category));
    if (isNewProject(project)) meta.append(el("span", "new-badge", "New"));
    meta.append(el("span", "", project.size || "Wallpaper"));
    body.append(meta, el("h3", "", displayTitle(project)), el("p", "", project.description || "A free download from my collection."));
    const actions = el("div", "card-actions");
    if (downloadPath || externalLink) {
      const download = el("a", "card-download");
      download.href = downloadPath || externalLink;
      if (downloadPath) download.setAttribute("download", "");
      else external(download);
      const actionLabel = downloadPath ? "Download" : "Open";
      download.setAttribute("aria-label", actionLabel);
      download.append(el("span", "download-label", actionLabel));
      download.append(el("span", "", downloadPath ? "↓" : "↗"));
      if (downloadPath) bindDownloadCheck(download, actionLabel);
      actions.append(download);
    } else {
      const unavailable = el("span", "download-unavailable card-download-message", "Download unavailable");
      unavailable.setAttribute("role", "status");
      actions.append(unavailable);
    }
    if (project.size) actions.append(el("span", "file-size", project.size));
    body.append(actions);
    article.append(media, body);

    return article;
  };

  const updateResults = () => {
    const total = visibleProjects.length;
    const visible = Math.min(renderedCount, total);
    const resultLabels = { All: "download", Favorites: "saved wallpaper", Cars: "car", Characters: "character", Nature: "nature wallpaper", Travel: "travel wallpaper", Space: "space wallpaper", Abstract: "abstract wallpaper", Architecture: "architecture wallpaper", Tech: "tech wallpaper", Patterns: "pattern", Apps: "app", Games: "game", More: "content item" };
    const singular = resultLabels[activeCategory] || "download";
    const plural = ({ Favorites: "saved wallpapers", Cars: "cars", Characters: "characters", Desktop: "desktop wallpapers", Mobile: "mobile wallpapers", Nature: "nature wallpapers", Travel: "travel wallpapers", Space: "space wallpapers", Abstract: "abstract wallpapers", Architecture: "architecture wallpapers", Tech: "tech wallpapers", Patterns: "patterns", Apps: "apps", Games: "games", More: "content items", All: "downloads" })[activeCategory] || `${singular}s`;
    $("resultsCount").textContent = total
      ? `Showing ${visible} of ${total} ${total === 1 ? singular : plural}`
      : `No ${plural} found`;
    $("loadMoreWrap").hidden = visible >= total;
    $("loadMore").textContent = `Show ${Math.min(pageSize, total - visible)} more wallpapers ↓`;
  };

  const renderGallery = (animate = false) => {
    if (filterFrame) cancelAnimationFrame(filterFrame);
    grid.setAttribute("aria-busy", "true");
    visibleProjects = filteredProjects();
    renderedCount = Math.min(pageSize, visibleProjects.length);
    grid.replaceChildren();
    if (!visibleProjects.length) {
      const empty = el("div", "empty-state");
      const upcoming = {
        Apps: ["Apps are coming soon.", "This space is ready for your apps and tools."],
        Games: ["Games are coming soon.", "This space is ready for your games."],
        More: ["More content is coming soon.", "This space is ready for your next downloads."]
      }[activeCategory];
      if (upcoming) empty.append(el("strong", "", upcoming[0]), el("p", "", upcoming[1]));
      else if (activeCategory === "Favorites") empty.append(el("strong", "", "No saved wallpapers yet."), el("p", "", "Use the star on a wallpaper card or preview to save one here."));
      else empty.append(el("strong", "", "No wallpapers match that search."), el("p", "", "Try a different name or collection."));
      grid.append(empty);
    } else {
      visibleProjects.slice(0, renderedCount).forEach((project, index) => grid.append(wallpaperCard(project, index)));
    }
    updateResults();
    grid.setAttribute("aria-busy", "false");
    if (animate && !motion.matches && visibleProjects.length) {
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
  const previewImageWrap = $("previewImageWrap");
  const setWallpaperQuery = (project) => {
    const url = new URL(location.href);
    const key = favoriteKeyFor(project);
    if (key) url.searchParams.set("wallpaper", key);
    else url.searchParams.delete("wallpaper");
    history.replaceState(history.state, "", url);
  };
  const updatePreview = () => {
    const project = visibleProjects[previewIndex];
    if (!project) return;
    setWallpaperQuery(project);
    const image = safeAsset(project.image, "downloads/wallpapers/") || safeAsset(project.image, "assets/images/");
    const download = safeAsset(project.download, "downloads/");
    const externalLink = safeWebUrl(project.link);
    const previewImage = $("previewImage");
    const fallback = $("previewFallback");
    previewImage.hidden = !image;
    previewImage.alt = imageAltText(project);
    fallback.hidden = Boolean(image);
    if (image) {
      fallback.textContent = "Wallpaper preview is unavailable. The download button can check whether the original file is available.";
      previewImage.parentElement.classList.remove("is-missing");
      previewImage.src = image;
    } else {
      fallback.textContent = "Wallpaper image is unavailable.";
      previewImage.removeAttribute("src");
      previewImage.parentElement.classList.add("is-missing");
    }
    const dimensions = wallpaperUtils.dimensionsFor(project, wallpaperMetadata);
    $("previewResolution").textContent = dimensions ? `${dimensions.width} × ${dimensions.height} px` : "Resolution unavailable";
    $("previewAspectRatio").textContent = dimensions ? `${wallpaperUtils.formatAspectRatio(dimensions.width, dimensions.height)} aspect ratio` : "Aspect ratio unavailable";
    const imageUrl = project.image || project.download || "";
    const extension = imageUrl.match(/\.([a-z0-9]+)(?:[?#]|$)/i)?.[1]?.toUpperCase() || "Image";
    $("previewFileFormat").textContent = extension;
    const sizeLabel = String(project.size || "").replace(/^(?:WEBP|PNG|JPG|JPEG|AVIF|GIF)\s*,?\s*/i, "").trim();
    $("previewFileSize").textContent = sizeLabel || "File size unavailable";
    previewImageWrap.dataset.fit = "contain";
    $("previewFit").textContent = "Fill preview";
    $("previewFit").setAttribute("aria-pressed", "false");
    paintFavoriteControl($("previewFavorite"), project);
    $("previewTitle").textContent = displayTitle(project);
    $("previewCategory").textContent = `${categoryFor(project)} · ${project.size || "Wallpaper"}`;
    $("previewDescription").textContent = project.description || "Wallpaper from this collection.";
    const downloadLink = $("previewDownload");
    const downloadUrl = download || externalLink;
    downloadLink.href = downloadUrl || "#";
    downloadLink.hidden = !downloadUrl;
    if (download) downloadLink.setAttribute("download", "");
    else downloadLink.removeAttribute("download");
    const downloadLabel = download ? "Download" : "Open";
    if (!download && externalLink) external(downloadLink);
    else {
      downloadLink.removeAttribute("target");
      downloadLink.removeAttribute("rel");
    }
    downloadLink.querySelector(".download-label").textContent = downloadLabel;
    downloadLink.setAttribute("aria-label", downloadLabel);
    downloadLink.dataset.downloadLabel = downloadLabel;
    downloadLink.dataset.downloadAria = downloadLabel;
    $("previewDownloadUnavailable").hidden = Boolean(downloadUrl);
    fallback.textContent = downloadUrl
      ? "Wallpaper preview is unavailable. Check the download button to see whether the original file is available."
      : "Wallpaper preview and download are unavailable right now.";
    $("previewPrev").disabled = previewIndex <= 0;
    $("previewNext").disabled = previewIndex >= visibleProjects.length - 1;
  };
  function openPreview(index) {
    previewIndex = index;
    updatePreview();
    if (!dialog.open) dialog.showModal();
  }
  const closePreview = () => {
    dialog.close();
    const url = new URL(location.href);
    if (url.searchParams.has("wallpaper")) {
      url.searchParams.delete("wallpaper");
      history.replaceState(history.state, "", url);
    }
  };
  $("previewClose").addEventListener("click", closePreview);
  dialog.addEventListener("close", () => {
    const url = new URL(location.href);
    if (url.searchParams.has("wallpaper")) {
      url.searchParams.delete("wallpaper");
      history.replaceState(history.state, "", url);
    }
  });
  $("previewImage").addEventListener("error", () => {
    $("previewImage").hidden = true;
    $("previewFallback").hidden = false;
    $("previewImage").parentElement.classList.add("is-missing");
  });
  $("previewImage").addEventListener("load", () => {
    $("previewImage").hidden = false;
    $("previewFallback").hidden = true;
    $("previewImage").parentElement.classList.remove("is-missing");
  });
  $("previewPrev").addEventListener("click", () => {
    if (previewIndex > 0) { previewIndex -= 1; updatePreview(); }
  });
  $("previewNext").addEventListener("click", () => {
    if (previewIndex < visibleProjects.length - 1) { previewIndex += 1; updatePreview(); }
  });
  $("previewFavorite").addEventListener("click", () => {
    const project = visibleProjects[previewIndex];
    if (project) toggleFavorite(project);
  });
  $("previewFit").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const fill = previewImageWrap.dataset.fit !== "cover";
    previewImageWrap.dataset.fit = fill ? "cover" : "contain";
    button.textContent = fill ? "Show full image" : "Fill preview";
    button.setAttribute("aria-pressed", String(fill));
  });
  $("previewShare").addEventListener("click", async () => {
    const project = visibleProjects[previewIndex];
    if (!project) return;
    const url = new URL(location.href);
    url.searchParams.set("wallpaper", favoriteKeyFor(project));
    const shareData = { title: displayTitle(project), text: project.description || "View this wallpaper.", url: url.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.href);
        $("previewShareStatus").textContent = "Wallpaper link copied.";
      } else throw new Error("Clipboard sharing is unavailable");
    } catch (error) {
      if (error?.name === "AbortError") $("previewShareStatus").textContent = "Share canceled.";
      else {
        try {
          const helper = document.createElement("textarea");
          helper.value = url.href;
          helper.setAttribute("readonly", "");
          helper.style.position = "fixed";
          helper.style.opacity = "0";
          document.body.append(helper);
          helper.select();
          const copied = document.execCommand("copy");
          helper.remove();
          $("previewShareStatus").textContent = copied ? "Wallpaper link copied." : "Copy this link from your address bar.";
        } catch { $("previewShareStatus").textContent = "Copy this link from your address bar."; }
      }
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  bindDownloadCheck($("previewDownload"), "Download");
  const openSharedWallpaper = () => {
    const key = new URL(location.href).searchParams.get("wallpaper");
    if (!key) return;
    const normalizedKey = wallpaperUtils.normalizeWallpaperPath(key);
    let index = visibleProjects.findIndex((project) => favoriteKeyFor(project) === normalizedKey);
    if (index < 0) {
      activeCategory = "All";
      searchQuery = "";
      orientationMode = "all";
      resolutionMode = "any";
      search.value = "";
      $("orientationFilter").value = orientationMode;
      $("resolutionFilter").value = resolutionMode;
      syncVisualFilters();
      renderFilters();
      renderGallery();
      index = visibleProjects.findIndex((project) => favoriteKeyFor(project) === normalizedKey);
    }
    if (index >= 0) openPreview(index);
  };
  document.addEventListener("keydown", (event) => {
    if (!dialog.open && event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      event.preventDefault();
      $("wallpaperSearch").focus();
    }
    if (dialog.open && event.key === "ArrowLeft" && previewIndex > 0) { event.preventDefault(); previewIndex -= 1; updatePreview(); }
    if (dialog.open && event.key === "ArrowRight" && previewIndex < visibleProjects.length - 1) { event.preventDefault(); previewIndex += 1; updatePreview(); }
  });

  const search = $("wallpaperSearch");
  let searchTimer = 0;
  search.addEventListener("input", () => {
    searchQuery = search.value;
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => renderGallery(), 120);
  });
  $("orientationFilter").addEventListener("change", (event) => {
    orientationMode = event.currentTarget.value;
    renderGallery();
  });
  $("resolutionFilter").addEventListener("change", (event) => {
    resolutionMode = event.currentTarget.value;
    renderGallery();
  });
  const visualFilterSync = [];
  const syncVisualFilters = () => visualFilterSync.forEach((sync) => sync());
  [
    ["orientationFilter", "orientationLabel"],
    ["resolutionFilter", "resolutionLabel"]
  ].forEach(([selectId, labelId]) => {
    const select = $(selectId);
    const label = $(labelId);
    const picker = document.createElement("div");
    picker.className = "sort-picker filter-picker";
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.id = selectId + "Trigger";
    trigger.className = "sort-trigger filter-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    const current = document.createElement("span");
    current.id = selectId + "Current";
    const chevron = document.createElement("span");
    chevron.className = "sort-chevron";
    chevron.setAttribute("aria-hidden", "true");
    trigger.append(current, chevron);
    trigger.setAttribute("aria-labelledby", labelId + " " + current.id);
    const menu = document.createElement("div");
    menu.id = selectId + "Menu";
    menu.className = "sort-menu filter-menu";
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-labelledby", labelId);
    menu.hidden = true;
    trigger.setAttribute("aria-controls", menu.id);
    const options = [...select.options].map((nativeOption) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "sort-option";
      option.setAttribute("role", "option");
      option.tabIndex = -1;
      option.dataset.value = nativeOption.value;
      const text = document.createElement("span");
      text.textContent = nativeOption.textContent;
      const check = document.createElement("span");
      check.className = "sort-check";
      check.textContent = "✓";
      check.setAttribute("aria-hidden", "true");
      option.append(text, check);
      menu.append(option);
      return option;
    });
    const sync = () => {
      current.textContent = select.selectedOptions[0]?.textContent || "";
      options.forEach((option) => option.setAttribute("aria-selected", String(option.dataset.value === select.value)));
    };
    visualFilterSync.push(sync);
    const close = (restoreFocus = false) => {
      menu.hidden = true;
      picker.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      if (restoreFocus) trigger.focus();
    };
    const open = () => {
      menu.hidden = false;
      picker.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      (options.find((option) => option.dataset.value === select.value) || options[0]).focus();
    };
    trigger.addEventListener("click", () => menu.hidden ? open() : close());
    trigger.addEventListener("keydown", (event) => {
      if (["ArrowDown", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        open();
      }
    });
    menu.addEventListener("click", (event) => {
      const option = event.target.closest('[role="option"]');
      if (!option) return;
      if (select.value !== option.dataset.value) {
        select.value = option.dataset.value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      sync();
      close(true);
    });
    menu.addEventListener("keydown", (event) => {
      const index = options.indexOf(document.activeElement);
      let next;
      if (event.key === "ArrowDown") next = (index + 1) % options.length;
      else if (event.key === "ArrowUp") next = (index - 1 + options.length) % options.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = options.length - 1;
      else if (event.key === "Escape") {
        event.preventDefault();
        close(true);
        return;
      } else if (event.key === "Tab") {
        close(true);
        return;
      } else return;
      event.preventDefault();
      options[next].focus();
    });
    document.addEventListener("pointerdown", (event) => {
      if (!picker.contains(event.target)) close();
    });
    picker.addEventListener("focusout", (event) => {
      if (!picker.contains(event.relatedTarget)) close();
    });
    select.addEventListener("change", sync);
    picker.append(trigger, menu);
    select.after(picker);
    label.htmlFor = trigger.id;
    select.hidden = true;
    sync();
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
  document.addEventListener("pointerdown", (event) => {
    if (innerWidth <= 680 && menuToggle.getAttribute("aria-expanded") === "true" &&
        !mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  }, { passive: true });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuToggle.focus();
    }
  });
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
  const objectLock = $("objectLock");
  const objectLockLabel = $("objectLockLabel");
  const plaqueGame = $("plaqueGame");
  const plaqueGameFace = plaqueGame.closest(".object-face--back");
  const driveScene = $("driveScene");
  const driveOpen = $("driveOpen");
  const driveCar = $("driveCar");
  const driveObstacle = $("driveObstacle");
  const driveScore = $("driveScore");
  const driveGlobalBest = $("driveGlobalBest");
  const driveLives = $("driveLives");
  const driveMessage = $("driveMessage");
  const driveStart = $("driveStart");
  const drivePause = $("drivePause");
  const driveReplay = $("driveReplay");
  const driveSound = $("driveSound");
  const driveHome = $("driveHome");
  const driveJump = $("driveJump");
  const driveCarName = $("driveCarName");
  const driveCarCount = $("driveCarCount");
  const driveCarPrevious = $("driveCarPrevious");
  const driveCarNext = $("driveCarNext");
  const driveGameOver = $("driveGameOver");
  const lifeWheels = [...driveLives.querySelectorAll(".drive-life-wheel")];
  let rotateX = -8;
  let rotateY = -14;
  let isLocked = false;
  const cars = ["Gold GT", "Rally XR", "City Sprint"];
  const driveWorlds = ["city", "summer", "rainy", "spring", "desert", "forest", "winter", "ice", "bridge"];
  const driveWorldLabels = ["City", "Summer", "Rainy", "Spring", "Desert", "Forest", "Winter", "Ice", "Long Bridge"];
  const driveWorldName = $("driveWorldName");
  const driveWorldLayers = new Map(driveWorlds.map((world) => [world, driveScene.querySelector(`.drive-world--${world}`)]));
  let worldTransitionTimer = 0;
  let selectedCar = 0;
  let worldIndex = 0;
  let gameState = "ready";
  let score = 0;
  let globalHighScore = null;
  const localBestStorageKey = "signature-of-shahul-mini-drive-best";
  const driveSoundStorageKey = "signature-of-shahul-mini-drive-sound";
  let localHighScore = 0;
  let driveSoundEnabled = false;
  try {
    localHighScore = Math.max(0, Number.parseInt(localStorage.getItem(localBestStorageKey) || "0", 10) || 0);
    driveSoundEnabled = localStorage.getItem(driveSoundStorageKey) === "true";
  } catch { /* The game stays playable when browser storage is unavailable. */ }
  let audioContext = null;
  let activeRunPromise = Promise.resolve(null);
  let lives = 4;
  let gameFrame = 0;
  let lastGameFrame = 0;
  let pausedAt = 0;
  let spawnDelay = 0;
  let obstacleX = 0;
  let obstacleStartX = 0;
  let obstacleWidth = 0;
  let obstacleType = "spikes";
  let obstaclesSpawned = 0;
  const driveMetrics = { sceneWidth: 0, carLeft: 0, carWidth: 0 };
  const refreshDriveMetrics = () => {
    driveMetrics.sceneWidth = driveScene.clientWidth;
    driveMetrics.carLeft = driveCar.offsetLeft;
    driveMetrics.carWidth = driveCar.offsetWidth;
  };
  if ("ResizeObserver" in window) {
    const driveResizeObserver = new ResizeObserver(refreshDriveMetrics);
    driveResizeObserver.observe(driveScene);
    driveResizeObserver.observe(driveCar);
  } else {
    window.addEventListener("resize", refreshDriveMetrics, { passive: true });
  }
  refreshDriveMetrics();
  const { jumpDuration, jumpHeightAt, hitsObstacle } = DrivePhysics;
  let gameSpeed = 230;
  let jumpStartedAt = 0;
  let jumpQueued = false;
  let jumpHeight = 0;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let moved = false;
  let suppressClick = false;
  let suppressTimer = 0;
  let rotateFrame = 0;
  let hitAnimation = null;
  const paintSoundToggle = () => {
    driveSound.textContent = driveSoundEnabled ? "🔊" : "🔇";
    driveSound.setAttribute("aria-pressed", String(driveSoundEnabled));
    driveSound.setAttribute("aria-label", `${driveSoundEnabled ? "Disable" : "Enable"} game sounds`);
    driveSound.title = driveSoundEnabled ? "Turn game sounds off" : "Turn game sounds on";
  };
  const playDriveSound = (frequency, duration = .075, type = "sine") => {
    if (!driveSoundEnabled || document.hidden) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioContext ||= new AudioContextClass();
      if (audioContext.state === "suspended") void audioContext.resume();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(.055, now + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + .01);
    } catch { /* Audio is optional; gameplay does not depend on it. */ }
  };
  paintSoundToggle();
  driveSound.addEventListener("click", () => {
    driveSoundEnabled = !driveSoundEnabled;
    try { localStorage.setItem(driveSoundStorageKey, String(driveSoundEnabled)); } catch { /* Ignore storage restrictions. */ }
    paintSoundToggle();
    if (driveSoundEnabled) playDriveSound(660, .09);
  });
  const isBackFacing = () => Math.cos(rotateY * Math.PI / 180) < 0;
  // Locking the plaque is optional. The game controls are ready as soon as its
  // back is visible; the lock remains available to prevent accidental turns.
  const canPlayDrive = () => isBackFacing();
  const updateBestLabel = () => {
    if (globalHighScore !== null) {
      driveGlobalBest.textContent = `Best ${globalHighScore}`;
      driveGlobalBest.title = "Shared high score across all players";
    } else if (localHighScore > 0) {
      driveGlobalBest.textContent = `Best local ${localHighScore}`;
      driveGlobalBest.title = "Your saved best score. Shared high score is offline.";
    } else {
      driveGlobalBest.textContent = "Best —";
      driveGlobalBest.title = "Shared high score";
    }
  };
  const saveLocalBest = (value) => {
    if (!Number.isSafeInteger(value) || value <= localHighScore) return;
    localHighScore = value;
    try { localStorage.setItem(localBestStorageKey, String(value)); } catch { /* Keep the score for this visit. */ }
    updateBestLabel();
  };
  const syncGlobalHighScore = async (scoreToSubmit) => {
    const submitting = Number.isInteger(scoreToSubmit);
    if (submitting && scoreToSubmit > 0) saveLocalBest(scoreToSubmit);
    const config = window.SUPABASE_CONFIG;
    if (!config?.url || !config?.publishableKey || location.protocol === "file:") {
      return false;
    }
    if (submitting && scoreToSubmit <= 0) return false;
    const runId = submitting ? await activeRunPromise : null;
    if (submitting && !runId) return false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(`${config.url.replace(/\/+$/, "")}/functions/v1/mini-drive-scores`, {
        method: "POST",
        headers: { apikey: config.publishableKey, "Content-Type": "application/json" },
        body: JSON.stringify(submitting ? { action: "submit", run_id: runId, score: scoreToSubmit } : { action: "get" }),
        cache: "no-store",
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`High score returned ${response.status}`);
      const value = await response.json();
      if (!Number.isSafeInteger(value?.high_score) || value.high_score < 0) throw new Error("Invalid high score response");
      globalHighScore = Math.max(globalHighScore ?? 0, value.high_score);
      updateBestLabel();
      return true;
    } catch (error) {
      console.info("Shared high score is temporarily unavailable.", error);
      return false;
    } finally {
      window.clearTimeout(timeout);
    }
  };
  const requestDriveRun = async () => {
    const config = window.SUPABASE_CONFIG;
    if (!config?.url || !config?.publishableKey || location.protocol === "file:") return null;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(`${config.url.replace(/\/+$/, "")}/functions/v1/mini-drive-scores`, {
        method: "POST",
        headers: { apikey: config.publishableKey, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start" }),
        cache: "no-store",
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`Could not start score run (${response.status})`);
      const value = await response.json();
      return typeof value?.run_id === "string" ? value.run_id : null;
    } catch (error) {
      console.info("Shared score ticket is temporarily unavailable.", error);
      return null;
    } finally {
      window.clearTimeout(timeout);
    }
  };
  const setDriveMessage = (message) => {
    if (driveMessage.textContent !== message) driveMessage.textContent = message;
  };
  const setDriveWorld = (index, animate = false) => {
    const currentLayer = driveScene.querySelector(".drive-world.is-current");
    const nextIndex = (index + driveWorlds.length) % driveWorlds.length;
    const nextWorld = driveWorlds[nextIndex];
    const nextLayer = driveWorldLayers.get(nextWorld);
    if (worldTransitionTimer) window.clearTimeout(worldTransitionTimer);
    driveWorldLayers.forEach((layer) => layer?.classList.remove("is-current", "is-exiting"));
    if (animate && currentLayer && currentLayer !== nextLayer) currentLayer.classList.add("is-exiting");
    nextLayer?.classList.add("is-current");
    worldIndex = nextIndex;
    driveScene.dataset.world = nextWorld;
    driveWorldName.textContent = driveWorldLabels[nextIndex];
    const shouldFade = Boolean(animate && currentLayer && currentLayer !== nextLayer);
    driveScene.classList.toggle("is-world-shifting", shouldFade);
    if (shouldFade) {
      worldTransitionTimer = window.setTimeout(() => {
        currentLayer.classList.remove("is-exiting");
        driveScene.classList.remove("is-world-shifting");
        worldTransitionTimer = 0;
      }, 760);
    }
  };
  const cycleDriveWorld = () => {
    setDriveWorld(worldIndex + 1, true);
  };
  setDriveWorld(0);
  const updateDriveLives = () => {
    lifeWheels.forEach((wheel, index) => wheel.classList.toggle("is-lost", index >= lives));
    driveLives.setAttribute("aria-label", `${lives} of 4 wheel lives remaining`);
  };
  const updateCarChoice = () => {
    driveCar.dataset.skin = String(selectedCar);
    plaqueGame.dataset.car = String(selectedCar);
    driveCarName.textContent = cars[selectedCar];
    driveCarCount.textContent = `${selectedCar + 1} / ${cars.length}`;
    driveCarPrevious.disabled = !canPlayDrive() || gameState !== "ready";
    driveCarNext.disabled = !canPlayDrive() || gameState !== "ready";
  };
  const paintJump = (height) => {
    jumpHeight = height;
    driveCar.style.transform = `translateY(${-Math.round(height)}px)`;
  };
  const jumpDriveCar = () => {
    if (gameState !== "running" || !canPlayDrive()) return;
    const now = performance.now();
    if (jumpStartedAt) {
      if (now - jumpStartedAt >= jumpDuration - 100) jumpQueued = true;
      return;
    }
    jumpStartedAt = now;
    playDriveSound(570, .085, "triangle");
  };
  const stopDriveAnimation = () => {
    if (gameFrame) cancelAnimationFrame(gameFrame);
    gameFrame = 0;
    driveScene.classList.remove("is-running");
  };
  const finishDrive = () => {
    gameState = "over";
    stopDriveAnimation();
    driveScene.classList.remove("is-paused");
    driveScene.classList.add("is-game-over");
    updateGameState();
    void syncGlobalHighScore(score);
  };
  const driveTick = (now) => {
    if (gameState !== "running") return;
    const frameTime = lastGameFrame ? Math.max(0, now - lastGameFrame) : 16;
    const delta = Math.min(40, frameTime);
    if (jumpStartedAt && frameTime > delta) jumpStartedAt += frameTime - delta;
    lastGameFrame = now;
    if (jumpStartedAt) {
      const progress = (now - jumpStartedAt) / jumpDuration;
      if (progress >= 1) {
        if (jumpQueued) {
          jumpStartedAt = now;
          jumpQueued = false;
          paintJump(0);
        } else {
          jumpStartedAt = 0;
          paintJump(0);
        }
      } else {
        paintJump(jumpHeightAt(now - jumpStartedAt));
      }
    }
    if (spawnDelay > 0) {
      spawnDelay -= delta;
      if (spawnDelay <= 0) {
        obstacleType = ["spikes", "cone", "wreck", "barrier"][obstaclesSpawned % 4];
        obstaclesSpawned += 1;
        driveObstacle.dataset.type = obstacleType;
        driveObstacle.hidden = false;
        obstacleWidth = driveObstacle.offsetWidth;
        obstacleX = driveMetrics.sceneWidth + 12;
        obstacleStartX = obstacleX;
        driveObstacle.style.left = `${obstacleStartX}px`;
        driveObstacle.style.transform = "translate3d(0, 0, 0)";
      }
    } else {
      obstacleX -= gameSpeed * delta / 1000;
      driveObstacle.style.transform = `translate3d(${obstacleX - obstacleStartX}px, 0, 0)`;
      if (hitsObstacle({
        carLeft: driveMetrics.carLeft,
        carWidth: driveMetrics.carWidth,
        obstacleLeft: obstacleX,
        obstacleWidth,
        height: jumpHeight,
        type: obstacleType
      })) {
        lives = Math.max(0, lives - 1);
        updateDriveLives();
        hitAnimation?.cancel();
        hitAnimation = driveCar.animate([
          { filter: "none", offset: 0 },
          { filter: "brightness(1.45) drop-shadow(0 0 4px rgb(255 226 112 / .8))", offset: .3 },
          { filter: "none", offset: 1 }
        ], { duration: 450, easing: "ease-out" });
        driveObstacle.hidden = true;
        obstacleWidth = 0;
        spawnDelay = 1250;
        if (lives === 0) {
          playDriveSound(145, .22, "sawtooth");
          finishDrive();
          return;
        } else playDriveSound(190, .09, "square");
      } else if (obstacleX + obstacleWidth < carLeft) {
        score += 1;
        if (score % 7 === 0) cycleDriveWorld();
        gameSpeed = Math.min(300, 190 + score * 3);
        driveScore.textContent = `Score ${score}`;
        playDriveSound(740, .045, "sine");
        driveObstacle.hidden = true;
        obstacleWidth = 0;
        spawnDelay = Math.max(980, 1400 - score * 8) + Math.random() * 320;
      }
    }
    gameFrame = requestAnimationFrame(driveTick);
  };
  const startDrive = () => {
    if (!canPlayDrive()) return;
    stopDriveAnimation();
    score = 0;
    lives = 4;
    obstaclesSpawned = 0;
    refreshDriveMetrics();
    obstacleWidth = 0;
    setDriveWorld(0);
    gameSpeed = 190;
    spawnDelay = 1000;
    obstacleX = driveMetrics.sceneWidth + 12;
    obstacleType = "spikes";
    jumpStartedAt = 0;
    jumpQueued = false;
    paintJump(0);
    driveObstacle.hidden = true;
    hitAnimation?.cancel();
    hitAnimation = null;
    driveGameOver.hidden = true;
    driveScene.classList.remove("is-game-over");
    gameState = "running";
    lastGameFrame = 0;
    driveScene.classList.remove("is-paused");
    driveScene.classList.add("is-running");
    activeRunPromise = requestDriveRun();
    updateGameState();
    driveScene.focus({ preventScroll: true });
    gameFrame = requestAnimationFrame(driveTick);
  };
  function pauseDrive() {
    if (gameState !== "running") return;
    gameState = "paused";
    pausedAt = performance.now();
    stopDriveAnimation();
    driveScene.classList.add("is-paused");
    updateGameState();
  }
  const resumeDrive = () => {
    if (gameState !== "paused" || !canPlayDrive()) return;
    const pauseDuration = performance.now() - pausedAt;
    if (jumpStartedAt) jumpStartedAt += pauseDuration;
    gameState = "running";
    lastGameFrame = 0;
    driveScene.classList.remove("is-paused");
    driveScene.classList.add("is-running");
    updateGameState();
    gameFrame = requestAnimationFrame(driveTick);
  };
  const updateGameState = () => {
    const backFacing = isBackFacing();
    const canPlay = backFacing;
    if (!backFacing && gameState === "running") pauseDrive();
    plaqueGameFace.inert = !backFacing;
    plaqueGameFace.setAttribute("aria-hidden", String(!backFacing));
    driveStart.disabled = !canPlay || gameState !== "ready";
    drivePause.disabled = !canPlay || (gameState !== "running" && gameState !== "paused");
    drivePause.textContent = gameState === "paused" ? "▶" : "⏸";
    drivePause.setAttribute("aria-label", gameState === "paused" ? "Resume game" : "Pause game");
    drivePause.title = gameState === "paused" ? "Resume" : "Pause";
    driveReplay.disabled = !canPlay || gameState === "ready";
    driveHome.disabled = !canPlay || gameState === "ready";
    driveJump.disabled = !canPlay || gameState !== "running";
    driveGameOver.hidden = gameState !== "over";
    driveGameOver.setAttribute("aria-hidden", String(gameState !== "over"));
    driveScene.classList.toggle("is-game-over", gameState === "over");
    updateCarChoice();
    updateDriveLives();
    driveScore.textContent = `Score ${score}`;
    if (gameState === "running") setDriveMessage("Jump over spikes and wrecks. Desktop: Space / ↑ · Mobile: tap Jump.");
    else if (gameState === "paused") setDriveMessage("Paused. ▶ resumes · ↻ restarts · Home selects car.");
    else if (gameState === "over") setDriveMessage(`GAME OVER · Score ${score}. ↻ restarts · Home selects car.`);
    else if (!backFacing) setDriveMessage("Turn the plaque around to open Mini Drive.");
    else setDriveMessage("Choose a car, Start, and jump. Worlds change every 7 clean passes.");
    driveOpen.textContent = backFacing ? "Show signature" : "Play Mini Drive";
    driveOpen.setAttribute("aria-label", backFacing ? "Show signature" : "Play Mini Drive");
  };
  driveOpen.addEventListener("click", () => {
    rotateY = ((rotateY + 180) % 360 + 360) % 360;
    rotateX = -8;
    paintRotation();
  });
  objectLock.addEventListener("click", () => {
    if (isLocked && gameState === "running") pauseDrive();
    isLocked = !isLocked;
    objectLock.setAttribute("aria-pressed", String(isLocked));
    objectLock.setAttribute("aria-label", isLocked ? "Unlock plaque movement" : "Lock plaque movement");
    objectLockLabel.textContent = isLocked ? "Unlock" : "Lock";
    signatureObject.classList.toggle("is-locked", isLocked);
    if (isLocked && pointerId !== null) {
      if (signatureObject.hasPointerCapture(pointerId)) signatureObject.releasePointerCapture(pointerId);
      pointerId = null;
      signatureObject.classList.remove("is-dragging");
    }
    updateGameState();
  });
  driveStart.addEventListener("click", startDrive);
  drivePause.addEventListener("click", () => {
    if (gameState === "paused") resumeDrive();
    else pauseDrive();
  });
  driveReplay.addEventListener("click", startDrive);
  driveHome.addEventListener("click", () => {
    if (!canPlayDrive()) return;
    stopDriveAnimation();
    gameState = "ready";
    score = 0;
    lives = 4;
    obstaclesSpawned = 0;
    spawnDelay = 0;
    obstacleWidth = 0;
    jumpStartedAt = 0;
    jumpQueued = false;
    paintJump(0);
    driveObstacle.hidden = true;
    driveGameOver.hidden = true;
    hitAnimation?.cancel();
    hitAnimation = null;
    driveScene.classList.remove("is-paused", "is-game-over");
    updateGameState();
  });
  driveJump.addEventListener("pointerdown", jumpDriveCar);
  driveJump.addEventListener("click", (event) => {
    if (event.detail === 0) jumpDriveCar();
  });
  const selectCar = (direction) => {
    if (!canPlayDrive() || gameState === "running") return;
    selectedCar = (selectedCar + direction + cars.length) % cars.length;
    updateCarChoice();
  };
  driveCarPrevious.addEventListener("click", () => selectCar(-1));
  driveCarNext.addEventListener("click", () => selectCar(1));
  plaqueGame.querySelectorAll("button").forEach((button) => {
    button.addEventListener("pointerdown", (event) => event.stopPropagation());
    button.addEventListener("click", (event) => event.stopPropagation());
  });
  document.addEventListener("keydown", (event) => {
    if (gameState !== "running" || !canPlayDrive()) return;
    if (!event.repeat && (event.code === "Space" || event.key === "ArrowUp")) {
      if (event.target instanceof HTMLElement && event.target.closest("button, input, select, textarea, a, [contenteditable='true']")) return;
      event.preventDefault();
      jumpDriveCar();
    }
  });
  plaqueGame.addEventListener("contextmenu", (event) => event.preventDefault());
  let paintedBackFacing = isBackFacing();
  const paintRotation = () => {
    signatureRotator.style.setProperty("--object-rotate-x", `${rotateX.toFixed(1)}deg`);
    signatureRotator.style.setProperty("--object-rotate-y", `${rotateY.toFixed(1)}deg`);
    const backFacing = isBackFacing();
    if (backFacing !== paintedBackFacing) {
      paintedBackFacing = backFacing;
      updateGameState();
    }
  };
  updateGameState();
  updateBestLabel();
  void syncGlobalHighScore();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseDrive();
    if (!document.hidden) void syncGlobalHighScore();
  });
  window.setInterval(() => {
    if (!document.hidden) void syncGlobalHighScore();
  }, 30000);
  const scheduleRotationPaint = () => {
    if (rotateFrame) return;
    rotateFrame = requestAnimationFrame(() => {
      rotateFrame = 0;
      paintRotation();
    });
  };
  signatureObject.addEventListener("pointerdown", (event) => {
    if (isLocked || event.target.closest(".drive-game button") || event.button !== 0 || pointerId !== null) return;
    pointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    moved = false;
    signatureObject.classList.add("is-dragging");
    signatureObject.setPointerCapture(pointerId);
  });
  signatureObject.addEventListener("pointermove", (event) => {
    if (isLocked || event.pointerId !== pointerId) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    if (event.pointerType === "touch" && !moved && (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy))) return;
    lastX = event.clientX;
    lastY = event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 1) moved = true;
    rotateY += dx * .52;
    if (event.pointerType !== "touch") rotateX = Math.max(-60, Math.min(60, rotateX - dy * .4));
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
  signatureObject.addEventListener("click", (event) => {
    if (event.target.closest(".drive-game button")) return;
    if (isLocked) return;
    if (suppressClick) { suppressClick = false; clearTimeout(suppressTimer); return; }
    rotateY += 180;
    paintRotation();
  });
  signatureObject.addEventListener("keydown", (event) => {
    if (event.target !== signatureObject) return;
    if (isLocked) {
      if (isBackFacing() && gameState === "running" && (event.code === "Space" || event.key === "ArrowUp")) {
        event.preventDefault();
        jumpDriveCar();
      }
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      rotateY += 180;
      paintRotation();
      return;
    }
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
    renderCollections();
    renderFilters();
    renderGallery();
  };
  render(SITE.social);
  const portfolioReady = loadPortfolio();
  portfolioReady.then((remote) => {
    if (remote) {
      // Publish only the owner's curated local wallpapers. Remote non-wallpaper
      // content can still appear when it is added later.
      const otherContent = remote.projects.filter((project) => project.type !== "Wallpaper");
      projects = uniqueProjects([...SITE.projects, ...otherContent]);
      render(remote.social || SITE.social);
    }
    openSharedWallpaper();
  });

  const revealPage = async () => {
    if (siteContent) {
      siteContent.inert = true;
      siteContent.setAttribute("aria-hidden", "true");
    }
    const signature = $("loaderSignature");
    const firstPaint = new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    try {
      if (!motion.matches) {
        const signatureReady = signature?.decode
          ? Promise.race([signature.decode().catch(() => {}), new Promise((resolve) => window.setTimeout(resolve, 120))])
          : Promise.resolve();
        const introAnimation = signature?.getAnimations?.().find((animation) => animation.animationName === "signature-write");
        const introReady = introAnimation
          ? Promise.race([introAnimation.finished.catch(() => {}), new Promise((resolve) => window.setTimeout(resolve, 180))])
          : Promise.resolve();
        await Promise.all([firstPaint, signatureReady, introReady]);
      } else {
        await firstPaint;
      }
    } finally {
      if (siteContent) {
        siteContent.inert = false;
        siteContent.removeAttribute("aria-hidden");
      }
      document.body.classList.add("is-ready");
      if (loader) window.setTimeout(() => loader.remove(), motion.matches ? 0 : 160);
    }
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
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: motion.matches ? "auto" : "smooth" }));
  $("year").textContent = new Date().getFullYear();

  const bulkDownload = document.querySelector(".bulk-download");
  bindDownloadCheck(bulkDownload, "Download all");
})();
