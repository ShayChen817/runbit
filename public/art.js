export function scene(el, id, wide = false) {
  let w = (el.width = wide ? 460 : 240),
    c = el.getContext("2d"),
    seed = 142;
  el.height = 135;
  const R = (m = 1) => {
      seed = (seed * 16807) % 2147483647;
      return (seed / 2147483647) * m;
    },
    i = Math.floor,
    r = (x, y, a, b, k) => {
      c.fillStyle = k;
      c.fillRect(i(x), i(y), i(a), i(b));
    },
    dot = (x, y, s, k) => r(x, y, s, s, k),
    disc = (x, y, d, k) => {
      for (let v = -d; v <= d; v++) {
        let a = Math.round(Math.sqrt(d * d - v * v));
        r(x - a, y + v, a * 2 + 1, 1, k);
      }
    },
    line = (x, y, a, b, k, t = 1) => {
      let n = Math.max(Math.abs(x - a), Math.abs(y - b));
      for (let j = 0; j <= n; j++)
        dot(x + ((a - x) * j) / n, y + ((b - y) * j) / n, t, k);
    },
    sky = (...cols) => {
      let g = c.createLinearGradient(0, 0, 0, 135);
      cols.forEach((v, n) => g.addColorStop(n / (cols.length - 1), v));
      r(0, 0, w, 135, g);
    },
    stars = (n, k = "#fff9dc") => {
      for (let j = 0; j < n; j++) {
        let x = i(R(w)),
          y = i(R(92));
        dot(x, y, 1, k);
        if (j % 13 === 0) {
          r(x - 2, y, 5, 1, k);
          r(x, y - 2, 1, 5, k);
        }
      }
    },
    cloud = (x, y, s, k) => {
      for (let j = 0; j < s; j++) {
        let z = R(s);
        r(
          x + z,
          y - R(1 + (Math.sin((z / s) * Math.PI) * s) / 6),
          R(s / 3) + 2,
          2,
          k,
        );
      }
      r(x - 5, y, s + 15, 1, k);
    },
    pine = (x, y, a, k) => {
      r(x - 1, y - a, 2, a, k);
      for (let u = 0; u < a * 0.88; u++) {
        let b = i((0.4 + (0.6 * (u % 6)) / 6) * (u * 0.26) + R(2));
        r(x - b, y - a + u, 2 * b + 1, 1, k);
      }
    },
    ridge = (y, k, amp, phase, trees = 0) => {
      let z = 0;
      for (let x = 0; x < w; x++) {
        z = z * 0.94 + R(2.4) - 1.2;
        let d = i(
          y +
            amp *
              (0.58 * Math.sin(x / 26 + phase) +
                0.28 * Math.sin(x / 12 + phase) +
                0.12 * Math.cos(x / 5)) +
            z,
        );
        r(x, d, 1, 140, k);
        if (trees && R() < 0.4) pine(x, d + 4, R(trees) + 3, k);
      }
    },
    sprite = (x, y, s, rows, pal) =>
      rows.split("/").forEach((row, v) =>
        [...row].forEach((p, u) => {
          if (pal[p]) dot(x + u * s, y + v * s, s, pal[p]);
        }),
      );
  if (id.endsWith(":earthtojake25d")) {
    sky("#1c1b4b", "#a04670", "#ff9660", "#ffce70");
    stars(66);
    const x = i(w * 0.61);
    disc(x, 55, 26, "#ffdf95");
    for (let j = 0; j < 12; j++)
      cloud(R(w), R(54) + 10, R(26) + 5, "#fa8d7955");
    for (let layer = 0; layer < 3; layer++) {
      const color = ["#9d5068", "#4d3e64", "#1e2144"][layer];
      for (let u = -6; u < w; ) {
        const width = i(8 + layer * 6 + R(15)),
          y = i(46 + layer * 13 + R(38));
        r(u, y, width, 140 - y, color);
        r(u + 3, y - 3, width - 6, 4, color);
        if (R() < 0.25) r(u + 5, y - 12, 1, 13, color);
        for (let a = u + 2; a < u + width - 2; a += 4)
          for (let b = y + 4; b < 135; b += 6)
            if (R() < 0.48) r(a, b, 2, 3, layer === 2 ? "#ef9079" : "#f2a177");
        u += width + 1;
      }
    }
    for (const [u, y] of [
      [x - 42, 37],
      [x + 61, 24],
      [x + 80, 48],
    ]) {
      r(u - 7, y, 14, 106, "#181b35");
      r(u - 5, y - 6, 10, 9, "#181b35");
      r(u - 2, y - 13, 4, 8, "#181b35");
      r(u, y - 24, 1, 12, "#181b35");
      for (let v = y + 2; v < 120; v += 5) r(u - 5, v, 3, 2, "#fdb581");
    }
    for (let u = 0; u < w; u++)
      dot(u, 130 - 19 * Math.pow((u - w / 2) / (w / 2), 2), 4, "#12142d");
    return el;
  }
  if (id === "ember" || id === "forest") {
    let x = i(w * 0.685),
      night = id === "forest";
    sky(
      ...(night
        ? ["#121849", "#335ca5", "#71ddce", "#a0f1d0"]
        : ["#332168", "#b14b97", "#ff896b", "#ffd178", "#6c375c"]),
    );
    stars(90);
    for (let j = 0; j < 20; j++)
      cloud(R(w), R(60) + 5, R(57) + 9, night ? "#438bb0" : "#ff967c66");
    disc(x, 51, 31, night ? "#90d8df44" : "#ffac6444");
    disc(x, 51, 25, night ? "#d1fff6" : "#ffed9a");
    for (let j = 0; j < 15; j++)
      r(x - 50 + R(75), 43 + R(27), R(35), 1, night ? "#6fd5da" : "#ffb16b");
    for (let j = 0; j < 9; j++) {
      let a = x - 59 + R(130),
        b = 20 + R(28);
      line(a - 2, b - 1, a, b, "#462454");
      line(a, b, a + 2, b - 2, "#462454");
    }
    ridge(65, night ? "#40779f" : "#bd5579", 19, 2);
    ridge(76, night ? "#285581" : "#813e78", 15, 4, 4);
    ridge(86, night ? "#173a63" : "#45295e", 12, 6, 7);
    r(0, 87, w, 48, night ? "#4286a5" : "#e27380");
    for (let j = 0; j < 950; j++) {
      let y = R(49),
        u = R(w);
      r(
        u,
        y + 87,
        R(15) + 1,
        1,
        Math.abs(u - x) < R(24 + y * 0.5)
          ? night
            ? "#8beadc"
            : "#ffce87"
          : R() < 0.5
            ? "#512c6566"
            : "#ffd49244",
      );
    }
    let ink = "#15132f",
      edge = "#291b47";
    for (let u = 0; u < w; u++) {
      let d = Math.abs(u - x);
      if (d > 50) {
        let t = 115 - (d - 50) * 0.5 + R(5);
        r(u, t, 1, 140, edge);
        if (R() < 0.4) pine(u, t + 7, R(12 + d * 0.17), edge);
      }
    }
    for (let u = 0; u < w; u++) {
      let d = u - x;
      let y = i(106 - Math.cos(d / 11) * 2 + R(3));
      if (d > 18 || d < -79) {
        if (d > 18 && d < 27) y += Math.pow(27 - d, 2) * 0.24;
        r(u, y, 1, 140, ink);
        r(u, y, 1, R(4), night ? "#458482" : "#d26361");
        if (R() < 0.33) r(u, y - 3, 1, 4, ink);
        if (R() < 0.6) r(u, y + R(17), R(4), 2, "#422052");
      }
    }
    for (let j = 0; j < 19; j++) {
      let a = x + 70 + R(84);
      pine(a, 111, R(65) + 18, ink);
    }
    pine(w - 11, 120, 125, ink);
    pine(w - 46, 119, 96, ink);
    for (let j = 0; j < 10; j++) pine(x - 86 - R(100), 122, R(77) + 22, ink);
    let p = x + 39;
    sprite(
      p - 8,
      84,
      1,
      ".....kkkkk/....krrrrrk/...kroooorrk/..krooorrarrk/..krraaaakrrk/..krakkkkakrk/..krakkykkakk/..kraakkkkak/...krrrrrrk/..rroooorrr/krraaaaarrak/...kaakaakkk/..kaaakaakkak/..kaakkakkkak/.kaaaakkkkakk/.kaaaakkkkakk/kaaaaakkkkak/kakaaakkkkak/kkkaaakkkkak/...kkkkkkkk/...kaak.kkk/...kkk..kkk/..kkkk..kkkk",
      { k: ink, r: "#db374b", o: "#ff8a4c", a: "#632341", y: "#ffed87" },
    );
    for (let u = 0; u < 24; u++)
      r(
        p + 1 + u,
        88 + Math.sin(u / 3) * 1.8 - u / 6,
        1,
        3 - u / 15,
        "#ed384b",
      );
    for (let j = 0; j < 80; j++) dot(x + 16 + R(89), 50 + R(63), 1, "#ffb051");
  } else if (id === "drift") {
    sky("#140e44", "#622599", "#fa4485", "#31154f");
    stars(90);
    disc(w * 0.58, 48, 32, "#ff85b4");
    for (let j = 0; j < 7; j++)
      r(w * 0.58 - 32, 42 + j * 5, 65, 1 + j * 0.42, "#9b3495");
    for (let l = 0; l < 3; l++)
      for (let u = 0; u < w; ) {
        let a = R(15) + 5,
          y = 34 + l * 12 + R(29) - Math.abs(u - w * 0.55) * R(0.36);
        if (Math.abs(u - w * 0.55) < 22) y += 30;
        r(u, y, a, 94, ["#803283", "#3b2070", "#151338"][l]);
        r(u, y, 1, 65, "#fe479b");
        r(u + 3, y - 9, 1, 10, "#482266");
        dot(u + 3, y - 9, 1, "#ff78ae");
        for (let b = 2; b < a - 1; b += 3)
          for (let f = y + 2; f < 88; f += 4)
            if (R() < 0.48)
              r(u + b, f, 2, 2, ["#00dffa", "#ff4299", "#774ed8"][i(R(3))]);
        u += a + 1;
      }
    r(0, 83, w, 52, "#1b1641");
    for (let j = -9; j < 10; j++)
      line(
        w * 0.55,
        83,
        w * 0.55 + j * 49,
        135,
        j % 3 ? "#462181" : "#ff3eae",
        j % 3 ? 1 : 2,
      );
    for (let j = 1; j < 9; j++) r(0, 83 + j * j, w, 1, "#7934c6");
    let x = w * 0.55 - 47;
    for (let j = 0; j < 40; j++)
      r(x + R(80), 115 + R(19), R(21), 2, "#fd33aa66");
    r(x + 6, 108, 13, 16, "#08081f");
    r(x + 74, 108, 13, 16, "#08081f");
    for (let j = 0; j < 27; j++) {
      let a = j < 14 ? 22 - j * 1.35 : 2;
      r(
        x + a,
        88 + j,
        94 - 2 * a,
        1,
        j < 2 ? "#ff7bce" : j < 11 ? "#362168" : j < 15 ? "#bf38be" : "#0a0b28",
      );
    }
    for (let j = 0; j < 3; j++)
      r(x + 17 - j * 3, 94 + j * 3, 60 + j * 6, 1, "#070e32");
    r(x, 100, 94, 2, "#1bd5ff");
    r(x + 1, 114, 92, 3, "#762dcd");
    r(x + 3, 117, 86, 1, "#21d4ff");
    for (let u of [6, 62]) {
      r(x + u, 104, 26, 6, "#fa185f");
      r(x + u + 1, 105, 24, 2, "#ffdcc9");
      r(x + u + 11, 104, 2, 6, "#780949");
    }
    r(x + 40, 108, 13, 5, "#ffda88");
  } else if (id === "isle") {
    sky("#3d97dc", "#85e3f2", "#fff5c3");
    for (let j = 0; j < 18; j++) cloud(R(w), R(115), R(52) + 10, "#fff9e6");
    ridge(122, "#63baca", 25, 2);
    for (let [x, y, a] of [
      [w * 0.12, 72, 22],
      [w * 0.93, 45, 19],
      [w * 0.57, 77, 64],
    ]) {
      for (let u = -a; u < a; u++) {
        let d = Math.abs(u / a),
          b = (1 - d) * a * 0.9 + R(6),
          t = y - 5 * Math.cos(u / 9) + R(4);
        r(x + u, t, 1, b, "#324262");
        r(x + u, t, 1, b * 0.65, "#78534c");
        r(x + u, t, 1, R(12) + 6, "#238054");
        r(x + u, t, 1, R(5) + 2, "#a8e449");
        if (R() < 0.08) pine(x + u, t, a * 0.4, "#175653");
      }
      if (a > 30) {
        for (let j = 0; j < 12; j++) {
          let u = x - 45 + R(28),
            v = 38 + R(24);
          r(u, v, 4, 74 - v, "#673e32");
          disc(u, v, 11, "#12674b");
          disc(u - 2, v - 5, 9, "#52b832");
          disc(u - 3, v - 8, 6, "#b1e848");
        }
        r(x - 13, 74, 13, 62, "#41cbed");
        for (let j = 0; j < 40; j++)
          r(x - 13 + R(12), 74 + R(55), 1, R(15), "#cefff5");
        r(x + 7, 37, 22, 44, "#ffd991");
        r(x + 21, 37, 8, 42, "#d58a55");
        r(x + 12, 65, 7, 15, "#4e3241");
        for (let j = 0; j < 15; j++)
          r(x + 17 - j, 22 + j, 2 * j + 1, 1, "#bf4839");
        for (let j of [-1, 1])
          for (let s of [-1, 1]) {
            line(x + 17, 42, x + 17 + j * 24, 42 + 24 * s, "#703e38", 2);
            line(
              x + 17 + j * 8,
              42 + 8 * s,
              x + 17 + j * 22,
              42 + 22 * s,
              "#fff3d4",
              4,
            );
          }
        disc(x + 18, 43, 4, "#623c39");
      }
    }
  } else if (id === "orbit") {
    sky("#100d29", "#301863", "#9249ad");
    for (let j = 0; j < 500; j++) {
      let u = R(w);
      disc(u, 115 - u * 0.45 + R(55) - 28, i(R(8)), "#bd65f414");
    }
    stars(380);
    let x = w * 0.61;
    for (let j = 0; j < 450; j++) {
      let a = R(6.28),
        d = 61 + R(28);
      dot(
        x + d * Math.cos(a),
        57 + d * (0.26 * Math.sin(a) - 0.36 * Math.cos(a)),
        1 + R(2),
        "#70c8ff",
      );
    }
    disc(x, 57, 46, "#64dbff");
    disc(x, 57, 44, "#6376df");
    disc(x + 5, 61, 41, "#4942ad");
    disc(x + 10, 65, 37, "#251358");
    for (let u = -88; u <= 88; u++) {
      let v = 57 + Math.sqrt(1 - (u / 88) ** 2) * 21 - u * 0.36;
      r(x + u, v, 1, 6, "#f9b9ff");
      r(x + u, v + 2, 1, 2, "#dc64e6");
    }
    disc(x - 84, 28, 12, "#ffc4c9");
    disc(x - 80, 31, 11, "#d94f9a");
    ridge(123, "#211243", 15, 1);
    ridge(134, "#100c2b", 19, 2);
    sprite(
      x - 101,
      76,
      2,
      "....www/...wbbbw/...wbbbw/....www/...rwwwr/..wwwrwww/....www/....w.w/....w.w",
      { w: "#fff4ff", b: "#5053af", r: "#ed5782" },
    );
  } else {
    let cat = id === "cafe",
      x = i(w * 0.6);
    sky(
      ...(cat
        ? ["#7f3044", "#ffaf79", "#ffe7a4"]
        : ["#11132c", "#242362", "#191331"]),
    );
    if (cat) {
      r(x - 61, 7, 121, 92, "#63324a");
      r(x - 56, 11, 111, 83, "#ffcd83");
      disc(x + 30, 42, 19, "#fff6b0");
      for (let j = 0; j < 20; j++)
        cloud(x - 54 + R(76), 24 + R(64), R(24), "#ffefa1");
      for (let u = -56; u < 60; u += 28) r(x + u, 9, 3, 83, "#9e4942");
      r(0, 98, w, 37, "#c26949");
      for (let j = 0; j < 68; j++) r(R(w), 100 + R(35), R(28), 1, "#e88d54");
      for (let u of [x - 94, x + 88]) {
        for (let j = 0; j < 16; j++) {
          let a = u + R(36) - 18,
            b = 36 + R(46);
          line(a, b, u, 91, "#29474a", 2);
          disc(a, b, 8, "#416345");
          disc(a, b - 3, 5, "#849c40");
        }
        r(u - 12, 80, 24, 23, "#783449");
        r(u - 15, 79, 30, 5, "#f78152");
      }
      sprite(
        x - 42,
        37,
        4,
        "..kk..........kk/..kfk........kfk/..kffkkkkkkkkffk/..kfffffaaaafffk/.kfffffffaaaffffk/.kffffffffffffffk/.kffkkffffffkkffk/.kffkkffffffkkffk/.kppfffwkkwfffppk/..kfffwwwwwwfffk/...kkwwwwwwwwkk/...kffwwwwwwffk/..kfffwwwwwwfffk/..kffwwwwwwwwffk/..kwwwkwwwwkwwwk/..kkkkkkkkkkkkkk",
        {
          k: "#4d2536",
          f: "#ffad4b",
          a: "#df673d",
          w: "#fff1ce",
          p: "#ff776b",
        },
      );
      r(x + 33, 86, 24, 22, "#fff1c1");
      r(x + 35, 86, 20, 3, "#653442");
      for (let j = 0; j < 23; j++)
        dot(x + 44 + Math.sin(j / 3) * 2, 79 - j, 2, "#fff9cb");
    } else if (id.startsWith("cart")) {
      // Linked project: an original pixel cartridge. Palette from the id,
      // label glyph from the category, so every card looks distinct.
      const [, cat = "", key = ""] = id.split(":");
      let h = 0;
      for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      seed = 1 + (h % 2147483646);
      const skies = [
        ["#151a33", "#2a2457", "#4a2f5e"],
        ["#0f2a2e", "#18454a", "#2f6b5e"],
        ["#2a1426", "#4b1f3a", "#8a3b48"],
        ["#10182b", "#1d3557", "#3d5a80"],
        ["#231a10", "#4a3216", "#8a5a1f"],
      ];
      const labels = ["#bbf665", "#ffca66", "#73b0ff", "#ed7af6", "#4ffcd0"];
      sky(...skies[h % skies.length]);
      stars(50);
      const ink = labels[(h >>> 3) % labels.length];
      // Wide (hero) covers keep the cartridge clear of the title on the left.
      const x = wide ? i(w * 0.74) - 30 : i(w / 2) - 30;
      if (!/^(Games|)$/.test(cat)) {
        r(x - 4, 26, 68, 82, "#0b0d18");
        r(x, 22, 60, 82, "#7a7f99");
        r(x + 4, 26, 52, 8, "#5b6079");
        r(x + 6, 40, 48, 34, ink);
        r(x + 10, 44, 40, 26, "#1a1c26");
        for (let j = 0; j < 6; j++) r(x + 8 + j * 8, 92, 4, 12, "#ffca66");
        const cx = x + 30,
          cy = 57;
        if (cat === "3D Experiences") {
          line(cx - 10, cy - 4, cx + 4, cy - 10, ink);
          line(cx + 4, cy - 10, cx + 14, cy - 4, ink);
          line(cx - 10, cy - 4, cx, cy + 2, ink);
          line(cx, cy + 2, cx + 14, cy - 4, ink);
          line(cx - 10, cy - 4, cx - 10, cy + 8, ink);
          line(cx, cy + 2, cx, cy + 12, ink);
          line(cx + 14, cy - 4, cx + 14, cy + 8, ink);
          line(cx - 10, cy + 8, cx, cy + 12, ink);
          line(cx, cy + 12, cx + 14, cy + 8, ink);
        } else if (cat === "Developer Tools") {
          line(cx - 12, cy - 6, cx - 4, cy, ink, 2);
          line(cx - 4, cy, cx - 12, cy + 6, ink, 2);
          r(cx, cy + 6, 12, 2, ink);
        } else if (cat === "Applications") {
          r(cx - 7, cy - 10, 14, 22, ink);
          r(cx - 5, cy - 8, 10, 16, "#1a1c26");
          r(cx - 3, cy - 6, 6, 2, ink);
          r(cx - 3, cy - 2, 6, 2, ink);
          r(cx - 3, cy + 2, 4, 2, ink);
        } else {
          for (let a = 0; a < 26; a++)
            dot(
              cx + Math.cos(a / 3) * a * 0.5,
              cy + Math.sin(a / 3) * a * 0.45,
              2,
              ink,
            );
        }
        for (let u = 0; u < w; u += 6)
          r(u, 118 + ((u / 6) % 2) * 2, 4, 2, "#3b3f63");
        return el;
      }
      r(x - 4, 26, 68, 82, "#0b0d18");
      r(x, 22, 60, 82, "#7a7f99");
      r(x + 4, 26, 52, 8, "#5b6079");
      r(x + 6, 40, 48, 34, ink);
      r(x + 10, 44, 40, 26, "#263325");
      for (let j = 0; j < 6; j++) r(x + 8 + j * 8, 92, 4, 12, "#ffca66");
      const ax = x + 22,
        ay = 49;
      for (let j = 0; j < 14; j++) dot(ax + j, ay + 14 - j, 2, ink);
      r(ax + 6, ay, 10, 2, ink);
      r(ax + 14, ay, 2, 10, ink);
      for (let u = 0; u < w; u += 6)
        r(u, 118 + ((u / 6) % 2) * 2, 4, 2, "#3b3f63");
    } else {
      stars(60);
      for (let j = 0; j < 24; j++)
        for (let v = 0; v < 8; v++)
          r(
            w / 2 - 106 + j * 9,
            33 + v * 9,
            7,
            7,
            R() < 0.35
              ? ["#3cfabf", "#73b0ff", "#ed7af6", "#ffce60"][v % 4]
              : "#454586",
          );
      for (let u = 0; u < w; u++)
        r(u, 117 + Math.sin(u / 9) * 7, 1, R(5), "#4ffcd0");
    }
  }
  return el;
}
