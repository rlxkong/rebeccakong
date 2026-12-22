/* Mango the sun conure hops around the home page.
   - PERCHES: what she can land on. "at" is how far along the top edge (0 = left, 1 = right).
     "beside" means she stands just to the right of a heading instead of on top of it.
   - LINES: what she says when you click her, in order.
   She is the same bird as in the room on the About page (room.js). */
(function () {
  const PERCHES = [
    { sel: ".cut.m1", at: .5 }, { sel: ".cut.m2", at: .4 }, { sel: ".cut.dm", at: .5 },
    { sel: ".polaroid", at: .84 },
    { sel: ".note:not(:first-child)", at: .82, topRow: true },   // only the top row, so she never covers another note
    { sel: "#now h2, #experience h2, #projects h2", beside: true },
    { sel: "#projs .proj:not(:first-child) .cv", at: .85 },
    { sel: "footer .fbar", at: .62 }
  ];
  const LINES = ["squawk!", "hi, I'm Mango!", "got any snacks?", "come see my room on the About page", "ok, back to hopping"];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FEET = 60;   // distance from the top of the drawing to her feet, in px
  const HALF = 24;   // half her width

  const bird = document.createElement("button");
  bird.className = "mango"; bird.type = "button"; bird.hidden = true;
  bird.setAttribute("aria-label", "Mango the bird. Click to say hi");
  bird.innerHTML = `<span class="mbub" role="status"></span><span class="mclip"><svg viewBox="-18 -46 37 72" width="48" height="94" aria-hidden="true">
    <defs><linearGradient id="mgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8f2e"/><stop offset="1" stop-color="#ffd23f"/></linearGradient></defs>
    <path d="M4-8 16 22 9 24-1-6z" fill="#4cb25b"/><path d="M13 14l3 8-7 2-1-8z" fill="#3f86d6"/>
    <ellipse cy="-16" rx="10" ry="16" transform="rotate(-10 0 -16)" fill="url(#mgb)"/>
    <g class="mwing"><ellipse cx="7" cy="-15" rx="6" ry="13" fill="#ffc93a"/><ellipse cx="9" cy="-7" rx="4.5" ry="6" fill="#4cb25b"/><ellipse cx="10" cy="-2.5" rx="3" ry="3.5" fill="#3f86d6"/></g>
    <g class="mhead"><circle cx="-3" cy="-33" r="9" fill="#ffa32e"/><circle cx="-6" cy="-31.5" r="5.5" fill="#ff6a2a"/><circle cx="-6" cy="-34" r="3" fill="#fff"/><circle cx="-6.5" cy="-34" r="1.6" fill="#1d1a22"/><path d="M-11-35Q-19-33-15-25-13-29-10-29z" fill="#3b3740"/></g>
    <path d="M-3-1-4 2M3-1 4 2" stroke="#8a7f88" stroke-width="1.6" stroke-linecap="round"/></svg></span>`;
  document.body.append(bird);
  const clip = bird.querySelector(".mclip"), bub = bird.querySelector(".mbub");

  let on = null, busy = false, next = 0, line = 0, quiet = 0;
  const home = () => !document.body.classList.contains("sub");

  // The page position of her feet when she is on this perch.
  function spot(p) {
    const r = p.el.getBoundingClientRect();
    let x, y;
    if (p.beside) {
      const g = document.createRange(); g.selectNodeContents(p.el);
      const t = g.getBoundingClientRect();
      x = t.right + 46; y = r.bottom - 6;
    } else {
      // follow the tilt of taped photos and notes
      const m = new DOMMatrix(getComputedStyle(p.el).transform), dx = (p.at - .5) * p.el.offsetWidth, dy = -p.el.offsetHeight / 2;
      x = r.left + r.width / 2 + dx * m.a + dy * m.c; y = r.top + r.height / 2 + dx * m.b + dy * m.d;
    }
    x = Math.max(HALF + 4, Math.min(document.documentElement.clientWidth - HALF - 4, x));
    return { x: x + scrollX, y: y + scrollY };
  }
  const seen = s => s.y - scrollY > 150 && s.y - scrollY < innerHeight - 20;
  function options() {
    return PERCHES.flatMap(p => [...document.querySelectorAll(p.sel)].map(el => ({ ...p, el })))
      .filter(p => p.el.offsetWidth && (!p.topRow || p.el.offsetTop === p.el.parentNode.firstElementChild.offsetTop) && (!on || p.el !== on.el)).map(p => ({ ...p, s: spot(p) })).filter(p => seen(p.s));
  }
  const put = s => { bird.style.left = s.x - HALF + "px"; bird.style.top = s.y - FEET + "px"; };
  const hush = () => { bub.classList.remove("on"); };

  // Pop up from behind the edge she lands on, or duck back down behind it.
  async function pop(up) {
    if (calm) return;
    const hid = { transform: `translateY(${FEET + 4}px)` }, out = { transform: "none" };
    bird.classList.add("popping");
    await clip.firstElementChild.animate(up ? [hid, { transform: "translateY(-7px)", offset: .7 }, out] : [out, hid], { duration: up ? 460 : 220, easing: "ease-out" }).finished;
    if (up) bird.classList.remove("popping");
  }
  async function go(p) {
    busy = true; hush();
    try {
      const a = on && !bird.hidden && on.el.isConnected ? spot(on) : null, b = p.s;
      if (a && seen(a) && !calm && Math.hypot(b.x - a.x, b.y - a.y) < 620) {
        // hop over in an arc, flapping
        bird.classList.toggle("right", b.x > a.x); bird.classList.add("flap");
        const n = 14, dx = a.x - b.x, dy = a.y - b.y, lift = 46 + Math.abs(dx) * .12;
        put(b);
        await bird.animate(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return { transform: `translate(${dx * (1 - t)}px,${dy * (1 - t) - lift * 4 * t * (1 - t)}px)` }; }), { duration: 480 + Math.hypot(dx, dy) * .9 }).finished;
        bird.classList.remove("flap");
      } else {
        if (a && seen(a)) await pop(false);
        bird.classList.toggle("right", b.x - scrollX < innerWidth / 2); put(b); bird.hidden = false;
        await pop(true);
      }
      on = p;
    } finally { busy = false; next = Date.now() + 5000 + Math.random() * 4000; }
  }
  setInterval(() => {
    if (busy || document.hidden) return;
    if (!home()) { bird.hidden = true; on = null; hush(); return; }
    const lost = !on || !on.el.isConnected || !on.el.offsetWidth;
    const s = lost ? null : spot(on);
    if (s) put(s);                                  // stay put if the page shifts under her
    if (Date.now() < quiet || bird.matches(":hover,:focus-visible")) return;
    const away = lost || !seen(s);
    if (!away && (calm || Date.now() < next)) return;
    const o = options();
    if (o.length) go(o[Math.floor(Math.random() * o.length)]);
    else if (lost) bird.hidden = true;
  }, 300);
  bird.addEventListener("click", () => {
    if (busy) return;
    bub.textContent = LINES[line++ % LINES.length]; bub.classList.add("on"); bird.classList.add("flap");
    const x = bird.getBoundingClientRect().left + HALF, w = document.documentElement.clientWidth;
    bub.style.setProperty("--shift", (x < 115 ? 115 - x : x > w - 115 ? w - 115 - x : 0) + "px");
    quiet = Date.now() + 2600;
    clearTimeout(bird._t); bird._t = setTimeout(() => { hush(); bird.classList.remove("flap"); }, 2400);
  });
})();
