/* Page logic: builds every section from content.js and runs the animations.
   You do not need to edit this file to update your content. */
{
const D = window.SITE;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug = s => String(s).trim().replace(/\s+/g, '-');
const splitCats = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);

/* ================= SMALL ICONS ================= */
const ICON = {
  work: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
  lab: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9"/>',
  tool: '<path d="M14.5 6.5a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.1-5.1a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.5-.6-.6-2.5z"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="M9 13.5 7.5 21l4.5-2.5 4.5 2.5-1.5-7.5"/>',
  route: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h6a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h6"/>',
  drone: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 8l8 8M16 8l-8 8"/>',
  leg: '<path d="M10 3v7l-1 4 1 6h6M10 10h3M9.5 14h2"/><circle cx="10" cy="10" r="1.5"/>',
  arm: '<path d="M4 20h8M8 20v-4l5-6 4 2M17 12l2-3M17 12l2 2"/><circle cx="8" cy="16" r="1.5"/><circle cx="13" cy="10" r="1.5"/>'
};
const svg = (k, col) => `<svg viewBox="0 0 24 24" fill="none" stroke="${col || '#ffffff'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k] || ICON.tool}</svg>`;

/* ================= ABOUT ================= */
const P = D.profile;
const nm = P.name.trim().split(/\s+/), sur = nm.pop();
$('#pName').textContent = nm.join(' '); $('#pSur').innerHTML = `<text x="-5" y="98" textLength="308" lengthAdjust="spacingAndGlyphs">${esc(sur.toUpperCase())}</text>`; $('#me').setAttribute('aria-label', P.name + ', back to top');
/* the portrait, the surname and the ring sit at different depths and shift a little with the pointer */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('pointermove', e => { const m = $('#me'); m.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); m.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3)); }, { passive: true }); $('#pRole').textContent = P.roleLine;
$('#pHead').innerHTML = (P.highlight || []).reduce((t, w, i) => t.replace(esc(w), `<span class="hl" style="--i:${i}">${esc(w)}</span>`), esc(P.headline)); $('#pIntro').textContent = P.intro;
$('#pEdu').textContent = P.education; $('#pCap').textContent = P.diagramCaption;
$('#mosaic').innerHTML = (P.heroTiles || []).map((t, i) => `<a class="tile" href="#projects" aria-label="${esc(t.title)}: see projects"><img src="${esc(t.image)}" alt=""${t.fit ? ` style="object-fit:${esc(t.fit)};background:#fff"` : ''}><canvas data-w="${esc(t.widget)}" aria-hidden="true"></canvas><i></i><span><b>${esc(t.title)}</b>${esc(t.text)}</span></a>`).join('');
$('#pCta').innerHTML = `<a class="p" href="#publications">See research</a><a class="s" href="#projects">Projects</a>` + P.links.map(l => `<a class="s" href="${esc(l.url)}">${esc(l.label)}</a>`).join('');
if (P.greeting) $('#hi').innerHTML = [...P.greeting].map((ch, i) => `<i style="--n:${i}">${esc(ch)}</i>`).join(''); else $('#hi').remove();
const avImg = $('#avImg'); avImg.alt = 'Photo of ' + P.name;
avImg.addEventListener('error', () => avImg.remove());
avImg.addEventListener('load', () => {
  /* white edge traced live from the cut-out's own transparency, with a light running round it */
  const k = Math.min(1, 380 / avImg.naturalHeight), pad = 14, w = Math.round(avImg.naturalWidth * k), h = Math.round(avImg.naturalHeight * k), cv = $('#avEdge'), W0 = cv.width = w + 2 * pad, H0 = cv.height = h + pad, c = cv.getContext('2d'); if (!c) return;
  const layer = () => { const o = document.createElement('canvas'); o.width = W0; o.height = H0; return [o, o.getContext('2d')]; };
  const [src, sg] = layer(); sg.imageSmoothingQuality = 'high'; sg.drawImage(avImg, pad, pad, w, h);
  const grow = (r, col) => { const [o, g] = layer(); for (let i = 0; i < 28; i++) g.drawImage(src, Math.cos(i / 14 * Math.PI) * r, Math.sin(i / 14 * Math.PI) * r); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W0, H0); return o; };
  const edge = grow(7.5, '#ffffff'), [still, st] = layer(), [ring, rg] = layer(), [lit, l] = layer();
  st.drawImage(grow(12.5, '#5a0b18'), 0, 0); st.drawImage(edge, 0, 0); st.drawImage(src, 0, 0);
  rg.drawImage(edge, 0, 0); rg.globalCompositeOperation = 'destination-out'; rg.drawImage(src, 0, 0);
  const paint = a => { c.clearRect(0, 0, W0, H0); c.drawImage(still, 0, 0); if (a == null || !l.createConicGradient) return;
    const g = l.createConicGradient(a, W0 / 2, H0 * .55); g.addColorStop(0, 'rgba(213,23,58,0)'); g.addColorStop(.13, 'rgba(213,23,58,.95)'); g.addColorStop(.17, 'rgba(255,150,165,1)'); g.addColorStop(.19, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(213,23,58,0)');
    l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W0, H0); l.drawImage(ring, 0, 0); l.globalCompositeOperation = 'source-in'; l.fillStyle = g; l.fillRect(0, 0, W0, H0); c.drawImage(lit, 0, 0); };
  paint(null); $('#me').classList.add('edged'); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let vis = true, last = 0; new IntersectionObserver(e => vis = e[e.length - 1].isIntersecting).observe(cv);
  const run = t => { requestAnimationFrame(run); if (!vis || t - last < 40) return; last = t; paint(t / 1000 * 1.3 % (2 * Math.PI)); }; requestAnimationFrame(run);
}, { once: true });
avImg.src = P.photo;

$('#hContact').innerHTML = `<span class="em"><a href="mailto:${esc(P.email)}">${esc(P.email)}</a><button id="cpy">Copy</button></span>` + P.links.map(l => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join('') + `<a href="#cv" data-cv="0">CV</a><span>${esc(P.location)}</span>`;
$('#cpy').addEventListener('click', async e => { try { await navigator.clipboard.writeText(P.email); e.target.textContent = 'Copied'; } catch (_) { e.target.textContent = 'Select and copy'; } setTimeout(() => e.target.textContent = 'Copy', 1800); });
/* at a glance: counted from the content, never typed by hand */
const cnt = st => D.publications.filter(p => p.status === st).length;
$('#glance').innerHTML = [
  [cnt('Published') + cnt('Accepted'), 'published or accepted papers', '#publications'],
  [cnt('Under review'), cnt('Under review') === 1 ? 'manuscript under review' : 'manuscripts under review', '#publications'],
  [cnt('Submitted'), cnt('Submitted') === 1 ? 'review submitted to a journal' : 'manuscripts submitted', '#publications'],
  [cnt('In preparation'), 'in preparation', '#publications'],
  [D.projects.filter(p => p.current).length, 'studies in progress', '#current'],
  [D.projects.filter(p => !p.current).length, 'research and industry projects', '#projects'],
  [D.certifications.length, 'certifications', '#certifications']
].filter(g => g[0]).map(g => `<a href="${g[2]}"><b>${g[0]}</b><span>${g[1]}</span></a>`).join('');

/* ================= NEWS ================= */
$('#newsList').innerHTML = D.news.map(n => `<div class="item rv"><span class="st date">${esc(n.date)}</span><div><p style="color:var(--ink)">${esc(n.text)}${n.link ? ` <a href="${esc(n.link)}">Link</a>` : ''}</p></div></div>`).join('');

/* ================= RESEARCH ================= */
const TICON = ['route', 'drone', 'leg', 'arm', 'tool', 'lab'];
$('#resSum').textContent = D.research.summary;
$('#resAreas').innerHTML = D.research.areas.map(a => `<span>${esc(a)}</span>`).join('');
$('#themeGrid').innerHTML = D.research.themes.map((t, i) => `<div class="theme rv"><div class="ti">${svg(t.icon || TICON[i % TICON.length])}<span class="n">${String(i + 1).padStart(2, '0')}</span></div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p><small>${esc(t.tools)}</small></div>`).join('');

/* ================= IMAGE VIEWER ================= */
const LB = { list: [], i: 0 }, lb = $('#lb');
const lbShow = () => { const g = LB.list[LB.i]; $('#lbImg').src = g.src; $('#lbImg').alt = g.caption || ''; $('#lbCap').textContent = g.caption || ''; $('#lbP').hidden = $('#lbN').hidden = LB.list.length < 2; };
const openLB = (list, i) => { if (!list || !list.length) return; LB.list = list; LB.i = i; lbShow(); lb.classList.add('on'); $('#lbX').focus(); };
const closeLB = () => { lb.classList.remove('on'); $('#lbImg').removeAttribute('src'); };
$('#lbX').addEventListener('click', closeLB);
$('#lbP').addEventListener('click', () => { LB.i = (LB.i - 1 + LB.list.length) % LB.list.length; lbShow(); });
$('#lbN').addEventListener('click', () => { LB.i = (LB.i + 1) % LB.list.length; lbShow(); });
lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowLeft') $('#lbP').click(); if (e.key === 'ArrowRight') $('#lbN').click(); });
const GALS = {};
$('#cvPages').innerHTML = D.cv.pages.map((p, i) => `<button data-cv="${i}" aria-label="Open CV page ${i + 1}"><img src="${esc(p)}" alt="CV page ${i + 1}" loading="lazy"></button>`).join('');
$('#cvNote').textContent = D.cv.note; $('#cvGet').href = $('#cvDl').href = D.cv.file;
/* the CV opens as one scrolling sheet: page 1 in front, then scroll on to the next page */
const cvb = $('#cvBox'), cvs = $('#cvScroll'); let cvFrom = null;
cvs.innerHTML = D.cv.pages.map((p, i) => `<img src="${esc(p)}" alt="CV page ${i + 1}" loading="lazy">`).join('');
const cvAt = () => { const im = [...cvs.children], mid = cvs.scrollTop + cvs.clientHeight * .45; let k = 0; im.forEach((x, i) => { if (x.offsetTop <= mid) k = i; }); $('#cvPg').textContent = `Page ${k + 1} of ${im.length}`; };
const openCV = (i, from) => { cvFrom = from; cvb.classList.add('on'); document.documentElement.classList.add('lock'); cvs.scrollTop = i ? cvs.children[i].offsetTop - 14 : 0; cvAt(); cvs.focus({ preventScroll: true }); };
const closeCV = () => { cvb.classList.remove('on'); document.documentElement.classList.remove('lock'); if (cvFrom) cvFrom.focus({ preventScroll: true }); };
cvs.addEventListener('scroll', cvAt, { passive: true }); $('#cvX').addEventListener('click', closeCV);
cvb.addEventListener('click', e => { if (e.target === cvb || e.target === cvs) closeCV(); });
addEventListener('keydown', e => { if (!cvb.classList.contains('on')) return; if (e.key === 'Escape') closeCV(); if (e.key === 'Tab') { const f = [$('#cvDl'), $('#cvX'), cvs], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? 2 : 1)) % 3].focus(); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-cv]'); if (b) { e.preventDefault(); openCV(+b.dataset.cv, b); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) openLB(GALS[b.dataset.g], +b.dataset.i); });

/* ================= FILTER HELPER ================= */
const makeFilter = (box, items, getCats, onPick, order) => {
  const counts = {};
  items.forEach(it => getCats(it).forEach(c => counts[c] = (counts[c] || 0) + 1));
  const cats = order ? order.filter(c => counts[c]) : Object.keys(counts);
  box.innerHTML = `<button data-f="*" aria-pressed="true">All<em>${items.length}</em></button>` + cats.map(c => `<button data-f="${esc(c)}" aria-pressed="false">${esc(c)}<em>${counts[c]}</em></button>`).join('');
  box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    onPick(b.dataset.f);
  }));
};

/* ================= PUBLICATIONS ================= */
const ST = ['Published', 'Accepted', 'Under review', 'Submitted', 'In preparation'];
const drawPubs = f => {
  $('#pubList').innerHTML = D.publications.filter(p => f === '*' || p.status === f).map(p => `<div class="item"><span class="st ${slug(p.status)}">${esc(p.status)}</span><div><h3>${esc(p.title)}</h3><p>${[p.authors, p.venue, p.year].filter(Boolean).map(esc).join('. ')}</p><div class="meta">${esc(p.note)}${p.link ? ` <a href="${esc(p.link)}">${esc(p.linkText || 'Link')}</a>` : ''}</div></div></div>`).join('');
};
makeFilter($('#pubF'), D.publications, p => [p.status], drawPubs, ST);
drawPubs('*');

/* ================= FEATURED ================= */
const F = D.featured;
$('#ftTitle').textContent = F.title;
$('#ftPaper').innerHTML = esc(F.paper) + (F.repo ? ` <a href="${esc(F.repo)}">Repository</a>` : '');
$('#ftProb').textContent = F.problem; $('#ftBuilt').textContent = F.built;
$('#ftFacts').innerHTML = F.facts.map(f => `<div><b>${esc(f.value)}</b><span>${esc(f.label)}</span></div>`).join('');
$('#ftCharts').innerHTML = F.charts.map(c => `<h4>${esc(c.title)}</h4><div class="bars">${c.bars.map(b => {
  const w = Math.min(100, b.value / c.max * 100).toFixed(1), out = w < 30;
  return `<div class="bar"><span>${esc(b.label)}</span><div class="t"><div class="f${b.highlight ? ' hi' : ''}" data-w="${w}">${out ? '' : esc(b.text)}</div>${out ? `<span class="o" style="left:calc(${w}% + 10px)">${esc(b.text)}</span>` : ''}</div></div>`;
}).join('')}</div>`).join('');
$('#ftNote').textContent = F.chartNote;
$('#ftHw').innerHTML = `<b>On the real robot.</b> ${esc(F.hardwareNote)}`;
GALS.featured = F.gallery || [];
$('#ftGal').innerHTML = GALS.featured.map((g, i) => `<button data-g="featured" data-i="${i}" aria-label="Open image: ${esc(g.caption)}"><img src="${esc(g.src)}" alt="${esc(g.caption)}" loading="lazy"><span>${esc(g.caption)}</span></button>`).join('');

