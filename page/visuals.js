/* Shared DOM helpers and every visual kind of an idea panel.
   Data becomes text nodes only, never markup. */
(() => {
  const list = v => Array.isArray(v) ? v : [];
  const txt = v => v == null ? "" : typeof v === "object" ? "" : String(v);
  const SVGNS = "http://www.w3.org/2000/svg";
  /* Easy reading (29.12.2026): a new row after every second sentence. The words stay the same, only a small gap comes between.
     "Mr." and "e.g." do not end a sentence. No cut while a quotation mark is open: a quoted prompt stays in one piece. A source mark like [1] belongs to the sentence before it. */
  const SHORT = /(?:^|[\s("'\u201c])(?:Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e|approx)\.$/;
  /* true: the place i lies between " and ", or between \u201c and \u201d. A mark without a partner does not count */
  const inQuote = (t, i) => { const a = t.slice(0, i), b = t.slice(i), n = (s, c) => s.split(c).length - 1; return n(a, '"') % 2 === 1 && b.includes('"') || n(a, "\u201c") > n(a, "\u201d") && b.includes("\u201d"); };
  function pairs(t) {
    const out = [], end = /[.!?\u2026]+["'\u201d\u2019)]*(?:\s*\[\d{1,2}\])*\s+(?=["'\u201c\u2018(]*[A-Z0-9])/g; let from = 0, first = 0, n = 0, m;
    t = txt(t);
    while ((m = end.exec(t))) { if (SHORT.test(t.slice(from, m.index + 1))) continue; const here = end.lastIndex;
      if (inQuote(t, here)) { n++; continue; }
      if (++n < 2) { first = here; continue; }
      /* a question stays in one row with its answer */
      if (/^\?/.test(m[0]) && first > from) { out.push(t.slice(from, first)); from = first; n = 1; first = here; }
      else { out.push(t.slice(from, here)); from = here; n = 0; first = from; }
    }
    out.push(t.slice(from)); return out;
  }
  const gap = () => { const g = document.createElement("span"); g.className = "gap"; return g; };
  const rows = t => pairs(t).flatMap((x, i) => i ? [gap(), x] : [x]);
  /* Speech boxes (30.12.2026): one sentence, one row. Two short ones share a row, never more than two. A short last one stands alone. */
  function say(t) {
    const one = [], end = /[.!?\u2026]+["'\u201d\u2019)]*(?:\s*\[\d{1,2}\])*\s+(?=["'\u201c\u2018(]*[A-Z0-9])/g; let from = 0, m;
    t = txt(t).trim();
    while ((m = end.exec(t))) { if (SHORT.test(t.slice(from, m.index + 1))) continue; one.push(t.slice(from, end.lastIndex)); from = end.lastIndex; }
    one.push(t.slice(from));
    const last = one.length > 2 && one[one.length - 1].length <= 14 ? one.pop() : null, out = [];
    for (let i = 0; i < one.length; i++) { const a = one[i], b = one[i + 1], both = b ? a.length + b.length : 0; if (b && (both <= 36 || Math.min(a.length, b.length) <= 12 && both <= 54)) { out.push(a + b); i++; } else out.push(a); }
    const line = (x, c) => { const e = document.createElement("span"); e.className = c; e.textContent = x; return e; };
    return out.map(x => line(x, "ln")).concat(last ? line(last, "ln punch") : []);
  }
  function fill(e, props, kids) {
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "class") e.setAttribute("class", v);
      else if (k === "value") e.value = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    if (e.localName === "p") kids = kids.flat(9).map(c => typeof c === "string" ? (/\bbubble\b/.test(e.className) ? say : rows)(c) : c);
    for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(txt(c)));
    return e;
  }
  const h = (tag, props, ...kids) => fill(document.createElement(tag), props, kids);
  const s = (tag, props, ...kids) => fill(document.createElementNS(SVGNS, tag), props, kids);
  /* Art.icon returns our own fixed svg string. Before art.js is here the place stays empty, iconsHere fills it */
  const noIcon = [], icon = name => { const b = document.createElement("span"); b.className = "ic"; if (window.Art) b.innerHTML = window.Art.icon(name); else noIcon.push([b, name]); return b; };
  const iconsHere = () => noIcon.splice(0).forEach(([b, name]) => { b.innerHTML = window.Art.icon(name); });
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const safeUrl = u => { try { const x = new URL(String(u)); return x.protocol === "https:" && !x.username && !x.password ? x.href : null; } catch (e) { return null; } };
  /* House rule: no em dash and no en dash, also in what the model writes */
  const tidy = t => txt(t).replace(/(\d)\s?[\u2013\u2014]\s?(?=\d)/g, "$1-").replace(/\s*[\u2013\u2014]\s*/g, ", ");
  window.UI = { h, s, icon, calm, list, txt, safeUrl, tidy, pairs, gap, rows, say, iconsHere };

  /* 3350 is written 3,350, as in the text beside it */
  const num = v => { const s = txt(v); return /^-?\d{4,}(\.\d+)?$/.test(s) ? Number(s).toLocaleString("en-US") : s; };
  let named = v => v; // turns a source id into its title
  const delay = i => `animation-delay:${i * 140}ms`;

  const flow = d => h("ol", { class: "v-flow", style: `--n:${list(d.steps).length}` }, list(d.steps).map((x, i) => h("li", { style: `--i:${i}` }, h("strong", {}, x.label), x.note && h("span", {}, x.note))));
  const compare = d => h("div", { class: "v-compare" }, [d.left, d.right].map((x, i) => h("section", { style: delay(i * 2) }, h("h3", {}, x && x.title), h("ul", {}, list(x && x.items).map(t => h("li", {}, t))))));
  function bars(d) {
    const rows = list(d.rows), of = /^of ([\d,]+)/.exec(txt(d.unit)), top = Math.max(1e-9, ...rows.map(r => Number(r.value) || 0));
    /* "17 of 40" fills 17/40 of the bar, and a percentage is out of 100. Other units compare with the longest row. */
    const max = Math.max(top, of ? Number(of[1].replace(/,/g, "")) : txt(d.unit).startsWith("%") ? 100 : 0);
    return h("div", { class: "v-bars" }, rows.map((r, i) => h("div", { class: "bar" }, h("span", {}, r.label), h("i", {}, h("b", { style: `width:${Math.max(0, Math.min(100, (Number(r.value) || 0) / max * 100))}%;${delay(i)}` })), h("em", {}, num(r.value), d.unit ? (txt(d.unit).startsWith("%") ? "" : " ") + d.unit : ""))), d.source && named(d.source) && h("p", { class: "fine" }, "Source: ", named(d.source)));
  }
  const layers = d => h("ol", { class: "v-layers" }, list(d.rows).map((r, i) => h("li", { style: delay(i) }, h("strong", {}, r.label), r.note && h("span", {}, r.note))));
  const terms = d => h("dl", { class: "v-terms" }, list(d.rows).map((r, i) => h("div", { style: delay(i) }, h("dt", {}, r.word), h("dd", {}, r.meaning))));

  /* A line over time: { unit, mark, rows: [{label, value, note}] }. mark = the row that stands out in red */
  function line(d) {
    const rows = list(d.rows), W = 520, H = 250, L = 14, R = 62, T0 = 44, B = 34, max = Math.max(1e-9, ...rows.map(r => Number(r.value) || 0)), u = txt(d.unit);
    const x = i => L + 14 + i * (W - L - R - 14) / Math.max(1, rows.length - 1), y = v => H - B - (Number(v) || 0) / max * (H - T0 - B), top = i => i === d.mark || i === 0 || i === rows.length - 1;
    const pic = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "v-line", role: "img", "aria-label": rows.map(r => `${txt(r.label)}: ${num(r.value)}${u}`).join(", ") },
      s("path", { class: "base", d: `M${L} ${H - B}H${W - 6}` }), s("path", { class: "way", pathLength: 1, d: rows.map((r, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(r.value).toFixed(1)).join("") }));
    const put = (cls, X, Y, t) => { const n = s("text", { class: cls, x: X.toFixed(1), y: Y.toFixed(1), "text-anchor": "middle" }); n.textContent = t; pic.append(n); };
    rows.forEach((r, i) => { const hot = i === d.mark ? " hot" : ""; pic.append(s("circle", { class: "dot" + hot, cx: x(i).toFixed(1), cy: y(r.value).toFixed(1), r: hot ? 6 : 4 })); put("when", x(i), H - 10, txt(r.label)); if (top(i)) put("num" + hot, x(i) + (i && i === rows.length - 1 ? 32 : 0), y(r.value) + (i && i === rows.length - 1 ? 5 : -14), num(r.value) + u); if (r.note) put("num" + hot, x(i), y(r.value) - 32, txt(r.note)); });
    return pic;
  }

  /* ---------- battle ----------
     A small honest simulation: both sides get the same tasks, the same work per task
     and the same walking speed. Only the order of work differs. Nothing is tuned to the winner. */
  const WORK = 2, SPEED = 150;
  const HOW = {
    swarm: "Everyone picks any task. Nobody asks who has it.",
    chain: "Each one does a part, then hands it on.",
    squads: "One leads and checks. No two do the same task."
  };
  const unitsOf = u => Math.max(1, Math.min(9, Math.round(Array.isArray(u) ? u.length : parseFloat(u)) || 5));
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  class Army {
    constructor(side, total) {
      this.total = total; this.checked = 0;
      this.order = HOW[side.order] ? side.order : "swarm";
      this.n = unitsOf(side.units); this.t = 0; this.wasted = 0; this.done = 0; this.over = false; this.rand = rng(7);
      const chain = this.order === "chain";
      this.tasks = Array.from({ length: total }, (_, i) => ({ i, done: false, x: chain ? 22 + (i % 2) * 24 : 214 + (i % 3) * 78, y: chain ? 52 + (i >> 1) * 24 : 34 + Math.floor(i / 3) * 54, stage: -1 }));
      this.agents = Array.from({ length: this.n }, (_, i) => {
        if (chain) return { x: 96 + i * (226 / Math.max(1, this.n - 1)), y: 118, job: null };
        if (this.order === "squads" && i === 0 && this.n > 1) return { x: 34, y: 116, lead: true, job: null };
        const k = this.order === "squads" ? i - 1 : i, rows = Math.min(5, this.order === "squads" ? this.n - 1 : this.n);
        return { x: 96 + Math.floor(k / 5) * 40, y: 112 + (k % 5 - (rows - 1) / 2) * 38, job: null, wait: this.order === "squads" ? .5 + k * .15 : k * .06 };
      });
      this.flashes = [];
      this.build();
    }
    build() {
      this.svg = s("svg", { viewBox: "0 0 400 226", "aria-hidden": "true" });
      this.links = s("g", { stroke: "#c8102e", "stroke-width": 2, "stroke-dasharray": "5 5" });
      this.svg.append(s("path", { d: "M8 224 H392", stroke: "#111", "stroke-width": 2.5 }), this.links);
      for (const t of this.tasks) {
        t.box = s("rect", { x: -11, y: -9, width: 22, height: 18, fill: "#fff", stroke: "#111", "stroke-width": 2 });
        t.mark = s("path", { d: "M-6 -3 H6 M-6 3 H3", stroke: "#111", "stroke-width": 2, fill: "none" });
        t.el = s("g", {}, t.box, t.mark); this.svg.append(t.el);
      }
      for (const a of this.agents) {
        a.arm = s("path", { d: "M8 2 L22 -10", stroke: "#111", "stroke-width": 3, "stroke-linecap": "round" });
        a.el = s("g", {}, a.lead && s("path", { d: "M-14 16 V-40 h20 l-5 7 5 7 h-20", fill: "#c8102e", stroke: "#111", "stroke-width": 2 }),
          a.arm, s("path", { d: "M-10 18 L-7 -2 H7 L10 18Z", fill: "#111" }), s("circle", { cy: -7, r: 6, fill: "#fff", stroke: "#111", "stroke-width": 2 }), s("path", { d: "M-14 -9 L0 -20 L14 -9Z", fill: a.lead ? "#c8102e" : "#111" }));
        this.svg.append(a.el);
      }
    }
    finish(t) { t.done = true; this.done++; }
    move(a, x, y, dt) { const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy), go = SPEED * dt; if (d <= go) { a.x = x; a.y = y; return true; } a.x += dx / d * go; a.y += dy / d * go; return false; }
    waste(a) { this.wasted++; this.flashes.push({ x: a.x, y: a.y - 26, t: 0 }); }
    step(dt) {
      if (this.over) return;
      this.t += dt;
      this.order === "chain" ? this.stepChain(dt) : this.stepField(dt);
      /* the lead looks at finished work, one piece at a time */
      const lead = this.agents.find(a => a.lead);
      if (lead) { if (!lead.look) { lead.look = this.tasks.find(t => t.done && !t.checked); lead.left = .35; } if (lead.look && (lead.left -= dt) <= 0) { lead.look.checked = true; lead.look = null; this.checked++; } }
      if (this.done >= this.total && (!lead || this.checked >= this.total)) this.over = true;
    }
    stepField(dt) {
      for (const a of this.agents) {
        if (a.lead) continue;
        a.busy = false;
        if (a.wait > 0) { a.wait -= dt; continue; }
        if (!a.job) {
          const free = this.tasks.filter(t => !t.done && (this.order === "swarm" || !t.owner));
          if (!free.length) continue;
          const t = this.order === "swarm" ? free[Math.floor(this.rand() * free.length)] : free[0];
          if (this.order === "squads") { t.owner = a; a.told = .7; }
          a.job = t; a.left = WORK; a.side = (this.rand() - .5) * 16;
        }
        if (a.told > 0) { a.told -= dt; continue; }
        if (!this.move(a, a.job.x - 27, a.job.y + 2 + a.side, dt)) { if (a.job.done && this.order === "swarm") a.job = null; continue; }
        a.busy = true; a.left -= dt;
        if (a.job.done) { this.waste(a); a.job = null; }
        else if (a.left <= 0) { this.finish(a.job); a.job = null; }
      }
    }
    stepChain(dt) {
      const part = WORK / this.n;
      for (let k = this.n - 1; k >= 0; k--) {
        const a = this.agents[k]; a.busy = false;
        if (!a.job) { const t = this.tasks.find(t => !t.done && !t.held && t.stage === k - 1); if (t) { a.job = t; t.held = true; a.left = part; } }
        if (!a.job) continue;
        if (!this.move(a.job, a.x, a.y - 34, dt)) continue;
        a.busy = true; a.left -= dt;
        if (a.left <= 0) { const t = a.job; t.stage = k; t.held = false; a.job = null; if (k === this.n - 1) { this.finish(t); t.x = 358 + (this.done - 1) % 2 * 25; t.y = 204 - (this.done - 1 >> 1) * 22; } }
      }
    }
    draw(dt) {
      for (const t of this.tasks) {
        t.el.setAttribute("transform", `translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})`);
        if (t.checked && !t.red) { t.red = true; t.box.setAttribute("stroke", "#c8102e"); t.box.setAttribute("stroke-width", 4); }
        if (t.done && !t.shown) { t.shown = true; t.box.setAttribute("fill", "#111"); t.mark.setAttribute("d", "M-6 0 L-1 5 L7 -5"); t.mark.setAttribute("stroke", "#fff"); }
      }
      for (const a of this.agents) {
        a.el.setAttribute("transform", `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);
        a.arm.setAttribute("transform", a.busy ? `rotate(${(Math.sin(this.t * 16) * 32).toFixed(0)} 8 2)` : "");
      }
      this.links.replaceChildren(...this.agents.filter(a => a.told > 0).map(a => s("path", { d: `M50 104 L${a.x.toFixed(0)} ${a.y.toFixed(0)}` })), ...this.agents.filter(a => a.look).map(a => s("path", { d: `M50 104 L${a.look.x} ${a.look.y}` })));
      this.flashes = this.flashes.filter(f => {
        if (!f.el) { f.el = s("path", { d: "M-7 -7 L7 7 M7 -7 L-7 7", stroke: "#c8102e", "stroke-width": 5, "stroke-linecap": "round" }); this.svg.append(f.el); }
        f.t += dt; f.el.setAttribute("transform", `translate(${f.x} ${f.y - f.t * 14})`); f.el.setAttribute("opacity", Math.max(0, 1 - f.t));
        if (f.t < 1) return true; f.el.remove(); return false;
      });
    }
  }

  function battle(d) {
    const sides = [d.left || {}, d.right || {}];
    const w = txt(d.winner).trim().toLowerCase();
    const win = w === "left" ? 0 : w === "right" ? 1 : sides.findIndex(x => w && txt(x.name).trim().toLowerCase() === w);
    const cols = sides.map(x => { const c = { field: h("div", { class: "field" }), done: h("b", {}), waste: h("b", {}), checked: h("b", {}), time: h("b", {}), seal: h("span", { class: "seal win", hidden: true }, "Wins") }; c.el = h("section", {}, h("h3", {}, x.name, c.seal), h("p", { class: "how" }, unitsOf(x.units) === 1 ? "One does it all, alone." : HOW[x.order] || HOW.swarm), c.field, h("div", { class: "score" }, h("p", {}, c.done, h("span", {}, "finished")), h("p", { class: "waste" }, c.waste, h("span", {}, "wasted")), h("p", {}, c.checked, h("span", {}, "checked")), h("p", { class: "time" }, c.time, h("span", {}, "seconds")))); return c; });
    const why = h("p", { class: "why", hidden: true, role: "status" }, d.why);
    const again = h("button", { class: "quiet", type: "button", onclick: start }, icon("replay"), "Fight again");
    const root = h("div", { class: "v-battle" }, h("div", { class: "sides" }, cols.map(c => c.el)), why, h("p", { class: "foot" }, h("span", { class: "fine" }, "Only a drawing of the idea. Nobody measured this."), again));
    let armies, raf = 0, last = 0, shown;
    const score = () => armies.forEach((a, i) => { cols[i].done.textContent = `${a.done}/${a.total}`; cols[i].checked.textContent = a.checked; cols[i].waste.textContent = a.wasted; cols[i].waste.parentNode.classList.toggle("some", a.wasted > 0); cols[i].time.textContent = a.t.toFixed(0); });
    const end = () => { if (shown) return; shown = true; why.hidden = false; if (win >= 0) { cols[win].seal.hidden = false; cols[win].el.classList.add("won"); } };
    function frame(now) {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      armies.forEach(a => { a.step(dt); a.draw(dt); }); score();
      if (armies.every(a => a.over && !a.flashes.length)) end(); else raf = requestAnimationFrame(frame);
    }
    function start() {
      cancelAnimationFrame(raf); shown = false; why.hidden = true;
      const total = Math.max(4, Math.min(12, Math.max(...sides.map(x => unitsOf(x.units))) * 2)); armies = sides.map(x => new Army(x, total));
      cols.forEach((c, i) => { c.seal.hidden = true; c.el.classList.remove("won"); c.field.replaceChildren(armies[i].svg); });
      if (calm()) { armies.forEach(a => { for (let i = 0; i < 4000 && !a.over; i++) a.step(.03); a.flashes = []; a.draw(0); }); score(); end(); return; }
      score(); last = performance.now(); raf = requestAnimationFrame(frame);
    }
    start();
    return { el: root, destroy() { cancelAnimationFrame(raf); } };
  }

  const KINDS = { flow, compare, bars, line, layers, terms, battle };
  window.Visuals = {
    render(el, v, name) {
      named = x => name ? name(x) : txt(x);
      const fn = v && Object.hasOwn(KINDS, v.kind) && KINDS[v.kind];
      if (!fn) return { destroy() {} };
      const out = fn(v.data && typeof v.data === "object" ? v.data : {});
      el.append(out.el || out);
      return { destroy() { out.destroy && out.destroy(); } };
    }
  };
})();
