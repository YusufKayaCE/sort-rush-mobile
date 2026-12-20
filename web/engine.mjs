export const locked = (a) => a.length === 4 && a.every((c) => c === a[0]);
export const won = (b) => b.every((a) => !a.length || locked(a));
export const valid = (b, i, j) =>
  i !== j &&
  b[i]?.length &&
  !locked(b[i]) &&
  b[j]?.length < 4 &&
  (!b[j].length || b[j].at(-1) === b[i].at(-1));
export function move(b, i, j) {
  b[j].push(b[i].pop());
}
// İlk iki bölüm sabit tutulur.
const variants = [0,0,0,6,3,13,1,19,5,3,10,13,8,11,0,21,4,12,10];
// Ters hamleler baştan sona geri oynatılabilir.
export function make(level, start = 3, empty = 2, factor = 1, variant = variants[level] ?? 0) {
  let seed = level * 733 + 19 + variant * 3571;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n = Math.min(10, start + level - 1);
  let best,
    quality = -1;
  for (let attempt = 0; attempt < 24; attempt++) {
    let b = Array.from({ length: n + empty }, (_, i) =>
        i < n ? Array(4).fill(i) : [],
      ),
      path = [];
    for (let k = 0; k < Math.min(160, n * 2 + level * factor); k++) {
      let choices = [];
      b.forEach((a, i) => {
        if (!a.length || (a.length > 1 && a.at(-1) !== a.at(-2))) return;
        b.forEach((t, j) => {
          if (
            i === j ||
            t.length === 4 ||
            t.at(-1) === a.at(-1) ||
            (!t.length && a.length === 1)
          )
            return;
          choices.push([i, j]);
        });
      });
      if (!choices.length) break;
      const [i, j] = choices[Math.floor(rand() * choices.length)];
      move(b, i, j);
      path.unshift([j, i]);
    }
    const q = b.reduce((s, a) => s + new Set(a).size - (locked(a) ? 20 : 0), 0);
    if (q > quality) {
      best = { b, path };
      quality = q;
    }
  }
  return best;
}
// Eşdeğer platform sıralarını tek kez incele. Belirsizlik yenilgi sayılmaz.
export function solve(board, limit = 4500) {
  let seen = new Set(),
    stack = [[board, null]];
  while (stack.length) {
    let [b, path] = stack.pop();
    if (won(b)) {
      let result = [];
      while (path) {
        result.unshift(path.p);
        path = path.prev;
      }
      return result;
    }
    let key = b
      .map((a) => a.join(""))
      .sort()
      .join(".");
    if (seen.has(key)) continue;
    seen.add(key);
    if (seen.size > limit) return undefined;
    let options = [];
    b.forEach((a, i) => {
      let empty = false;
      b.forEach((t, j) => {
        if (!valid(b, i, j)) return;
        if (!t.length) {
          if (empty || a.every((x) => x === a[0])) return;
          empty = true;
        }
        options.push([i, j, t.length]);
      });
    });
    for (let [i, j] of options.sort((a, b) => a[2] - b[2])) {
      let copy = b.slice();
      copy[i] = b[i].slice();
      copy[j] = b[j].slice();
      move(copy, i, j);
      stack.push([copy, { p: [i, j], prev: path }]);
    }
  }
  return null;
}
