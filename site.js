// The links also work as direct downloads when scripting is disabled.
const citations = {
  "chi-2026": "@inproceedings{khawaja2026see,\n  author    = {Yahya Khawaja and\n               Shirin Rehman and\n               Alexander Ponticello and\n               Divyanshu Bhardwaj and\n               Katharina Krombholz and\n               Muhammad Hamad Alizai and\n               Naveed Anwar Bhatti},\n  title     = {{See Me If You Can: A Multi-Layer Protocol for Bystander Privacy with Consent-Based Restoration}},\n  booktitle = {Proceedings of the 2026 {CHI} Conference on Human Factors in Computing Systems},\n  publisher = {Association for Computing Machinery},\n  year      = {2026},\n  location  = {Barcelona, Spain},\n  series    = {CHI '26},\n  articleno = {1331},\n  numpages  = {19},\n  pages     = {1--19},\n  doi       = {10.1145/3772318.3790394},\n  url       = {https://doi.org/10.1145/3772318.3790394}\n}",
  "percom-2026": "@inproceedings{khawaja2026sitara,\n  author    = {Yahya Khawaja and\n               Eman Nabeel and\n               Sana Humayun and\n               Eruj Javed and\n               Katharina Krombholz and\n               Muhammad Hamad Alizai and\n               Naveed Anwar Bhatti},\n  title     = {{Now You See Me, Now You Don't: Consent-Driven Privacy for Smart Glasses}},\n  booktitle = {2026 {IEEE} International Conference on Pervasive Computing and Communications ({PerCom})},\n  publisher = {IEEE},\n  year      = {2026},\n  location  = {Pisa, Italy},\n  pages     = {1--10},\n  doi       = {10.1109/PerCom67906.2026.11524563},\n  url       = {https://doi.org/10.1109/PerCom67906.2026.11524563}\n}",
  "artifact-2026": "@inproceedings{khawaja2026sitaraArtifact,\n  author    = {Yahya Khawaja and\n               Eman Nabeel and\n               Sana Humayun and\n               Eruj Javed and\n               Katharina Krombholz and\n               Muhammad Hamad Alizai and\n               Naveed Anwar Bhatti},\n  title     = {{Artifact: Now You See Me, Now You Don't: Consent-Driven Privacy for Smart Glasses}},\n  booktitle = {2026 {IEEE} International Conference on Pervasive Computing and Communications Workshops and other Affiliated Events ({PerCom} Workshops)},\n  publisher = {IEEE},\n  year      = {2026},\n  location  = {Pisa, Italy},\n  pages     = {1--2},\n  doi       = {10.1109/PerComWorkshops68308.2026.11585437},\n  url       = {https://doi.org/10.1109/PerComWorkshops68308.2026.11585437}\n}"
};

const root = document.documentElement;
const theme = document.querySelector('#theme');
const preference = matchMedia('(prefers-color-scheme: dark)');
function syncTheme() {
  const mode = root.dataset.theme || (preference.matches ? 'dark' : 'light');
  theme.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  theme.title = theme.getAttribute('aria-label');
}
theme.hidden = false;
syncTheme();
theme.addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : preference.matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('yk-theme', root.dataset.theme); } catch {}
  syncTheme();
});
preference.addEventListener?.('change', syncTheme);

const nav = document.querySelector('nav');
const menu = document.querySelector('#menu');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
const mobile = matchMedia('(max-width: 42rem)');
const masthead = document.querySelector('.masthead');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
root.classList.add('js');
menu.hidden = false;
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open) links[0].focus({preventScroll:true});
});
mobile.addEventListener?.('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!masthead.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
function updateCurrentSection() {
  const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= masthead.offsetHeight + 54) active = i;
  });
  if (atBottom) {
    // The last two anchors can reach the same scroll position on tall screens.
    const target = sections.findIndex(section => '#' + section.id === location.hash);
    active = target >= 0 && sections[target].getBoundingClientRect().top >= masthead.offsetHeight - 2
      ? target : sections.length - 1;
  }
  links.forEach((link, i) => {
    if (active === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
let scheduled = false;
function queueUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => { updateCurrentSection(); scheduled = false; });
}
window.addEventListener('scroll', queueUpdate, {passive:true});
window.addEventListener('resize', queueUpdate);
window.addEventListener('load', queueUpdate);
window.addEventListener('hashchange', queueUpdate);
queueUpdate();
document.getElementById('year').textContent = new Date().getFullYear();

const dialog = document.querySelector('#citation');
const result = dialog.querySelector('code');
const copy = dialog.querySelector('#copy');
const copyLabel = copy.querySelector('span');
const download = dialog.querySelector('#download');
let reset;
if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('[data-cite]').forEach(link => {
    link.removeAttribute('download');
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-label','BibTeX for ' + link.dataset.name);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const entry = citations[link.dataset.cite];
      if (!entry) return;
      event.preventDefault();
      clearTimeout(reset);
      result.textContent = entry;
      copyLabel.textContent = 'Copy BibTeX';
      download.href = link.href;
      download.download = link.dataset.cite + '.bib';
      dialog.querySelector('h2').textContent = 'BibTeX · ' + link.dataset.name;
      dialog.showModal();
      dialog.querySelector('pre').scrollTop = 0;
    });
  });
}
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
copy.addEventListener('click', async () => {
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(result.textContent);
    copyLabel.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(result);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyLabel.textContent = 'Text selected';
  }
  reset = setTimeout(() => { copyLabel.textContent = 'Copy BibTeX'; }, 2400);
});

// Use the same country selection for the map and its keyboard-accessible key.
function initTravelMap(atlas) {
  const map = atlas.querySelector('.world');
  const box = map.viewBox.baseVal;
  const tip = atlas.querySelector('.map-tip');
  const shapes = new Map([...map.querySelectorAll('.visited')].map(el => [el.dataset.place, el]));
  const keys = [...atlas.querySelectorAll('button[data-place]')];
  let selected = null;
  let keyboard = null;

  function show(place) {
    for (const [id, shape] of shapes) shape.classList.toggle('is-current', id === place);
    for (const key of keys) {
      key.classList.toggle('is-current', key.dataset.place === place);
      key.setAttribute('aria-pressed', String(key.dataset.place === selected));
    }
    const shape = shapes.get(place);
    tip.hidden = !shape;
    if (!shape) return;
    const [x, y] = shape.dataset.anchor.split(',').map(Number);
    tip.style.left = (100 * x / box.width) + '%';
    tip.style.top = (100 * y / box.height) + '%';
    tip.textContent = shape.dataset.name;
  }

  for (const shape of shapes.values()) {
    // The title provides a native hover label if scripting is turned off.
    const title = shape.querySelector('title');
    shape.dataset.name = title.textContent;
    title.remove();
  }
  for (const key of keys) {
    key.disabled = false;
    key.setAttribute('aria-pressed', 'false');
    key.addEventListener('focus', () => {
      if (key.matches(':focus-visible')) {
        keyboard = key.dataset.place;
        show(keyboard);
      }
    });
    key.addEventListener('blur', () => {
      keyboard = null;
      show(selected);
    });
  }
  for (const target of atlas.querySelectorAll('[data-place]')) {
    const place = target.dataset.place;
    target.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') show(place);
    });
    target.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch') show(keyboard || selected);
    });
    target.addEventListener('click', () => {
      selected = selected === place ? null : place;
      show(selected);
    });
  }
  function clearMap() {
    selected = null;
    keyboard = null;
    show(null);
  }
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest?.('[data-place]')) clearMap();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') clearMap();
  });
}
initTravelMap(document.querySelector('.atlas'));
