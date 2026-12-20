(function (root, factory) {
  const physics = factory();
  if (typeof module === "object" && module.exports) module.exports = physics;
  else root.DrivePhysics = physics;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const jumpDuration = 720;
  const jumpPeak = 56;
  const jumpHeightAt = (elapsed) => {
    const progress = Math.max(0, Math.min(1, elapsed / jumpDuration));
    return 4 * jumpPeak * progress * (1 - progress);
  };
  const obstacleInsets = Object.freeze({ spikes: 4, wreck: 6, cone: 9, barrier: 4 });
  const obstacleClearance = Object.freeze({ spikes: 24, wreck: 28, cone: 23, barrier: 32 });
  const hitsObstacle = ({ carLeft, carWidth, obstacleLeft, obstacleWidth, height, type }) => {
    const carInset = Math.min(14, carWidth * .22);
    const obstacleInset = obstacleInsets[type] ?? 4;
    const clearance = obstacleClearance[type] ?? 24;
    const overlaps = obstacleLeft + obstacleInset < carLeft + carWidth - carInset &&
      obstacleLeft + obstacleWidth - obstacleInset > carLeft + carInset;
    return overlaps && height < clearance;
  };
  return { jumpDuration, jumpHeightAt, hitsObstacle };
});