/* ================= PROJECTS ================= */
const CAPS = {
  attack: 'Concept sketch, work in progress',
  reentry: 'Toy estimator on the CapLeg model, not study results',
  hospital: 'Live planner and safety filter',
  probe: 'Live dead-reckoning simulation',
  selfcal: 'Live PID, Kalman filter and change detector',
  leg: 'Real CAD model, live phase control',
  gait: 'Simple predictor shown; the thesis used deep learning',
  agri: 'Detect-then-spray logic',
  teleop: 'Illustration of the teleoperation link',
  cell: 'Illustration of a guarded cell',
  dqn: 'Illustration on a random box map'
};
const NOW = D.projects.filter(p => p.current), DONE = D.projects.filter(p => !p.current), CARDS = [...NOW, ...DONE];
const cards = CARDS.map((p, i) => {
  const gal = p.gallery || [], hasSim = !!p.widget, hasPh = gal.length > 0 || !!p.image;
  const photos = p.image ? [{ src: p.image, caption: p.title }, ...gal] : gal;
  GALS['p' + i] = photos;
  return `<article class="proj rv${p.wide ? ' wide' : ''}" data-c="${esc(splitCats(p.category).join('|'))}">
  ${hasSim || hasPh ? `<div class="ph"><div class="stage">
    ${hasSim ? `<div class="pv" data-v="sim"><canvas data-w="${esc(p.widget)}" aria-label="${esc(CAPS[p.widget] || p.title)}"></canvas><span class="hint">${esc(CAPS[p.widget] || '')}</span></div>` : ''}
    ${hasPh ? `<div class="pv" data-v="ph" data-k="0"${hasSim ? ' hidden' : ''}><button class="photo" data-g="p${i}" data-i="0" aria-label="Open image"><img src="${esc(photos[0].src)}" alt="${esc(photos[0].caption)}" loading="lazy"></button><span class="pcap">${esc(photos[0].caption)}</span>${photos.length > 1 ? `<button class="pnav l" aria-label="Previous image">&lsaquo;</button><button class="pnav r" aria-label="Next image">&rsaquo;</button>` : ''}</div>` : ''}
  </div><div class="mt">${hasSim && hasPh ? `<button aria-selected="true" role="tab" data-t="sim">3D model</button><button role="tab" aria-selected="false" data-t="ph">Photos (${photos.length})</button>` : `<span>${hasSim ? '3D model' : 'Photos'}</span>`}<button class="exp" aria-label="Open large view">Expand</button></div></div>` : ''}
  <div class="body">
   <div class="top">${p.status ? `<span class="badge">${esc(p.status)}</span>` : ''}<span>${esc(p.meta)}</span></div>
   <h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>
   ${(p.results || []).length ? `<ul class="res">${p.results.map(r => `<li><b>${esc(r[0])}</b>${esc(r[1])}</li>`).join('')}</ul>` : ''}
   ${p.links ? `<div class="links">${p.links.map(l => `<a href="${esc(l[1])}">${esc(l[0])}</a>`).join('')}</div>` : ''}
   <details><summary>How it works and limits</summary>
    <div class="win"><div class="wb"><i></i><i></i><i></i><span style="margin-left:6px">signal flow</span></div><ol>${(p.flow || []).map(s => s[0] === '!' ? `<li class="o">${esc(s.slice(1))}</li>` : `<li>${esc(s)}</li>`).join('')}</ol></div>
    <p class="lim">${esc(p.limits)}</p></details>
  </div></article>`;
});
$('#nowGrid').innerHTML = cards.slice(0, NOW.length).join(''); $('#pGrid').innerHTML = cards.slice(NOW.length).join(''); $('#current').hidden = !NOW.length;
/* Simulation / Photos tabs and the photo stepper */
$$('#nowGrid .proj, #pGrid .proj').forEach((card, i) => {
  card.querySelectorAll('.mt [data-t]').forEach(b => b.addEventListener('click', () => {
    card.querySelectorAll('.mt [data-t]').forEach(x => x.setAttribute('aria-selected', x === b));
    card.querySelectorAll('.pv').forEach(v => v.hidden = v.dataset.v !== b.dataset.t);
  }));
  const ex = card.querySelector('.exp'); if (ex) ex.addEventListener('click', () => { const on = card.querySelector('.ph').classList.toggle('big'); ex.textContent = on ? 'Close' : 'Expand'; document.documentElement.classList.toggle('lock', on); });
  const pv = card.querySelector('.pv[data-v=ph]'); if (!pv) return;
  const list = GALS['p' + i], show = k => { pv.dataset.k = k; const g = list[k]; const im = pv.querySelector('img'); im.src = g.src; im.alt = g.caption; pv.querySelector('.photo').dataset.i = k; pv.querySelector('.pcap').textContent = g.caption; };
  pv.querySelectorAll('.pnav').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const k = +pv.dataset.k, n = list.length; show(b.classList.contains('l') ? (k - 1 + n) % n : (k + 1) % n); }));
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.classList.contains('on')) { const x = document.querySelector('.ph.big .exp'); if (x) { x.click(); x.focus(); } } });
const PORDER = ['Navigation and learning', 'Aerial robotics', 'Assistive and wearable', 'Computer vision', 'Industrial automation'];
const pcats = [...new Set(DONE.flatMap(p => splitCats(p.category)))];
makeFilter($('#projF'), DONE, p => splitCats(p.category),
  f => ($('#pGrid').classList.toggle('some', f !== '*'), $$('#pGrid .proj')).forEach(c => c.hidden = !(f === '*' || c.dataset.c.split('|').includes(f))),
  [...PORDER.filter(c => pcats.includes(c)), ...pcats.filter(c => !PORDER.includes(c))]);
$('#others').innerHTML = (D.otherBuilds || []).map(o => `<div class="rv"><b>${esc(o.title)}</b>${esc(o.text)}</div>`).join('');

/* ================= VIDEOS ================= */
$('#vGrid').innerHTML = D.videos.map(v => `<div class="vc rv"><button class="vbox" data-y="${esc(v.youtube)}" aria-label="Play ${esc(v.title)}" style="background-image:url('https://i.ytimg.com/vi/${esc(v.youtube)}/hqdefault.jpg')"><span class="play"></span></button><div class="body"><b>${esc(v.title)}</b>${v.text ? `<p>${esc(v.text)}</p>` : ''}<a href="https://www.youtube.com/watch?v=${esc(v.youtube)}">Watch on YouTube</a></div></div>`).join('');
$$('.vbox').forEach(b => b.addEventListener('click', () => {
  b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.y}?autoplay=1" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
}, { once: true }));

/* ================= EXPERIENCE AND HONOURS ================= */
/* a logo tile: the uploaded file, then its web address, then the initials */
const logo = k => { const l = D.logos[k]; return l ? `<span class="ic lg" title="${esc(l.name)}"><i>${esc(l.short)}</i>${l.file ? `<img src="${esc(l.file)}" alt="${esc(l.name)} logo" referrerpolicy="no-referrer"${l.web ? ` data-web="${esc(l.web)}"` : ''}>` : ''}</span>` : ''; };
const wireLogos = root => root.querySelectorAll('.lg img').forEach(im => { const ok = () => im.parentNode.classList.add('has'), no = () => { if (im.dataset.web) { im.src = im.dataset.web; delete im.dataset.web; } else im.remove(); }; im.addEventListener('load', ok); im.addEventListener('error', no); if (im.complete) im.naturalWidth ? ok() : no(); });
const XICON = ['work', 'lab', 'tool'];
$('#expTl').innerHTML = D.experience.map((e, i) => `<li class="rv">${e.logo ? logo(e.logo) : `<span class="ic">${svg(e.icon || XICON[i % 3])}</span>`}<div class="card"><b>${esc(e.title)}</b><span class="when">${esc(e.date)}</span>${e.text ? `<p>${esc(e.text)}</p>` : ''}</div></li>`).join('');
$('#awGrid').innerHTML = D.awards.map(a => `<div class="rv">${svg('award', '#ffffff')}<div><em>${esc(a.date)}</em><b>${esc(a.title)}</b><span>${esc(a.org)}</span>${a.text ? `<span>${esc(a.text)}</span>` : ''}</div></div>`).join('');

/* ================= EDUCATION AND LEADERSHIP ================= */
$('#eduTl').innerHTML = D.education.map(e => `<li class="rv deg">${e.logo ? logo(e.logo) : ''}<b>${esc(e.degree)}</b><span>${esc(e.school)}</span><em>${esc(e.date)} · ${esc(e.grade)}</em></li>` +
  e.details.map(d => typeof d === 'string' ? `<li class="rv"><span>${esc(d)}</span></li>` : `<li class="rv"><b>${esc(d.title)}</b><span>${esc(d.text)}</span>${d.date ? `<em>${esc(d.date)}</em>` : ''}</li>`).join('')).join('');
$('#eduSide').innerHTML = D.education.map(e => `<div class="rv"><b>Coursework</b><div class="chips">${e.courses.map(c => `<span>${esc(c)}</span>`).join('')}</div></div>`).join('');

wireLogos($('#expTl')); wireLogos($('#eduTl'));

/* ================= CERTIFICATIONS ================= */
GALS.certs = D.certifications.map(c => ({ src: c.image, caption: `${c.name}, ${c.issuer}, ${c.date}` }));
const mono = s => (s.match(/[A-Z][a-zè]*/g) || [s]).slice(0, 2).map(w => w[0]).join('');
$('#certGrid').innerHTML = D.certifications.map((c, i) => `<div class="cc rv" data-c="${esc(c.category)}">
  <button class="cph" aria-label="View certificate: ${esc(c.name)}" tabindex="-1"><span class="mono"><b>${esc(mono(c.issuer))}</b><span>${esc(c.issuer)}</span></span>${c.image ? `<img src="${esc(c.image)}" alt="Certificate: ${esc(c.name)}" ${c.webImage ? ` data-web="${esc(c.webImage)}" referrerpolicy="no-referrer"` : ''}>` : ''}</button>
  <div class="cb"><b>${esc(c.name)}</b><span>${esc(c.issuer)}</span><div class="cd">${esc(c.date)} · ${esc(c.category)}</div>
   <div class="cact">${c.image ? `<button class="vc2" hidden>View certificate</button>` : ''}${c.link ? `<a href="${esc(c.link)}">Verify online</a>` : c.id ? `<span>ID ${esc(c.id)}</span>` : ''}</div></div></div>`).join('');
/* a photo appears once its file exists; until then the card shows the issuer's monogram */
$$('#certGrid .cc').forEach(card => {
  const im = card.querySelector('.cph img'), ph = card.querySelector('.cph'), vb = card.querySelector('.vc2');
  if (!im) return;
  const ok = () => { ph.classList.add('has'); ph.tabIndex = 0; if (vb) vb.hidden = false; };
  const web = () => { if (!im.dataset.web) return; GALS.certs[$$('#certGrid .cc').indexOf(card)].src = im.dataset.web; im.src = im.dataset.web; delete im.dataset.web; };
  im.addEventListener('load', ok); im.addEventListener('error', web);
  if (im.complete) { if (im.naturalWidth) ok(); else web(); }
  const open = () => { if (!ph.classList.contains('has')) return; const shown = $$('#certGrid .cph.has'); openLB(shown.map(x => GALS.certs[$$('#certGrid .cph').indexOf(x)]), shown.indexOf(ph)); };
  ph.addEventListener('click', open); if (vb) vb.addEventListener('click', open);
});
makeFilter($('#certF'), D.certifications, c => [c.category], f => $$('#certGrid .cc').forEach(c => c.hidden = !(f === '*' || c.dataset.c === f)));

/* ================= METHODS / CONTACT ================= */
/* Skills: pick a skill to see where it was used, or a project to see what went into it */
const SK = D.skills.flatMap(g => g.items), TI = window.TOOLICONS || {};
const find = u => { const [k, q] = u.startsWith('cert:') ? ['c', u.slice(5)] : u.startsWith('exp:') ? ['e', u.slice(4)] : ['p', u];
  if (k === 'c') { const i = D.certifications.findIndex(c => c.name.startsWith(q)); return i < 0 ? null : { k, i, t: D.certifications[i].name, s: 'Certificate · ' + D.certifications[i].issuer, img: D.certifications[i].image }; }
  if (k === 'e') { const i = D.experience.findIndex(c => c.title.startsWith(q)); return i < 0 ? null : { k, i, t: D.experience[i].title, s: 'Experience · ' + D.experience[i].date }; }
  const i = CARDS.findIndex(p => p.title.startsWith(q)); return i < 0 ? null : { k, i, t: CARDS[i].title, s: (CARDS[i].current ? 'Current work · ' : 'Project · ') + CARDS[i].status, img: ((CARDS[i].gallery || [])[0] || {}).src }; };
SK.forEach(x => { x.w = x.used.map(find).filter(Boolean); x.pc = x.w.filter(w => w.k === 'p').length; });
const top = Math.max(...SK.map(x => x.w.length));
let n0 = 0;
$('#skGroups').innerHTML = D.skills.map(g => `<div class="skg"><h3>${esc(g.group)}</h3><div>${g.items.map(x => `<button class="sk" data-s="${n0++}" aria-pressed="false">${TI[x.icon] ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TI[x.icon]}"/></svg>` : `<i aria-hidden="true">${esc(x.name.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase())}</i>`}<span>${esc(x.name)}</span>${x.w.length ? `<em title="Used in ${x.w.length} places on this page">${x.w.length}</em>` : ''}</button>`).join('')}</div></div>`).join('');
const usedP = [...new Set(SK.flatMap(x => x.w.filter(w => w.k === 'p').map(w => w.i)))].sort((p, q) => p - q);
const shortT = t => t.split(':')[0].replace(' navigation stack', '').replace(' and dexterous-hand', '');
$('#skProj').innerHTML = usedP.map(i => `<button data-p="${i}" aria-pressed="false">${esc(shortT(CARDS[i].title))}</button>`).join('');
const skBtns = $$('#skGroups .sk'), pBtns = $$('#skProj button');
const pickSkill = n => { const x = SK[n]; skBtns.forEach((b, i) => { b.setAttribute('aria-pressed', i === n); b.classList.remove('dim', 'lit'); }); pBtns.forEach(b => { b.setAttribute('aria-pressed', false); b.classList.toggle('lit', x.w.some(w => w.k === 'p' && w.i === +b.dataset.p)); });
  $('#skInfo').innerHTML = `<small>Skill</small><h3>${esc(x.name)}</h3>${x.w.length ? `<p>Where I used it. Click one to go there.</p>${x.w.map(w => `<button class="go" data-go="${w.k}${w.i}">${w.img ? `<img src="${esc(w.img)}" alt="">` : `<span class="ph0">${esc(w.t[0])}</span>`}<span><b>${esc(shortT(w.t))}</b><span>${esc(w.s)}</span></span></button>`).join('')}` : '<p>Listed on my CV. No public project on this page is linked to it yet.</p>'}`; };
const pickProj = i => { const list = SK.map((x, n) => [x, n]).filter(([x]) => x.w.some(w => w.k === 'p' && w.i === i)), on = new Set(list.map(l => l[1])); skBtns.forEach((b, n) => { b.setAttribute('aria-pressed', false); b.classList.toggle('lit', on.has(n)); b.classList.toggle('dim', !on.has(n)); }); pBtns.forEach(b => { b.setAttribute('aria-pressed', +b.dataset.p === i); b.classList.remove('lit'); });
  const p = CARDS[i], im = ((p.gallery || [])[0] || {}).src; $('#skInfo').innerHTML = `<small>${p.current ? 'Current work' : 'Project'}</small><h3>${esc(shortT(p.title))}</h3>${im ? `<img class="big0" src="${esc(im)}" alt="">` : ''}<p>${esc(p.summary)}</p><p class="mix">${list.map(([x]) => esc(x.name)).join(' · ')}</p><button class="go txt" data-go="p${i}"><b>Open the project</b></button>`; };
const showInfo = () => { if (innerWidth <= 1100) $('#skInfo').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); };
skBtns.forEach((b, n) => b.addEventListener('click', () => { pickSkill(n); showInfo(); })); pBtns.forEach(b => b.addEventListener('click', () => { pickProj(+b.dataset.p); showInfo(); }));
$('#skInfo').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; const k = b.dataset.go[0], i = +b.dataset.go.slice(1); let el;
  if (k === 'p') { const c = $$('#nowGrid .proj, #pGrid .proj')[i]; if (c.hidden) $('#projF button').click(); el = c; } else if (k === 'c') { const c = $$('#certGrid .cc')[i]; if (c.hidden) $('#certF button').click(); el = c; } else el = $$('#expTl li')[i];
  el.classList.add('in'); el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2600); });
pickSkill(Math.max(0, SK.findIndex(x => x.name === 'ROS 2')));

