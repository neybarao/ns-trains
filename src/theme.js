// Light or dark. Follows the system until the person picks one.
const button = document.getElementById('theme'), system = matchMedia('(prefers-color-scheme: dark)'), root = document.documentElement;
function theme(v) { root.dataset.theme = v; const dark = v === 'dark'; button.setAttribute('aria-pressed', dark); document.querySelector('meta[name=theme-color]').content = dark ? '#121314' : '#fafafa'; }
const saved = () => { try { return localStorage.getItem('ns-theme'); } catch { return null; } };
button.onclick = () => { const v = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('ns-theme', v); } catch { /* Private windows may refuse storage. */ } theme(v); };
system.addEventListener('change', () => { if (!saved()) theme(system.matches ? 'dark' : 'light'); }); theme(root.dataset.theme);
