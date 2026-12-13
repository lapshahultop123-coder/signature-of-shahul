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

  const applyTheme = (theme, persist = false) => {
    const isLight = theme === "light";
    root.dataset.theme = isLight ? "light" : "dark";
    themeToggle?.setAttribute("aria-pressed", String(isLight));
    themeToggle?.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to warm light theme");
    const themeLabel = themeToggle?.querySelector(".theme-toggle-label");
    if (themeLabel) themeLabel.textContent = isLight ? "Dark theme" : "Light theme";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isLight ? "#F4F0E7" : "#0B0B0F");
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
    cars: { Heroes: [4, 11, 18], Nature: [19] },
    desktop: {
      Nature: [8, 12, 19, 25, 26, 49],
      Space: [4, 17, 20, 21],
      Tech: [18, 30, 31, 32, 33, 34, 35]
    },
    ios: {
      Nature: [4, 5, 8, 13, 14, 15, 16, 17, 18, 21, 22, 24, 30],
      Travel: [1, 2, 10, 11, 12, 20, 27, 28, 29],
      Space: [19],
      Tech: [3],
      Abstract: [23, 25, 26]
    }
  };
  const collectionFor = (project) => {
    const imagePath = String(project.image || project.download || "").split(/[?#]/)[0].toLowerCase();
    const match = imagePath.match(/(?:^|\/)wallpapers\/(cars|desktop|ios|patterns)\//);
    return ({ cars: "Cars", desktop: "Desktop", ios: "iOS", patterns: "Patterns" })[match?.[1]] || "";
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
    const match = filename.match(/^(?:car|desktop|ios)-(\d+)\.webp$/);
    if (match && subjectGroups[folder]) {
      const index = Number(match[1]);
      const groups = subjectGroups[folder];
      const subject = Object.entries(groups).find(([, ids]) => ids.includes(index));
      if (subject) return subject[0];
      if (folder === "cars") return "Cars";
      return folder === "ios" ? "Nature" : "Abstract";
    }
    if (folder === "patterns" && /^pattern-\d+\.webp$/.test(filename)) return "Patterns";
    if (project.category && !["Cars", "Desktop", "iOS"].includes(project.category)) return project.category;
    if (collectionFor(project) === "Patterns") return "Patterns";
    if (/^(?:hero|batman|iron man|spider-man)\b/i.test(title)) return "Heroes";
    if (/^Car wallpaper\s+\d+/i.test(title)) return "Cars";
    if (/^(?:Desktop|iOS) wallpaper\s+\d+/i.test(title)) return "Abstract";
    return "Other";
  };
  const categoriesFor = (project) => [...new Set([categoryFor(project), ...(Array.isArray(project.tags) ? project.tags : [])])];
  const displayTitle = (project) => {
    const title = String(project.title || "Wallpaper");
    const match = title.match(/^(?:Car|Desktop|iOS) wallpaper\s+(\d+)$/i);
    if (!match) return title;
    const label = ({ Cars: "Car", Heroes: "Hero", Nature: "Nature", Travel: "Travel", Space: "Space", Abstract: "Abstract", Tech: "Tech", Patterns: "Pattern" })[categoryFor(project)] || "Wallpaper";
    return `${label} wallpaper ${match[1]}`;
  };
  const imageAltText = (project) => {
    const supplied = String(project.alt || "").trim();
    if (supplied) return supplied;
    return [displayTitle(project), String(project.description || "").trim()].filter(Boolean).join(". ");
  };
  const canonicalImage = (project) => String(project.image || project.download || project.title || "")
    .replace(/\/ios-07\.webp(?=$|[?#])/i, "/ios-06.webp")
    .replace(/\/ios-15\.webp(?=$|[?#])/i, "/ios-14.webp");
  const uniqueProjects = (items) => {
    const seen = new Set();
    return items.filter((project) => {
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
    const response = await fetch(`${base}/rest/v1/${table}?${params.toString()}`, {
      headers: { apikey: config.publishableKey }
    });
    if (!response.ok) throw new Error(`Supabase returned ${response.status}`);
    return response.json();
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
      const [rows, socialRows] = await Promise.all([
        readTable("portfolio_projects", projectParams),
        readTable("portfolio_settings", socialParams)
      ]);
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
    Cars: "cars/car-06",
    Desktop: "desktop/desktop-47",
    iOS: "ios/ios-04",
    Patterns: "patterns/pattern-09"
  };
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
    selected.focus({ preventScroll: true });
    chips.scrollLeft = selected.offsetLeft - (chips.clientWidth - selected.offsetWidth) / 2;
    renderGallery(true);
  };
  const renderFilters = () => {
    const chips = $("chips");
    const counts = categoryCounts();
    const categories = [...Object.keys(collectionCovers), "Heroes", "Nature", "Travel", "Space", "Abstract", "Tech"]
      .filter((category) => counts[category]);
    categories.push("Apps", "Games", "More");
    chips.replaceChildren();
    ["All", ...categories].forEach((category) => {
      const label = category === "More" ? "Content" : category;
      const button = el("button", "", label);
      button.type = "button";
      button.dataset.category = category;
      button.setAttribute("aria-pressed", String(category === activeCategory));
      const count = el("span", "", String(category === "All" ? projects.length : counts[category] || 0));
      button.append(count);
      button.addEventListener("click", () => selectCategory(category));
      chips.append(button);
    });
  };

  const filteredProjects = () => {
    const query = searchQuery.trim().toLocaleLowerCase();
    const list = projects.filter((project) => {
      const categories = categoriesFor(project);
      const categoryMatch = activeCategory === "All" || categories.includes(activeCategory) || collectionFor(project) === activeCategory;
      const text = `${project.title || ""} ${project.description || ""} ${categories.join(" ")} ${collectionFor(project)}`.toLocaleLowerCase();
      return categoryMatch && (!query || text.includes(query));
    });
    if (sortMode === "name-asc") list.sort((a, b) => collator.compare(displayTitle(a), displayTitle(b)));
    if (sortMode === "name-desc") list.sort((a, b) => collator.compare(displayTitle(b), displayTitle(a)));
    if (sortMode === "recent") list.sort((a, b) => addedTime(b) - addedTime(a) || collator.compare(displayTitle(a), displayTitle(b)));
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
      try {
        const response = await fetch(target.href, { method: "HEAD", cache: "no-store", credentials: "same-origin" });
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

    const isPortrait = /(?:^|\/)ios\//i.test(imagePath) || /^iOS wallpaper/i.test(project.title || "");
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
      image.fetchPriority = "low";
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
    media.append(previewButton);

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

    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      let tiltFrame = 0;
      let pointerX = 0;
      let pointerY = 0;
      article.addEventListener("pointermove", (event) => {
        if (motion.matches) return;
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
    const resultLabels = { All: "download", Cars: "car", Heroes: "hero", Nature: "nature wallpaper", Travel: "travel wallpaper", Space: "space wallpaper", Abstract: "abstract wallpaper", Tech: "tech wallpaper", Patterns: "pattern", Apps: "app", Games: "game", More: "content item" };
    const singular = resultLabels[activeCategory] || "download";
    const plural = ({ Cars: "cars", Desktop: "desktop wallpapers", iOS: "iOS wallpapers", Heroes: "heroes", Nature: "nature wallpapers", Travel: "travel wallpapers", Space: "space wallpapers", Abstract: "abstract wallpapers", Tech: "tech wallpapers", Patterns: "patterns", Apps: "apps", Games: "games", More: "content items", All: "downloads" })[activeCategory] || `${singular}s`;
    $("resultsCount").textContent = total
      ? `Showing ${visible} of ${total} ${total === 1 ? singular : plural}`
      : `No ${plural} found`;
    $("loadMoreWrap").hidden = visible >= total;
    $("loadMore").textContent = `Show ${Math.min(pageSize, total - visible)} more wallpapers ↓`;
    $("wallpaperCount").textContent = String(projects.filter((project) => String(project.type || project.project_type || "").toLowerCase() === "wallpaper").length);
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
  const updatePreview = () => {
    const project = visibleProjects[previewIndex];
    if (!project) return;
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
  $("previewClose").addEventListener("click", () => dialog.close());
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
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  bindDownloadCheck($("previewDownload"), "Download");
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
  const driveCar = $("driveCar");
  const driveObstacle = $("driveObstacle");
  const driveScore = $("driveScore");
  const driveGlobalBest = $("driveGlobalBest");
  const driveLives = $("driveLives");
  const driveMessage = $("driveMessage");
  const driveStart = $("driveStart");
  const drivePause = $("drivePause");
  const driveReplay = $("driveReplay");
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
  let selectedCar = 0;
  let worldIndex = 0;
  let gameState = "ready";
  let score = 0;
  let globalHighScore = null;
  let lives = 4;
  let gameFrame = 0;
  let lastGameFrame = 0;
  let pausedAt = 0;
  let spawnDelay = 0;
  let obstacleX = 0;
  let obstacleType = "spikes";
  let obstaclesSpawned = 0;
  let gameSpeed = 145;
  let jumpStartedAt = 0;
  let jumpHeight = 0;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let moved = false;
  let suppressClick = false;
  let suppressTimer = 0;
  let rotateFrame = 0;
  const isBackFacing = () => Math.cos(rotateY * Math.PI / 180) < 0;
  const canPlayDrive = () => isLocked && isBackFacing();
  const syncGlobalHighScore = async (scoreToSubmit) => {
    const config = window.SUPABASE_CONFIG;
    if (!config?.url || !config?.publishableKey || location.protocol === "file:") {
      if (globalHighScore === null) {
        driveGlobalBest.textContent = "Best offline";
        driveGlobalBest.title = "Shared high score is unavailable offline";
      }
      return false;
    }
    const submitting = Number.isInteger(scoreToSubmit);
    const endpoint = submitting ? "record_mini_drive_score" : "get_mini_drive_high_score";
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(`${config.url.replace(/\/+$/, "")}/rest/v1/rpc/${endpoint}`, {
        method: "POST",
        headers: { apikey: config.publishableKey, "Content-Type": "application/json" },
        body: JSON.stringify(submitting ? { p_score: scoreToSubmit } : {}),
        cache: "no-store",
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`High score returned ${response.status}`);
      const value = await response.json();
      if (!Number.isSafeInteger(value) || value < 0) throw new Error("Invalid high score response");
      globalHighScore = Math.max(globalHighScore ?? 0, value);
      driveGlobalBest.textContent = `Best ${globalHighScore}`;
      driveGlobalBest.title = "Shared high score across all players";
      return true;
    } catch (error) {
      console.info("Shared high score is temporarily unavailable.", error);
      if (globalHighScore === null) {
        driveGlobalBest.textContent = "Best offline";
        driveGlobalBest.title = "Shared high score could not be reached";
      }
      return false;
    } finally {
      window.clearTimeout(timeout);
    }
  };
  const setDriveMessage = (message) => {
    if (driveMessage.textContent !== message) driveMessage.textContent = message;
  };
  const cycleDriveWorld = () => {
    worldIndex = (worldIndex + 1) % driveWorlds.length;
    driveScene.dataset.world = driveWorlds[worldIndex];
    driveWorldName.textContent = driveWorldLabels[worldIndex];
    driveScene.classList.remove("is-world-shifting");
    void driveScene.offsetWidth;
    driveScene.classList.add("is-world-shifting");
    window.setTimeout(() => driveScene.classList.remove("is-world-shifting"), 520);
  };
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
    if (gameState !== "running" || !canPlayDrive() || jumpStartedAt) return;
    jumpStartedAt = performance.now();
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
    const delta = Math.min(40, lastGameFrame ? now - lastGameFrame : 16);
    lastGameFrame = now;
    if (jumpStartedAt) {
      const progress = (now - jumpStartedAt) / 640;
      if (progress >= 1) {
        jumpStartedAt = 0;
        paintJump(0);
      } else {
        const arc = progress < .38
          ? Math.pow(progress / .38, .72)
          : Math.pow(Math.max(0, 1 - (progress - .38) / .62), .72);
        paintJump(arc * 56);
      }
    }
    if (spawnDelay > 0) {
      spawnDelay -= delta;
      if (spawnDelay <= 0) {
        if (obstaclesSpawned > 0 && obstaclesSpawned % 2 === 0) cycleDriveWorld();
        obstacleType = obstaclesSpawned % 2 === 0 ? "spikes" : "wreck";
        obstaclesSpawned += 1;
        driveObstacle.dataset.type = obstacleType;
        driveObstacle.hidden = false;
        obstacleX = driveScene.clientWidth + 12;
        driveObstacle.style.left = `${obstacleX}px`;
      }
    } else {
      obstacleX -= gameSpeed * delta / 1000;
      driveObstacle.style.left = `${obstacleX}px`;
      const obstacleWidth = driveObstacle.getBoundingClientRect().width;
      const carLeft = driveCar.offsetLeft;
      const carRight = carLeft + driveCar.getBoundingClientRect().width;
      const overlaps = obstacleX < carRight - 7 && obstacleX + obstacleWidth > carLeft + 7;
      const jumpClearsHazard = jumpHeight >= (obstacleType === "wreck" ? 29 : 19);
      if (overlaps && !jumpClearsHazard) {
        lives = Math.max(0, lives - 1);
        updateDriveLives();
        driveCar.classList.remove("is-hit");
        void driveCar.offsetWidth;
        driveCar.classList.add("is-hit");
        window.setTimeout(() => driveCar.classList.remove("is-hit"), 550);
        driveObstacle.hidden = true;
        spawnDelay = 850;
        if (lives === 0) {
          finishDrive();
          return;
        }
      } else if (obstacleX + obstacleWidth < carLeft) {
        score += 1;
        gameSpeed = Math.min(245, 145 + score * 5);
        driveScore.textContent = `Score ${score}`;
        driveObstacle.hidden = true;
        spawnDelay = Math.max(650, 1050 - score * 14) + Math.random() * 280;
      }
    }
    gameFrame = requestAnimationFrame(driveTick);
  };
  const startDrive = () => {
    if (!canPlayDrive()) return;
    score = 0;
    lives = 4;
    obstaclesSpawned = 0;
    gameSpeed = 145;
    spawnDelay = 700;
    obstacleX = driveScene.clientWidth + 12;
    obstacleType = "spikes";
    jumpStartedAt = 0;
    paintJump(0);
    driveObstacle.hidden = true;
    driveCar.classList.remove("is-hit");
    driveGameOver.hidden = true;
    driveScene.classList.remove("is-game-over");
    gameState = "running";
    lastGameFrame = 0;
    driveScene.classList.remove("is-paused");
    driveScene.classList.add("is-running");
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
    if (jumpStartedAt) jumpStartedAt += performance.now() - pausedAt;
    gameState = "running";
    lastGameFrame = 0;
    driveScene.classList.remove("is-paused");
    driveScene.classList.add("is-running");
    updateGameState();
    gameFrame = requestAnimationFrame(driveTick);
  };
  const updateGameState = () => {
    const backFacing = isBackFacing();
    const canPlay = isLocked && backFacing;
    if ((!backFacing || !isLocked) && gameState === "running") pauseDrive();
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
    else if (!isLocked) setDriveMessage("Lock the plaque to choose a car and play.");
    else setDriveMessage("Choose a car, Start, and jump. Scenery changes as you drive.");
  };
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
    jumpStartedAt = 0;
    paintJump(0);
    driveObstacle.hidden = true;
    driveGameOver.hidden = true;
    driveCar.classList.remove("is-hit");
    driveScene.classList.remove("is-paused", "is-game-over");
    updateGameState();
  });
  driveJump.addEventListener("pointerdown", jumpDriveCar);
  driveJump.addEventListener("click", jumpDriveCar);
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
    if (event.code === "Space" || event.key === "ArrowUp") {
      if (event.target instanceof HTMLElement && event.target.closest("button, input, select, textarea, a, [contenteditable='true']")) return;
      event.preventDefault();
      jumpDriveCar();
    }
  });
  plaqueGame.addEventListener("contextmenu", (event) => event.preventDefault());
  const paintRotation = () => {
    signatureRotator.style.setProperty("--object-rotate-x", `${rotateX.toFixed(1)}deg`);
    signatureRotator.style.setProperty("--object-rotate-y", `${rotateY.toFixed(1)}deg`);
    updateGameState();
  };
  updateGameState();
  void syncGlobalHighScore();
  document.addEventListener("visibilitychange", () => {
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
    if (!remote) return;
    if (remote.projects.length) projects = uniqueProjects([...remote.projects, ...SITE.projects]);
    render(remote.social || SITE.social);
  });

  const initArtwork = (canvas, draw) => {
    const panel = canvas?.parentElement;
    const context = canvas?.getContext("2d", { alpha: true, desynchronized: true });
    if (!canvas || !panel || !context) return;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let inView = false;
    let frame = 0;
    let pointerX = -1000;
    let pointerY = -1000;
    let scrollPhase = 0;
    let scrollFrame = 0;
    let gold = [212, 175, 55];
    const readGold = () => {
      const values = getComputedStyle(panel).getPropertyValue("--gold-rgb").trim().split(/\s+/).map(Number);
      if (values.length === 3 && values.every(Number.isFinite)) gold = values;
      if (motion.matches) paint(0);
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      readGold();
      updateScrollPhase();
    };
    const paint = (time) => {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      context.save();
      draw({ context, width, height, gold, time, scrollPhase, pointerX, pointerY });
      context.restore();
    };
    const tick = (time) => {
      frame = 0;
      if (!inView || document.hidden || motion.matches) return;
      paint(time);
      frame = requestAnimationFrame(tick);
    };
    const updateScrollPhase = () => {
      if (!inView || motion.matches || scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const rect = canvas.getBoundingClientRect();
        scrollPhase = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)));
      });
    };
    const resetPointer = () => {
      pointerX = pointerY = -1000;
    };
    const syncPlayback = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (motion.matches) {
        resetPointer();
        scrollPhase = 0;
        paint(0);
      } else if (inView && !document.hidden) {
        updateScrollPhase();
        frame = requestAnimationFrame(tick);
      }
    };
    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncPlayback();
      }).observe(canvas);
    } else {
      inView = true;
      syncPlayback();
    }
    window.addEventListener("scroll", updateScrollPhase, { passive: true });
    panel.addEventListener("pointermove", (event) => {
      if (motion.matches) return;
      const rect = canvas.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
    }, { passive: true });
    panel.addEventListener("pointerleave", resetPointer);
    document.addEventListener("visibilitychange", syncPlayback);
    if ("MutationObserver" in window) {
      new MutationObserver(readGold).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    }
    motion.addEventListener?.("change", syncPlayback);
  };

  initArtwork($("signatureOrbits"), ({ context, width, height, gold, time, scrollPhase, pointerX, pointerY }) => {
    const phase = time * .00032 + scrollPhase * 4;
    const tilt = pointerX < 0 ? 0 : (pointerX / width - .5) * .42;
    const lift = pointerY < 0 ? 0 : (pointerY / height - .5) * .1;
    context.translate(width / 2, height / 2);
    context.scale(width / 600, height / 400);
    const metal = context.createLinearGradient(-280, 0, 280, 0);
    metal.addColorStop(0, "#91601e");
    metal.addColorStop(.12, "#fff1ad");
    metal.addColorStop(.36, `rgba(${gold.join(",")}, .4)`);
    metal.addColorStop(.65, "#a46817");
    metal.addColorStop(.88, "#ffe6a1");
    metal.addColorStop(1, "#ab771c");
    for (let i = 0; i < 3; i++) {
      context.save();
      context.rotate((i - 1) * .32 + Math.sin(phase + i) * .1 + tilt);
      const radius = 278 - i * 9;
      const depth = 136 + 22 * Math.sin(phase * 1.4 + i * 2) + lift * 200;
      context.strokeStyle = metal;
      context.lineWidth = i === 1 ? 3 : 1.4;
      context.beginPath();
      context.ellipse(0, 0, radius, depth, 0, 0, Math.PI * 2);
      context.stroke();
      for (let j = 0; j < 50; j++) {
        const angle = phase * (i === 1 ? -.8 : 1.2) + j * Math.PI / 25 + i;
        const x = Math.cos(angle) * (radius + 7);
        const y = Math.sin(angle) * (depth + 7);
        const size = j % 10 === 0 ? 6 + 3 * Math.cos(angle + phase) : 1.35;
        if (size > 2) {
          const shine = context.createRadialGradient(x - size * .3, y - size * .4, 0, x, y, size);
          shine.addColorStop(0, "#fffbe7");
          shine.addColorStop(.45, "#f8cc62");
          shine.addColorStop(.85, "#7e4a0c");
          shine.addColorStop(1, "#e8b140");
          context.fillStyle = shine;
        } else context.fillStyle = `rgba(${gold.join(",")}, .72)`;
        context.beginPath();
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }
  });

  initArtwork($("particleWave"), ({ context, width, height, gold, time, scrollPhase, pointerX, pointerY }) => {
      const rows = 12;
      const columns = Math.min(56, Math.max(20, Math.round(width / 21)));
      const stepX = width / columns;
      const stepY = Math.min(16, height / (rows + 2));
      const phase = motion.matches ? 0 : time * .0004 + scrollPhase * 3.1;
      const pointerRadius = Math.min(165, width * .24);

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column <= columns; column += 1) {
          const progress = column / columns;
          const edge = Math.pow(Math.abs(progress - .5) * 2, 1.65);
          const seed = column * 13.17 + row * 27.41;
          const wave = Math.sin(progress * 9.5 + phase * 2.1 + row * .32 + Math.sin(phase + row) * .28);
          const secondaryWave = Math.sin(progress * 15 - phase * 1.45 + row * .57 + Math.sin(progress * 7 + phase) * .45);
          const scatterX = Math.sin(seed * .173) * stepX * .18 + Math.cos(seed * .071) * stepX * .08;
          const scatterY = Math.cos(seed * .119) * stepY * .24;
          let x = column * stepX + scatterX + Math.sin(phase * .8 + row * .54 + column * .17) * 2.4;
          let y = height * .99 - row * stepY - edge * height * .46 + wave * (6 + edge * 13) + secondaryWave * (2 + edge * 4) + scatterY;
          const dx = x - pointerX;
          const dy = y - pointerY;
          const distance = Math.hypot(dx, dy);
          let pointerLift = 0;
          if (distance < pointerRadius) {
            const influence = 1 - distance / pointerRadius;
            pointerLift = influence * influence * 16;
            y -= pointerLift;
            x += dx / (distance || 1) * influence * 7;
          }

          y = Math.max(height * .045, y);
          const shimmer = Math.max(0, Math.sin(phase * 2.6 + seed)) * .62;
          const alpha = Math.min(.92, .2 + shimmer * .68 + pointerLift * .015);
          const size = .8 + ((Math.sin(seed * 1.37) + 1) * .78);
          const r = Math.round(gold[0] + (245 - gold[0]) * shimmer);
          const g = Math.round(gold[1] + (230 - gold[1]) * shimmer);
          const b = Math.round(gold[2] + (184 - gold[2]) * shimmer);
          context.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          context.strokeStyle = context.fillStyle;
          const sparkle = Math.sin(seed * 1.79) > .965;
          if (sparkle) {
            context.lineWidth = .65;
            context.beginPath();
            context.moveTo(x - size * 1.2, y);
            context.lineTo(x + size * 1.2, y);
            context.moveTo(x, y - size * 1.2);
            context.lineTo(x, y + size * 1.2);
            context.stroke();
          } else {
            context.beginPath();
            context.arc(x, y, size * .68, 0, Math.PI * 2);
            context.fill();
          }
        }
      }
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
          ? Promise.race([signature.decode().catch(() => {}), new Promise((resolve) => window.setTimeout(resolve, 420))])
          : Promise.resolve();
        const introAnimation = signature?.getAnimations?.().find((animation) => animation.animationName === "signature-write");
        const introReady = introAnimation
          ? Promise.race([introAnimation.finished.catch(() => {}), new Promise((resolve) => window.setTimeout(resolve, 900))])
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
      if (loader) window.setTimeout(() => loader.remove(), motion.matches ? 0 : 320);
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
  document.querySelectorAll(".collection-downloads-list a[download]").forEach((link) => {
    const collection = link.querySelector(".download-label")?.textContent || "collection";
    link.setAttribute("aria-label", `Download ${collection} wallpaper collection ZIP`);
    bindDownloadCheck(link, collection);
  });
})();
