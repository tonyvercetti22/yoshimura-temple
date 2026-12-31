/* The button "Ask Mr. Yoshi" is his face: the front portrait, drawn by the same code as the scenes.
   He blinks, looks aside now and then, and falls asleep after 45 seconds without mouse, touch or key. Any move wakes him.
   window.TempleFace(button, label): call it as often as you like. It returns false when the drawing code is missing. */
(() => {
  "use strict";
  const SLEEP = 45000, DOZE = 2600, FRAME = 1000 / 30;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const between = (a, b) => a + Math.random() * (b - a);
  let me = null, moved = performance.now();
  const wake = () => { moved = performance.now(); };
  for (const e of ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "touchmove"]) addEventListener(e, wake, { passive: true, capture: true });

  function build(button) {
    const T = window.Theodor, skin = window.CleanSkin, cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true");
    const pic = document.createElement("span"); pic.className = "yoshi"; pic.append(cv); button.replaceChildren(pic);
    const S = new T.Stage(cv, skin, { width: 500, height: 500, reduced: still(), bubbles: false });
    const a = S.actor({ id: "theodor", kind: "theodor", heading: -90, mood: "calm", carry: "sleeves" });
    for (let i = 0; i < 60; i++) S.step(1 / 60);
    a.face.blink = 0; S.cam.cut({ x: a.j.head.x, y: a.j.head.y - 2.5, zoom: 15.5, eh: 165 });
    const o = { button, pic, S, a, age: window.HEROG, state: "", glance: performance.now() + between(5000, 9000), back: 0, sig: "", last: 0, shown: false };
    const paint = () => { S.resize(); S.draw(); };
    const ro = new ResizeObserver(() => { if (cv.clientWidth) paint(); }); ro.observe(cv);
    const io = new IntersectionObserver(e => { o.shown = e[e.length - 1].isIntersecting; }); io.observe(button);
    const set = (s, mood, pose) => { if (o.state === s) return; o.state = s; button.dataset.face = s; a.face.set(mood); a.face.look(0, 0); o.back = 0; a.pose(pose, s === "awake" ? .5 : 1.8); };
    const frame = t => {
      o.raf = requestAnimationFrame(frame); if (t - o.last < FRAME - 2) return; const dt = Math.min(.05, (t - o.last) / 1000); o.last = t; if (!o.shown) return;
      const quiet = performance.now() - moved;
      if (quiet > SLEEP + DOZE) set("asleep", "asleep", { nod: 13 });
      else if (quiet > SLEEP) set("sleepy", "tired", { nod: 6 });
      else {
        if (o.state && o.state !== "awake") o.glance = t + between(4000, 7000);
        set("awake", "calm", null);
        if (o.back && t > o.back) { a.face.look(0, 0); o.back = 0; o.glance = t + between(9000, 18000); }
        else if (!o.back && t > o.glance) { a.face.look((Math.random() < .7 ? 1 : -1) * between(.6, .9), 0); o.back = t + between(900, 1800); }
      }
      S.step(dt);
      /* no new drawing when nothing moved that the eye can see */
      const f = a.face.read(), h = a.j.head, sig = [f.lid * 25, f.gx * 14, f.gy * 14, f.brow * 14, f.curve * 14, f.open * 14, h.x * 5, h.y * 5].map(Math.round).join();
      if (sig !== o.sig) { o.sig = sig; S.draw(); }
    };
    o.end = () => { cancelAnimationFrame(o.raf); ro.disconnect(); io.disconnect(); };
    if (still()) { button.dataset.face = "awake"; paint(); } else o.raf = requestAnimationFrame(frame);
    return o;
  }

  window.TempleFace = (button, label) => {
    if (!window.Theodor || !window.CleanSkin) return false;
    try {
      /* he grows old with the lessons: draw him new when a lesson is done */
      if (!me || me.button !== button || !button.contains(me.pic) || me.age !== window.HEROG) { if (me) me.end(); me = build(button); }
      button.classList.add("face"); button.setAttribute("aria-label", label); button.dataset.say = label; return true;
    } catch (e) { console.error(e); if (me) me.end(); me = null; return false; }
  };
  window.TempleFace.off = button => { if (me) me.end(); me = null; button.classList.remove("face"); button.removeAttribute("aria-label"); delete button.dataset.say; delete button.dataset.face; };
})();
