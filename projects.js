// Local fallback for double-click and offline previews.
// Copy one project object to add another wallpaper or download.
// The hosted site reads project links from Supabase.

const SITE = {
  social: {
    instagram: "https://www.instagram.com/shahul_im/",
    youtube: "https://www.youtube.com/@signatureofshahul",
    github: "https://github.com/lapshahultop123-coder"
  },
  projects: [
  {
    "title": "Car wallpaper 01",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-01.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/cars/car-01.webp"
  },
  {
    "title": "Car wallpaper 02",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-02.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/cars/car-02.webp"
  },
  {
    "title": "Car wallpaper 03",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-03.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/cars/car-03.webp"
  },
  {
    "title": "Batman wallpaper",
    "type": "Wallpaper",
    "category": "Characters",
    "description": "A dark Batman-themed wallpaper.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-04.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/cars/car-04.webp"
  },
  {
    "title": "Car wallpaper 05",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-05.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/cars/car-05.webp"
  },
  {
    "title": "Car wallpaper 06",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-06.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/cars/car-06.webp"
  },
  {
    "title": "Car wallpaper 07",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-07.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/cars/car-07.webp"
  },
  {
    "title": "Car wallpaper 08",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-08.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/cars/car-08.webp"
  },
  {
    "title": "Car wallpaper 09",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-09.webp",
    "size": "WEBP, 0.6 MB",
    "image": "downloads/wallpapers/cars/car-09.webp"
  },
  {
    "title": "Car wallpaper 10",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-10.webp",
    "size": "WEBP, 0.6 MB",
    "image": "downloads/wallpapers/cars/car-10.webp"
  },
  {
    "title": "Iron Man wallpaper",
    "type": "Wallpaper",
    "category": "Characters",
    "description": "A bold Iron Man-themed wallpaper.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-11.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/cars/car-11.webp"
  },
  {
    "title": "Car wallpaper 12",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-12.webp",
    "size": "WEBP, 1.0 MB",
    "image": "downloads/wallpapers/cars/car-12.webp"
  },
  {
    "title": "Car wallpaper 13",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-13.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/cars/car-13.webp"
  },
  {
    "title": "Car wallpaper 14",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-14.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/cars/car-14.webp"
  },
  {
    "title": "Car wallpaper 15",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-15.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/cars/car-15.webp"
  },
  {
    "title": "Car wallpaper 16",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-16.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/cars/car-16.webp"
  },
  {
    "title": "Car wallpaper 17",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-17.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/cars/car-17.webp"
  },
  {
    "title": "Spider-Man emblem wallpaper",
    "type": "Wallpaper",
    "category": "Characters",
    "description": "A monochrome Spider-Man emblem wallpaper.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-18.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/cars/car-18.webp"
  },
  {
    "title": "Moonlit Mountain Lake Serenity",
    "type": "Wallpaper",
    "category": "Nature",
    "description": "A moonlit mountain lake wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-19.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/cars/car-19.webp"
  },
  {
    "title": "Car wallpaper 20",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-20.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/cars/car-20.webp"
  },
  {
    "title": "Car wallpaper 21",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-21.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/cars/car-21.webp"
  },
  {
    "title": "Car wallpaper 22",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-22.webp",
    "size": "WEBP, 0.8 MB",
    "image": "downloads/wallpapers/cars/car-22.webp"
  },
  {
    "title": "Car wallpaper 23",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-23.webp",
    "size": "WEBP, 0.7 MB",
    "image": "downloads/wallpapers/cars/car-23.webp"
  },
  {
    "title": "Car wallpaper 24",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-24.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/cars/car-24.webp"
  },
  {
    "title": "Car wallpaper 25",
    "type": "Wallpaper",
    "category": "Cars",
    "description": "Car wallpaper for your desktop.",
    "link": "",
    "download": "downloads/wallpapers/cars/car-25.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/cars/car-25.webp"
  },
  {
    "title": "Desktop wallpaper 01",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-01.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/desktop/desktop-01.webp"
  },
  {
    "title": "Desktop wallpaper 02",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-02.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-02.webp"
  },
  {
    "title": "Desktop wallpaper 03",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-03.webp",
    "size": "WEBP, 0.0 MB",
    "image": "downloads/wallpapers/desktop/desktop-03.webp"
  },
  {
    "title": "Desktop wallpaper 04",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-04.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/desktop/desktop-04.webp"
  },
  {
    "title": "Desktop wallpaper 05",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-05.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-05.webp"
  },
  {
    "title": "Desktop wallpaper 06",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-06.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-06.webp"
  },
  {
    "title": "Desktop wallpaper 07",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-07.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-07.webp"
  },
  {
    "title": "Desktop wallpaper 08",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-08.webp",
    "size": "WEBP, 1.0 MB",
    "image": "downloads/wallpapers/desktop/desktop-08.webp"
  },
  {
    "title": "Desktop wallpaper 09",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-09.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-09.webp"
  },
  {
    "title": "Desktop wallpaper 10",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-10.webp",
    "size": "WEBP, 0.0 MB",
    "image": "downloads/wallpapers/desktop/desktop-10.webp"
  },
  {
    "title": "Desktop wallpaper 11",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-11.webp",
    "size": "WEBP, 0.0 MB",
    "image": "downloads/wallpapers/desktop/desktop-11.webp"
  },
  {
    "title": "Desktop wallpaper 12",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-12.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-12.webp"
  },
  {
    "title": "Desktop wallpaper 13",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-13.webp",
    "size": "WEBP, 0.0 MB",
    "image": "downloads/wallpapers/desktop/desktop-13.webp"
  },
  {
    "title": "Desktop wallpaper 14",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-14.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/desktop/desktop-14.webp"
  },
  {
    "title": "Desktop wallpaper 15",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-15.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-15.webp"
  },
  {
    "title": "Desktop wallpaper 16",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-16.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-16.webp"
  },
  {
    "title": "Desktop wallpaper 17",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-17.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-17.webp"
  },
  {
    "title": "Desktop wallpaper 18",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-18.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-18.webp"
  },
  {
    "title": "Desktop wallpaper 19",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-19.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-19.webp"
  },
  {
    "title": "Desktop wallpaper 20",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-20.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/desktop/desktop-20.webp"
  },
  {
    "title": "Desktop wallpaper 21",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-21.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/desktop/desktop-21.webp"
  },
  {
    "title": "Desktop wallpaper 22",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-22.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-22.webp"
  },
  {
    "title": "Desktop wallpaper 23",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-23.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/desktop/desktop-23.webp"
  },
  {
    "title": "Desktop wallpaper 24",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-24.webp",
    "size": "WEBP, 0.0 MB",
    "image": "downloads/wallpapers/desktop/desktop-24.webp"
  },
  {
    "title": "Desktop wallpaper 25",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-25.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/desktop/desktop-25.webp"
  },
  {
    "title": "Desktop wallpaper 26",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-26.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/desktop/desktop-26.webp"
  },
  {
    "title": "Desktop wallpaper 27",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-27.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-27.webp"
  },
  {
    "title": "Desktop wallpaper 28",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-28.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-28.webp"
  },
  {
    "title": "Desktop wallpaper 29",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-29.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-29.webp"
  },
  {
    "title": "Desktop wallpaper 30",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-30.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-30.webp"
  },
  {
    "title": "Desktop wallpaper 31",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-31.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/desktop/desktop-31.webp"
  },
  {
    "title": "Desktop wallpaper 32",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-32.webp",
    "size": "WEBP, 0.0 MB",
    "image": "downloads/wallpapers/desktop/desktop-32.webp"
  },
  {
    "title": "Desktop wallpaper 33",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-33.webp",
    "size": "WEBP, 0.0 MB",
    "image": "downloads/wallpapers/desktop/desktop-33.webp"
  },
  {
    "title": "Desktop wallpaper 34",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-34.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/desktop/desktop-34.webp"
  },
  {
    "title": "Desktop wallpaper 35",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-35.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-35.webp"
  },
  {
    "title": "Desktop wallpaper 36",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-36.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-36.webp"
  },
  {
    "title": "Desktop wallpaper 37",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-37.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-37.webp"
  },
  {
    "title": "Desktop wallpaper 38",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-38.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-38.webp"
  },
  {
    "title": "Desktop wallpaper 39",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-39.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-39.webp"
  },
  {
    "title": "Desktop wallpaper 40",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-40.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-40.webp"
  },
  {
    "title": "Desktop wallpaper 41",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-41.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-41.webp"
  },
  {
    "title": "Desktop wallpaper 42",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-42.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-42.webp"
  },
  {
    "title": "Desktop wallpaper 43",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-43.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-43.webp"
  },
  {
    "title": "Desktop wallpaper 44",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-44.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-44.webp"
  },
  {
    "title": "Desktop wallpaper 45",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-45.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-45.webp"
  },
  {
    "title": "Desktop wallpaper 46",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-46.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-46.webp"
  },
  {
    "title": "Desktop wallpaper 47",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-47.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-47.webp"
  },
  {
    "title": "Desktop wallpaper 48",
    "type": "Wallpaper",
    "category": "Desktop",
    "description": "Desktop wallpaper for your screen.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-48.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/desktop/desktop-48.webp"
  },
  {
    "title": "iOS wallpaper 01",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-01.webp",
    "size": "WEBP, 1.2 MB",
    "image": "downloads/wallpapers/ios/ios-01.webp"
  },
  {
    "title": "iOS wallpaper 02",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-02.webp",
    "size": "WEBP, 0.7 MB",
    "image": "downloads/wallpapers/ios/ios-02.webp"
  },
  {
    "title": "iOS wallpaper 03",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-03.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/ios/ios-03.webp"
  },
  {
    "title": "iOS wallpaper 04",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-04.webp",
    "size": "WEBP, 0.8 MB",
    "image": "downloads/wallpapers/ios/ios-04.webp"
  },
  {
    "title": "iOS wallpaper 05",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-05.webp",
    "size": "WEBP, 0.7 MB",
    "image": "downloads/wallpapers/ios/ios-05.webp"
  },
  {
    "title": "iOS wallpaper 06",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-06.webp",
    "size": "WEBP, 1.5 MB",
    "image": "downloads/wallpapers/ios/ios-06.webp"
  },
  {
    "title": "iOS wallpaper 07",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-07.webp",
    "size": "WEBP, 1.5 MB",
    "image": "downloads/wallpapers/ios/ios-07.webp"
  },
  {
    "title": "iOS wallpaper 08",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-08.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/ios/ios-08.webp"
  },
  {
    "title": "iOS wallpaper 09",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-09.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/ios/ios-09.webp"
  },
  {
    "title": "iOS wallpaper 10",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-10.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/ios/ios-10.webp"
  },
  {
    "title": "iOS wallpaper 11",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-11.webp",
    "size": "WEBP, 1.1 MB",
    "image": "downloads/wallpapers/ios/ios-11.webp"
  },
  {
    "title": "iOS wallpaper 12",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-12.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/ios/ios-12.webp"
  },
  {
    "title": "iOS wallpaper 13",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-13.webp",
    "size": "WEBP, 1.6 MB",
    "image": "downloads/wallpapers/ios/ios-13.webp"
  },
  {
    "title": "iOS wallpaper 14",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-14.webp",
    "size": "WEBP, 1.0 MB",
    "image": "downloads/wallpapers/ios/ios-14.webp"
  },
  {
    "title": "iOS wallpaper 15",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-15.webp",
    "size": "WEBP, 1.0 MB",
    "image": "downloads/wallpapers/ios/ios-15.webp"
  },
  {
    "title": "iOS wallpaper 16",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-16.webp",
    "size": "WEBP, 1.2 MB",
    "image": "downloads/wallpapers/ios/ios-16.webp"
  },
  {
    "title": "iOS wallpaper 17",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-17.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/ios/ios-17.webp"
  },
  {
    "title": "iOS wallpaper 18",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-18.webp",
    "size": "WEBP, 0.7 MB",
    "image": "downloads/wallpapers/ios/ios-18.webp"
  },
  {
    "title": "iOS wallpaper 19",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-19.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/ios/ios-19.webp"
  },
  {
    "title": "iOS wallpaper 20",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-20.webp",
    "size": "WEBP, 1.5 MB",
    "image": "downloads/wallpapers/ios/ios-20.webp"
  },
  {
    "title": "iOS wallpaper 21",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-21.webp",
    "size": "WEBP, 1.2 MB",
    "image": "downloads/wallpapers/ios/ios-21.webp"
  },
  {
    "title": "iOS wallpaper 22",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-22.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/ios/ios-22.webp"
  },
  {
    "title": "iOS wallpaper 23",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-23.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/ios/ios-23.webp"
  },
  {
    "title": "iOS wallpaper 24",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-24.webp",
    "size": "WEBP, 0.6 MB",
    "image": "downloads/wallpapers/ios/ios-24.webp"
  },
  {
    "title": "iOS wallpaper 25",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-25.webp",
    "size": "WEBP, 0.1 MB",
    "image": "downloads/wallpapers/ios/ios-25.webp"
  },
  {
    "title": "iOS wallpaper 26",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-26.webp",
    "size": "WEBP, 0.3 MB",
    "image": "downloads/wallpapers/ios/ios-26.webp"
  },
  {
    "title": "iOS wallpaper 27",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-27.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/ios/ios-27.webp"
  },
  {
    "title": "iOS wallpaper 28",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-28.webp",
    "size": "WEBP, 1.0 MB",
    "image": "downloads/wallpapers/ios/ios-28.webp"
  },
  {
    "title": "iOS wallpaper 29",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-29.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/ios/ios-29.webp"
  },
  {
    "title": "iOS wallpaper 30",
    "type": "Wallpaper",
    "category": "iOS",
    "description": "iOS wallpaper for your phone.",
    "link": "",
    "download": "downloads/wallpapers/ios/ios-30.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/ios/ios-30.webp"
  },
  {
    "title": "Moonlit mountain lake",
    "type": "Wallpaper",
    "category": "Nature",
    "tags": ["Space"],
    "description": "A quiet mountain lake beneath a bright moon and starry sky.",
    "link": "",
    "download": "downloads/wallpapers/desktop/desktop-49.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/desktop/desktop-49.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 01",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "Acer Predator-inspired dark geometric wallpaper.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-01.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/patterns/pattern-01.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 02",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "A dark, layered geometric hexagon pattern.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-02.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/patterns/pattern-02.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 03",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "A deep 3D geometric network in vivid cyan and violet.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-03.webp",
    "size": "WEBP, 1.5 MB",
    "image": "downloads/wallpapers/patterns/pattern-03.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 04",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "A soft neon honeycomb pattern with a violet glow.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-04.webp",
    "size": "WEBP, 0.4 MB",
    "image": "downloads/wallpapers/patterns/pattern-04.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 05",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "A flowing neon spiral in cyan, violet, and magenta.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-05.webp",
    "size": "WEBP, 1.8 MB",
    "image": "downloads/wallpapers/patterns/pattern-05.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 06",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "A dramatic purple geometric design with deep shadows.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-06.webp",
    "size": "WEBP, 2.0 MB",
    "image": "downloads/wallpapers/patterns/pattern-06.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 07",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "A colorful raised hexagon pattern on black.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-07.webp",
    "size": "WEBP, 0.5 MB",
    "image": "downloads/wallpapers/patterns/pattern-07.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 08",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "A cool cyan and charcoal honeycomb wallpaper.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-08.webp",
    "size": "WEBP, 0.6 MB",
    "image": "downloads/wallpapers/patterns/pattern-08.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 09",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "A violet honeycomb pattern with a soft light effect.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-09.webp",
    "size": "WEBP, 0.7 MB",
    "image": "downloads/wallpapers/patterns/pattern-09.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 10",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "A clean dark honeycomb pattern with subtle green edges.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-10.webp",
    "size": "WEBP, 0.9 MB",
    "image": "downloads/wallpapers/patterns/pattern-10.webp",
    "addedAt": "2026-12-11"
  },
  {
    "title": "Pattern wallpaper 11",
    "type": "Wallpaper",
    "category": "Patterns",
    "description": "An abstract polygon network with subtle glowing nodes.",
    "link": "",
    "download": "downloads/wallpapers/patterns/pattern-11.webp",
    "size": "WEBP, 0.2 MB",
    "image": "downloads/wallpapers/patterns/pattern-11.webp",
    "addedAt": "2026-12-11"
  }
]
};
