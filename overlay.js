// tung.jpg DVD-screensaver overlay.
//
// HOSTED. The slot side is `payloads\09-loader-overlay.js`, a one-line import() of this file.
// Push this to https://github.com/th1nhhdk/test on `master`; jsdelivr serves it back.
//
// SPEED IS PIXELS PER SECOND, via delta time — not pixels per animation frame. A per-frame step
// silently scales with the display: 4px/frame is 240 px/s at 60 Hz but 576 px/s at 144 Hz, which is
// why it looked like it was flying past. Tune SPEED; the frame rate is not a speed dial.
(() => {
  // The injector fires more than once per frame, so without this each firing stacks another overlay
  // on top of the last and they all animate independently.
  if (window.__tungOverlay) return;
  window.__tungOverlay = true;

  // One overlay, in the top frame. A sub-frame would confine it to its own box.
  if (window.top !== window) return;

  const IMAGE = 'https://cdn.jsdelivr.net/gh/th1nhhdk/test@master/tung.jpg';
  const SIZE = 220; // overlay width in px
  const SPEED = 90; // px per second; ~21 s to cross a 1920-wide screen

  fetch(IMAGE)
    .then((response) => response.blob())
    .then((blob) => {
      const el = document.createElement('img');
      el.src = URL.createObjectURL(blob);
      el.style.cssText =
        'position:fixed;left:0;top:0;width:' +
        SIZE +
        'px;z-index:2147483647;pointer-events:none';
      // The root element, not body: it always covers the viewport.
      document.documentElement.appendChild(el);

      const clamp = (value, hi) => (value < 0 ? 0 : value > hi ? hi : value);
      const spanX = () => innerWidth - SIZE;
      const spanY = () => innerHeight - SIZE;

      let x = 40;
      let y = 40;
      let dx = 1;
      let dy = 1;
      let last = performance.now();

      const step = (now) => {
        // Clamp a long gap — a hidden or throttled tab — so it does not teleport on return.
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;

        x += dx * SPEED * dt;
        y += dy * SPEED * dt;

        if (x <= 0 || x >= spanX()) {
          dx = -dx;
          x = clamp(x, spanX());
        }
        if (y <= 0 || y >= spanY()) {
          dy = -dy;
          y = clamp(y, spanY());
        }

        el.style.translate = x + 'px ' + y + 'px';
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);

      // Lands in %TEMP%\rseb-cef-engine.log, so a run can be judged from the log alone.
      console.log('OVERLAY running: ' + SIZE + 'px at ' + SPEED + 'px/s from ' + IMAGE);
    })
    .catch((error) => console.log('OVERLAY failed: ' + error));
})();
