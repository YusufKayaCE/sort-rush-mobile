const $ = (s) => document.querySelector(s),
  app = $("main"),
  dialog = $("dialog");
const cfg = {seconds:20,price:49.99,colors:3,empty:2,bonus:100,level:500,penalty:10,revive:1,ads:1,factor:1};
const key = "sort-rush:player:v1";
function load() {
  try {
    return JSON.parse(window.initialSave || localStorage.getItem(key) || "null");
  } catch { return null; }
}
const s = load() || { name:"", best:0, sound:true, music:true, buzz:true };
function save() {
  const value = JSON.stringify(s);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage("save:"+value);
  else try { localStorage.setItem(key,value); } catch { /* Geçici oturum */ }
}
const esc = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const btn = (k, t, c = "") => `<button id="${k}" class="${c}">${t}</button>`;
const on = (k, f) => {
  let b = $("#" + k);
  if (b) b.onclick = f;
};
const hidden = () => document.hidden || window.nativeActive === false;
let page="giriş", audio, worker, drag, interval;
function suspend() {
  cancel();
  save();
}
window.addEventListener("pagehide",suspend);
document.addEventListener("visibilitychange",()=>{ if (hidden()) suspend(); });
window.addEventListener("nativefocus",()=>{ if (hidden()) suspend(); });
const colors = [
  "#ff477e",
  "#ffc12b",
  "#39d5ff",
  "#43ebaa",
  "#ae6eff",
  "#ff803e",
  "#4771fa",
  "#f7a8ff",
  "#bbec39",
  "#e9efff",
];
function hero() {
  return `<svg aria-hidden="true" class="hero" viewBox="0 0 300 180"><ellipse cx="150" cy="157" rx="110" ry="15" fill="#080b35" opacity=".35"/>${[
    [54, 72, 2],
    [144, 74, 0],
    [100, 5, 1],
  ]
    .map(
      ([x, y, i]) =>
        `<g transform="translate(${x} ${y})" fill="${colors[i]}" stroke-linejoin="round"><path d="M4 23L47 3 90 23V70L47 91 4 70Z" stroke="${colors[i]}" stroke-width="6"/><path d="M3 22L47 2 91 22 47 43Z" fill="white" opacity=".38"/><path d="M47 43L92 22V71L47 93Z" fill="#16083a" opacity=".24"/><path d="M13 37L28 44" stroke="white" stroke-width="6" stroke-linecap="round" opacity=".7"/></g>`,
    )
    .join(
      "",
    )}<path fill="#fff6af" d="M50 18l4 13 13 4-13 4-4 13-4-13-13-4 13-4zM252 55l3 10 10 3-10 3-3 10-3-10-10-3 10-3z"/></svg>`;
}
const logo = () => `<div class="logo" id="logo">SORT<b>RUSH</b></div>`;
const sounds = {
  tap: [660, 0.12], lift: [530, 0.14], drop: [370, 0.2],
  match: [950, 0.24], invalid: [210, 0.25], win: [880, 0.4], lost: [190, 0.55],
};
// Dokunmatik tarayıcılar sesi ilk dokunuşun sonunda etkinleştirebilir.
function unlockAudio() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context || document.hidden || (!s.sound && !s.music)) return;
  try {
    if (!audio || audio.state === "closed") audio = new Context();
    if (audio.state !== "running") void audio.resume().catch(() => {});
  } catch {
    audio = null;
  }
}
for (const type of ["pointerdown", "touchend", "click", "keydown"]) {
  document.addEventListener(type, unlockAudio, { capture: true, passive: true });
}
function tone(hz, len, music = false) {
  if (!audio || hidden() || !(music ? s.music : s.sound)) return;
  if (audio.state !== "running") return;
  const start = audio.currentTime;
  const wave = audio.createOscillator(), gain = audio.createGain();
  wave.type = music ? "sine" : "triangle";
  wave.frequency.value = hz;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(music ? 0.044 : 0.28, start + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + len);
  wave.connect(gain);
  gain.connect(audio.destination);
  wave.start(start);
  wave.stop(start + len);
}
function effect(name, fallback = false) {
  if (!s.sound || hidden() || !Object.hasOwn(sounds, name)) return;
  if (!fallback && window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage("fx:" + name);
    return;
  }
  const [hz, len] = sounds[name];
  if (audio && audio.state !== "running") {
    const at = performance.now();
    audio.resume().then(() => {
      if (performance.now() - at < 350) tone(hz, len);
    }).catch(() => {});
  } else tone(hz, len);
}
window.addEventListener("fallbackAudio", (e) => effect(e.detail, true));
function buzz() {
  if (s.buzz) {
    navigator.vibrate?.(16);
    window.ReactNativeWebView?.postMessage("buzz");
  }
}
document.addEventListener("click", (e) => {
  if (e.target.closest("button:not(#testSound, #sound, #mute)")) effect("tap");
}, true);
let note = 0;
setInterval(() => {
  if (page === "oyun" && !dialog.open)
    tone([220, 330, 440, 494, 392, 330, 294, 247][note++ % 8], 0.55, true);
}, 650);
function show(name, html, cls = "") {
  worker?.terminate();
  clearInterval(interval);
  dialog.close();
  page = name;
  app.className = cls;
  app.innerHTML = html;
}
function popup(html) {
  dialog.innerHTML = html;
  dialog.showModal();
}
const banner = () =>
  s.paid || !cfg.ads
    ? ""
    : `<div class="banner"><strong>✦  ORBİT &nbsp; • &nbsp; Yıldızları topla</strong><small>REKLAM<br>Simülasyon</small></div>`;