/* ================= ACTIVITIES ================= */
const AIC = { run: '<circle cx="58" cy="24" r="7"/><path d="M52 38L40 58l14 9-4 17M52 38l-14 1-8 10M52 38l9 11 11 1M40 58l-6 13-14 1"/>', ball: '<circle cx="50" cy="50" r="30"/><path d="M50 36l13 9.500-5 15H42l-5-15zM50 36V20M63 45.500l15-5M58 60.500l9 13M42 60.500l-9 13M37 45.500l-15-5"/>', robot: '<rect x="28" y="36" width="44" height="32" rx="3"/><circle cx="41" cy="51" r="4"/><circle cx="59" cy="51" r="4"/><path d="M50 36V24M44 24h12M28 47h-7v11h7M72 47h7v11h-7M42 62h16M38 68v8h24v-8"/>', heart: '<path d="M50 18c12 17 20 27 20 38a20 20 0 0 1-40 0c0-11 8-21 20-38z"/><path d="M50 47v18M41 56h18"/>', people: '<circle cx="50" cy="36" r="9"/><circle cx="27" cy="43" r="7"/><circle cx="73" cy="43" r="7"/><path d="M33 74V62a10 10 0 0 1 10-10h14a10 10 0 0 1 10 10v12M15 72V62a7 7 0 0 1 7-7h7M85 72V62a7 7 0 0 0-7-7h-7"/>' };
$('#actGrid').innerHTML = D.activities.map(x => `<article class="act rv">${x.logo ? `<img class="alogo" src="${esc(x.logo)}" alt="${esc(x.title)} logo">` : `<svg viewBox="12 12 76 76" aria-hidden="true">${AIC[x.icon] || AIC.people}</svg>`}<div><h3>${esc(x.title)}</h3><span>${esc(x.org)}</span>${x.text ? `<p>${esc(x.text)}</p>` : ''}${x.date ? `<em>${esc(x.date)}</em>` : ''}</div></article>`).join('');
/* photo wall: every row is filled edge to edge without cropping, from each picture's own shape */
GALS.act = D.activityPhotos || [];
$('#actWall').innerHTML = GALS.act.map((p, i) => `<button data-g="act" data-i="${i}" aria-label="Open photo: ${esc(p.caption)}"><img src="${esc(p.src)}" alt="${esc(p.caption)}"><span>${esc(p.caption)}</span></button>`).join('');
$$('#actWall img').forEach(im => { const f = () => im.naturalWidth && im.parentNode.style.setProperty('--r', im.naturalWidth / im.naturalHeight); im.addEventListener('load', f); im.addEventListener('error', () => im.parentNode.remove()); f(); });

/* ================= CONTACT ================= */
$('#cTitle').textContent = D.contact.title; $('#cText').textContent = D.contact.text;
$('#cCta').innerHTML = `<a class="p" href="mailto:${esc(P.email)}">Email me</a>` + P.links.map(l => `<a class="s" href="${esc(l.url)}">${esc(l.label)}</a>`).join('');
$('#cMail').textContent = P.email; $('#cLoc').textContent = P.location;
$('#fLinks').innerHTML = P.links.map(l => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join('');
$('#fText').textContent = D.footer;

/* ================= REVEAL, COUNTERS, NAV ================= */
const fillBars = root => root.querySelectorAll('.f[data-w]').forEach(f => f.style.width = f.dataset.w + '%');
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); fillBars(e.target); io.unobserve(e.target); }), { threshold: .1 });
$$('.rv').forEach(el => io.observe(el));
const links = $$('#navLinks a'), navBox = $('#navLinks');
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  links.forEach(a => {
    const on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', on);
    if (on) navBox.scrollTo({ left: a.offsetLeft - navBox.clientWidth / 2 + a.clientWidth / 2, behavior: RM ? 'auto' : 'smooth' });
  });
}), { rootMargin: '-45% 0px -50% 0px' });
$$('header.hero, section[id]').forEach(s => spy.observe(s));
const prog = $('#progress');
addEventListener('scroll', () => { const h = document.documentElement.scrollHeight - innerHeight; prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }, { passive: true });

/* ================= SMALL HELPERS FOR ANIMATIONS ================= */
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
/* periodic Catmull-Rom through keyframes [[phase,value],...], phase in [0,1) */
const cyc = (keys, p) => {
  p = ((p % 1) + 1) % 1; const n = keys.length;
  let i = 0; while (i < n - 1 && keys[i + 1][0] <= p) i++;
  const k0 = keys[(i - 1 + n) % n], k1 = keys[i], k2 = keys[(i + 1) % n], k3 = keys[(i + 2) % n];
  const span = ((k2[0] - k1[0]) + 1) % 1 || 1, u = (((p - k1[0]) + 1) % 1) / span;
  const a = k0[1], b = k1[1], c = k2[1], d = k3[1];
  return .5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
};
const COL = { bg: '#111012', line: '#4d3d42', ink: '#ffffff', mute: '#bdb6b9', acc: '#e8485f', cy: '#b9bec9', ok: '#ffffff', gold: '#e2b07c', vio: '#e58fa6', card: '#2a1a1f' };
const txt = (c, s, x, y, col, size, align) => { c.fillStyle = col || COL.mute; c.font = `600 ${size || 11}px Archivo,system-ui,sans-serif`; c.textAlign = align || 'left'; c.fillText(s, x, y); };
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const line = (c, pts, col, w, dash) => { c.strokeStyle = col; c.lineWidth = w || 1.5; c.setLineDash(dash || []); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.setLineDash([]); };
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ================= PROJECT ANIMATIONS ================= */
const W = {};

/* 1. HospitalNav: Dijkstra on a priced grid; a walking person; the swept-path filter vetoes motion that would reach them */
W.hospital = {
  init(s) {
    const G = 30, H = 15; s.G = G; s.H = H; s.wall = new Uint8Array(G * H); s.zone = new Uint8Array(G * H);
    const wl = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) s.wall[y * G + x] = 1; };
    wl(4, 0, 9, 2); wl(20, 0, 25, 2); wl(4, 12, 9, 14); wl(20, 12, 25, 14);
    wl(11, 4, 18, 4); wl(11, 10, 18, 10); wl(11, 4, 11, 10); wl(18, 4, 18, 10);
    for (const y of [7]) { s.wall[y * G + 11] = 0; s.wall[y * G + 18] = 0; }
    for (let y = 5; y <= 9; y++) for (let x = 11; x <= 18; x++) if (!s.wall[y * G + x]) s.zone[y * G + x] = 1;
    s.A = [1, 7]; s.B = [28, 7];
    s.plan = (price, a, b) => {
      const N = G * H, d = new Float64Array(N).fill(Infinity), pr = new Int32Array(N).fill(-1), dn = new Uint8Array(N); d[a[1] * G + a[0]] = 0; const gi = b[1] * G + b[0];
      for (;;) { let u = -1, m = Infinity; for (let i = 0; i < N; i++) if (!dn[i] && d[i] < m) { m = d[i]; u = i; } if (u < 0 || u === gi) break; dn[u] = 1;
        const ux = u % G, uy = u / G | 0;
        for (const [dx, dy, c] of [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]]) { const vx = ux + dx, vy = uy + dy; if (vx < 0 || vy < 0 || vx >= G || vy >= H) continue; const v = vy * G + vx; if (s.wall[v]) continue; if (dx && dy && (s.wall[uy * G + vx] || s.wall[vy * G + ux])) continue; const nd = d[u] + c * (1 + (s.zone[v] ? price : 0)); if (nd < d[v]) { d[v] = nd; pr[v] = u; } } }
      const p = []; for (let i = gi; i >= 0; i = pr[i]) p.unshift([i % G + .5, (i / G | 0) + .5]); return p;
    };
    s.priced = s.plan(4, s.A, s.B); s.blind = s.plan(0, s.A, s.B);
    s.path = s.priced; s.i = 1; s.x = s.A[0] + .5; s.y = s.A[1] + .5; s.h = 0; s.dir = 1;
    s.p = { x: 23.5, y: 13, vx: 0, vy: -.9 }; s.vetoes = 0; s.blocked = false;
  },
  draw(c, w, h, t, dt, s) {
    c.fillStyle = COL.bg; c.fillRect(0, 0, w, h);
    const cs = Math.min(w / s.G, h / s.H), ox = (w - cs * s.G) / 2, oy = (h - cs * s.H) / 2, X = v => ox + v * cs, Y = v => oy + v * cs;
    for (let j = 0; j < s.H; j++) for (let i = 0; i < s.G; i++) { const k = j * s.G + i; if (s.wall[k]) { c.fillStyle = '#3b3236'; c.fillRect(X(i), Y(j), cs + .5, cs + .5); } else if (s.zone[k]) { c.fillStyle = 'rgba(232,72,95,.25)'; c.fillRect(X(i), Y(j), cs + .5, cs + .5); } }
    txt(c, 'prayer room', X(15), Y(7.3), '#f4a9b4', 10, 'center'); txt(c, 'ward', X(7), Y(1.8), COL.mute, 10, 'center'); txt(c, 'ward', X(23), Y(1.8), COL.mute, 10, 'center');
    line(c, s.blind.map(p => [X(p[0]), Y(p[1])]), 'rgba(189,182,185,.35)', 1.2, [3, 4]);
    line(c, s.path.slice(s.i - 1).map(p => [X(p[0]), Y(p[1])]), 'rgba(214,217,224,.8)', 1.8, [5, 4]);
    /* person: walks up and down the right corridor, steering around the robot (a simple social force) */
    const P = s.p; let fx = 0, fy = (P.vy > 0 ? 1 : -1) * .9 - P.vy;
    const rx = P.x - s.x, ry = P.y - s.y, rd = Math.hypot(rx, ry); if (rd < 2.5) { fx += rx / rd * 1.4 * (2.5 - rd); }
    fx += (23.5 - P.x) * .6;
    P.vx += fx * dt * 2; P.vy += fy * dt * 2; P.x += P.vx * dt; P.y += P.vy * dt;
    if (P.y < 1.2) P.vy = Math.abs(P.vy) || .9; if (P.y > 13.8) P.vy = -Math.abs(P.vy) || -.9;
    /* swept-path filter: robot's next 0.6 s against the person's position now and 0.6 s ahead */
    const V = 3, look = V * .6; let block = false, acc = 0, px = s.x, py = s.y;
    for (let j = s.i; j < s.path.length && acc < look; j++) { const q = s.path[j], L = Math.hypot(q[0] - px, q[1] - py);
      for (let k = 0; k <= 4; k++) { const sx = px + (q[0] - px) * k / 4, sy = py + (q[1] - py) * k / 4; if (Math.hypot(sx - P.x, sy - P.y) < 1 || Math.hypot(sx - P.x - P.vx * .6, sy - P.y - P.vy * .6) < 1) block = true; }
      acc += L; px = q[0]; py = q[1]; }
    if (block && !s.blocked) s.vetoes++; s.blocked = block;
    const tg = s.path[s.i];
    if (tg && !block && !RM) { const dx = tg[0] - s.x, dy = tg[1] - s.y, d = Math.hypot(dx, dy), want = Math.atan2(dy, dx); s.h += clamp(Math.atan2(Math.sin(want - s.h), Math.cos(want - s.h)), -5 * dt, 5 * dt); const st = Math.min(V * dt, d); s.x += Math.cos(s.h) * st; s.y += Math.sin(s.h) * st; if (d < .3) s.i++; }
    if (s.i >= s.path.length) { const [a, b] = s.dir > 0 ? [s.B, s.A] : [s.A, s.B]; s.dir *= -1; s.path = s.plan(4, a, b); s.blind = s.plan(0, a, b); s.i = 1; }
    c.save(); c.translate(X(s.x), Y(s.y)); c.rotate(s.h);
    c.fillStyle = block ? 'rgba(232,72,95,.5)' : 'rgba(232,72,95,.16)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, look * cs, -.4, .4); c.closePath(); c.fill();
    c.fillStyle = COL.acc; c.fillRect(-cs * .6, -cs * .4, cs * 1.2, cs * .8); c.fillStyle = '#1a0b06'; c.fillRect(cs * .25, -cs * .28, cs * .2, cs * .56); c.restore();
    dot(c, X(P.x), Y(P.y), cs * .4, COL.gold);
    txt(c, block ? 'filter: veto, robot stops' : 'Dijkstra route on priced grid', 8, 14, block ? COL.acc : COL.cy, 11);
    txt(c, 'unpriced shortest route', w - 8, 14, 'rgba(189,182,185,.7)', 10, 'right');
  }
};

/* 1b. HospitalNav-v2 concept: an attack corrupts the navigation input and the robot is pushed through the
   prayer room; the mitigation flags it and restores the culture-aware route. A sketch, not results. */
W.attack = {
  init: s => { W.hospital.init(s); s.trip = 0; s.mode = 0; s.goal = s.B; s.path = s.plan(4, s.A, s.B); s.i = 1; s.flag = 0; },
  draw(c, w, h, t, dt, s) {
    c.fillStyle = COL.bg; c.fillRect(0, 0, w, h);
    const cs = Math.min(w / s.G, h / s.H), ox = (w - cs * s.G) / 2, oy = (h - cs * s.H) / 2, X = v => ox + v * cs, Y = v => oy + v * cs;
    const right = s.goal === s.B, door = right ? 11 : 18;
    /* under attack the robot is steered straight at the prayer room; the mitigation catches it at the door */
    if (s.mode === 1 && Math.abs(s.x - door) < 2.6) { s.mode = 2; s.flag = 1.2; s.path = s.plan(4, [Math.floor(s.x), Math.floor(s.y)], s.goal); s.i = Math.min(1, s.path.length - 1); }
    for (let j = 0; j < s.H; j++) for (let i = 0; i < s.G; i++) { const k = j * s.G + i; if (s.wall[k]) { c.fillStyle = '#3b3236'; c.fillRect(X(i), Y(j), cs + .5, cs + .5); } else if (s.zone[k]) { c.fillStyle = s.mode === 1 ? 'rgba(232,72,95,.38)' : 'rgba(232,72,95,.2)'; c.fillRect(X(i), Y(j), cs + .5, cs + .5); } }
    txt(c, 'prayer room', X(15), Y(7.3), '#f4a9b4', 10, 'center');
    line(c, s.path.slice(s.i - 1).map(p => [X(p[0]), Y(p[1])]), s.mode === 1 ? COL.acc : 'rgba(214,217,224,.85)', 1.8, [5, 4]);
    const tg = s.path[s.i];
    if (tg && !RM) { const dx = tg[0] - s.x, dy = tg[1] - s.y, d = Math.hypot(dx, dy), want = Math.atan2(dy, dx); s.h += clamp(Math.atan2(Math.sin(want - s.h), Math.cos(want - s.h)), -5 * dt, 5 * dt); const st = Math.min(2.6 * dt, d); s.x += Math.cos(s.h) * st; s.y += Math.sin(s.h) * st; if (d < .3) s.i++; }
    if (s.i >= s.path.length) { s.goal = right ? s.A : s.B; s.trip++; s.mode = s.trip % 2; s.path = s.plan(s.mode === 1 ? 0 : 4, [Math.floor(s.x), Math.floor(s.y)], s.goal); s.i = 1; }
    c.save(); c.translate(X(s.x), Y(s.y)); c.rotate(s.h); c.fillStyle = COL.acc; c.fillRect(-cs * .6, -cs * .4, cs * 1.2, cs * .8); c.fillStyle = '#1a0b06'; c.fillRect(cs * .25, -cs * .28, cs * .2, cs * .56); c.restore();
    if (s.mode === 1) { const ax = w - 24, ay = 34, k = (t * 1.5) % 1; line(c, [[ax, ay], [lerp(ax, X(s.x), k), lerp(ay, Y(s.y), k)]], COL.acc, 1.5, [3, 3]);
      c.strokeStyle = COL.acc; c.lineWidth = 2; c.strokeRect(ax - 9, ay - 9, 18, 18); txt(c, '!', ax, ay + 5, COL.acc, 13, 'center'); }
    if (s.flag > 0) { s.flag -= dt; c.strokeStyle = COL.ok; c.lineWidth = 2; c.beginPath(); c.arc(X(s.x), Y(s.y), cs * (1.2 + (1.2 - s.flag)), 0, TAU); c.stroke(); }
    const msg = [['normal: culture-aware route', COL.cy], ['attack: corrupted navigation input', COL.acc], ['mitigation: anomaly flagged, route restored', COL.ok]][s.mode];
    txt(c, msg[0], 8, 14, msg[1], 11);
  }
};

/* 2. PROBE: dead reckoning with a body-fixed accelerometer bias during an optic-flow dropout.
   The vehicle carousels its heading; the ghost shows the same flight with heading held. Drag to rotate. */
