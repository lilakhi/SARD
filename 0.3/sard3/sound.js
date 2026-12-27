let ac,
  buses = [],
  noise,
  on = false,
  hit = 0,
  particles = [];
function levels() {
  buses.forEach((b, i) =>
    b.gain.setTargetAtTime(
      on && !quiet ? s.vol[i] / 100 : 0,
      ac.currentTime,
      0.04,
    ),
  );
}
function hiss(bus, freq, q, volume, duration) {
  let n = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain(),
    t = ac.currentTime;
  n.buffer = noise;
  n.loop = true;
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = q;
  g.gain.value = volume;
  n.connect(f).connect(g).connect(buses[bus]);
  n.start(t, Math.random() * 3);
  if (duration) {
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    n.stop(t + duration);
  }
  return g;
}
let rasp,
  backgroundHit = 0;
function audioStart() {
  if (!ac) {
    ac = new AudioContext();
    let c = ac.createDynamicsCompressor();
    c.connect(ac.destination);
    buses = [0, 1, 2].map(() => {
      let b = ac.createGain();
      b.gain.value = 0;
      b.connect(c);
      return b;
    });
    noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
    let a = noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    hiss(0, 118, 0.75, 1.5);
    hiss(0, 570, 0.7, 0.24);
    hiss(0, 3600, 1, 0.032);
    rasp = hiss(2, 2140, 1.2, 0);
  }
  ac.resume();
  on = true;
  levels();
}
function strike() {
  let t = ac.currentTime;
  hiss(1, 2300, 0.6, 1.3, 0.15);
  hiss(1, 154, 1, 2, 0.4);
  [105, 453, 1062, 1732, 2741, 4517].forEach((f, i) => {
    let o = ac.createOscillator(),
      g = ac.createGain();
    o.frequency.value = f * (0.993 + 0.014 * Math.random());
    g.gain.value = [0.54, 0.13, 0.13, 0.11, 0.08, 0.04][i];
    let d = [0.22, 0.36, 0.84, 1.35, 1, 0.65][i];
    g.gain.exponentialRampToValueAtTime(0.00001, t + d);
    o.connect(g).connect(buses[1]);
    o.start();
    o.stop(t + d);
  });
}
setInterval(() => {
  if (!ac) return;
  levels();
  if (!on || quiet) return;
  if (Math.random() < 0.32)
    hiss(
      0,
      600 + Math.random() * 4800,
      1,
      0.12 + Math.random() * 0.34,
      0.03 + Math.random() * 0.08,
    );
  let now = Date.now(),
    polish = s.job && lightWork();
  if (document.hidden && s.job && !polish && now > backgroundHit) {
    strike();
    backgroundHit = now + 900 + Math.random() * 650;
  }
  rasp.gain.setTargetAtTime(
    s.job
      ? (polish ? 0.65 : 0.09) * Math.pow(0.5 + 0.5 * Math.sin(now / 207), 2)
      : 0,
    ac.currentTime,
    0.065,
  );
}, 95);
function panel() {
  modal(
    "Workshop sounds",
    "<p>Fire burns at the hearth. Tools sound during a commission. Adjust each layer independently.</p>" +
      ["Fire & embers", "Hammer & anvil", "Stone & rasp"]
        .map(
          (x, i) =>
            "<label class=row>" +
            x +
            "<input type=range min=0 max=100 id=v" +
            i +
            ' value="' +
            s.vol[i] +
            '"></label>',
        )
        .join("") +
      "<p><button class=primary id=toggle>" +
      (on ? "Mute workshop" : "Enable sounds") +
      "</button></p>",
  );
  s.vol.forEach(
    (_, i) =>
      ($("v" + i).oninput = (e) => {
        s.vol[i] = +e.target.value;
        levels();
        save();
      }),
  );
  $("toggle").onclick = () => {
    if (on) {
      on = false;
      levels();
    } else audioStart();
    $("sound").textContent = on ? "Sound on" : "Sound off";
    panel();
  };
}
document.getElementById("sound").onclick = () => {
  if (!on) audioStart();
  $("sound").textContent = "Sound on";
  panel();
};
const cv = document.querySelector("canvas"),
  ctx = cv.getContext("2d");
let then = 0,
  next = 0;
function draw(t) {
  requestAnimationFrame(draw);
  if (quiet || t - then < 32) return;
  then = t;
  let w = cv.clientWidth,
    h = cv.clientHeight,
    k = Math.max(w / 1586, h / 992),
    W = k * 1586,
    H = k * 992;
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  let x = w / 2 - W * 0.188,
    y = h / 2 + H * 0.018,
    u = w / 2 - W * 0.012,
    v = h / 2 + H * 0.114;
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  function glow(x, y, r, c) {
    let g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, "#ff480000");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  glow(
    x,
    y,
    W * (0.16 + 0.024 * Math.sin(t / 113) + Math.random() * 0.03),
    "#ff65003d",
  );
  function spark(x, y, a, b, gravity) {
    particles.push({ x, y, a, b, gravity, l: 1 });
  }
  spark(
    x + (Math.random() - 0.5) * W * 0.106,
    y,
    Math.random() - 0.5,
    -1 - Math.random() * 3,
    -0.03,
  );
  if (s.job && t > next) {
    let light = lightWork();
    next = t + (light ? 4200 : 880) + Math.random() * 700;
    if (!light) {
      if (on) strike();
      hit = t;
      for (let i = 0; i < 25; i++)
        spark(u, v, Math.random() * 11 - 5.5, -Math.random() * 7, 0.32);
    }
  }
  if (hit && t - hit < 180) glow(u, v, 86, "#ff88336b");
  for (let p of particles) {
    p.x += p.a;
    p.y += p.b;
    p.b += p.gravity;
    p.l -= 0.036;
    ctx.fillStyle = "rgba(255,134,36," + Math.max(0, p.l) + ")";
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 3);
  }
  particles = particles.filter((p) => p.l > 0);
}
requestAnimationFrame(draw);
