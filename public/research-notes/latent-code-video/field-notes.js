const range = document.getElementById('frame-scrubber');
const play = document.getElementById('play');
let timer;
function setFrame(value) {
  const frame = Number(value);
  range.value = frame;
  document.getElementById('frame-readout').textContent = `Frame ${frame} · ${frame < 9 ? 'observed' : frame === 9 ? 'first forecast' : 'forecast'}`;
  document.querySelectorAll('.sprite').forEach(el => {
    el.style.backgroundPosition = `${frame % 5 * 25}% ${Math.floor(frame / 5) * 25}%`;
    el.setAttribute('aria-label', `${el.dataset.label}, frame ${frame}`);
  });
  document.querySelectorAll('[data-frame]').forEach(el => el.setAttribute('aria-pressed', String(Number(el.dataset.frame) === frame)));
}
document.querySelectorAll('.sprite').forEach(el => {
  el.dataset.label = el.getAttribute('aria-label');
  el.style.backgroundImage = `url('viewer/index_assets/${el.dataset.sprite}.jpg')`;
});
const pause = () => { clearInterval(timer); timer = null; play.textContent = 'Play slowly'; play.setAttribute('aria-pressed', 'false'); };
range.addEventListener('input', () => { pause(); setFrame(range.value); });
document.querySelectorAll('[data-frame]').forEach(el => el.addEventListener('click', () => { pause(); setFrame(el.dataset.frame); }));
play.addEventListener('click', () => {
  if (timer) return pause();
  play.textContent = 'Pause'; play.setAttribute('aria-pressed', 'true');
  timer = setInterval(() => setFrame((Number(range.value) + 1) % 25), 160);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
setFrame(9);
document.querySelectorAll('[data-toggle]').forEach(button => button.addEventListener('click', () => {
  const drawer = document.getElementById(button.dataset.toggle);
  const open = drawer.classList.toggle('open');
  button.setAttribute('aria-expanded', String(open)); button.textContent = open ? 'Hide video player' : 'View forecast MP4';
  if (!open) drawer.querySelector('video').pause();
}));
const lb = document.getElementById('lightbox');
const lbImage = document.getElementById('lightbox-img');
const close = document.getElementById('lightbox-close');
let previousFocus;
const closeLightbox = () => { lb.classList.remove('open'); lb.hidden = true; document.body.style.overflow = ''; previousFocus?.focus(); };
document.querySelectorAll('figure.plate > img').forEach(img => {
  img.tabIndex = 0; img.setAttribute('role', 'button');
  const open = () => { previousFocus = img; lbImage.src = img.src; lbImage.alt = img.alt; lb.hidden = false; lb.classList.add('open'); document.body.style.overflow = 'hidden'; close.focus(); };
  img.addEventListener('click', open);
  img.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
});
close.addEventListener('click', closeLightbox);
lb.addEventListener('click', event => { if (event.target === lb) closeLightbox(); });
document.addEventListener('keydown', event => { if (!lb.hidden && event.key === 'Escape') closeLightbox(); if (!lb.hidden && event.key === 'Tab') { event.preventDefault(); close.focus(); } });
const chapters = [...document.querySelectorAll('.chapter')];
function updateChapter() {
  document.body.classList.toggle('cover-active', document.querySelector('.hero').getBoundingClientRect().bottom > innerHeight * .5);
  const current = [...chapters].reverse().find(el => el.getBoundingClientRect().top <= innerHeight * .38) || chapters[0];
  document.querySelectorAll('.chapter-rail a, .mobile-chapters a').forEach(link => { const active = link.hash === `#${current.id}`; link.classList.toggle('active', active); if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
}
addEventListener('scroll', updateChapter, { passive: true }); updateChapter();
