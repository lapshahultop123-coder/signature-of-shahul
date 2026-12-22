"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  dimensionsFor,
  filterByDimensions,
  formatAspectRatio,
  normalizeWallpaperPath,
  projectKey,
  readFavoriteKeys
} = require("../js/wallpaper-utils.js");

test("normalizes a wallpaper path into a stable key across relative and absolute URLs", () => {
  const relative = { image: "./downloads/wallpapers/cars/car-01.webp" };
  const absolute = { image: "https://signatureofshahul.vercel.app/downloads/wallpapers/cars/car-01.webp" };

  assert.equal(projectKey(relative), "downloads/wallpapers/cars/car-01.webp");
  assert.equal(projectKey(absolute), projectKey(relative));
  assert.equal(normalizeWallpaperPath("/downloads//wallpapers/mobile/mobile-01.webp"), "downloads/wallpapers/mobile/mobile-01.webp");
});

test("reads only unique, non-empty favorite wallpaper keys", () => {
  assert.deepEqual(
    [...readFavoriteKeys('["downloads/a.webp", "", "downloads/a.webp", 7]')],
    ["downloads/a.webp"]
  );
  assert.equal(readFavoriteKeys("not-json").size, 0);
});

test("formats aspect ratios and resolves wallpaper dimensions by stable path", () => {
  const project = { image: "./downloads/wallpapers/desktop/desktop-01.webp" };
  const metadata = { "downloads/wallpapers/desktop/desktop-01.webp": { width: 3840, height: 2160 } };

  assert.deepEqual(dimensionsFor(project, metadata), { width: 3840, height: 2160 });
  assert.equal(formatAspectRatio(3840, 2160), "16:9");
  assert.equal(formatAspectRatio(1080, 1920), "9:16");
  assert.equal(formatAspectRatio(0, 100), "");
});

test("filters by orientation and minimum long-edge resolution together", () => {
  const projects = [
    { image: "downloads/a.webp" },
    { image: "downloads/b.webp" },
    { image: "downloads/c.webp" }
  ];
  const metadata = {
    "downloads/a.webp": { width: 1920, height: 1080 },
    "downloads/b.webp": { width: 1080, height: 1920 },
    "downloads/c.webp": { width: 1200, height: 1200 }
  };

  assert.deepEqual(
    filterByDimensions(projects, { metadata, orientation: "landscape", resolution: "full-hd" }),
    [projects[0]]
  );
  assert.deepEqual(
    filterByDimensions(projects, { metadata, orientation: "portrait", resolution: "hd" }),
    [projects[1]]
  );
  assert.deepEqual(filterByDimensions(projects, { metadata }), projects);
  assert.equal(filterByDimensions(projects, { metadata, resolution: "2k" }).length, 0);
});
