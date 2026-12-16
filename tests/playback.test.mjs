import assert from "node:assert/strict";
import test from "node:test";
import { createPlayback } from "../src/scripts/playback.ts";

function player() {
  const tracks = Object.fromEntries(
    ["a", "b", "c", "d"].map((id) => [id, { title: id, duration: 60 }]),
  );
  return createPlayback(["a", "b", "c"], tracks, () => {});
}

test("clearing the queue lets the active song finish but Stop prevents restarting it", () => {
  const p = player();
  p.playPause();
  p.clearQueue();
  assert.equal(p.state.current, "a");
  assert.equal(p.state.status, "Playing");
  p.stop();
  p.playPause();
  assert.equal(p.state.status, "Stopped");
  assert.equal(p.state.current, null);
  assert.deepEqual(p.state.queue, []);
});

test("Space resumes a pause but follows selection after Stop", () => {
  const p = player();
  p.state.queueSelection = 1;
  p.seek(10);
  p.playPause();
  assert.equal(p.state.current, "a");
  assert.equal(p.state.position, 10);
  p.stop();
  p.playPause();
  assert.equal(p.state.current, "b");
  assert.equal(p.state.position, 0);
});

test("appending while stopped starts the first new track", () => {
  const p = player();
  p.stop();
  assert.equal(p.append(["a", "d"]), false);
  assert.equal(p.state.status, "Stopped");
  assert.equal(p.append(["d"]), true);
  assert.equal(p.state.queueSelection, 3);
  assert.equal(p.state.current, "d");
  assert.equal(p.state.status, "Playing");
});

test("removing a playing track leaves navigation at its former slot", () => {
  for (const step of [1, -1]) {
    const p = player();
    p.playPause();
    p.skip(1);
    p.removeSelected();
    p.skip(step);
    assert.equal(p.state.current, step === 1 ? "c" : "a");
    assert.equal(p.state.status, "Playing");
  }
});

test("repeat one does not resurrect a removed or re-added queue entry", () => {
  const p = player();
  p.playPause();
  p.skip(1);
  p.cycleRepeat();
  p.cycleRepeat();
  p.removeSelected();
  p.state.queueSelection = 0;
  p.removeSelected();
  p.append(["b"]);
  p.finishTrack();
  assert.equal(p.state.current, "c");
  p.finishTrack();
  assert.equal(p.state.current, "c");
});

test("reordering updates navigation and queue repeat wraps at the new end", () => {
  const p = player();
  p.moveSelected(1);
  assert.deepEqual(p.state.queue, ["b", "a", "c"]);
  assert.equal(p.state.queueSelection, 1);
  p.playPause();
  p.cycleRepeat();
  p.skip(1);
  assert.equal(p.state.current, "c");
  p.finishTrack();
  assert.equal(p.state.current, "b");
});

test("shuffle keeps the remaining tracks reachable after removal", () => {
  const p = player();
  p.playPause();
  p.toggleShuffle();
  p.removeSelected();
  p.skip(1);
  const first = p.state.current;
  p.finishTrack();
  assert.deepEqual([first, p.state.current].sort(), ["b", "c"]);
  p.finishTrack();
  assert.equal(p.state.status, "Stopped");
});

test("the deck distinguishes a stopped queue from an empty queue after removal", () => {
  for (const stopFirst of [true, false]) {
    const p = player();
    if (stopFirst) p.stop();
    p.removeSelected();
    if (!stopFirst) p.stop();
    assert.equal(p.state.current, null);
    assert.equal(p.deckTitle, "Stopped");
    p.clearQueue();
    assert.equal(p.deckTitle, "Queue empty");
  }
});

test("seeking past the end skips forward and preserves playback mode", () => {
  for (const status of ["Paused", "Playing"]) {
    const p = player();
    if (status === "Playing") p.playPause();
    p.seek(58);
    p.seek(5);
    assert.equal(p.state.status, status);
    assert.equal(p.state.position, 0);
    assert.equal(p.state.current, "b");
    assert.equal(p.deckTitle, "b");
  }
});

test("seeking exactly to the end respects repeat one while overshooting skips", () => {
  const p = player();
  p.cycleRepeat();
  p.cycleRepeat();
  p.seek(60);
  assert.equal(p.state.current, "a");
  assert.equal(p.state.position, 0);
  p.seek(61);
  assert.equal(p.state.current, "b");
  assert.equal(p.state.status, "Paused");
});
