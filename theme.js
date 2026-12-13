/* theme.js - light/dark theme. Load in <head> so the page never flashes the wrong theme. */
(() => {
const KEY = 'site-theme', root = document.documentElement;

function apply(theme) {
  root.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'light' ? '#faf7ff' : '#0b0714';
  const sw = document.getElementById('themeSwitch');
  if (sw) sw.setAttribute('aria-checked', theme === 'dark');
}

function saved() {
  try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'; }
  catch (e) { return 'dark'; }
}

apply(saved());
document.addEventListener('DOMContentLoaded', () => apply(root.dataset.theme));

document.addEventListener('click', e => {
  if (!e.target.closest('#themeSwitch')) return;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  apply(next);
  try { localStorage.setItem(KEY, next); } catch (err) {}
});

/* keep other open tabs and back/forward pages in step */
addEventListener('storage', e => { if (e.key === KEY) apply(saved()); });
addEventListener('pageshow', e => { if (e.persisted) apply(saved()); });
})();
