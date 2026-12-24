// Light or dark. Follows the system until the person picks one. The build puts
// this file inside the head of every page (see vite.config.js), so the button
// answers from the first paint and does not wait for the 3D code to arrive.
(() => {
  const root = document.documentElement, system = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem('ns-theme'); } catch { return null; } };
  const apply = v => { const dark = v === 'dark'; root.dataset.theme = v; document.querySelector('meta[name=theme-color]').content = dark ? '#121314' : '#fafafa'; document.getElementById('theme')?.setAttribute('aria-pressed', dark); };
  const follow = () => apply(saved() || (system.matches ? 'dark' : 'light'));
  // Taps pile up while a model is being built. One made before the last change
  // was on screen repeats the same wish, so it must not switch the theme back.
  let shown = 0;
  document.addEventListener('click', e => {
    if (!e.target.closest?.('#theme') || e.timeStamp < shown) return;
    const v = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('ns-theme', v); } catch { /* Private windows may refuse storage. */ }
    apply(v); shown = Infinity; const seen = () => { shown = performance.now(); }; requestAnimationFrame(() => setTimeout(seen)); setTimeout(seen, 1000);
  });
  system.addEventListener('change', () => { if (!saved()) follow(); });
  // Another tab, or a page kept in memory by the back button, may be behind.
  addEventListener('storage', e => { if (e.key === 'ns-theme') follow(); }); addEventListener('pageshow', e => { if (e.persisted && saved()) follow(); });
  document.addEventListener('readystatechange', () => apply(root.dataset.theme)); follow();
})();