W.probe = {
  drag: true,
  init: s => { s.yaw = .5; s.pit = .62; s.psi = 0; s.est = { held: [0, 0, 0, 0], car: [0, 0, 0, 0] }; s.wasLost = false; s.err = { held: 0, car: 0 }; s.tt = 0; },
  draw(c, w, h, t, dt, s) {
    c.fillStyle = COL.bg; c.fillRect(0, 0, w, h);
    const k = Math.min(w, h * 1.7) * .2;
    const P = (x, y, z) => { const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw); const X = x * cy - y * sy, Y = x * sy + y * cy; const cp = Math.cos(s.pit), sp = Math.sin(s.pit); const Y2 = Y * cp - z * sp, Z2 = Y * sp + z * cp; const f = 5 / (5 + Y2); return [w / 2 + X * k * f, h * .52 - Z2 * k * f]; };
    const zf = -1.1, zd = .25;
    const rr = rng(7);
    for (let i = 0; i < 260; i++) { const x = -2.4 + rr() * 4.8, y = -1.4 + rr() * 2.8; if (Math.abs(x) < .7) continue; const p = P(x, y, zf); dot(c, p[0], p[1], 1.4, 'rgba(189,182,185,.55)'); }
    const pc = [[-.7, -1.4], [.7, -1.4], [.7, 1.4], [-.7, 1.4]].map(q => P(q[0], q[1], zf));
    c.fillStyle = 'rgba(232,72,95,.08)'; c.beginPath(); pc.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill();
    const lp = P(0, 1.4, zf); txt(c, 'textureless floor', lp[0], lp[1] + 14, '#f4a9b4', 10, 'center');
    /* integrate in small steps */
    const sub = RM ? 0 : Math.ceil(dt / .004), h0 = dt / (sub || 1), bias = [.35, .15], om = 4;
    let lost = false, x = 0, vx = 0;
    for (let n = 0; n < sub; n++) {
      s.tt += h0; const tt = s.tt; x = 2 * Math.sin(tt * .32); vx = 2 * .32 * Math.cos(tt * .32); const ax = -2 * .32 * .32 * Math.sin(tt * .32);
      lost = Math.abs(x) < .7;
      if (lost && !s.wasLost) { for (const key of ['held', 'car']) s.est[key] = [x, 0, vx, 0]; }
      s.wasLost = lost;
      s.psi = lost ? s.psi + om * h0 : s.psi * Math.exp(-h0 * 5);
      for (const key of ['held', 'car']) {
        const e = s.est[key], ps = key === 'car' ? s.psi : 0, c0 = Math.cos(ps), s0 = Math.sin(ps);
        const amx = ax + c0 * bias[0] - s0 * bias[1], amy = s0 * bias[0] + c0 * bias[1];
        if (lost) { e[2] += amx * h0; e[3] += amy * h0; e[0] += e[2] * h0; e[1] += e[3] * h0; }
        else { e[2] += (vx - e[2]) * Math.min(1, h0 * 12); e[3] += (0 - e[3]) * Math.min(1, h0 * 12); e[0] += e[2] * h0; e[1] += e[3] * h0; }
        s.err[key] = Math.hypot(e[0] - x, e[1]);
      }
    }
    if (RM) { x = 0; lost = true; }
    /* sensor line */
    const fp = P(x, 0, zf), dp = P(x, 0, zd);
    line(c, [dp, fp], lost ? 'rgba(232,72,95,.75)' : 'rgba(214,217,224,.75)', 1.5, lost ? [4, 4] : []);
    /* estimates on the floor */
    const ring = (e, col, lab, dy) => { const q = P(e[0], e[1], zf); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(q[0], q[1], 6, 0, TAU); c.stroke(); line(c, [fp, q], col, 1, [2, 3]); txt(c, lab, q[0] + 10, q[1] + dy, col, 10); };
    ring(s.est.held, COL.gold, 'held', -6); ring(s.est.car, COL.acc, 'carousel', 14);
    dot(c, fp[0], fp[1], 3, COL.ink);
    const cs = Math.cos(s.psi), sn = Math.sin(s.psi), Rb = (a, b, z) => [x + a * cs - b * sn, a * sn + b * cs, z];
    const arms = [[.42, .42], [.42, -.42], [-.42, .42], [-.42, -.42]];
    arms.forEach(([a, b], i) => line(c, [P(...Rb(0, 0, zd)), P(...Rb(a, b, zd))], i < 2 ? COL.acc : COL.ink, 3));
    arms.forEach(([a, b], i) => { c.strokeStyle = COL.cy; c.lineWidth = 1.3; c.beginPath(); for (let j = 0; j <= 20; j++) { const th = j / 20 * TAU, p = P(...Rb(a + .2 * Math.cos(th), b + .2 * Math.sin(th), zd + .03)); j ? c.lineTo(...p) : c.moveTo(...p); } c.stroke();
      const sp = t * 30 * (i % 2 ? 1 : -1); line(c, [P(...Rb(a + .18 * Math.cos(sp), b + .18 * Math.sin(sp), zd + .03)), P(...Rb(a - .18 * Math.cos(sp), b - .18 * Math.sin(sp), zd + .03))], 'rgba(255,255,255,.7)', 1.6); });
    const b0 = P(...Rb(0, 0, zd)); c.fillStyle = COL.card; c.strokeStyle = COL.acc; c.lineWidth = 2; c.beginPath(); c.arc(b0[0], b0[1], 6, 0, TAU); c.fill(); c.stroke();
    txt(c, lost ? 'optic flow lost: IMU dead reckoning' : 'optic flow back: velocity corrected', 10, 17, lost ? COL.acc : COL.cy, 11);
    txt(c, `drift  held ${(s.err.held * 100).toFixed(0)} cm   carousel ${(s.err.car * 100).toFixed(0)} cm`, 10, 33, COL.ink, 11);
  }
};

/* 3. Self-calibrating drone: real vertical and lateral dynamics, PID with feed-forward from a Kalman estimate of thrust gain,
   and a CUSUM test on the filter's innovations that resets its uncertainty when a fault appears */
W.selfcal = {
  init: s => { s.t = 0; s.z = 0; s.vz = 0; s.iz = 0; s.x = 0; s.vx = 0; s.k = 1; s.kh = 1; s.P = 1e-9; s.g = 0; s.wh = 0; s.Pw = .1; s.hist = []; s.det = -9; s.seed = rng(5);
    s.b = { z: 0, vz: 0, iz: 0, kh: 1, P: 1e-9 }; /* the same drone and filter with no change detector */ },
  draw(c, w, h, t, dt, s) {
    c.fillStyle = COL.bg; c.fillRect(0, 0, w, h);
    const T = 10, tf = 2.5, G = 9.81, hs = 1 / 240, r = s.seed;
    const gauss = () => { let a = 0; for (let i = 0; i < 6; i++) a += r(); return (a - 3) / .707; };
    const n = RM ? 0 : Math.min(40, Math.round(dt / hs));
    for (let i = 0; i < n; i++) {
      s.t += hs; if (s.t > T) W.selfcal.init(s);
      const tt = s.t; s.k = tt < tf ? 1 : .65;
      const wind = tt > 6 && tt < 7.6 ? 3.2 * Math.sin((tt - 6) / 1.6 * Math.PI) : 0;
      /* vertical: PID on altitude with feed-forward through the estimated gain */
      const e = 0 - s.z; s.iz += e * hs; const acmd = 7 * e - 4.5 * s.vz + 1.5 * s.iz;
      const u = clamp((G + acmd) / s.kh, 0, 30);
      const az = s.k * u - G; s.vz += az * hs; s.z += s.vz * hs;
      /* Kalman filter on the thrust gain: y = k u + noise */
      const y = az + G + gauss() * .25, Hh = u, R = .0625, Q = 1e-10;
      s.P += Q; const S = Hh * Hh * s.P + R, innov = y - s.kh * Hh, K = s.P * Hh / S;
      s.kh += K * innov; s.P *= (1 - K * Hh);
      /* CUSUM on normalised innovations */
      s.g = Math.max(0, s.g + Math.abs(innov) / Math.sqrt(S) - 1.6);
      if (s.g > 14) { s.P = .05; s.g = 0; s.det = tt; }
      { const b = s.b, e2 = -b.z; b.iz += e2 * hs; const u2 = clamp((G + 7 * e2 - 4.5 * b.vz + 1.5 * b.iz) / b.kh, 0, 30), az2 = s.k * u2 - G; b.vz += az2 * hs; b.z += b.vz * hs;
        const y2 = az2 + G + gauss() * .25; b.P += Q; const S2 = u2 * u2 * b.P + R, K2 = b.P * u2 / S2; b.kh += K2 * (y2 - b.kh * u2); b.P *= (1 - K2 * u2); }
      /* lateral: PD plus an estimated wind force */
      const axc = -10 * s.x - 6 * s.vx - s.wh, ax = axc + wind; s.vx += ax * hs; s.x += s.vx * hs;
      const yw = ax - axc + gauss() * .3; s.Pw += 1e-3; const Kw = s.Pw / (s.Pw + .09); s.wh += Kw * (yw - s.wh); s.Pw *= (1 - Kw);
      if (i % 6 === 0) { s.hist.push([tt, s.z, s.g, s.kh, s.k, s.b.z, s.b.kh]); if (s.hist.length > 600) s.hist.shift(); }
    }
    const sw = w * .4, gy = h * .44, tt = s.t;
    line(c, [[10, gy], [sw, gy]], 'rgba(255,255,255,.6)', 1, [4, 4]); txt(c, 'goal', 12, gy - 6, COL.ok, 10);
    const dx = sw / 2 + clamp(s.x, -1, 1) * 80, dy = gy - clamp(s.z, -1, 1) * 160, tilt = clamp(-s.vx * .15, -.4, .4);
    { const gyb = gy - clamp(s.b.z, -1, 1) * 160; c.globalAlpha = .35; c.fillStyle = COL.mute; c.fillRect(sw / 2 - 32, gyb - 3, 64, 6); c.fillRect(sw / 2 - 10, gyb - 8, 20, 12); c.globalAlpha = 1; if (s.t > tf + .6) txt(c, 'no detector', sw / 2 + 38, gyb + 4, COL.mute, 9); }
    c.save(); c.translate(dx, dy); c.rotate(tilt);
    c.fillStyle = COL.ink; c.fillRect(-32, -3, 64, 6); c.fillStyle = COL.card; c.strokeStyle = COL.acc; c.lineWidth = 2; c.fillRect(-10, -8, 20, 12); c.strokeRect(-10, -8, 20, 12);
    for (const sx of [-28, 28]) { const sp = Math.abs(Math.sin(t * 40 + sx)); line(c, [[sx - 12 * sp, -7], [sx + 12 * sp, -7]], COL.cy, 2); }
    if (tt >= tf) { line(c, [[0, 4], [0, 20]], COL.mute, 1); c.fillStyle = COL.gold; c.fillRect(-8, 20, 16, 13); }
    c.restore();
    if (tt >= tf && tt < tf + 1.4) txt(c, 'payload picked up', sw / 2, h - 30, COL.gold, 10, 'center');
    if (tt > 6 && tt < 7.6) { line(c, [[dx - 66, dy], [dx - 36, dy]], COL.ok, 2.5); txt(c, 'gust', dx - 66, dy - 6, COL.ok, 10); }
    if (tt - s.det < 1) txt(c, 'CUSUM alarm: filter re-learns', sw / 2, h - 14, COL.acc, 10, 'center');
    const px = sw + 12, pw = w - px - 8, ph = (h - 30) / 3;
    const plot = (row, title, idx, lo, hi, col, ref, refCol) => {
      const y0 = 8 + row * (ph + 5); c.strokeStyle = COL.line; c.lineWidth = 1; c.strokeRect(px, y0, pw, ph); txt(c, title, px + 4, y0 + 12, COL.mute, 10);
      const Y = v => y0 + ph - 4 - (clamp(v, lo, hi) - lo) / (hi - lo) * (ph - 18), X = q => px + q / T * pw;
      if (ref != null) line(c, typeof ref === 'number' ? [[px, Y(ref)], [px + pw, Y(ref)]] : s.hist.map(q => [X(q[0]), Y(q[ref])]), refCol, 1.2, [3, 3]);
      line(c, s.hist.map(q => [X(q[0]), Y(q[idx])]), col, 1.8);
    };
    const ghost = (row, idx, lo, hi) => { const y0 = 8 + row * (ph + 5), Y = v => y0 + ph - 4 - (clamp(v, lo, hi) - lo) / (hi - lo) * (ph - 18); line(c, s.hist.map(q => [px + q[0] / T * pw, Y(q[idx])]), 'rgba(189,182,185,.55)', 1.4, [2, 2]); };
    ghost(0, 5, -.25, .08); ghost(2, 6, .55, 1.1);
    plot(0, 'altitude error (grey: no detector)', 1, -.25, .08, COL.cy, 0, 'rgba(255,255,255,.5)');
    plot(1, 'CUSUM statistic, threshold', 2, 0, 16, COL.acc, 14, 'rgba(255,255,255,.45)');
    plot(2, 'thrust gain: estimate, true', 3, .55, 1.1, COL.ok, 4, 'rgba(226,176,124,.85)');
  }
};

/* 4. CapLeg: the person's thigh moves; the controller estimates gait phase from the thigh phase portrait
   (nearest point in a forward window) and drives knee and ankle with impedance control toward the reference at that phase */
