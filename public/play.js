import { scene } from "./art.js";
export function play(root, id) {
  root.innerHTML =
    '<canvas aria-label="Interactive demo" tabindex="0"></canvas><div class="row"><b></b><span></span></div><div class="actions"></div>';
  const c = root.querySelector("canvas"),
    bg = scene(document.createElement("canvas"), id),
    ctx = c.getContext("2d"),
    status = root.querySelector("b"),
    hint = root.querySelector("span");
  c.width = 240;
  c.height = 135;
  c.focus();
  let raf,
    audio,
    timer,
    last = 0,
    time = 0,
    items = [],
    keys = {},
    x = 0,
    y = 0,
    v = 0,
    over = false,
    running = false;
  function button(label, fn) {
    let b = document.createElement("button");
    b.textContent = label;
    b.className = "btn";
    root.querySelector(".actions").append(b);
    b.onclick = fn;
    return b;
  }
  function rect(x, y, w, h, k) {
    ctx.fillStyle = k;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function tone(n) {
    audio ??= new AudioContext();
    audio.resume();
    let a = audio.createOscillator(),
      g = audio.createGain();
    a.type = "square";
    a.frequency.value = 220 * 2 ** ([0, 2, 4, 7, 9][n] / 12);
    a.connect(g).connect(audio.destination);
    g.gain.value = 0.055;
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.19);
    a.start();
    a.stop(audio.currentTime + 0.21);
  }
  const info = (a, b) => {
    status.textContent = a;
    hint.textContent = b;
  };
  function tap(fn) {
    c.onpointerdown = (ev) => {
      let b = c.getBoundingClientRect();
      fn(
        ((ev.clientX - b.left) * 240) / b.width,
        ((ev.clientY - b.top) * 135) / b.height,
      );
    };
  }
  const reset = () => {
    time = 0;
    items = [];
    over = false;
    running = true;
    x = 0;
    y = 0;
    v = 0;
    last = 0;
  };
  const bgDraw = () => ctx.drawImage(bg, 0, 0);
  bgDraw();
  if (id === "ember" || id === "drift") {
    let race = id === "drift";
    function move(n) {
      if (over || !running) reset();
      if (race) x = Math.max(-1, Math.min(1, x + n));
      else if (!y) v = 112;
    }
    const help = race
      ? "Steer with ← → or tap either side"
      : "Tap or press Space to jump";
    info("Ready?", help);
    tap((a) => move(a < 120 ? -1 : 1));
    if (race) {
      button("← Left", () => move(-1));
      button("Right →", () => move(1));
    } else button("Jump", () => move(0));
    button("Restart", reset);
    c.onkeydown = (ev) => {
      if (["ArrowLeft", "ArrowRight", " "].includes(ev.key)) {
        ev.preventDefault();
        move(ev.key === "ArrowLeft" ? -1 : ev.key === "ArrowRight" ? 1 : 0);
      }
    };
    function loop(t) {
      raf = requestAnimationFrame(loop);
      let dt = last ? Math.min(0.04, (t - last) / 1000) : 0;
      last = t;
      if (!running || over) return;
      time += dt;
      bgDraw();
      info("Distance " + Math.floor(time * 10) + " m", help);
      if (race) {
        rect(0, 77, 240, 60, "#241938");
        for (let lane of [-1, 1])
          for (let n = 0; n < 6; n++)
            rect(
              119 + lane * 28,
              77 + ((n * 12 + time * 57) % 60),
              2,
              7,
              "#fdb7ec",
            );
        if (!items.length || items.at(-1).pos > 123)
          items.push({ lane: Math.floor(Math.random() * 3) - 1, pos: 68 });
        for (let ob of items) {
          ob.pos += dt * Math.min(100, 33 + time * 1.6);
          rect(109 + ob.lane * 56, ob.pos, 22, 10, "#fc5b45");
          rect(112 + ob.lane * 56, ob.pos + 2, 16, 3, "#451451");
          if (ob.lane === x && ob.pos > 104 && ob.pos < 125) over = true;
        }
        items = items.filter((o) => o.pos < 138);
        rect(108 + x * 56, 114, 24, 11, "#22cfff");
        rect(112 + x * 56, 115, 16, 4, "#102344");
        rect(111 + x * 56, 122, 18, 2, "#ff6587");
      } else {
        v -= 265 * dt;
        y = Math.max(0, y + v * dt);
        rect(0, 121, 240, 14, "#141126");
        rect(0, 121, 240, 2, "#ffb46f");
        if (!items.length || items.at(-1).pos < 85)
          items.push({ pos: 245, h: 7 + Math.floor(Math.random() * 7) });
        for (let ob of items) {
          ob.pos -= dt * Math.min(158, 83 + time * 2);
          rect(ob.pos, 121 - ob.h, 11, ob.h, "#ed5f54");
          rect(ob.pos + 2, 119 - ob.h, 7, 3, "#ffd56a");
          if (ob.pos < 46 && ob.pos > 25 && y < ob.h) over = true;
        }
        items = items.filter((o) => o.pos > -12);
        rect(36, 105 - y, 10, 16, "#fff2bb");
        rect(34, 103 - y, 13, 6, "#e74545");
        rect(24, 109 - y, 16, 3, "#fa6257");
        rect(43, 109 - y, 2, 2, "#141126");
      }
      if (over)
        info("Finished · " + Math.floor(time * 10) + " m", "Tap to try again");
    }
    loop(0);
  } else if (id === "isle") {
    info("Plant a sky garden", "Tap to plant a tree");
    function plant(a, b) {
      let n = 6 + Math.random() * 15;
      rect(a - 1, b - n, 3, n, "#583249");
      for (let j = 0; j < 3; j++) {
        rect(
          a - 6 + j,
          b - n + 3 - j * 4,
          13 - j * 2,
          5,
          ["#176144", "#50a739", "#afe342"][j],
        );
      }
      items.push(a);
      status.textContent = items.length + " trees";
    }
    tap(plant);
    button("Plant", () => plant(80 + Math.random() * 100, 76));
    button("Clear", () => {
      bgDraw();
      items = [];
      status.textContent = "Garden cleared";
    });
  } else if (id === "cafe") {
    let seq = [],
      n = 0,
      busy = false,
      drinks = ["Tea", "Coffee", "Cocoa"];
    info("Remember the order", "Repeat each drink in order");
    function show() {
      busy = true;
      n = 0;
      let j = 0;
      status.textContent = "Watch…";
      clearInterval(timer);
      timer = setInterval(() => {
        if (j >= seq.length) {
          busy = false;
          clearInterval(timer);
          status.textContent = "Your turn";
          return;
        }
        status.textContent = j + 1 + " · " + drinks[seq[j]];
        j++;
      }, 680);
    }
    function next() {
      seq.push(Math.floor(Math.random() * 3));
      show();
    }
    button("Start over", () => {
      seq = [];
      next();
    });
    drinks.forEach((s, j) =>
      button(s, () => {
        if (busy || !seq.length) return;
        if (j !== seq[n]) {
          status.textContent = "Try again · " + (seq.length - 1) + " orders";
          seq = [];
          return;
        }
        n++;
        status.textContent = "Correct × " + n;
        if (n === seq.length) next();
      }),
    );
    button("Replay", show);
  } else if (id === "beats") {
    let keys = Array.from({ length: 40 }, (_, n) => n % 9 === 0),
      step = 0;
    info("Pocket sequencer", "Tap blocks to edit");
    function paint() {
      rect(0, 0, 240, 135, "#12132a");
      keys.forEach((on, n) =>
        rect(
          (n % 8) * 30 + 2,
          Math.floor(n / 8) * 27 + 2,
          26,
          23,
          on ? "#adf85f" : n % 8 === step ? "#636d9d" : "#353450",
        ),
      );
    }
    tap((a, b) => {
      let n = Math.floor(a / 30) + Math.floor(b / 27) * 8;
      keys[n] = !keys[n];
      if (keys[n]) tone(Math.floor(n / 8));
      paint();
    });
    button("Play / pause", () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
        return;
      }
      timer = setInterval(() => {
        step = (step + 1) % 8;
        keys.forEach((on, n) => {
          if (on && n % 8 === step) tone(Math.floor(n / 8));
        });
        paint();
      }, 200);
    });
    button("Clear", () => {
      keys.fill(false);
      paint();
    });
    paint();
  } else {
    let orbit = id === "orbit";
    info(
      orbit ? "Gravity lab" : "Firefly trail",
      orbit ? "Tap to launch a moon" : "Drag to draw light",
    );
    function add(a, b) {
      let dx = a - 146,
        dy = b - 57,
        d = Math.max(10, Math.hypot(dx, dy)),
        s = Math.sqrt(75000 / d) / d;
      items.push({
        a,
        b,
        u: orbit ? -dy * s : Math.random() * 25 - 12,
        v: orbit ? dx * s : -Math.random() * 22,
        life: 2,
      });
      if (items.length > 200) items.shift();
    }
    tap(add);
    if (!orbit) c.onpointermove = c.onpointerdown;
    button("Add", () => add(Math.random() * 200, 90));
    button("Clear", () => (items = []));
    function loop(t) {
      raf = requestAnimationFrame(loop);
      let dt = Math.min(0.04, (t - last) / 1000);
      last = t;
      bgDraw();
      for (let o of items) {
        if (orbit) {
          let dx = 146 - o.a,
            dy = 57 - o.b,
            f = 75000 / Math.max(9, Math.hypot(dx, dy)) ** 3;
          o.u += dx * f * dt;
          o.v += dy * f * dt;
        } else o.life -= dt;
        o.a += o.u * dt;
        o.b += o.v * dt;
        rect(o.a - 2, o.b - 2, 6, 6, "#ffdd5744");
        rect(o.a, o.b, 2, 2, "#fffba1");
      }
      items = items.filter((o) => o.life > 0);
    }
    loop(0);
  }
  return () => {
    cancelAnimationFrame(raf);
    clearInterval(timer);
    audio?.close();
  };
}
