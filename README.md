# Signature of Shahul

This is a plain HTML, CSS, and JavaScript website. No build tools are needed.

## Open the website

Double-click `index.html`. Social links and the local wallpaper list work offline.
Supabase data and the web fonts need an internet connection.

## Add a wallpaper

1. Put the original full-size `.webp` in the matching folder:
   - `downloads/wallpapers/cars/`
   - `downloads/wallpapers/desktop/`
   - `downloads/wallpapers/ios/`
2. Give it the next number in that collection, for example `car-26.webp`,
   `desktop-49.webp`, or `ios-31.webp`.
3. Double-click `tools/Refresh wallpaper assets.cmd`. It creates small previews
   for the gallery and rebuilds `downloads/all-wallpapers.zip`. The original
   file stays in place for full-quality previews and single downloads.
4. In `projects.js`, copy one wallpaper object and change its details. Example:

   ```js
   {
     title: "Car wallpaper 26",
     type: "Wallpaper",
     category: "Cars",
     description: "Car wallpaper for your desktop.",
     link: "",
     download: "downloads/wallpapers/cars/car-26.webp",
     size: "WEBP, 0.8 MB",
     image: "downloads/wallpapers/cars/car-26.webp"
   },
   ```

   For phone images, use a title such as `iOS wallpaper 31`, category `iOS`,
   and the `ios/ios-31.webp` path. Phone images appear under `Desktop` on site.
   Hero images use category `Heroes`. Start the title with `Hero`, `Batman`,
   `Iron Man`, or `Spider-Man` so the live site files them correctly.
5. To show it on the live website, push the original image, its generated
   preview, the updated ZIP, and `projects.js` to GitHub. Then add a row in
   Supabase Table Editor under `portfolio_projects`. Set `project_type` to
   `Wallpaper`, `is_visible` to `true`, and fill in `title`, `description`,
   `download`, `image`, `size`, and `sort_order`. Use the same full-size path
   for `download` and `image`.

Titles starting with `Car wallpaper`, `Desktop wallpaper`, or `iOS wallpaper`
appear in those collections. Titles starting with `Hero`, `Batman`, `Iron Man`,
or `Spider-Man` appear in `Heroes`.

## Update social links

For the offline copy, change the three URLs in `projects.js`. For the live
website, edit the `main` row in Supabase `portfolio_settings`.

## Supabase and privacy

The live site reads visible projects and social links from the
`signature-of-shahul` Supabase project. The browser uses a public publishable
key with read-only access. Never place a secret or service-role key in this
folder.

## Folders

- `index.html` is the page.
- `css/` and `js/` contain its style and behavior.
- `projects.js` is the local fallback list and social links.
- `assets/` contains the signature artwork.
- `downloads/wallpapers/` contains the original WebP wallpapers and their small
  gallery previews.
- `downloads/all-wallpapers.zip` is the full-size bulk download.
- `tools/` contains the one-click preview and ZIP refresh helper.