const TH = [[0, 25], [.12, 21], [.3, 8], [.5, -10], [.6, -6], [.73, 12], [.87, 26]];
const KN = [[0, 3], [.15, 17], [.38, 4], [.5, 8], [.6, 36], [.72, 61], [.85, 30], [.96, 3]];
const AN = [[0, 0], [.07, -6], [.3, 5], [.47, 10], [.62, -17], [.72, -6], [.85, 0]];
W.leg = {
  init: s => {
    s.ref = []; for (let i = 0; i < 200; i++) { const p = i / 200; s.ref.push([cyc(TH, p), (cyc(TH, p + .002) - cyc(TH, p - .002)) / .004]); }
    s.p = 0; s.ph = 0; s.q = [3, 0]; s.qd = [0, 0]; s.belt = 0; s.T = 1.2; s.tau = [0, 0];
  },
  draw(c, w, h, t, dt, s) {
    c.fillStyle = COL.bg; c.fillRect(0, 0, w, h);
    const hs = 1 / 500, n = RM ? 0 : Math.min(40, Math.round(dt / hs));
    for (let i = 0; i < n; i++) {
      s.T = 1.2 + .12 * Math.sin(t * .4);             /* the walker's cadence drifts */
      s.p = (s.p + hs / s.T) % 1;
      const th = cyc(TH, s.p), thd = (cyc(TH, s.p + .002) - cyc(TH, s.p - .002)) / .004 / s.T * 1.2;
      /* phase estimate: nearest reference point within a forward window */
      let best = 1e9, bi = 0; const i0 = Math.round(s.ph * 200);
      for (let k = -4; k < 30; k++) { const j = (i0 + k + 200) % 200, r = s.ref[j], d = ((r[0] - th) / 35) ** 2 + ((r[1] - thd) / 160) ** 2; if (d < best) { best = d; bi = j; } }
      s.ph = bi / 200;
      /* impedance control of knee [0] and ankle [1] */
      const qr = [cyc(KN, s.ph), cyc(AN, s.ph)], K = [900, 700], B = [40, 32], I = [1, 1];
      for (let j = 0; j < 2; j++) { s.tau[j] = K[j] * (qr[j] - s.q[j]) - B[j] * s.qd[j]; s.qd[j] += s.tau[j] / I[j] * hs; s.q[j] += s.qd[j] * hs; }
    }
    const th = cyc(TH, s.p), kn = s.q[0], an = s.q[1];
    const L1 = h * .33, L2 = h * .33, hx = w * .28, hy = 24;
    const geo = (th, kn, an) => { const a1 = th * D2R, a2 = (th - kn) * D2R; const kx = hx + L1 * Math.sin(a1), ky = hy + L1 * Math.cos(a1); const ax = kx + L2 * Math.sin(a2), ay = ky + L2 * Math.cos(a2); const fa = a2 + (90 + an) * D2R; return { kx, ky, ax, ay, toe: [ax + h * .12 * Math.sin(fa), ay + h * .12 * Math.cos(fa)], heel: [ax - h * .035 * Math.sin(fa), ay - h * .035 * Math.cos(fa)] }; };
    if (s.ground == null) { let m = 0; for (let i = 0; i < 100; i++) { const q = i / 100, g = geo(cyc(TH, q), cyc(KN, q), cyc(AN, q)); m = Math.max(m, g.toe[1], g.heel[1]); } s.ground = m + 1; }
    const g = geo(th, kn, an), by = s.ground;
    c.fillStyle = COL.card; c.fillRect(w * .03, by, w * .5, 9);
    if (!RM) s.belt = (s.belt + dt * 60) % 16;
    c.strokeStyle = COL.cy; c.setLineDash([8, 8]); c.lineDashOffset = s.belt; c.beginPath(); c.moveTo(w * .03, by + 4.5); c.lineTo(w * .53, by + 4.5); c.stroke(); c.setLineDash([]);
    c.fillStyle = COL.line; c.fillRect(hx - 40, hy - 14, 80, 9);
    c.lineCap = 'round'; line(c, [[hx, hy], [g.kx, g.ky]], COL.ink, 11); line(c, [[g.kx, g.ky], [g.ax, g.ay]], COL.acc, 8);
    line(c, [[g.ax, g.ay], g.heel], COL.acc, 6); line(c, [g.heel, g.toe], COL.acc, 7);
    const drum = (x, y, r, ang, label) => { c.fillStyle = COL.bg; c.strokeStyle = COL.cy; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); line(c, [[x, y], [x + r * Math.cos(ang), y + r * Math.sin(ang)]], COL.cy, 2); txt(c, label, x + r + 4, y + 4, COL.mute, 9); };
    drum(g.kx, g.ky, 9, kn * 4.8 * D2R, 'capstan 4.8:1'); drum(g.ax, g.ay, 7, an * 5.2 * D2R, '5.2:1'); c.lineCap = 'butt';
    txt(c, s.ph < .6 ? 'stance' : 'swing', w * .28, by + 24, s.ph < .6 ? COL.ok : COL.gold, 10, 'center');
    const ox = w * .57, ow = w * .4, oy = 8, oh = h * .55;
    c.strokeStyle = COL.line; c.lineWidth = 1; c.strokeRect(ox, oy, ow, oh); txt(c, 'thigh phase portrait', ox + 4, oy + 12, COL.mute, 10);
    const X = v => ox + ow / 2 + v / 32 * ow * .42, Y = v => oy + oh / 2 + 6 - v / 130 * oh * .38;
    line(c, s.ref.map(q => [X(q[0]), Y(q[1])]).concat([[X(s.ref[0][0]), Y(s.ref[0][1])]]), 'rgba(214,217,224,.45)', 1.4);
    const thd = (cyc(TH, s.p + .002) - cyc(TH, s.p - .002)) / .004 / s.T * 1.2, rp = s.ref[Math.round(s.ph * 200) % 200];
    dot(c, X(rp[0]), Y(rp[1]), 4, COL.cy); dot(c, X(th), Y(thd), 4.5, COL.acc);
    const ry = oy + oh + 16;
    const bar = (y, lab, v, col) => { txt(c, lab, ox, y, COL.mute, 10); c.fillStyle = COL.card; c.fillRect(ox, y + 4, ow, 6); c.fillStyle = col; c.fillRect(ox, y + 4, ow * v, 6); };
    bar(ry, `true phase ${(s.p * 100).toFixed(0)}%`, s.p, COL.acc); bar(ry + 24, `estimated ${(s.ph * 100).toFixed(0)}%`, s.ph, COL.cy);
    txt(c, `knee ${kn.toFixed(0)}°, reference ${cyc(KN, s.ph).toFixed(0)}°`, ox, ry + 54, COL.ink, 10);
  }
};

/* Signals return: two copies of one simple phase-locked estimator follow the same gait. During an IMU dropout the
   plain one keeps correcting against the last held sample, so its frequency state winds up; the conditioned one
   freezes that state and coasts. The plotted errors are computed live. This is a toy, not the study's method. */
W.reentry = {
  init: s => { W.leg.init(s); s.clk = 0; s.lost = false; s.back = 9; s.held = 0; s.hist = []; s.tk = 0; s.e = [{ f: 0, w: 0 }, { f: 0, w: 0 }];
    s.chart = (c, x, y, w, h, a, b) => { const N = 180, H = s.hist; H.forEach((q, i) => { if (q[2]) { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(x + i / N * w, y, w / N + .6, h); } });
      [[0, b], [1, a]].forEach(([k, col]) => line(c, H.map((q, i) => [x + i / N * w, y + h - 1 - Math.abs(q[k]) * 2 * h * .92]), col, 1.8)); }; },
  draw(c, w, h, t, dt, s) {
    W.leg.draw(c, w, h, t, dt, s);
    const hs = 1 / 500, n = RM ? 0 : Math.min(40, Math.round(dt / hs)), wrap = v => v - Math.round(v), w0 = 1 / 1.2;
    for (let i = 0; i < n; i++) {
      s.clk = (s.clk + hs) % 7; const was = s.lost, p = (s.p - (n - i) * hs / s.T + 2) % 1; s.lost = s.clk > 2.4 && s.clk < 4.1;
      if (s.lost && !was) s.held = p; s.back = s.lost ? 0 : s.back + hs;
      s.e.forEach((e, k) => { const free = k === 1 && s.lost, r = free ? 0 : wrap((s.lost ? s.held : p) - e.f); if (!free) e.w += 9 * r * hs; e.f = (e.f + (w0 + e.w + 6 * r) * hs + 2) % 1; });
      s.tk += hs; if (s.tk > .04) { s.tk = 0; s.hist.push([wrap(s.e[0].f - p), wrap(s.e[1].f - p), s.lost]); if (s.hist.length > 180) s.hist.shift(); }
    }
    txt(c, s.lost ? 'IMU signals lost' : 'IMU signals available', 8, 14, s.lost ? COL.acc : COL.cy, 11);
  }
};

/* 5. Gait under occlusion: the near walker hides the far walker's joints; hidden joints are predicted from their
   last seen motion and the bone lengths (orange); the faint grey skeleton is the truth for comparison */
const pose = (cx, gy, H, ph) => {
  const sw = Math.sin(ph), hip = [cx, gy - H * .52], neck = [cx + 2, gy - H * .86], head = [cx + 3, gy - H * .95];
  const leg = (a, kb) => { const k = [hip[0] + H * .26 * Math.sin(a), hip[1] + H * .26 * Math.cos(a)]; const b = a - kb; return [k, [k[0] + H * .26 * Math.sin(b), k[1] + H * .26 * Math.cos(b)]]; };
  const arm = a => { const e = [neck[0] + H * .17 * Math.sin(a), neck[1] + H * .17 * Math.cos(a)]; return [e, [e[0] + H * .16 * Math.sin(a + .35), e[1] + H * .16 * Math.cos(a + .35)]]; };
  const [kL, aL] = leg(.42 * sw, Math.max(0, -Math.cos(ph)) * .9), [kR, aR] = leg(-.42 * sw, Math.max(0, Math.cos(ph)) * .9);
  const [eL, wL] = arm(-.4 * sw), [eR, wR] = arm(.4 * sw);
  return { head, neck, hip, kL, aL, kR, aR, eL, wL, eR, wR };
};
const BONES = [['head', 'neck'], ['neck', 'hip'], ['hip', 'kL'], ['kL', 'aL'], ['hip', 'kR'], ['kR', 'aR'], ['neck', 'eL'], ['eL', 'wL'], ['neck', 'eR'], ['eR', 'wR']];
const PARENT = { neck: 'head', hip: 'neck', kL: 'hip', aL: 'kL', kR: 'hip', aR: 'kR', eL: 'neck', wL: 'eL', eR: 'neck', wR: 'eR' };
W.gait = {
  init: s => { s.est = null; s.vel = {}; s.errSum = 0; s.errN = 0; },
  draw(c, w, h, t, dt, s) {
    c.fillStyle = COL.bg; c.fillRect(0, 0, w, h);
    const gy = h * .9; line(c, [[0, gy + 2], [w, gy + 2]], COL.line, 1.5);
    const off = RM ? 0 : (t * 18) % 24; for (let x = -off; x < w; x += 24) line(c, [[x, gy + 6], [x + 10, gy + 6]], 'rgba(77,61,66,.8)', 1);
    const ph = RM ? 1 : t * 5, near = pose(w * .45, gy, h * .78, ph), far = pose(w * .45 + w * .2 * Math.sin(t * .35), gy - h * .06, h * .66, ph + 1.3);
    const xs = Object.values(near).map(p => p[0]), mn = Math.min(...xs) - 7, mx = Math.max(...xs) + 7;
    const hidden = p => p[0] > mn && p[0] < mx && p[1] > near.head[1] - 10;
    if (!s.est) { s.est = {}; for (const k in far) { s.est[k] = far[k].slice(); s.vel[k] = [0, 0]; } }
    const H = {};
    for (const k in far) {
      H[k] = hidden(far[k]);
      if (!H[k]) { if (dt > 0) s.vel[k] = [(far[k][0] - s.est[k][0]) / dt, (far[k][1] - s.est[k][1]) / dt]; s.est[k] = far[k].slice(); }
      else { s.vel[k] = [s.vel[k][0] * Math.exp(-dt * 2), s.vel[k][1] * Math.exp(-dt * 2)]; s.est[k][0] += s.vel[k][0] * dt; s.est[k][1] += s.vel[k][1] * dt; }
    }
    /* keep predicted bones at their true lengths (lengths learnt while visible) */
    for (const k of ['neck', 'hip', 'kL', 'kR', 'eL', 'eR', 'aL', 'aR', 'wL', 'wR']) if (H[k]) { const pa = s.est[PARENT[k]], L = Math.hypot(far[k][0] - far[PARENT[k]][0], far[k][1] - far[PARENT[k]][1]); const dx = s.est[k][0] - pa[0], dy = s.est[k][1] - pa[1], d = Math.hypot(dx, dy) || 1; s.est[k] = [pa[0] + dx / d * L, pa[1] + dy / d * L]; }
    let e = 0, m = 0; for (const k in far) if (H[k]) { e += Math.hypot(s.est[k][0] - far[k][0], s.est[k][1] - far[k][1]); m++; }
    BONES.forEach(([a, b]) => line(c, [far[a], far[b]], 'rgba(189,182,185,.22)', 1.5));
    BONES.forEach(([a, b]) => { const hid = H[a] || H[b]; line(c, [s.est[a], s.est[b]], hid ? COL.acc : 'rgba(214,217,224,.7)', 2.4, hid ? [4, 3] : []); });
    for (const k in far) { const p = s.est[k]; if (H[k]) { c.strokeStyle = COL.acc; c.lineWidth = 1.8; c.beginPath(); c.arc(p[0], p[1], 4, 0, TAU); c.stroke(); } else dot(c, p[0], p[1], 3.2, COL.cy); }
    c.lineCap = 'round'; BONES.forEach(([a, b]) => line(c, [near[a], near[b]], '#4a3f43', 13)); c.lineCap = 'butt';
    dot(c, near.head[0], near.head[1], 11, '#4a3f43'); BONES.forEach(([a, b]) => line(c, [near[a], near[b]], COL.ink, 2)); Object.values(near).forEach(p => dot(c, p[0], p[1], 3, COL.ink));
    txt(c, 'visible joints', 10, 16, COL.cy, 11); txt(c, `hidden, predicted (${m} now)`, 10, 32, COL.acc, 11); txt(c, 'grey: ground truth', 10, 48, COL.mute, 10);
  }
};

/* 6. Agri-drone: serpentine survey; a disease must appear in 3 of the last 5 frames before a 2 s spray; treated trees are logged on the map */
W.agri = {
  init: s => {
    const r = rng(11); s.trees = [];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) s.trees.push({ i, j, sick: r() < .3, done: false });
    s.d = 0; s.win = []; s.tick = 0; s.spray = 0; s.pins = [];
  },
  draw(c, w, h, t, dt, s) {
    c.fillStyle = '#17191a'; c.fillRect(0, 0, w, h);
    const gx = i => w * (.12 + i * .152), gy = j => h * (.16 + j * .22);
    const rows = 4, Lrow = gx(5) - gx(0) + w * .1, total = rows * Lrow + (rows - 1) * (gy(1) - gy(0));
    if (!RM && s.spray <= 0) s.d += dt * w * .12;
    if (s.d > total + 20) W.agri.init(s);
    /* position along serpentine */
    let d = s.d, x = gx(0) - w * .05, y = gy(0);
    for (let j = 0; j < rows; j++) { const dir = j % 2 ? -1 : 1, x0 = dir > 0 ? gx(0) - w * .05 : gx(5) + w * .05;
      if (d <= Lrow) { x = x0 + dir * d; y = gy(j); break; } d -= Lrow;
      const gap = gy(1) - gy(0); if (j < rows - 1 && d <= gap) { x = x0 + dir * Lrow; y = gy(j) + d; break; } d -= gap; x = x0 + dir * Lrow; y = gy(rows - 1); }
    /* trees */
    s.trees.forEach(tr => { const X = gx(tr.i), Y = gy(tr.j); dot(c, X, Y, 14, tr.done ? '#5d6a60' : '#7d8b80'); if (tr.sick && !tr.done) { dot(c, X - 4, Y - 3, 3, '#c9a227'); dot(c, X + 5, Y + 4, 2.5, '#8a5a1c'); } });
    s.pins.forEach(p => { c.fillStyle = COL.acc; c.beginPath(); c.moveTo(p[0], p[1] - 4); c.arc(p[0], p[1] - 10, 5, Math.PI * .8, Math.PI * .2); c.closePath(); c.fill(); });
    /* frames at 5 Hz */
    const fr = w * .085, inView = s.trees.find(tr => !tr.done && Math.abs(gx(tr.i) - x) < fr && Math.abs(gy(tr.j) - y) < fr);
    s.tick += dt;
    if (s.tick > .2 && s.spray <= 0) { s.tick = 0; s.win.push(inView && inView.sick && Math.random() > .2 ? 1 : 0); if (s.win.length > 5) s.win.shift();
      if (inView && inView.sick && s.win.reduce((a, b) => a + b, 0) >= 3) { s.spray = 2; inView.done = true; s.pins.push([gx(inView.i), gy(inView.j)]); s.win = []; } }
    if (s.spray > 0) { s.spray -= dt * 1.6; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + t * 3; dot(c, x + Math.cos(a) * (8 + (t * 40 + k * 7) % 18), y + Math.sin(a) * (8 + (t * 40 + k * 7) % 18), 1.6, 'rgba(214,217,224,.9)'); } }
    c.strokeStyle = 'rgba(214,217,224,.8)'; c.lineWidth = 1.2; c.strokeRect(x - fr, y - fr, fr * 2, fr * 2);
    /* drone */
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { line(c, [[x, y], [x + a * 9, y + b * 9]], COL.ink, 2); c.strokeStyle = COL.cy; c.beginPath(); c.arc(x + a * 9, y + b * 9, 4.5, 0, TAU); c.stroke(); }
    dot(c, x, y, 3.5, COL.acc);
    /* frame window readout */
    const k = s.win.reduce((a, b) => a + b, 0);
    c.fillStyle = 'rgba(17,16,18,.85)'; c.fillRect(w - 150, 6, 144, 36);
    txt(c, s.spray > 0 ? 'confirmed: spraying' : `disease in ${k} of last 5 frames`, w - 144, 20, s.spray > 0 ? COL.cy : COL.ink, 10);
    for (let i = 0; i < 5; i++) { c.fillStyle = s.win[i] ? COL.acc : COL.line; c.fillRect(w - 144 + i * 14, 27, 11, 9); }
  }
};

