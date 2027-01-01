/* Runs before all other code of the page: a slow or broken connection never leaves an empty page without a word.
   app.js sets data-open on <html> when the page stands. */
(() => {
  const d = document, view = d.getElementById("view"), open = () => d.documentElement.dataset.open;
  /* art: the drawings did not come. The words of Training may already stand, but no other page can open, so this is said in every case */
  const say = (line, more, button, art) => {
    if (!view || open() && !art) return; if (art) d.documentElement.dataset.broken = "1";
    /* a page from the last visit already stands, with its button: it stays, app.js says itself when the library does not answer */
    if (!art && window.UI && view.querySelector(".todayfoot .main,.todayfoot .quiet,.stats,.map")) return;
    const box = d.createElement("section"), p = d.createElement("p"), q = d.createElement("p"); box.className = "today plain first"; box.setAttribute("role", "status");
    p.className = "lead"; p.textContent = line; q.textContent = more; box.append(p, q);
    if (button) { const b = d.createElement("button"); b.type = "button"; b.className = "main red big"; b.textContent = "Load again"; b.onclick = () => location.reload(); box.append(b); }
    view.replaceChildren(box);
  };
  let broken = false;
  addEventListener("error", e => {
    const u = e.target && (e.target.src || e.target.href) || ""; if (broken || !/\.(js|css)(\?|$)/.test(u) || /fonts\.g|desktop\.js|sound\.js/.test(u)) return;
    broken = true; say("A part of the page did not arrive.", "Your progress is safe. Check the internet connection, then load the page again.", true, /(^|\/)art\.js/.test(u));
  }, true);
  /* art.js came, but it stopped */
  d.addEventListener("DOMContentLoaded", () => { if (broken || !window.UI || window.Art) return; broken = true; say("A part of the page did not arrive.", "Your progress is safe. Load the page again.", true, true); });
  setTimeout(() => { if (!broken && !window.UI) say("The page is still loading.", "The connection is slow. Wait a moment, or load the page again. Your progress is safe.", true); }, 12000);
  /* the code is here, but the page does not stand: later than the time limit of the database (10 seconds) */
  setTimeout(() => { if (!broken) say("The page does not open.", "Load it again. Your progress is safe.", true); }, 25000);
})();
