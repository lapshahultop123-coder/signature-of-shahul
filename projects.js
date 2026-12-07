// Local fallback for double-click and offline previews.
// The hosted site reads live portfolio content from Supabase.

const SITE = {
  // Keep these fallback links in sync with the Supabase settings row.
  social: {
    instagram: "https://www.instagram.com/shahul_im/",
    youtube: "https://www.youtube.com/@signatureofshahul",
    github: "https://github.com/lapshahultop123-coder"
  },

  // Fallback project data for local previews.
  // type     = "App", "Website", "Wallpaper" or "Content" (adds a filter button)
  // link     = page or app to open, or ""
  // download = file in the downloads folder, or ""
  // size     = shown next to Download, like "ZIP, 2 MB", or ""
  // image    = screenshot in assets/images, like "assets/images/ludo.png", or ""
  projects: [
    {
      title: "Ludo game",
      type: "App",
      description: "Sample project. Replace this text with what it does.",
      link: "",
      download: "downloads/sample-project.txt",
      size: "TXT, 1 KB",
      image: ""
    },
    {
      title: "Voice assistant",
      type: "App",
      description: "Sample project. Replace this text with what it does.",
      link: "",
      download: "",
      size: "",
      image: ""
    },
    {
      title: "Wallpaper collection",
      type: "Wallpaper",
      description: "Sample wallpaper project. Add your wallpaper and details here.",
      link: "",
      download: "",
      size: "",
      image: ""
    }
  ]
};
