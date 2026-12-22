/* "Rally with me": a tiny top-down tennis game on the About page.
   Your racket is at the bottom, Rebecca's is at the top and never misses.
   The ball speeds up a little with every shot. Score = your returns in a row. */
(function () {
  const cv = document.getElementById("rallyCv"), c = cv.getContext("2d");
  const box = document.getElementById("rallyBox"), msg = document.getElementById("rallyMsg"), btn = document.getElementById("rallyGo");
  const nowEl = document.getElementById("rallyNow"), bestEl = document.getElementById("rallyBest");
  const W = 600, H = 440;                              // game units; the canvas is scaled to fit the page
  const L = 70, R = 530, TOP = 34, BOT = 406;          // court lines
  const MY_Y = 388, HER_Y = 52, REACH = 46;            // racket rows, and how far from centre still counts as a hit
  const START = 235, FASTER = 1.045, MAX = 620;        // ball speed: at the start, gain per shot, limit
  let best = 0; try { best = +localStorage.getItem("rallyBest") || 0; } catch (e) {}
  let on = false, score = 0, me = 300, goal = 300, her = 300, ball, speed, keys = {}, last = 0, swing = [0, 0];
  bestEl.textContent = best;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Aim at a spot on the other side; from/to are the two racket rows.
  function shoot(x, up, target) {
    const fromY = up ? MY_Y : HER_Y, toY = up ? HER_Y : MY_Y;
    ball = { x0: x, y0: fromY, x1: target, y1: toY, t: 0, time: Math.hypot(target - x, toY - fromY) / speed, up, x, y: fromY, z: 0 };
  }
  function start() {
    on = true; score = 0; speed = START; me = goal = her = 300; keys = {}; swing = [0, 0];
    nowEl.textContent = 0; box.classList.add("playing"); msg.textContent = "";
    shoot(300, false, 300 + (Math.random() - .5) * 160); last = performance.now();
    cv.focus({ preventScroll: true }); requestAnimationFrame(frame);
  }
  function over() {
    on = false; box.classList.remove("playing");
    const record = score > best;
    if (record) { best = score; bestEl.textContent = best; try { localStorage.setItem("rallyBest", best); } catch (e) {} }
    msg.textContent = (score === 1 ? "1 shot. " : score + " shots. ") + (record ? "New personal best!" : score >= 15 ? "Want to play doubles?" : score >= 5 ? "Nice rally!" : "Good warm-up.");
    btn.textContent = "Play again"; btn.focus({ preventScroll: true });
  }
  function step(dt) {
    if (keys.ArrowLeft) goal -= 520 * dt;
    if (keys.ArrowRight) goal += 520 * dt;
    goal = clamp(goal, 40, W - 40);
    me += (goal - me) * Math.min(1, dt * 18);
    her += ((ball.up ? ball.x1 : 300) - her) * Math.min(1, dt * 7);
    swing = swing.map(s => Math.max(0, s - dt * 4));
    ball.t += dt / ball.time;
    const t = Math.min(ball.t, 1.12);
    ball.x = ball.x0 + (ball.x1 - ball.x0) * t; ball.y = ball.y0 + (ball.y1 - ball.y0) * t; ball.z = Math.max(0, 4 * t * (1 - t));
    if (ball.t < 1) return;
    if (ball.up) {                                     // she always gets it back
      swing[1] = 1; speed = Math.min(MAX, speed * FASTER);
      shoot(ball.x1, false, clamp(300 + (Math.random() - .5) * Math.min(420, 220 + score * 14), 90, 510));
    } else if (Math.abs(ball.x - me) <= REACH) {       // you hit it: off-centre hits go more to that side
      swing[0] = 1; score++; nowEl.textContent = score; speed = Math.min(MAX, speed * FASTER);
      shoot(ball.x1, true, clamp(ball.x1 + (ball.x1 - me) * 5 + (Math.random() - .5) * 80, 90, 510));
    } else if (ball.t >= 1.12) over();
  }
  function racket(x, y, color, up, s, label) {
    c.save(); c.translate(x, y); c.rotate((up ? 1 : -1) * (.5 - s * .9));
    c.strokeStyle = color; c.lineWidth = 5; c.lineCap = "round";
    c.beginPath(); c.moveTo(0, up ? 17 : -17); c.lineTo(0, up ? 34 : -34); c.stroke();
    c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(0, 0, 15, 19, 0, 0, 7); c.fill();
    c.lineWidth = 1; c.strokeStyle = "rgba(47,4,63,.25)"; c.beginPath();
    for (let i = -10; i <= 10; i += 5) { c.moveTo(i, -15); c.lineTo(i, 15); c.moveTo(-13, i * 1.2); c.lineTo(13, i * 1.2); }
    c.stroke(); c.lineWidth = 4; c.strokeStyle = color; c.beginPath(); c.ellipse(0, 0, 15, 19, 0, 0, 7); c.stroke();
    c.restore();
    c.fillStyle = "#fff"; c.font = "700 13px Manrope, sans-serif"; c.textAlign = "center"; c.fillText(label, x + (x > 480 ? -44 : 44), y + 5);
  }
  function draw() {
    const k = cv.width / W; c.setTransform(k, 0, 0, k, 0, 0);
    c.fillStyle = "#7b5994"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#5c3a78"; c.fillRect(L, TOP, R - L, BOT - TOP);
    c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2.5; c.strokeRect(L, TOP, R - L, BOT - TOP);
    c.beginPath(); c.moveTo(L + 50, TOP); c.lineTo(L + 50, BOT); c.moveTo(R - 50, TOP); c.lineTo(R - 50, BOT);
    c.moveTo(L + 50, 124); c.lineTo(R - 50, 124); c.moveTo(L + 50, 316); c.lineTo(R - 50, 316); c.moveTo(300, 124); c.lineTo(300, 316); c.stroke();
    c.fillStyle = "rgba(47,4,63,.35)"; c.fillRect(L - 14, 220, R - L + 28, 6);
    c.fillStyle = "#fff"; c.fillRect(L - 14, 216, R - L + 28, 4);
    racket(her, HER_Y, "#f2ac3f", false, swing[1], "me");
    racket(me, MY_Y, "#ffd7e4", true, swing[0], "you");
    if (ball && on) {
      c.fillStyle = "rgba(20,0,30,.3)"; c.beginPath(); c.ellipse(ball.x + ball.z * 10, ball.y + 6 + ball.z * 12, 7, 5, 0, 0, 7); c.fill();
      c.fillStyle = "#dff23c"; c.beginPath(); c.arc(ball.x, ball.y - ball.z * 12, 7.5 + ball.z * 4, 0, 7); c.fill();
    }
  }
  function frame(t) {
    if (!on) return draw();
    const dt = Math.min(.034, (t - last) / 1000); last = t;
    step(Math.max(0, dt)); draw(); if (on) requestAnimationFrame(frame);
  }
  function fit() { const w = cv.clientWidth; if (w) { cv.width = Math.round(w * Math.min(2, devicePixelRatio || 1)); cv.height = Math.round(cv.width * H / W); draw(); } }
  const aim = e => { const r = cv.getBoundingClientRect(); goal = (e.clientX - r.left) / r.width * W; };
  btn.onclick = start;
  cv.addEventListener("pointermove", aim); cv.addEventListener("pointerdown", aim);
  cv.addEventListener("keydown", e => { if (on && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { keys[e.key] = true; e.preventDefault(); } });
  addEventListener("keyup", e => { keys[e.key] = false; });
  cv.addEventListener("blur", () => keys = {});
  addEventListener("hashchange", () => { if (on && !cv.offsetParent) over(); });
  new ResizeObserver(fit).observe(cv);
})();
