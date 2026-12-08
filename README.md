# Signature of Shahul

Portfolio website. Plain HTML, CSS and JavaScript, no build tools.

## Open the site

Double-click `index.html`. Fonts and live Supabase data need internet.
When opened directly, the site uses the local fallback in `projects.js`.

## Supabase connection

The hosted site reads projects and social links from the `signature-of-shahul`
Supabase project. Public visitors can read visible projects and social links.
The browser uses a publishable key with read-only row-level security policies.
Never put a secret or service-role key in this folder.

Update `portfolio_projects` to add or edit projects. Update the `main` row in
`portfolio_settings` to change social links. Use `sort_order` to arrange
projects and set `is_visible` to false to hide one.

## Update portfolio content

For the hosted site, edit the tables in the Supabase Table Editor. Put download
files in `downloads/` and screenshots in `assets/images/`. `projects.js` keeps
local project entries for double-click and offline use.

Wallpaper files use simple numbered names: `car-01.webp`, `desktop-01.webp`,
and `ios-01.webp`. Add one project object to `projects.js` for a local preview.
For the hosted site, add the same title, image, and download path to Supabase.
The full set is available in `downloads/all-wallpapers.zip`.
Wallpapers are converted directly from the provided originals to WebP at up to
2560 pixels and quality 90. The same high-quality image is used for preview and
single-file download, keeping the full collection below the hosting size limit.

## Publish with GitHub and Vercel

1. Create a GitHub repository and upload the files in this folder.
2. In Vercel, import that repository and deploy with the default settings.

## Folders

- `index.html` the page
- `projects.js` the local fallback for links and projects
- `js/supabase-config.js` the public Supabase connection settings
- `css/` and the rest of `js/` the design and behaviour
- `assets/` signature and screenshots
- `downloads/` files visitors can download

Never put passwords or secret keys in this folder.
