"use strict";

(function exposeWallpaperUtils(root, factory) {
  const utils = factory();
  if (root) root.WallpaperUtils = utils;
  if (typeof module !== "undefined" && module.exports) module.exports = utils;
})(typeof window !== "undefined" ? window : globalThis, () => {
  const normalizeWallpaperPath = (value) => {
    if (typeof value !== "string" || !value.trim()) return "";
    let path = value.trim();
    try {
      if (/^https?:\/\//i.test(path)) path = new URL(path).pathname;
      path = decodeURIComponent(path);
    } catch {
      // Keep the original path when a remote value is malformed.
    }
    return path.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "").replace(/\/+/g, "/");
  };

  const projectKey = (project) => normalizeWallpaperPath(project?.image || project?.download || "");

  const readFavoriteKeys = (serialized) => {
    try {
      const value = JSON.parse(serialized);
      return new Set(Array.isArray(value)
        ? value.map(normalizeWallpaperPath).filter(Boolean)
        : []);
    } catch {
      return new Set();
    }
  };

  const dimensionsFor = (project, metadata = {}) => {
    const key = projectKey(project);
    const dimensions = metadata[key];
    if (!Number.isFinite(dimensions?.width) || !Number.isFinite(dimensions?.height) || dimensions.width <= 0 || dimensions.height <= 0) return null;
    return { width: dimensions.width, height: dimensions.height };
  };

  const greatestCommonDivisor = (left, right) => right ? greatestCommonDivisor(right, left % right) : left;
  const formatAspectRatio = (width, height) => {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) return "";
    const divisor = greatestCommonDivisor(width, height);
    return `${width / divisor}:${height / divisor}`;
  };

  const matchesOrientation = ({ width, height }, orientation) => {
    if (!orientation || orientation === "all") return true;
    if (orientation === "landscape") return width > height;
    if (orientation === "portrait") return height > width;
    if (orientation === "square") return width === height;
    return false;
  };

  const minimumLongEdge = { hd: 1280, "full-hd": 1920, "2k": 2560 };
  const matchesResolution = ({ width, height }, resolution) => {
    if (!resolution || resolution === "any") return true;
    const threshold = minimumLongEdge[resolution];
    return Number.isFinite(threshold) && Math.max(width, height) >= threshold;
  };

  const filterByDimensions = (projects, { metadata = {}, orientation = "all", resolution = "any" } = {}) => {
    if ((orientation === "all" || !orientation) && (resolution === "any" || !resolution)) return [...projects];
    return projects.filter((project) => {
      const dimensions = dimensionsFor(project, metadata);
      return dimensions && matchesOrientation(dimensions, orientation) && matchesResolution(dimensions, resolution);
    });
  };

  return Object.freeze({
    dimensionsFor,
    filterByDimensions,
    formatAspectRatio,
    normalizeWallpaperPath,
    projectKey,
    readFavoriteKeys
  });
});