/* 7. Teleoperation: MediaPipe-style hand landmarks drive a 2-link arm; pinch closes the gripper */
W.teleop = {
  draw(c, w, h, t, dt, s) {
    c.fillStyle = COL.bg; c.fillRect(0, 0, w, h);
    const q = RM ? 1 : t;
    const hx = w * .22 + w * .07 * Math.sin(q * .9), hy = h * .52 + h * .12 * Math.sin(q * 1.8), pinch = .5 + .5 * Math.sin(q * 1.3);
    c.strokeStyle = COL.line; c.strokeRect(10, 24, w * .4, h - 44); txt(c, 'camera view', 14, 18, COL.mute, 10);
    const sc = h * .0034;
    const fingers = [[-28, 'th'], [-12], [0], [12], [24]];
    const wr = [hx, hy + 34 * sc * 10 / 10 + 30];
    const tips = [];
    fingers.forEach((f, i) => {
      const base = [hx + f[0] * sc * 8 / 8, hy], ang = i === 0 ? -.9 + pinch * .5 : -Math.PI / 2 + (i - 2) * .12, len = i === 0 ? 30 : 38 - Math.abs(i - 2) * 4;
      const bend = i === 1 ? (1 - pinch) * .9 : .15;
      const j1 = [base[0] + Math.cos(ang) * len * .45, base[1] + Math.sin(ang) * len * .45], j2 = [j1[0] + Math.cos(ang + bend) * len * .32, j1[1] + Math.sin(ang + bend) * len * .32], j3 = [j2[0] + Math.cos(ang + bend * 1.6) * len * .25, j2[1] + Math.sin(ang + bend * 1.6) * len * .25];
      const b0 = i === 0 ? [hx - 18, hy + 14] : base;
      line(c, [wr, b0, j1, j2, j3], 'rgba(255,255,255,.9)', 1.6);
      [b0, j1, j2, j3].forEach(p => dot(c, p[0], p[1], 2.4, COL.ok)); tips.push(j3);
    });
    dot(c, wr[0], wr[1], 3, COL.ok);
    const pd = Math.hypot(tips[0][0] - tips[1][0], tips[0][1] - tips[1][1]);
    line(c, [tips[0], tips[1]], COL.gold, 1, [3, 3]); txt(c, 'pinch', (tips[0][0] + tips[1][0]) / 2 + 4, (tips[0][1] + tips[1][1]) / 2, COL.gold, 9);
    /* link */
    const lx0 = w * .43, lx1 = w * .55; line(c, [[lx0, h * .5], [lx1, h * .5]], COL.line, 1.5, [3, 4]);
    dot(c, lerp(lx0, lx1, (t * .9) % 1), h * .5, 3, COL.cy); txt(c, 'TCP', (lx0 + lx1) / 2, h * .5 - 8, COL.cy, 10, 'center');
    /* arm, target from normalised hand position */
    const bx = w * .66, by = h * .86, L1 = h * .32, L2 = h * .28;
    const nx = (hx - w * .22) / (w * .07), ny = (hy - h * .52) / (h * .12);
    let tx = bx + w * .14 + nx * w * .09, ty = by - h * .42 + ny * h * .12;
    const dx = tx - bx, dy = ty - by, D = clamp(Math.hypot(dx, dy), 10, L1 + L2 - 1);
    const cE = clamp((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1), e = -Math.acos(cE);
    const sT = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(e), L1 + L2 * Math.cos(e));
    /* joints follow the IK targets through PD dynamics, as a real arm lags its command */
    if (s.q == null) { s.q = [sT, e]; s.qd = [0, 0]; }
    const hs = 1 / 400, nn = RM ? 0 : Math.min(30, Math.round(dt / hs)), tgt = [sT, e];
    for (let i = 0; i < nn; i++) for (let j = 0; j < 2; j++) { let err = tgt[j] - s.q[j]; err = Math.atan2(Math.sin(err), Math.cos(err)); const acc = 160 * err - 22 * s.qd[j]; s.qd[j] += acc * hs; s.q[j] += s.qd[j] * hs; }
    const sA = RM ? sT : s.q[0], eA = RM ? e : s.q[1];
    const el = [bx + L1 * Math.cos(sA), by + L1 * Math.sin(sA)], ee = [el[0] + L2 * Math.cos(sA + eA), el[1] + L2 * Math.sin(sA + eA)];
    line(c, [[tx, ty], [tx, ty]], COL.cy, 1);
    c.strokeStyle = 'rgba(214,217,224,.6)'; c.beginPath(); c.arc(tx, ty, 6, 0, TAU); c.stroke();
    c.fillStyle = COL.card; c.fillRect(bx - 18, by, 36, 10);
    c.lineCap = 'round'; line(c, [[bx, by], el], COL.ink, 9); line(c, [el, ee], COL.acc, 7); c.lineCap = 'butt';
    dot(c, bx, by, 6, COL.cy); dot(c, el[0], el[1], 5, COL.cy);
    const g = clamp((pd - 8) / 30, 0, 1) * 9 + 2, ga = sA + eA;
    const nxv = -Math.sin(ga), nyv = Math.cos(ga);
    for (const sg of [1, -1]) line(c, [[ee[0] + nxv * g * sg, ee[1] + nyv * g * sg], [ee[0] + nxv * g * sg + Math.cos(ga) * 12, ee[1] + nyv * g * sg + Math.sin(ga) * 12]], COL.gold, 3);
    txt(c, '6-DOF cobot (2 links shown)', w * .58, 18, COL.mute, 10);
  }
};

/* 8. Industrial cell: camera finds the part, the cobot picks and places it, a person breaking the light curtain triggers a protective stop */
W.cell = {
  init: s => { s.ct = 0; s.stack = 0; s.wall = 0; s.prev = 0; },
  draw(c, w, h, t, dt, s) {
    c.fillStyle = COL.bg; c.fillRect(0, 0, w, h);
    s.wall += dt; const pc = s.wall % 14;
    const person = pc > 9 && pc < 11.5, intrude = pc > 9.6 && pc < 11;
    if (!intrude && !RM) s.ct += dt;
    const T = 4, q = s.ct % T;
    if (q < s.prev) s.stack = (s.stack + 1) % 6; s.prev = q;
    const cy = h * .78, pickX = w * .3, placeX = w * .62, bx0 = w * .66 * 0 + w * .34;
    /* conveyor */
    c.fillStyle = COL.card; c.fillRect(0, cy, w * .44, 12);
    for (let x = -((s.ct * 30) % 16); x < w * .44; x += 16) line(c, [[x, cy + 6], [x + 8, cy + 6]], COL.line, 2);
    /* camera */
    const camX = pickX, camY = 26; c.fillStyle = COL.mute; c.fillRect(camX - 8, camY - 6, 16, 10);
    c.fillStyle = 'rgba(214,217,224,.07)'; c.beginPath(); c.moveTo(camX, camY); c.lineTo(camX - 34, cy); c.lineTo(camX + 34, cy); c.closePath(); c.fill(); txt(c, 'vision', camX + 12, camY + 3, COL.cy, 10);
    /* robot kinematics: shoulder at base, gripper target */
    const base = [w * .46, cy + 4], L1 = h * .36, L2 = h * .34;
    const up = cy - h * .35, down = cy - 16;
    let gx, gyv, hold = false, boxX = null;
    if (q < 1) { gx = lerp(placeX, pickX, ease(q)); gyv = up; boxX = lerp(-20, pickX, q); }
    else if (q < 1.5) { gx = pickX; gyv = lerp(up, down, Math.sin((q - 1) / .5 * Math.PI)); boxX = pickX; hold = q > 1.25; }
    else if (q < 3) { gx = lerp(pickX, placeX, ease((q - 1.5) / 1.5)); gyv = up; hold = true; }
    else if (q < 3.4) { gx = placeX; gyv = lerp(up, cy - 18 - s.stack * 10, Math.sin((q - 3) / .4 * Math.PI)); hold = q < 3.2; }
    else { gx = placeX; gyv = up; }
    if (boxX != null && !hold) { c.fillStyle = COL.gold; c.fillRect(boxX - 10, cy - 16, 20, 16); if (Math.abs(boxX - pickX) < 34) { c.strokeStyle = COL.cy; c.strokeRect(boxX - 13, cy - 19, 26, 22); } }
    /* pallet */
    c.fillStyle = '#5a4630'; c.fillRect(placeX - 18, cy + 2, 36, 8);
    for (let k = 0; k < s.stack; k++) { c.fillStyle = COL.gold; c.fillRect(placeX - 10, cy - 14 - k * 10 + 2, 20, 10); c.strokeStyle = COL.bg; c.strokeRect(placeX - 10, cy - 14 - k * 10 + 2, 20, 10); }
    const tx = gx, ty = gyv - 24, dx = tx - base[0], dy = ty - base[1], D = clamp(Math.hypot(dx, dy), 10, L1 + L2 - 1);
    const e = Math.acos(clamp((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1)), sA = Math.atan2(dy, dx) - Math.atan2(L2 * Math.sin(e), L1 + L2 * Math.cos(e));
    const el = [base[0] + L1 * Math.cos(sA), base[1] + L1 * Math.sin(sA)];
    c.fillStyle = COL.card; c.fillRect(base[0] - 16, base[1], 32, h - base[1]);
    c.lineCap = 'round'; line(c, [base, el], COL.ink, 9); line(c, [el, [tx, ty]], COL.acc, 7); line(c, [[tx, ty], [tx, gyv - 6]], COL.mute, 3); c.lineCap = 'butt';
    dot(c, base[0], base[1], 6, COL.cy); dot(c, el[0], el[1], 5, COL.cy);
    const gw = hold ? 11 : 15; line(c, [[tx - gw, gyv - 6], [tx - gw, gyv + 2]], COL.gold, 3); line(c, [[tx + gw, gyv - 6], [tx + gw, gyv + 2]], COL.gold, 3); line(c, [[tx - gw, gyv - 6], [tx + gw, gyv - 6]], COL.gold, 3);
    if (hold && q >= 1.25) { c.fillStyle = COL.gold; c.fillRect(tx - 10, gyv - 4, 20, 16); }
    /* light curtain */
    const lx = w * .8; c.fillStyle = COL.mute; c.fillRect(lx - 3, 30, 6, cy - 22);
    for (let y = 40; y < cy; y += 12) line(c, [[lx - 1, y], [lx + 1, y]], intrude ? COL.acc : 'rgba(255,255,255,.9)', 3);
    c.fillStyle = intrude ? 'rgba(232,72,95,.15)' : 'rgba(255,255,255,.05)'; c.fillRect(lx - 4, 30, 8, cy - 22);
    if (person) { const k = pc < 9.6 ? (pc - 9) / .6 : pc > 11 ? 1 - (pc - 11) / .5 : 1, px = lerp(w + 14, lx + 2, k); dot(c, px, cy - 70, 8, COL.vio); line(c, [[px, cy - 62], [px, cy - 25]], COL.vio, 6); line(c, [[px, cy - 50], [px - 18 * k, cy - 46]], COL.vio, 4); line(c, [[px, cy - 25], [px - 6, cy]], COL.vio, 4); line(c, [[px, cy - 25], [px + 6, cy]], COL.vio, 4); }
    txt(c, intrude ? 'curtain broken: protective stop' : 'light curtain clear', w - 8, 18, intrude ? COL.acc : COL.ok, 11, 'right');
  }
};

/* 9. DQN: a point agent with 16 range rays and the goal bearing on a random box map */
W.dqn = {
  init: s => {
    s.seed = (s.seed || 3) + 1; const r = rng(s.seed * 97); const G = 26, Hh = 15; s.G = G; s.Hh = Hh;
    s.map = new Uint8Array(G * Hh);
    for (let k = 0; k < 11; k++) { const bw = 1 + (r() * 3 | 0), bh = 1 + (r() * 3 | 0), x = 3 + (r() * (G - 6 - bw) | 0), y = (r() * (Hh - bh) | 0); for (let j = y; j < y + bh; j++) for (let i = x; i < x + bw; i++) s.map[j * G + i] = 1; }
    s.start = [1, 1 + (r() * (Hh - 2) | 0)]; s.goal = [G - 2, 1 + (r() * (Hh - 2) | 0)];
    s.map[s.start[1] * G + s.start[0]] = 0; s.map[s.goal[1] * G + s.goal[0]] = 0;
    /* route for the illustration: breadth-first search on the grid */
    const prev = new Int32Array(G * Hh).fill(-2), Q = [s.start[1] * G + s.start[0]]; prev[Q[0]] = -1;
    while (Q.length) { const u = Q.shift(), ux = u % G, uy = u / G | 0; if (ux === s.goal[0] && uy === s.goal[1]) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const vx = ux + dx, vy = uy + dy; if (vx < 0 || vy < 0 || vx >= G || vy >= Hh) continue; const v = vy * G + vx; if (s.map[v] || prev[v] !== -2) continue; if (dx && dy && (s.map[uy * G + vx] || s.map[vy * G + ux])) continue; prev[v] = u; Q.push(v); } }
    s.path = []; let u = s.goal[1] * G + s.goal[0]; if (prev[u] === -2) return W.dqn.init(s);
    for (; u >= 0; u = prev[u]) s.path.unshift([u % G + .5, (u / G | 0) + .5]);
    s.d = 0; s.pause = 0;
  },
  draw(c, w, h, t, dt, s) {
    c.fillStyle = COL.bg; c.fillRect(0, 0, w, h);
    const G = s.G, Hh = s.Hh, cs = Math.min(w / G, (h - 4) / Hh), ox = (w - cs * G) / 2, oy = (h - cs * Hh) / 2;
    for (let j = 0; j < Hh; j++) for (let i = 0; i < G; i++) if (s.map[j * G + i]) { c.fillStyle = '#3b3236'; c.fillRect(ox + i * cs, oy + j * cs, cs + .5, cs + .5); }
    c.strokeStyle = COL.line; c.strokeRect(ox, oy, cs * G, cs * Hh);
    /* agent along route */
    const Ls = [0]; for (let i = 1; i < s.path.length; i++) Ls.push(Ls[i - 1] + Math.hypot(s.path[i][0] - s.path[i - 1][0], s.path[i][1] - s.path[i - 1][1]));
    if (!RM) { if (s.d >= Ls[Ls.length - 1]) { s.pause += dt; if (s.pause > 1) W.dqn.init(s); } else s.d += dt * 5; }
    let i = 1; while (i < Ls.length - 1 && Ls[i] < s.d) i++;
    const k = clamp((s.d - Ls[i - 1]) / (Ls[i] - Ls[i - 1] || 1), 0, 1), ax = lerp(s.path[i - 1][0], s.path[i][0], k), ay = lerp(s.path[i - 1][1], s.path[i][1], k);
    const solid = (x, y) => x < 0 || y < 0 || x >= G || y >= Hh || s.map[(y | 0) * G + (x | 0)];
    for (let r = 0; r < 16; r++) { const a = r / 16 * TAU; let d = 0; while (d < 8 && !solid(ax + Math.cos(a) * d, ay + Math.sin(a) * d)) d += .08;
      const ex = ox + (ax + Math.cos(a) * d) * cs, ey = oy + (ay + Math.sin(a) * d) * cs;
      line(c, [[ox + ax * cs, oy + ay * cs], [ex, ey]], d < 8 ? 'rgba(232,72,95,.55)' : 'rgba(214,217,224,.25)', 1); if (d < 8) dot(c, ex, ey, 1.8, COL.acc); }
    line(c, [[ox + ax * cs, oy + ay * cs], [ox + (s.goal[0] + .5) * cs, oy + (s.goal[1] + .5) * cs]], 'rgba(255,255,255,.6)', 1, [3, 4]);
    dot(c, ox + (s.goal[0] + .5) * cs, oy + (s.goal[1] + .5) * cs, cs * .45, COL.ok);
    dot(c, ox + ax * cs, oy + ay * cs, cs * .38, COL.cy);
    txt(c, 'range rays', 8, h - 8, COL.acc, 10); txt(c, 'goal bearing', w - 8, h - 8, COL.ok, 10, 'right');
  }
};

