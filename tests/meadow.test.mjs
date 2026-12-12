import assert from "node:assert/strict";
import test from "node:test";
import { BANDS, Meadow, stageLayout } from "../src/scripts/meadow.ts";

test("the sky, title and full mascot fit short and tall demo stages", () => {
  for (const height of [189, 238, 315, 357, 420, 483]) {
    const { rows, titleRow, cell } = stageLayout(height, 21);
    assert.ok(rows * cell.height <= height);
    assert.ok(titleRow >= 3, "the moon needs twelve dots above the title");
    assert.ok(rows - titleRow - 1 >= 8, "Suzu needs eight rows below the title");
    assert.ok(rows - titleRow - 1 <= 16, "keep the terminal meadow height limit");
  }
});

test("a phone-sized stage draws stars and a crescent that crosses the sky", () => {
  const { rows, titleRow, cell } = stageLayout(315, 21);
  const columns = 38;
  const width = columns * cell.width;
  const meadow = new Meadow();
  const levels = Array(BANDS).fill(0);
  const centers = [];
  for (const progress of [0, 0.5, 1]) {
    const moon = [];
    let stars = 0;
    // Record the dots the canvas actually paints above the track title.
    const ctx = {
      clearRect() {},
      beginPath() {},
      fill() {},
      fillRect(x, y) {
        this.arc(x, y);
      },
      arc(x, y) {
        if (y >= titleRow * cell.height) return;
        const [red, , blue] = this.fillStyle.match(/\d+/g).map(Number);
        if (red > blue) moon.push({ x, y });
        if (blue > red) stars++;
      },
    };
    meadow.draw(
      ctx,
      { columns, rows, titleRow, status: "Playing", levels, progress, mask: () => false },
      cell,
      progress,
    );
    assert.ok(stars > 0);
    assert.ok(moon.length > 0);
    centers.push({
      x: moon.reduce((sum, point) => sum + point.x, 0) / moon.length,
      y: moon.reduce((sum, point) => sum + point.y, 0) / moon.length,
    });
  }
  const [start, middle, end] = centers;
  assert.ok(start.x < width * 0.25);
  assert.ok(middle.x > width * 0.4 && middle.x < width * 0.6);
  assert.ok(end.x > width * 0.75);
  assert.ok(middle.y < start.y && middle.y < end.y, "highest halfway through the track");
});
