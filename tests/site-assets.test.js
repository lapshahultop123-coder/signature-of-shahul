"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const projectSource = fs.readFileSync(path.join(root, "projects.js"), "utf8");
const sandbox = {};
vm.runInNewContext(`${projectSource}\nglobalThis.__site = SITE;`, sandbox);
const site = sandbox.__site;

test("all local wallpaper originals, downloads, and gallery previews exist", () => {
  for (const project of site.projects) {
    for (const property of ["image", "download"]) {
      const assetPath = project[property];
      if (!assetPath?.startsWith("downloads/wallpapers/")) continue;
      const absolutePath = path.resolve(root, assetPath);
      assert.ok(absolutePath.startsWith(`${root}${path.sep}`), `${project.title} has a safe ${property} path`);
      assert.ok(fs.statSync(absolutePath).isFile(), `${project.title} ${property} exists at ${assetPath}`);

      if (property === "image") {
        const previewPath = assetPath.replace("downloads/wallpapers/", "downloads/wallpapers/previews/");
        assert.ok(fs.statSync(path.resolve(root, previewPath)).isFile(), `${project.title} gallery preview exists at ${previewPath}`);
      }
    }
  }
});

test("the mobile wallpaper uses the mobile collection paths", () => {
  const mobile = site.projects.filter((project) => project.image?.includes("/mobile/"));
  assert.ok(mobile.length > 0, "at least one mobile wallpaper is listed");
  for (const project of mobile) {
    assert.equal(project.image, project.download, `${project.title} uses one full-quality WebP file`);
    assert.ok(fs.existsSync(path.resolve(root, "downloads/collections/mobile-wallpapers.zip")));
  }
  assert.equal(fs.existsSync(path.resolve(root, "downloads/collections/ios-wallpapers.zip")), false);
  assert.equal(fs.existsSync(path.resolve(root, "downloads/wallpapers/previews/ios/rainy-sakura-lantern-street-to-the-pagoda.webp")), false);
});