window.PortfolioAnim = W; window.LegCycle = { th: p => cyc(TH, p), kn: p => cyc(KN, p), an: p => cyc(AN, p) }; let S3 = null, clockT = 0, clockD = 0; /* exposed for testing */
/* runner: sizes each canvas, animates only what is on screen */
/* drag to look around a 3D scene */
const orbit = (cv, st, redraw) => {
  let d = null; cv.classList.add('drag');
  cv.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY, st.dy || 0, st.dp || 0, st.yaw, st.pit]; st.held = true; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!d) return; const x = e.clientX - d[0], y = e.clientY - d[1]; st.dy = d[2] - x * .008; st.dp = clamp(d[3] + y * .006, -1.2, 1.2); if (st.yaw != null) { st.yaw = d[4] + x * .01; st.pit = clamp(d[5] + y * .01, .1, 1.3); } redraw && redraw(); });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { d = null; st.held = false; });
};
const ANIMS = [];
$$('canvas[data-w]').forEach(cv => {
  const def = W[cv.dataset.w]; if (!def) return;
  const a = { cv, c: cv.getContext('2d'), def, s: {}, w: 0, h: 0, vis: false };
  def.init && def.init(a.s);
  const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); a.w = r.width; a.h = r.height; cv.width = r.width * d; cv.height = r.height * d; a.c.setTransform(d, 0, 0, d, 0, 0); a.s.ground = null; if (a.w && a.vis) def.draw(a.c, a.w, a.h, clockT || 2, 0, a.s); };
  new ResizeObserver(fit).observe(cv);
  new IntersectionObserver(e => { a.vis = e[e.length - 1].isIntersecting; if (RM && a.vis && a.w) def.draw(a.c, a.w, a.h, 2, 0, a.s); }, { rootMargin: '80px' }).observe(cv);
  if (cv.closest('.stage')) orbit(cv, a.s, () => RM && def.draw(a.c, a.w, a.h, 2, 0, a.s));
  ANIMS.push(a);
});

/* ================= HOSPITAL FLOOR SIMULATION (featured section) ================= */
const GW = 40, GH = 24, cv = $('#simCv'), cx = cv.getContext('2d');
const Gm = new Uint8Array(GW * GH), Z = new Uint8Array(GW * GH);
const wall = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) Gm[y * GW + x] = 1; };
wall(0, 0, GW - 1, 0); wall(0, GH - 1, GW - 1, GH - 1); wall(0, 0, 0, GH - 1); wall(GW - 1, 0, GW - 1, GH - 1);
wall(5, 1, 12, 6); wall(5, 17, 12, 22); wall(27, 1, 34, 6); wall(27, 17, 34, 22);
wall(16, 7, 23, 7); wall(16, 16, 23, 16); wall(16, 7, 16, 16); wall(23, 7, 23, 16);
for (const y of [11, 12]) { Gm[y * GW + 16] = 0; Gm[y * GW + 23] = 0; }
for (let y = 8; y <= 15; y++) for (let x = 16; x <= 23; x++) if (!Gm[y * GW + x]) Z[y * GW + x] = 1;
wall(14, 19, 15, 20); wall(25, 3, 25, 4); wall(3, 3, 3, 4); wall(36, 19, 37, 19);
const free = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && !Gm[(y | 0) * GW + (x | 0)];
const S = { aware: 1, pray: 1, crowd: 16, run: !RM, trips: 0, praySteps: 0, veto: 0, hit: 0, last: null };
const A = [3, 12], B = [37, 12];
let robot, peds, path, goal, tStart, simT = 0, vetoOn = false, lastHit = -9, blockT = 0;
const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
const plan = (s0, g) => {
  const price = S.aware ? (S.pray ? 4 : .3) : 0, d = new Float64Array(GW * GH).fill(Infinity), pr = new Int32Array(GW * GH).fill(-1), done = new Uint8Array(GW * GH);
  const si = s0[1] * GW + s0[0], gi = g[1] * GW + g[0]; d[si] = 0;
  for (;;) {
    let u = -1, best = Infinity; for (let i = 0; i < GW * GH; i++) if (!done[i] && d[i] < best) { best = d[i]; u = i; }
    if (u < 0 || u === gi) break; done[u] = 1; const ux = u % GW, uy = (u / GW) | 0;
    for (const [dx, dy, cst] of NB) {
      const vx = ux + dx, vy = uy + dy; if (!free(vx, vy)) continue; if (dx && dy && (!free(ux + dx, uy) || !free(ux, uy + dy))) continue;
      const v = vy * GW + vx; let near = 0; for (const [ax, ay] of NB) if (!free(vx + ax, vy + ay)) near = .35;
      const nd = d[u] + cst * (1 + near + (Z[v] ? price : 0)); if (nd < d[v]) { d[v] = nd; pr[v] = u; }
    }
  }
  const p = []; for (let i = gi; i >= 0; i = pr[i]) p.unshift([i % GW + .5, ((i / GW) | 0) + .5]); return p;
};
const randFree = () => { for (;;) { const x = 1 + Math.random() * (GW - 2), y = 1 + Math.random() * (GH - 2); if (free(x, y) && !Z[(y | 0) * GW + (x | 0)] && Math.hypot(x - A[0], y - A[1]) > 4 && Math.hypot(x - B[0], y - B[1]) > 4) return [x, y]; } };
const kinds = ['staff', 'patient', 'attendant', 'wheel'];
const praying = () => [{ x: 18.6, y: 9.4, v: 0, a: 0, kind: 'still' }, { x: 21.4, y: 14.4, v: 0, a: 0, kind: 'still' }];
const reset = () => {
  robot = { x: A[0] + .5, y: A[1] + .5, h: 0, i: 1 }; goal = B; path = plan(A, B); tStart = simT;
  peds = []; for (let k = 0; k < S.crowd; k++) { const [x, y] = randFree(), kind = kinds[k % 4]; peds.push({ x, y, a: Math.random() * TAU, v: kind === 'wheel' ? .55 : kind === 'patient' ? .45 : .8, kind }); }
  if (S.pray) peds.push(...praying());
};
const replan = () => { path = plan([Math.floor(robot.x), Math.floor(robot.y)], goal); robot.i = Math.min(1, path.length - 1); };
const step = dt => {
  simT += dt;
  for (const p of peds) {
    if (!p.v) continue;
    p.a += (Math.random() - .5) * 1.6 * dt;
    if (Math.hypot(p.x - robot.x, p.y - robot.y) < 1.8) { const aw = Math.atan2(p.y - robot.y, p.x - robot.x); p.a += Math.atan2(Math.sin(aw - p.a), Math.cos(aw - p.a)) * 2.5 * dt; }
    const nx = p.x + Math.cos(p.a) * p.v * dt, ny = p.y + Math.sin(p.a) * p.v * dt;
    if (!free(nx, ny) || (S.pray && Z[(ny | 0) * GW + (nx | 0)] && !Z[(p.y | 0) * GW + (p.x | 0)])) { p.a += Math.PI * (.6 + Math.random() * .8); continue; }
    p.x = nx; p.y = ny;
  }
  const tg = path[robot.i]; if (!tg) return;
  const dx = tg[0] - robot.x, dy = tg[1] - robot.y, dist = Math.hypot(dx, dy);
  const dh = Math.atan2(Math.sin(Math.atan2(dy, dx) - robot.h), Math.cos(Math.atan2(dy, dx) - robot.h));
  const V = 3.2, look = V * .6; const pts = [[robot.x, robot.y]]; let acc = 0, px = robot.x, py = robot.y;
  for (let j = robot.i; j < path.length && acc < look; j++) { const q = path[j], L = Math.hypot(q[0] - px, q[1] - py), k = Math.min(1, (look - acc) / (L || 1)); pts.push([px + (q[0] - px) * k, py + (q[1] - py) * k]); acc += L; px = q[0]; py = q[1]; }
  let block = false;
  for (const p of peds) { const fx = p.x + Math.cos(p.a) * p.v * .6, fy = p.y + Math.sin(p.a) * p.v * .6;
    for (let j = 1; j < pts.length; j++) { const [a1, b1] = pts[j - 1], [a2, b2] = pts[j]; for (let s = 0; s <= 4; s++) { const sx = a1 + (a2 - a1) * s / 4, sy = b1 + (b2 - b1) * s / 4; if (Math.hypot(sx - p.x, sy - p.y) < .85 || Math.hypot(sx - fx, sy - fy) < .85) block = true; } } }
  if (block && !vetoOn) { S.veto++; blockT = 0; }
  vetoOn = block;
  if (block) { blockT += dt; if (blockT > 2.5) { for (const p of peds) { if (!p.v) continue; if (Math.hypot(p.x - robot.x, p.y - robot.y) < 2.6) { const aw = Math.atan2(p.y - robot.y, p.x - robot.x) + Math.PI / 2 * (Math.random() < .5 ? 1 : -1), nx = p.x + Math.cos(aw) * .8, ny = p.y + Math.sin(aw) * .8; p.a = aw; if (free(nx, ny)) { p.x = nx; p.y = ny; } } } blockT = 1.5; } }
  else { robot.h += clamp(dh, -4 * dt, 4 * dt); const sp = V * Math.max(.25, Math.cos(dh)); robot.x += Math.cos(robot.h) * Math.min(sp * dt, dist); robot.y += Math.sin(robot.h) * Math.min(sp * dt, dist); if (Z[(robot.y | 0) * GW + (robot.x | 0)]) S.praySteps++; }
  for (const p of peds) if (Math.hypot(p.x - robot.x, p.y - robot.y) < .45 && simT - lastHit > 1.5) { S.hit++; lastHit = simT; }
  if (dist < .35) { robot.i++; if (robot.i >= path.length) { S.trips++; S.last = simT - tStart; tStart = simT; goal = goal === B ? A : B; replan(); } }
};
let cw = 0, cs = 0;
const size = () => { const r = cv.getBoundingClientRect(); cw = r.width; cs = cw / GW; const d = devicePixelRatio || 1; cv.width = cw * d; cv.height = cs * GH * d; cv.style.height = cs * GH + 'px'; cx.setTransform(d, 0, 0, d, 0, 0); };
const lbl = (t, x, y, col) => { cx.fillStyle = col || COL.mute; cx.font = `600 ${Math.max(10, cs * .62)}px Archivo,sans-serif`; cx.textAlign = 'center'; cx.fillText(t, x * cs, y * cs); };
const simView = {};
const readSim = () => { $('#sTrips').textContent = S.trips; $('#sTime').textContent = S.last == null ? '-' : S.last.toFixed(1) + ' s'; $('#sPray').textContent = S.praySteps; $('#sVeto').textContent = S.veto; $('#sHit').textContent = S.hit; };
const drawSim = () => {
  if (!cs) return;
  if (S3) { if (!simView.v) { simView.v = S3.bigFloor(GW, GH, Gm, Z, A, B); orbit(cv, simView.v.s, drawSim); } simView.v.draw(cx, cw, cs * GH, S, robot, peds, path, vetoOn, simT, clockD); return readSim(); }
  cx.fillStyle = '#111012'; cx.fillRect(0, 0, cw, cs * GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; if (Gm[i]) { cx.fillStyle = '#3b3236'; cx.fillRect(x * cs, y * cs, cs + .5, cs + .5); } else if (Z[i]) { cx.fillStyle = S.pray ? 'rgba(232,72,95,.28)' : 'rgba(232,72,95,.09)'; cx.fillRect(x * cs, y * cs, cs + .5, cs + .5); } }
  lbl('Male ward', 8.5, 4.2, '#ffffff'); lbl('Female ward', 8.5, 20.2, '#ffffff'); lbl('Male ward', 30.5, 4.2, '#ffffff'); lbl('Female ward', 30.5, 20.2, '#ffffff');
  lbl(S.pray ? 'Prayer room (prayer time)' : 'Prayer room', 19.5, 11.9, '#f4a9b4');
  lbl('Nurse station', 4.4, 10.2); lbl('Emergency', 35.6, 10.2);
  cx.fillStyle = COL.cy; cx.fillRect((A[0] + .15) * cs, (A[1] + .15) * cs, cs * .7, cs * .7); cx.fillStyle = COL.ok; cx.fillRect((B[0] + .15) * cs, (B[1] + .15) * cs, cs * .7, cs * .7);
  if (path) { cx.strokeStyle = 'rgba(214,217,224,.55)'; cx.setLineDash([cs * .3, cs * .3]); cx.lineWidth = Math.max(1.5, cs * .12); cx.beginPath(); cx.moveTo(robot.x * cs, robot.y * cs); for (let j = robot.i; j < path.length; j++) cx.lineTo(path[j][0] * cs, path[j][1] * cs); cx.stroke(); cx.setLineDash([]); }
  for (const p of peds) { const X = p.x * cs, Y = p.y * cs, r = cs * .32;
    cx.fillStyle = p.kind === 'staff' ? COL.cy : p.kind === 'patient' ? '#ffffff' : p.kind === 'attendant' ? COL.gold : p.kind === 'still' ? '#f4a9b4' : COL.vio;
    if (p.kind === 'wheel') cx.fillRect(X - r, Y - r, 2 * r, 2 * r); else { cx.beginPath(); cx.arc(X, Y, r, 0, TAU); cx.fill(); if (p.kind === 'attendant') { cx.beginPath(); cx.arc(X - Math.sin(p.a) * r * 2.2, Y + Math.cos(p.a) * r * 2.2, r * .85, 0, TAU); cx.fill(); } } }
  cx.save(); cx.translate(robot.x * cs, robot.y * cs); cx.rotate(robot.h);
  cx.fillStyle = vetoOn ? 'rgba(232,72,95,.45)' : 'rgba(232,72,95,.18)'; cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, cs * 2, -.45, .45); cx.closePath(); cx.fill();
  cx.fillStyle = COL.acc; cx.fillRect(-cs * .55, -cs * .38, cs * 1.1, cs * .76); cx.fillStyle = '#1a0b06'; cx.fillRect(cs * .25, -cs * .25, cs * .22, cs * .5); cx.restore();
  if (vetoOn) lbl('veto: stop', robot.x, robot.y - 1, COL.acc);
  $('#sTrips').textContent = S.trips; $('#sTime').textContent = S.last == null ? '-' : S.last.toFixed(1) + ' s'; $('#sPray').textContent = S.praySteps; $('#sVeto').textContent = S.veto; $('#sHit').textContent = S.hit;
};
new ResizeObserver(() => { size(); drawSim(); }).observe(cv);
let simVis = false; new IntersectionObserver(e => simVis = e[0].isIntersecting).observe(cv);
const seg = (id, fn) => $$(id + ' button').forEach(b => b.addEventListener('click', () => { $$(id + ' button').forEach(x => x.setAttribute('aria-pressed', x === b)); fn(+b.dataset.v); drawSim(); }));
seg('#segPlan', v => { S.aware = v; replan(); });
seg('#segPray', v => { S.pray = v; peds = peds.filter(p => p.kind !== 'still'); if (v) peds.push(...praying()); replan(); });
seg('#segCrowd', v => { S.crowd = v; reset(); });
const playB = $('#simPlay'); playB.textContent = S.run ? 'Pause' : 'Play'; playB.setAttribute('aria-pressed', S.run);
playB.addEventListener('click', () => { S.run = !S.run; playB.textContent = S.run ? 'Pause' : 'Play'; playB.setAttribute('aria-pressed', S.run); });
$('#simReset').addEventListener('click', () => { Object.assign(S, { trips: 0, praySteps: 0, veto: 0, hit: 0, last: null }); reset(); drawSim(); });
reset(); size(); drawSim();

