/* The Mac app. In its own window: temple icon and a good size. Elsewhere: a button that installs or opens the app.
   Asks for no permission (no files, no commands). */
(async () => {
  const d = window.claude && window.claude.use ? await window.claude.use("desktop").catch(() => null) : null;
  if (!d) return;
  if (d.app && d.app.dock) {
    document.dispatchEvent(new Event("mac-app"));
    try {
      const svg = await (await fetch("logo.svg")).text(), img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg width="512" height="512" '));
      await img.decode();
      const c = document.createElement("canvas"); c.width = c.height = 512;
      c.getContext("2d").drawImage(img, 50, 50, 412, 412);
      await d.app.dock.setIcon(c.toDataURL("image/png"));
    } catch (e) { console.warn("icon", e); }
    /* always the same options: other options would reload the page */
    if (d.window) d.window.setOptions({ width: 1360, height: 880, minWidth: 760, minHeight: 600 }).catch(e => console.warn("window", e));
    return;
  }
  /* only the Claude app on this computer can install or open it: its window counts as the app too, and gets the size of the app */
  const at = d.install ? await d.install.state().catch(() => "unavailable") : "unavailable";
  document.dispatchEvent(new Event(at === "unavailable" ? "no-mac-app" : "mac-app"));
  const b = document.getElementById("inst"); if (!b || !d.install) return;
  const show = s => {
    if (s === "opened" || s === "cancelled") return;
    b.hidden = !(s === "available" || s === "installed" && d.install.open);
    b.textContent = s === "installed" ? "Open the Mac app" : "Install as Mac app";
    b.dataset.s = s;
  };
  b.addEventListener("click", () => d.install[b.dataset.s === "installed" ? "open" : "request"]().then(show, e => console.warn("install", e)));
  show(at);
})();
