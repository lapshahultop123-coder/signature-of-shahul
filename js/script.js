(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const bootStarted = performance.now();
  const loader = $("pageLoader");
  const siteContent = $("siteContent");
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
      return {
        projects: rows.map((row) => ({
          title: row.title,
          type: row.project_type,
          description: row.description,
          link: row.link,
          download: row.download,
          size: row.size,
          image: row.image
        })),
        social: socialRows[0] || SITE.social
      };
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
    $("social2").replaceChildren();
    Object.entries(links || {}).forEach(([key, value]) => {
      const url = safeWebUrl(value);
      if (!url || !names[key]) return;
      const anchor = external(el("a", "", names[key]));
      anchor.dataset.s = key;
      anchor.href = url;
      const item = el("li");
      item.append(anchor);
      $("social2").append(item);
    });
  };

  let projects = SITE.projects;
  const grid = $("grid");
  const card = (project) => {
    const media = el("div", "media");
    const image = safeAsset(project.image, "assets/images/");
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
    if (project.type) media.append(el("span", "tag", project.type));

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
    article.append(media, body);

    return article;
  };

  const show = (type) => {
    grid.replaceChildren();
    const list = projects.filter((project) => {
      return type === "All" || project.type === type;
    });
    if (!list.length) grid.append(el("p", "empty", "Nothing here yet."));
    list.forEach((project) => grid.append(card(project)));
  };

  const renderFilters = () => {
    const chips = $("chips");
    chips.replaceChildren();
    const types = [...new Set(projects.map((project) => project.type))];
    if (types.length < 2) return;

    ["All", ...types].forEach((type, index) => {
      const button = el("button", "", type);
      button.type = "button";
      button.setAttribute("aria-pressed", index === 0);
      button.addEventListener("click", () => {
        chips.querySelectorAll("button").forEach((item) => {
          item.setAttribute("aria-pressed", item === button);
        });
        show(type);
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
  const portfolioReady = loadPortfolio();
  portfolioReady.then((remote) => {
    if (!remote) return;
    projects = remote.projects;
    render(remote.social);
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
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  up.addEventListener("click", () => {
    scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  $("year").textContent = new Date().getFullYear();
})();
