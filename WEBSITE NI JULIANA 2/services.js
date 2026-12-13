const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------- scroll progress + "on this page" highlight ---------- */
const spy = $$('.side [data-spy]');
function onScroll() {
  const h = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';

  let cur = 'overview';
  spy.forEach(a => {
    const el = document.getElementById(a.dataset.spy);
    if (el && el.getBoundingClientRect().top < innerHeight * 0.35) cur = a.dataset.spy;
  });
  if (h > 0 && scrollY >= h - 4) cur = spy[spy.length - 1].dataset.spy;
  spy.forEach(a => a.classList.toggle('on', a.dataset.spy === cur));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('show');
  io.unobserve(e.target);
}), { threshold: .1 });
$$('.rv').forEach(e => io.observe(e));