/* ================= HERO: THE PERCEIVE-TO-ACT LOOP ================= */
const LP = D.loop, lcv = $('#loopCv'), lc = lcv.getContext('2d');
const L = { w: 0, pi: 0, u: 0, hold: 0, fade: 1, t: 0, vis: true };
const ltabs = $('#loopTabs');
ltabs.innerHTML = LP.platforms.map((p, i) => `<button data-i="${i}" aria-pressed="${i === 0}">${esc(p.name)}<small>${esc(p.project)}</small></button>`).join('');
const pickLoop = (i, user) => { L.pi = i; L.u = 0; L.fade = 0; if (user) L.hold = 2; ltabs.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
ltabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { pickLoop(+b.dataset.i, true); if (RM) { L.fade = 1; drawLoop(); } }));
const wrapText = (c, s, maxW) => { const out = []; let cur = ''; for (const wd of String(s).split(' ')) { const tt = cur ? cur + ' ' + wd : wd; if (c.measureText(tt).width > maxW && cur) { out.push(cur); cur = wd; } else cur = tt; } if (cur) out.push(cur); return out; };
const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

/* the robot drawn in the middle of the loop */
const drawPlatform = (c, kind, cx, cy, r, t) => {
  if (S3 && S3.platform(c, kind, cx, cy, r, t, clockD)) return;
  if (kind === 'service') {
    /* top-down car-like robot sweeping its LiDAR past a walking person */
    const px = cx + r * .75 * Math.cos(t * .7), py = cy - r * .55;
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, sweep = ((t * 2.2) % TAU), d = Math.abs(Math.atan2(Math.sin(a - sweep), Math.cos(a - sweep)));
      line(c, [[cx, cy], [cx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95]], d < .5 ? `rgba(214,217,224,${.55 - d})` : 'rgba(214,217,224,.08)', 1); }
    line(c, [[cx + r * .3, cy], [cx + r * 1.05, cy - r * .3]], 'rgba(255,255,255,.7)', 1.5, [3, 3]);
    c.fillStyle = COL.acc; rrect(c, cx - r * .42, cy - r * .26, r * .84, r * .52, 4); c.fill();
    c.fillStyle = '#1a0b06'; for (const [a, b] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) c.fillRect(cx + a * r - 5, cy + b * r - 2, 10, 4);
    dot(c, cx, cy, r * .1, COL.ink);
    dot(c, px, py, r * .1, COL.gold);
  } else if (kind === 'quadrotor') {
    const psi = .35 * Math.sin(t * 1.6), cs = Math.cos(psi), sn = Math.sin(psi), R2 = (a, b) => [cx + a * cs - b * sn, cy + (a * sn + b * cs) * .62];
    const arms = [[.62, .62], [.62, -.62], [-.62, .62], [-.62, -.62]].map(([a, b]) => [a * r, b * r]);
    arms.forEach(([a, b], i) => line(c, [R2(0, 0), R2(a, b)], i % 2 ? COL.ink : COL.acc, 4));
    arms.forEach(([a, b], i) => { const p = R2(a, b); c.strokeStyle = COL.cy; c.lineWidth = 1.5; c.beginPath(); c.ellipse(p[0], p[1], r * .3, r * .3 * .62, 0, 0, TAU); c.stroke();
      const sp = t * 24 * (i % 2 ? 1 : -1); line(c, [[p[0] + Math.cos(sp) * r * .28, p[1] + Math.sin(sp) * r * .17], [p[0] - Math.cos(sp) * r * .28, p[1] - Math.sin(sp) * r * .17]], 'rgba(255,255,255,.8)', 2); });
    c.fillStyle = COL.card; c.strokeStyle = COL.acc; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r * .14, 0, TAU); c.fill(); c.stroke();
    line(c, [[cx, cy + r * .2], [cx, cy + r * .95]], 'rgba(214,217,224,.5)', 1, [2, 3]);
    c.strokeStyle = 'rgba(214,217,224,.5)'; c.beginPath(); c.ellipse(cx, cy + r * .95, r * .35, r * .1, 0, 0, TAU); c.stroke();
  } else if (kind === 'leg') {
    const p = (t / 1.2) % 1, th = cyc(TH, p) * D2R, kn = cyc(KN, p) * D2R, an = cyc(AN, p) * D2R, L1 = r * .62, L2 = r * .62;
    const hx = cx - r * .15, hy = cy - r * .95, kx = hx + L1 * Math.sin(th), ky = hy + L1 * Math.cos(th), a2 = th - kn, ax = kx + L2 * Math.sin(a2), ay = ky + L2 * Math.cos(a2), fa = a2 + Math.PI / 2 + an;
    c.fillStyle = COL.line; c.fillRect(hx - r * .35, hy - 7, r * .7, 6);
    c.lineCap = 'round'; line(c, [[hx, hy], [kx, ky]], COL.ink, 7); line(c, [[kx, ky], [ax, ay]], COL.acc, 5);
    line(c, [[ax - Math.sin(fa) * r * .08, ay - Math.cos(fa) * r * .08], [ax + Math.sin(fa) * r * .3, ay + Math.cos(fa) * r * .3]], COL.acc, 5); c.lineCap = 'butt';
    for (const [x, y, rr, q] of [[kx, ky, r * .11, cyc(KN, p) * 4.8 * D2R], [ax, ay, r * .08, cyc(AN, p) * 5.2 * D2R]]) { c.fillStyle = COL.bg; c.strokeStyle = COL.cy; c.lineWidth = 2; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); c.stroke(); line(c, [[x, y], [x + rr * Math.cos(q), y + rr * Math.sin(q)]], COL.cy, 1.5); }
    const gy = cy + r * .42; c.strokeStyle = COL.cy; c.setLineDash([6, 6]); c.lineDashOffset = t * 40; c.beginPath(); c.moveTo(cx - r * .9, gy); c.lineTo(cx + r * .9, gy); c.stroke(); c.setLineDash([]);
  } else if (kind === 'cobot') {
    const bx = cx - r * .55, by = cy + r * .55, l1 = r * .75, l2 = r * .65;
    const tx = cx + r * .35 + r * .3 * Math.cos(t * .9), ty = cy - r * .1 + r * .35 * Math.sin(t * 1.8);
    const dx = tx - bx, dy = ty - by, d = clamp(Math.hypot(dx, dy), 5, l1 + l2 - 1), e = -Math.acos(clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1)), s0 = Math.atan2(dy, dx) - Math.atan2(l2 * Math.sin(e), l1 + l2 * Math.cos(e));
    const el = [bx + l1 * Math.cos(s0), by + l1 * Math.sin(s0)], ee = [el[0] + l2 * Math.cos(s0 + e), el[1] + l2 * Math.sin(s0 + e)];
    c.fillStyle = COL.card; c.fillRect(bx - r * .22, by, r * .44, r * .14);
    c.lineCap = 'round'; line(c, [[bx, by], el], COL.ink, 8); line(c, [el, ee], COL.acc, 6); c.lineCap = 'butt';
    dot(c, bx, by, 5, COL.cy); dot(c, el[0], el[1], 4.5, COL.cy);
    const g = 4 + 4 * (.5 + .5 * Math.sin(t * 1.3)), ga = s0 + e, nx = -Math.sin(ga), ny = Math.cos(ga);
    for (const sg of [1, -1]) line(c, [[ee[0] + nx * g * sg, ee[1] + ny * g * sg], [ee[0] + nx * g * sg + Math.cos(ga) * 10, ee[1] + ny * g * sg + Math.sin(ga) * 10]], COL.gold, 3);
    c.fillStyle = COL.gold; c.fillRect(cx + r * .5, by - r * .12, r * .2, r * .2);
  }
};

const drawLoop = () => {
  const w = L.w; if (!w) return; const h = w, c = lc, n = LP.stages.length, P = LP.platforms[L.pi];
  c.clearRect(0, 0, w, h);
  const bw = clamp(w * .3, 94, 136), fs = clamp(w * .028, 10, 12);
  const cx = w / 2, cy = h / 2, R = Math.min(w / 2 - bw / 2 - 4, h / 2 - 40);
  c.strokeStyle = COL.line; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
  c.strokeStyle = 'rgba(214,217,224,.6)'; c.lineWidth = 2; c.setLineDash([3, 11]); c.lineDashOffset = -L.t * 26; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.setLineDash([]);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + .5) / n * TAU, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), ta = a + Math.PI / 2;
    c.fillStyle = COL.cy; c.beginPath(); c.moveTo(x + Math.cos(ta) * 6, y + Math.sin(ta) * 6); c.lineTo(x + Math.cos(ta + 2.5) * 6, y + Math.sin(ta + 2.5) * 6); c.lineTo(x + Math.cos(ta - 2.5) * 6, y + Math.sin(ta - 2.5) * 6); c.closePath(); c.fill(); }
  /* the signal travelling round the loop, with a short trail */
  for (let k = 8; k >= 0; k--) { const a = -Math.PI / 2 + (L.u - k * .03) / n * TAU; dot(c, cx + R * Math.cos(a), cy + R * Math.sin(a), k ? 4 - k * .35 : 5.5, k ? `rgba(232,72,95,${.5 - k * .05})` : COL.acc); }
  /* centre: the robot and its name */
  c.globalAlpha = L.fade;
  const big = w >= 420, rC = R * (big ? .46 : .4); drawPlatform(c, P.draw, cx, cy - rC * .25, rC, L.t);
  c.font = `700 ${fs + 2}px Archivo,sans-serif`; c.textAlign = 'center'; c.fillStyle = COL.ink; c.fillText(P.name, cx, cy + rC * .88);
  if (big) { c.font = `500 ${fs}px Archivo,sans-serif`; c.fillStyle = COL.cy; c.fillText(P.project, cx, cy + rC * .88 + fs + 5); }
  c.globalAlpha = 1;
  /* stage boxes */
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i / n * TAU, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    let dd = ((L.u - i) % n + n) % n; dd = Math.min(dd, n - dd); const on = dd < .32;
    c.font = `500 ${fs}px Archivo,sans-serif`; const ls = wrapText(c, P.steps[i] || '', bw - 16).slice(0, 2);
    const bh = 14 + fs + 6 + ls.length * (fs + 3) + 6, x0 = x - bw / 2, y0 = y - bh / 2;
    c.fillStyle = on ? '#5c1424' : COL.card; rrect(c, x0, y0, bw, bh, 9); c.fill();
    c.strokeStyle = on ? COL.acc : COL.line; c.lineWidth = on ? 2 : 1; rrect(c, x0, y0, bw, bh, 9); c.stroke();
    c.textAlign = 'left'; c.font = `700 ${fs + 1}px Archivo,sans-serif`; c.fillStyle = on ? COL.acc : COL.cy; c.fillText(LP.stages[i].toLowerCase(), x0 + 8, y0 + 12 + fs);
    c.font = `500 ${fs}px Archivo,sans-serif`; c.fillStyle = L.fade < 1 ? `rgba(255,255,255,${.3 + .7 * L.fade})` : COL.ink;
    ls.forEach((ln, j) => c.fillText(ln, x0 + 8, y0 + 12 + fs + 6 + (j + 1) * (fs + 3)));
  }
};
const stepLoop = dt => {
  L.t += dt; L.fade = Math.min(1, L.fade + dt * 2.5); L.u += dt * .95;
  if (L.u >= LP.stages.length) { L.u -= LP.stages.length; if (L.hold > 0) L.hold--; else pickLoop((L.pi + 1) % LP.platforms.length); }
};
new ResizeObserver(() => { const r = lcv.getBoundingClientRect(), d = devicePixelRatio || 1; L.w = r.width; lcv.width = r.width * d; lcv.height = r.width * d; lc.setTransform(d, 0, 0, d, 0, 0); drawLoop(); }).observe(lcv);
new IntersectionObserver(e => L.vis = e[0].isIntersecting).observe(lcv);

/* ================= ONE ANIMATION LOOP FOR EVERYTHING ================= */
/* hero tiles: a line sweeps from the picture into the simulation, or follows the pointer */
const TILES = $$('#mosaic .tile').map((el, i) => {
  const o = { el, i, over: false, p: .5, want: .5, vis: true };
  el.style.setProperty('--p', .5);
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); o.over = true; o.want = clamp((e.clientX - r.left) / r.width, 0, 1); if (RM) el.style.setProperty('--p', o.want); });
  el.addEventListener('pointerleave', () => o.over = false);
  new IntersectionObserver(e => o.vis = e[0].isIntersecting).observe(el);
  return o;
});
const sweepTiles = (t, dt) => TILES.forEach(o => {
  if (!o.vis) return;
  if (!o.over) { const q = (t / 12 + o.i / 3) % 1; o.want = q < .12 ? ease(q / .12) : q < .62 ? 1 : q < .74 ? 1 - ease((q - .62) / .12) : 0; }
  o.p += (o.want - o.p) * Math.min(1, dt * (o.over ? 14 : 8)); o.el.style.setProperty('--p', o.p.toFixed(4));
});
let tPrev = null, turn = 0;
/* slower graphics: lower the 3D resolution first, then take turns drawing.
   Frames are judged by the median gap over about 1.5 s, so one-off stalls (a scene compiling
   as it scrolls in, a tab switch) do not count. The resolution comes back once frames are fast
   again; a raise that makes them slow again waits twice as long before the next try.
   A drop is judged over up to two steps (one step can hide behind the screen's fixed frame
   times). If frames are no faster, the drop is undone and the slow mark moves up: the cause is
   something else, such as a browser holding frames to 30 per second on battery. */
const RES = { buf: [], span: 0, med: 16.7, cut: 30, from: 1, base: 0, steps: 0, calm: 2, since: 0, raised: false };
const tune = raw => {
  if (raw <= 0 || raw > 1000) return;
  RES.buf.push(raw); RES.span += raw;
  if (RES.span < 1500 || RES.buf.length < 20) return;
  const b = RES.buf.sort((x, y) => x - y), med = RES.med = b[b.length >> 1], q = S3.quality;
  RES.buf = []; RES.span = 0; RES.since++;
  if (med < 20) RES.cut = 30;
  if (RES.base) {
    if (med <= RES.base * .9) RES.base = 0;
    else if (RES.steps < 2 && q > .45) { S3.setQuality(q * .82); RES.steps++; RES.since = 0; return; }
    else { S3.setQuality(RES.from); RES.cut = Math.max(RES.cut, med * 1.3); RES.base = 0; RES.since = 0; return; }
  }
  if (med > RES.cut && q > .45) { if (RES.raised && RES.since <= 2) RES.calm = Math.min(RES.calm * 2, 40); RES.from = q; RES.base = med; RES.steps = 1; S3.setQuality(q * .82); RES.since = 0; RES.raised = false; }
  else if (med < 20 && q < 1 && RES.since >= RES.calm) { S3.setQuality(Math.min(1, q / .82)); RES.since = 0; RES.raised = true; }
};
const loop = now => {
  const raw = tPrev == null ? 0 : now - tPrev, dt = Math.min(.05, raw / 1000); tPrev = now; const t = now / 1000; clockT = t; clockD = dt;
  if (S3 && !window.FULL3D) tune(raw);
  const live = ANIMS.filter(a => a.vis && a.w), share = S3 && S3.quality <= .46 && RES.med > 45; turn++;
  if (!RM) sweepTiles(t, dt);
  if (simVis && (S.run || simView.v && simView.v.s.held) && !(share && turn % 2)) { if (S.run) step(share ? Math.min(.05, dt * 2) : dt); drawSim(); }
  if (!RM && L.vis && !(share && turn % 2)) { stepLoop(share ? dt * 2 : dt); drawLoop(); }
  if (!RM) live.forEach((a, i) => { a.lag = (a.lag || 0) + dt; if (share && live.length > 1 && turn % live.length !== i) return; a.def.draw(a.c, a.w, a.h, t, Math.min(a.lag, .1), a.s); a.lag = 0; });
  requestAnimationFrame(loop);
};
requestAnimationFrame(loop);

/* the flat drawings show first; the 3D library and models load behind them */
const load = u => new Promise((ok, no) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = no; document.head.append(e); });
Promise.all([load('lib/three.min.js'), load('models/capleg.js').catch(() => {}), load('scenes3d.js')]).then(() => { S3 = window.Scenes3D(W); if (!S3) return; document.documentElement.classList.add('has3d'); if (RM) { ANIMS.forEach(a => a.vis && a.w && a.def.draw(a.c, a.w, a.h, 2, 0, a.s)); drawLoop(); } drawSim(); }).catch(() => {});
}
