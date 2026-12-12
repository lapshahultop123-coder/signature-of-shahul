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
   - `downloads/wallpapers/patterns/`
2. Give it the next number in that collection, for example `car-26.webp`,
   `desktop-50.webp`, `ios-31.webp`, or `pattern-12.webp`.
3. Double-click `tools/Refresh wallpaper assets.cmd`. It creates small previews
   for the gallery, `downloads/all-wallpapers.zip`, and a separate ZIP for each
   collection in `downloads/collections/`. Existing unchanged previews are kept.
   The original file stays in place for full-quality single downloads and ZIPs.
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
   and the `ios/ios-31.webp` path. Pattern images go in the Patterns collection.
   Subject filters such as Heroes, Nature, Travel, Space, Abstract, and Tech are
   selected from the images and their titles.
5. To show it on the live website, push the original image, its generated
   preview, the updated ZIPs, and `projects.js` to GitHub. If the live Supabase
   table is enabled, also add a row under `portfolio_projects`. Set
   `project_type` to `Wallpaper`, `is_visible` to `true`, and fill in `title`,
   `description`, `download`, `image`, `size`, and `sort_order`. Use the same
   full-size path for `download` and `image`.

New local entries with an `addedAt` date appear in the Recently added sort and
show a New badge for 14 days. Use the `YYYY-MM-DD` date format.

The image folder decides the Cars, Desktop, iOS, or Patterns collection. Subject
filters are based on the image mapping in `js/script.js` and project tags.

## Usage terms and creator credits

The project does not currently contain verified usage permissions or creator
credits for every wallpaper. The `Usage terms & creator credits` section in
`index.html` deliberately contains editable placeholders. Replace them with
verified collection-specific terms and sources before publishing; do not infer
commercial permission, attribution requirements, or image ownership.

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
- `downloads/all-wallpapers.zip` is the full-size bulk download. Individual
  collection ZIPs are in `downloads/collections/`.
- `tools/` contains the one-click preview and ZIP refresh helper.
