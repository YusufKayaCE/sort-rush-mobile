import { make, move, valid, won, solve } from "./web/engine.mjs";
import assert from "node:assert/strict";
for (let level = 1; level <= 300; level++) {
  const { b, path } = make(level);
  assert.equal(b.length, Math.min(10, level + 2) + 2);
  assert(!won(b));
  for (let [i, j] of path) {
    assert(valid(b, i, j));
    move(b, i, j);
  }
  assert(won(b));
}
assert.equal(
  solve([
    [0, 1, 0, 1],
    [1, 0, 1, 0],
  ]),
  null,
);
assert.equal(solve(make(1).b, 0), undefined);
