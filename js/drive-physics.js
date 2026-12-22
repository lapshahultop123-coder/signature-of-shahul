(function (root, factory) {
  const physics = factory();
  if (typeof module === "object" && module.exports) module.exports = physics;
  else root.DrivePhysics = physics;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const jumpDuration = 900;
  const jumpPeak = 72;
  const speedAtScore = (score) => Math.min(355, 245 + Math.max(0, score) * 3);
  const spawnDelayAtScore = (score) => Math.max(980, 1420 - Math.max(0, score) * 8);
  const jumpHeightAt = (elapsed) => {
    if (!Number.isFinite(elapsed) || elapsed <= 0) return 0;
    const progress = Math.max(0, Math.min(1, elapsed / jumpDuration));
    return 4 * jumpPeak * progress * (1 - progress);
  };
  const obstacleInsets = Object.freeze({ spikes: 4, wreck: 6, cone: 9, barrier: 4 });
  const obstacleClearance = Object.freeze({ spikes: 34, wreck: 38, cone: 34, barrier: 40 });
  const hitsObstacle = ({ carLeft, carWidth, obstacleLeft, obstacleWidth, height, type }) => {
    if (![carLeft, carWidth, obstacleLeft, obstacleWidth, height].every(Number.isFinite)) return false;
    const carInset = Math.min(14, Math.max(0, carWidth) * .2);
    const obstacleInset = obstacleInsets[type] ?? 4;
    const clearance = obstacleClearance[type] ?? 34;
    const overlaps = obstacleLeft + obstacleInset < carLeft + carWidth - carInset &&
      obstacleLeft + obstacleWidth - obstacleInset > carLeft + carInset;
    return overlaps && height < clearance;
  };
  return { jumpDuration, jumpHeightAt, hitsObstacle, speedAtScore, spawnDelayAtScore };
});