"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { jumpDuration, jumpHeightAt, hitsObstacle } = require("../js/drive-physics.js");

test("jump rises immediately and returns to the road", () => {
  assert.equal(jumpHeightAt(0), 0);
  assert.ok(jumpHeightAt(80) > 20);
  assert.equal(jumpHeightAt(jumpDuration / 2), 56);
  assert.equal(jumpHeightAt(jumpDuration), 0);
  assert.equal(jumpHeightAt(jumpDuration + 100), 0);
});

test("only low jumps intersect a hazard", () => {
  const geometry = { carLeft: 50, carWidth: 70, obstacleLeft: 65, obstacleWidth: 42, type: "spikes" };
  assert.equal(hitsObstacle({ ...geometry, height: 0 }), true);
  assert.equal(hitsObstacle({ ...geometry, height: 40 }), false);
  assert.equal(hitsObstacle({ ...geometry, obstacleLeft: 150, height: 0 }), false);
});

test("a correctly timed jump clears each obstacle throughout the speed range", () => {
  for (const speed of [230, 275, 320]) {
    for (const type of ["spikes", "wreck"]) {
      const width = type === "wreck" ? 54 : 42;
      let collisions = 0;
      for (let elapsed = 0; elapsed <= jumpDuration; elapsed += 8) {
        const obstacleLeft = 85 + speed * (jumpDuration / 2 - elapsed) / 1000 - width / 2;
        if (hitsObstacle({ carLeft: 50, carWidth: 70, obstacleLeft, obstacleWidth: width, height: jumpHeightAt(elapsed), type })) collisions++;
      }
      assert.equal(collisions, 0, `${type} at ${speed}px/s`);
    }
  }
});