function entry() {
  show(
    "giriş",
    hero() +
      logo() +
      `<form class="panel wide"><h2>Oyuna katıl</h2><p>İlerlemen bu cihazda saklanır. Reklamlar ve satın alma simülasyondur. Gerçek ücret alınmaz.</p><input id="name" maxlength="24" required placeholder="Takma adın" aria-label="Takma adın" autocomplete="off">${btn("enter", "Başla", "primary")}</form>`,
  );
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const name = $("#name").value.trim();
    if (!name) return $("#name").focus();
    s.name = name;
    save();
    menu();
  };
}
function menu() {
  show(
    "menü",
    `<header><span>● &nbsp;${esc(s.name)}</span>${btn("settings", "⚙ Ayarlar")}</header><div class="spacer"></div>` +
      hero() +
      logo() +
      `<div class="badge">★ &nbsp; EN İYİ &nbsp; ${s.best}</div>${btn("play", s.run ? "Devam et  ▸" : "Oyna  ▸", "primary wide")}${s.paid ? "<small>Reklamsız sürüm</small>" : btn("buy", "Reklamları kaldır · ₺" + cfg.price.toFixed(2).replace(".", ","), "wide")}<div class="spacer"></div>` +
      banner(),
  );
  on("play", () => {
    if (!s.run) {
      s.run = {
        level: 1,
        score: 0,
        used: false,
        b: make(1, cfg.colors, cfg.empty, cfg.factor).b,
      };
    }
    play();
  });
  on("buy", () => {
    popup(
      `<h2>Reklamları kaldır</h2><p>Bu bir satın alma simülasyonudur. ₺${cfg.price.toFixed(2).replace(".", ",")} tutarında gerçek ödeme alınmaz. Devam hakkın ücretsiz olur.</p>${btn("yes", "Simülasyonu onayla", "primary wide")}${btn("no", "Vazgeç", "wide")}`,
    );
    on("no", () => dialog.close());
    on("yes", () => {
      s.paid = true;
      save();
      menu();
    });
  });
  on("settings", settings);
}
function settings() {
  show(
    "ayarlar",
    "<h2>Ayarlar</h2>" +
      Object.entries({
        sound: "Ses efektleri",
        music: "Müzik",
        buzz: "Titreşim",
      })
        .map(([k, t]) => btn(k, t + " · " + (s[k] ? "Açık" : "Kapalı"), "wide"))
        .join("") +
      btn("testSound", "▶ Sesi dene", "wide") +
      btn("back", "Geri", "primary wide") +
      banner(),
  );
  for (let k of ["sound", "music", "buzz"])
    on(k, () => {
      s[k] = !s[k];
      save();
      if (k === "sound" && s.sound) {
        unlockAudio();
        effect("tap");
      }
      settings();
    });
  on("testSound", () => {
    if (!s.sound) {
      $("#testSound").textContent = "Önce ses efektlerini aç";
      return;
    }
    effect("win");
  });
  on("back", () => ads(1, "menu"));
}
function play() {
  show(
    "oyun",
    `<header>${btn("pause", "Ⅱ")}<div><div class="badge" id="lvl"></div><div class="score" id="score"></div></div>${btn("mute", s.sound ? "♫" : "×")}</header><div class="board"></div><div class="badge" id="best"></div>`,
    "play",
  );
  on("pause", () => {
    popup(
      "<h2>Duraklatıldı</h2>" +
        btn("resume", "Devam et", "wide primary") +
        btn("home", "Ana menü", "wide"),
    );
    on("resume", () => dialog.close());
    on("home", () => ads(1, "menu"));
  });
  on("mute", () => {
    s.sound = !s.sound;
    save();
    if (s.sound) {
      unlockAudio();
      effect("tap");
    }
    $("#mute").textContent = s.sound ? "♫" : "×";
  });
  draw();
}
function size() {
  let board = $(".board");
  if (!board) return;
  let n = s.run.b.length,
    cols = n <= 5 ? n : Math.ceil(n / (n > 10 ? 3 : 2));
  if (board.clientWidth > board.clientHeight * 1.2) cols = Math.ceil(n / 2);
  board.style.setProperty("--cols", cols);
  app.style.setProperty(
    "--size",
    Math.min(
      69,
      (board.clientWidth / cols) * 0.79,
      (board.clientHeight / Math.ceil(n / cols) - 14) / 4.55,
    ) + "px",
  );
}
window.addEventListener("resize", size);
function draw() {
  const r = s.run,
    b = r.b;
  s.best = Math.max(s.best, r.score);
  save();
  $("#score").textContent = r.score.toLocaleString("tr-TR");
  $("#lvl").textContent = "BÖLÜM " + String(r.level).padStart(2, "0");
  $("#best").textContent = "★  EN İYİ  " + s.best;
  size();
  $(".board").innerHTML = b
    .map(
      (a, i) =>
        `<div class="pile ${locked(a) ? "lock" : ""}" data-i="${i}">${[...a]
          .reverse()
          .map(
            (c) =>
              `<div class="cube" data-color="${c}" data-glyph="${"●▲◆✦■♥✚★◉▼"[c]}" style="--c:${colors[c]}"></div>`,
          )
          .join("")}</div>`,
    )
    .join("");
  worker?.terminate();
  if (won(b)) {
    const old = r.level;
    r.score += Math.round(cfg.level * (1 + 0.1 * (old - 1)));
    s.best = Math.max(s.best, r.score);
    r.level++;
    r.b = make(r.level, cfg.colors, cfg.empty, cfg.factor).b;
    save();
    effect("win");
    buzz();
    for (let k = 0; k < 38; k++) {
      let p = document.createElement("i");
      p.style.cssText = `position:fixed;top:45%;left:50%;background:${colors[k % 10]};width:9px;height:15px;pointer-events:none`;
      document.body.append(p);
      p.animate(
        [
          { transform: "none" },
          {
            transform: `translate(${Math.random() * 600 - 300}px,${Math.random() * 700 - 350}px) rotate(500deg)`,
            opacity: 0,
          },
        ],
        850,
      ).onfinish = () => p.remove();
    }
    popup(
      "<h2>Bölüm " +
        old +
        " tamamlandı!</h2>" +
        btn("next", "Sonraki bölüm", "primary wide"),
    );
    on("next", play);
    return;
  }
  worker = new Worker(solverURL);
  worker.onmessage = (e) => {
    if (e.data && page === "oyun") {
      cancel();
      effect("lost");
      ads(2, !r.used && cfg.revive ? "revive" : "end");
    }
  };
  worker.postMessage(b);
}
dialog.oncancel = (e) => e.preventDefault();
app.addEventListener("pointerdown", (e) => {
  if (drag || page !== "oyun" || !e.isPrimary) return;
  let p = e.target.closest(".pile"),
    c = p?.querySelector(".cube");
  if (!c || p.classList.contains("lock") || e.target !== c) return;
  const i = +p.dataset.i,
    g = c.cloneNode(true);
  g.classList.add("ghost");
  app.append(g);
  c.style.opacity = ".15";
  drag = { i, c, g };
  app.setPointerCapture(e.pointerId);
  follow(e);
  effect("lift");
  document
    .querySelectorAll(".pile")
    .forEach((t, j) => t.classList.toggle("ok", !!valid(s.run.b, i, j)));
});
function follow(e) {
  if (drag) {
    drag.g.style.left = e.clientX + "px";
    drag.g.style.top = e.clientY + "px";
  }
}
function cancel() {
  if (drag) {
    drag.g.remove();
    drag.c.style.opacity = "";
    drag = null;
    document.querySelectorAll(".ok").forEach((t) => t.classList.remove("ok"));
  }
}
app.addEventListener("pointermove", follow);
app.addEventListener("pointercancel", cancel);
app.addEventListener("pointerup", (e) => {
  if (!drag) return;
  const { i } = drag,
    j = Number(
      document.elementFromPoint(e.clientX, e.clientY)?.closest(".pile")?.dataset
        .i,
    ),
    r = s.run;
  cancel();
  if (i === j) return;
  if (valid(r.b, i, j)) {
    move(r.b, i, j);
    effect(locked(r.b[j]) ? "match" : "drop");
    buzz();
    if (locked(r.b[j]))
      r.score += Math.round(cfg.bonus * (1 + 0.1 * (r.level - 1)));
  } else {
    effect("invalid");
    r.score = Math.max(0, r.score - cfg.penalty);
  }
  draw();
  if (Number.isInteger(j))
    $('.pile[data-i="' + j + '"] .cube')?.animate(
      [{ transform: "translateY(-14px)" }, { transform: "none" }],
      190,
    );
});
function ads(count, after) {
  if (!s.ad) s.ad = { count, after, left: cfg.seconds };
  let a = s.ad;
  if (s.paid || !cfg.ads || !a.count) {
    delete s.ad;
    save();
    if (a.after === "revive") {
      s.run.used = true;
      s.run.b.push([]);
      play();
    } else if (a.after === "end") finish();
    else menu();
    return;
  }
  const first = a.count === 2;
  show(
    "reklam",
    `<header><small>REKLAM SİMÜLASYONU</small><span id="timer"></span></header><div class="spacer"></div>${hero()}<h1>${first ? "NEON POP" : "ORBİT"}</h1><strong>${first ? "Renklerin ritmini yakala!" : "Yıldızları topla, gökyüzünü keşfet!"}</strong><div class="spacer"></div><p>${a.after === "revive" && !first ? "Devam ödülü · Ekstra platform" : "Kurgusal oyun tanıtımı"}</p><progress max="${cfg.seconds}"></progress>`,
    "ad",
  );
  let prev = performance.now();
  function update() {
    let now = performance.now();
    if (!hidden())
      a.left = Math.max(0, a.left - Math.min(0.35, (now - prev) / 1000));
    prev = now;
    save();
    $("progress").value = cfg.seconds - a.left;
    if (a.left > 0) $("#timer").textContent = Math.ceil(a.left) + " sn";
    else {
      clearInterval(interval);
      $("#timer").innerHTML = btn("x", "✕");
      on("x", () => {
        a.count--;
        a.left = cfg.seconds;
        ads();
      });
    }
  }
  interval = setInterval(update, 200);
  update();
}
function finish() {
  const score = s.run.score;
  delete s.run;
  save();
  show(
    "son",
    '<h2>Oyun bitti</h2><div class="score">' +
      score +
      " puan</div>" +
      btn("again", "Tekrar oyna", "wide primary") +
      btn("home", "Ana menü", "wide") +
      banner(),
  );
  on("again", () => {
    menu();
    $("#play").click();
  });
  on("home", () => ads(1, "menu"));
}
if (!s.name) entry();
else if (s.ad) ads();
else ads(1, "menu");
