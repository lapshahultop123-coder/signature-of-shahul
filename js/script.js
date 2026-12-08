(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const bootStarted = performance.now();
  const loader = $("pageLoader");
  const siteContent = $("siteContent");
  const hero = document.querySelector(".hero");
  const signatureObject = $("signatureObject");
  const signatureRotator = $("signatureRotator");
  if (signatureObject && signatureRotator) {
    let rotateX = -8;
    let rotateY = -14;
    let pointerId = null;
    let lastX = 0;
    let lastY = 0;
    let moved = false;
    let suppressClick = false;
    let suppressTimer = 0;

    const paintRotation = () => {
      signatureRotator.style.setProperty("--object-rotate-x", `${rotateX.toFixed(1)}deg`);
      signatureRotator.style.setProperty("--object-rotate-y", `${rotateY.toFixed(1)}deg`);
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
      const deltaX = event.clientX - lastX;
      const deltaY = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      if (Math.abs(deltaX) + Math.abs(deltaY) > 1) moved = true;
      rotateY += deltaX * .55;
      rotateX = Math.max(-62, Math.min(62, rotateX - deltaY * .42));
      paintRotation();
    });

    const finishPointer = (event) => {
      if (event.pointerId !== pointerId) return;
      if (signatureObject.hasPointerCapture(pointerId)) signatureObject.releasePointerCapture(pointerId);
      pointerId = null;
      signatureObject.classList.remove("is-dragging");
      if (moved) {
        suppressClick = true;
        clearTimeout(suppressTimer);
        suppressTimer = setTimeout(() => { suppressClick = false; }, 350);
      }
    };
    signatureObject.addEventListener("pointerup", finishPointer);
    signatureObject.addEventListener("pointercancel", finishPointer);
    signatureObject.addEventListener("lostpointercapture", finishPointer);

    signatureObject.addEventListener("click", () => {
      if (suppressClick) {
        suppressClick = false;
        clearTimeout(suppressTimer);
        return;
      }
      rotateY += 180;
      paintRotation();
    });

    signatureObject.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 18 : 10;
      if (event.key === "ArrowLeft") rotateY -= step;
      else if (event.key === "ArrowRight") rotateY += step;
      else if (event.key === "ArrowUp") rotateX = Math.min(62, rotateX + step);
      else if (event.key === "ArrowDown") rotateX = Math.max(-62, rotateX - step);
      else if (event.key === "Home") {
        rotateX = -8;
        rotateY = -14;
      } else return;
      event.preventDefault();
      paintRotation();
    });
  }
  if (siteContent) {
    siteContent.inert = true;
    siteContent.setAttribute("aria-hidden", "true");
  }
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const external = (link) => {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  };
  const safeWebUrl = (value) => {
    if (typeof value !== "string" || !/^https?:\/\//i.test(value)) return "";
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) ? value : "";
    } catch {
      return "";
    }
  };
  const safeAsset = (value, folder) => {
    if (typeof value !== "string" || !value) return "";
    if (value.startsWith(folder) && !value.includes("..")) return value;
    return safeWebUrl(value);
  };

  const readTable = async (table, params) => {
    const config = window.SUPABASE_CONFIG;
    const base = config.url.replace(/\/+$/, "");
    const response = await fetch(
      `${base}/rest/v1/${table}?${params.toString()}`,
      { headers: { apikey: config.publishableKey } }
    );
    if (!response.ok) {
      throw new Error(`Supabase returned ${response.status}`);
    }
    return response.json();
  };

  const loadPortfolio = async () => {
    const config = window.SUPABASE_CONFIG;
    if (!config?.url || !config?.publishableKey) return null;
    if (location.protocol === "file:") return null;

    const projectParams = new URLSearchParams({
      select: "title,project_type,description,link,download,size,image",
      is_visible: "eq.true",
      order: "sort_order.asc,id.asc"
    });
    const socialParams = new URLSearchParams({
      select: "instagram,youtube,github",
      id: "eq.main",
      limit: "1"
    });

    try {
      const [rows, socialRows] = await Promise.all([
        readTable("portfolio_projects", projectParams),
        readTable("portfolio_settings", socialParams)
      ]);
      const categoryFor = (title) => {
        if (/^Car wallpaper\s+\d+/i.test(String(title || ""))) return "Cars";
        if (/^Desktop wallpaper\s+\d+/i.test(String(title || ""))) return "Desktop";
        if (/^iOS wallpaper\s+\d+/i.test(String(title || ""))) return "iOS";
        return "";
      };
      const projects = rows
          .map((row) => ({
            title: row.title,
            type: String(row.project_type || "").toLowerCase() === "wallpaper" ? "Wallpaper" : "",
            description: row.description,
            link: row.link,
            download: row.download,
            size: row.size,
            image: row.image,
            category: categoryFor(row.title)
          }))
          .filter((project) => project.type && project.category &&
            safeAsset(project.download, "downloads/") &&
            safeAsset(project.image, "downloads/wallpapers/"));
      return { projects, social: socialRows[0] || SITE.social };
    } catch (error) {
      console.warn("Supabase data unavailable; using projects.js.", error);
      return null;
    }
  };

  const names = {
    instagram: "Instagram",
    youtube: "YouTube",
    github: "GitHub"
  };
  const renderSocial = (links) => {
    const targets = [$("social2"), $("heroSocial")].filter(Boolean);
    targets.forEach((target) => target.replaceChildren());
    Object.entries(links || {}).forEach(([key, value]) => {
      const url = safeWebUrl(value);
      if (!url || !names[key]) return;
      targets.forEach((target) => {
        const anchor = external(el("a", "", names[key]));
        anchor.dataset.s = key;
        anchor.href = url;
        const item = el("li");
        item.append(anchor);
        target.append(item);
      });
    });
  };

  let projects = SITE.projects;
  const grid = $("grid");
  const card = (project) => {
    const media = el("div", "media");
    const category = project.category || categoryFor(project.title);
    if (category === "iOS") media.classList.add("media--portrait");
    const image = safeAsset(project.image, "downloads/wallpapers/") ||
      safeAsset(project.image, "assets/images/");
    if (image) {
      const img = el("img");
      img.src = image;
      img.alt = "";
      img.loading = "lazy";
      media.append(img);
    } else {
      const letter = el("b", "", project.title.charAt(0));
      letter.setAttribute("aria-hidden", "true");
      media.append(letter);
    }
    if (category) media.append(el("span", "tag", category));

    const actions = el("div", "actions");
    const openUrl = safeWebUrl(project.link);
    if (openUrl) {
      const open = external(el("a", "btn", "Open"));
      open.href = openUrl;
      actions.append(open);
    }

    const downloadUrl = safeAsset(project.download, "downloads/");
    if (downloadUrl) {
      const download = el("a", "btn dl", "Download");
      download.href = downloadUrl;
      download.setAttribute("download", "");
      download.setAttribute("aria-live", "polite");
      download.setAttribute("aria-atomic", "true");
      download.addEventListener("click", () => {
        download.classList.add("done");
        download.textContent = "Download started";
        setTimeout(() => {
          download.classList.remove("done");
          download.textContent = "Download";
        }, 2200);
      });
      actions.append(download);
      if (project.size) actions.append(el("span", "size", project.size));
    }

    const body = el("div", "body");
    body.append(
      el("h3", "", project.title),
      el("p", "", project.description),
      actions
    );
    const article = el("article", "card");
    article.dataset.type = project.type || "";
    article.dataset.category = category;
    article.append(media, body);
    if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      article.addEventListener("pointermove", (event) => {
        const bounds = article.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        article.style.setProperty("--tilt-x", `${(-y * 2.2).toFixed(2)}deg`);
        article.style.setProperty("--tilt-y", `${(x * 2.2).toFixed(2)}deg`);
      }, { passive: true });
      article.addEventListener("pointerleave", () => {
        article.style.setProperty("--tilt-x", "0deg");
        article.style.setProperty("--tilt-y", "0deg");
      }, { passive: true });
    }

    return article;
  };

  let filterAnimationFrame = 0;
  const categoryFor = (title) => {
    if (/^Car wallpaper\s+\d+/i.test(String(title || ""))) return "Cars";
    if (/^Desktop wallpaper\s+\d+/i.test(String(title || ""))) return "Desktop";
    if (/^iOS wallpaper\s+\d+/i.test(String(title || ""))) return "iOS";
    return "";
  };

  const show = (category, animate = false) => {
    if (filterAnimationFrame) cancelAnimationFrame(filterAnimationFrame);
    grid.classList.remove("is-filtering");
    grid.replaceChildren();
    const list = projects.filter((project) => {
      return category === "All" || (project.category || categoryFor(project.title)) === category;
    });
    if (!list.length) grid.append(el("p", "empty", "Nothing here yet."));
    list.forEach((project) => grid.append(card(project)));
    if (animate && !reduce && list.length) {
      filterAnimationFrame = requestAnimationFrame(() => {
        filterAnimationFrame = 0;
        grid.classList.add("is-filtering");
      });
    }
  };

  const renderFilters = () => {
    const chips = $("chips");
    chips.replaceChildren();
    const categories = ["Cars", "Desktop", "iOS"].filter((category) => {
      return projects.some((project) => (project.category || categoryFor(project.title)) === category);
    });
    if (!categories.length) return;

    ["All", ...categories].forEach((category, index) => {
      const button = el("button", "", category);
      button.type = "button";
      button.setAttribute("aria-pressed", index === 0);
      button.addEventListener("click", () => {
        chips.querySelectorAll("button").forEach((item) => {
          item.setAttribute("aria-pressed", item === button);
        });
        show(category, true);
      });
      chips.append(button);
    });
  };

  const render = (social) => {
    renderSocial(social);
    renderFilters();
    show("All");
  };
  render(SITE.social);
  const bulkDownload = document.querySelector(".bulk-download");
  if (bulkDownload) {
    bulkDownload.addEventListener("click", () => {
      bulkDownload.classList.add("done");
      bulkDownload.textContent = "Download started";
      setTimeout(() => {
        bulkDownload.classList.remove("done");
        bulkDownload.textContent = "Download all";
      }, 2200);
    });
  }
  const portfolioReady = loadPortfolio();
  portfolioReady.then((remote) => {
    if (!remote) return;
    if (remote.projects.length) projects = remote.projects;
    render(remote.social || SITE.social);
  });

  const revealPortfolio = async () => {
    const pageReady = document.readyState === "complete"
      ? Promise.resolve()
      : new Promise((resolve) => addEventListener("load", resolve, { once: true }));
    const signature = $("loaderSignature");
    const signatureReady = signature?.decode
      ? signature.decode().catch(() => {})
      : Promise.resolve();
    const allReady = Promise.all([pageReady, signatureReady, portfolioReady]);
    if (!reduce) {
      await Promise.race([
        allReady,
        new Promise((resolve) => setTimeout(resolve, 1650))
      ]);
      const remaining = 1000 - (performance.now() - bootStarted);
      if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
    }
    if (siteContent) {
      siteContent.inert = false;
      siteContent.removeAttribute("aria-hidden");
    }
    document.body.classList.add("is-ready");
    if (loader) setTimeout(() => loader.remove(), reduce ? 0 : 550);
  };
  void revealPortfolio();

  const root = document.documentElement;
  const bar = $("progress");
  const up = $("totop");
  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    up.classList.toggle("on", scrollY > 600);
    if (hero && !reduce) {
      const progress = Math.min(Math.max(-hero.getBoundingClientRect().top / Math.max(hero.offsetHeight, 1), 0), 1);
      hero.style.setProperty("--hero-scroll-y", `${(progress * 10).toFixed(1)}px`);
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (hero && !reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", (event) => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      hero.style.setProperty("--hero-pointer-x", `${(x * 10).toFixed(1)}px`);
      hero.style.setProperty("--hero-pointer-y", `${(y * 8).toFixed(1)}px`);
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--hero-pointer-x", "0px");
      hero.style.setProperty("--hero-pointer-y", "0px");
    }, { passive: true });
  }
  up.addEventListener("click", () => {
    scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  $("year").textContent = new Date().getFullYear();
})();
