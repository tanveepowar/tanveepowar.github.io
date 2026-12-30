const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const M = window.Models || {};
const press = (group, on) => [...group.children].forEach(b => b.setAttribute('aria-pressed', b === on));

// ---------- Opening: scroll takes the chassis apart ----------
const NOTES = {
  tray: 'Battery tray: slides between rails on the lid.',
  lid: 'Lid: closes the body and carries the tray rails.',
  body: 'Body: houses the flight electronics, with standoffs, compartments and vent slots.'
};
const head = document.querySelector('header'), idle = $('pnote').textContent;
if (M.chassis) {
  const pick = k => {
    M.chassis.select(k);
    for (const b of $('parts').children) b.setAttribute('aria-pressed', b.dataset.p === k);
    $('pnote').textContent = k ? NOTES[k] : idle;
  };
  M.chassis.onpick = pick;
  $('parts').onclick = e => {
    const b = e.target.closest('button');
    if (b) pick(b.getAttribute('aria-pressed') === 'true' ? null : b.dataset.p);
  };
  if (calm) {
    document.body.classList.add('flat');
    $('apartL').hidden = false;
    $('apart').oninput = e => M.chassis.apart(e.target.value / 100);
  }
} else {
  document.body.classList.add('flat');
  document.querySelector('.parts').hidden = true;
}

// ---------- Menu ----------
const links = [...document.querySelectorAll('.links a')], secs = links.map(a => document.querySelector(a.hash));
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('bar').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  if (M.chassis && !calm && head.offsetHeight) {
    const p = scrollY / (head.offsetHeight - innerHeight);
    M.chassis.apart(Math.max(0, Math.min(1, p * 1.25)));
  }
  fly(max > 0 ? scrollY / max : 0);
  shells();
  let at = -1;
  secs.forEach((s, i) => { if (s.offsetHeight && s.getBoundingClientRect().top < innerHeight * .4) at = i; });
  if (scrollY >= max - 4) at = links.length - 1;
  links.forEach((a, i) => i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

// ---------- Full and 60-second views ----------
const QUICK = [
  ['MACRO rover', 'img/rover.jpg', 'Mechanical lead, 4-person team', ['Three structural fixes stopped the chassis buckling', '150+ logged runs; every task complete by the second proof']],
  ['UAV chassis', 'img/uav-open.jpg', 'Chassis CAD, Momentum club', ['3D-printed body, lid and battery tray, modeled in Onshape', '75% scale airframe printed and fit-checked; version 2 printing']],
  ['Cush-on-the-Go', 'img/cog.jpg', 'CAD and design lead', ['70.7% of 164 survey respondents reported the problem it solves', 'Two prototypes, $14.52 in materials per unit']],
  ['Foundry Books &amp; Brews', 'img/foundry.png', 'CAD lead, building and site model', ['Riverfront building and site modeled in Revit', 'Schematic design taken to a costed proposal']]
];
$('qlist').innerHTML = QUICK.map(q => `<article class="q"><img src="${q[1]}" alt="" loading="lazy"><div><h2>${q[0]}</h2><p><b>${q[2]}</b></p><ul>${q[3].map(t => `<li>${t}</li>`).join('')}</ul></div></article>`).join('');
function setMode(quick) {
  press($('mode'), $('mode').children[quick ? 1 : 0]);
  $('quick').hidden = !quick;
  $('full').hidden = head.hidden = quick;
}
const showMode = quick => { setMode(quick); scrollTo({ top: 0, behavior: 'instant' }); onScroll(); };
$('mode').onclick = e => { const b = e.target.closest('button'); if (b) showMode(b === $('mode').children[1]); };
$('fast').onclick = () => showMode(true);
// A menu link to a hidden section brings the full view back first
document.querySelector('nav').addEventListener('click', e => {
  const a = e.target.closest('a');
  if (a && a.hash !== '#contact' && head.hidden) setMode(false);
});

// ---------- Projects by skill ----------
const WORK = [
  ['rover', 'MACRO rover', 'img/rover.jpg', 'Autonomous Mars cargo rover. Mechanical lead.', { Robotics: 'Mechanical lead on an autonomous line-following rover', Prototyping: '150+ logged runs, with three structural fixes to the frame', 'Decision matrices': 'Six weighted criteria chose the drivetrain' }],
  ['uav', 'UAV chassis', 'img/uav-open.jpg', '3D-printed drone body. Chassis CAD.', { Onshape: 'Body, lid and battery tray modeled in Onshape', Robotics: 'Houses the drone’s flight electronics and battery', Prototyping: 'Second, smaller version for 3D printing' }],
  ['cush', 'Cush-on-the-Go', 'img/cog.jpg', 'Headrest attachment. CAD and design lead.', { Onshape: 'Dimensioned drawings of both shells', Prototyping: 'Two iterations fixed head posture and the foam bond', 'Decision matrices': 'Narrowed 30 candidate problems to one', 'Cost analysis': '$14.52 in materials per unit', 'Survey design': '164 responses, by QR flyer and in person' }],
  ['foundry', 'Foundry Books &amp; Brews', 'img/north.png', 'Riverfront building proposal. CAD lead.', { Revit: 'Full building and site model with a drawing set', 'Cost analysis': 'Costed proposal for the site', 'Survey design': 'Community survey with 32 responses' }]
];
$('skills').innerHTML = ['All', 'Onshape', 'Revit', 'Robotics', 'Prototyping', 'Decision matrices', 'Cost analysis', 'Survey design'].map((k, i) => `<button aria-pressed="${!i}">${k}</button>`).join('');
$('tiles').innerHTML = WORK.map(w => `<a href="#${w[0]}"><span class="i"><img src="${w[2]}" alt=""></span><b>${w[1]}</b><span class="w">${w[3]}</span></a>`).join('');
const tiles = [...$('tiles').children];
$('skills').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  press($('skills'), b);
  const k = b.textContent, was = tiles.map(t => t.getBoundingClientRect());
  const has = i => k === 'All' || !!WORK[i][4][k];
  tiles.map((t, i) => i).sort((a, c) => has(c) - has(a) || a - c).forEach(i => $('tiles').append(tiles[i]));
  tiles.forEach((t, i) => {
    t.classList.toggle('off', !has(i));
    t.querySelector('.w').textContent = WORK[i][4][k] || WORK[i][3];
  });
  if (!calm) tiles.forEach((t, i) => {
    const now = t.getBoundingClientRect(), x = was[i].left - now.left, y = was[i].top - now.top;
    if (x || y) t.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' });
  });
};

// ---------- Rover: frame that buckles ----------
const FIX = {
  bars: 'Bars at the top and bottom of the motor frame’s inner face stopped it buckling inward.',
  brace: 'L-shaped members stacked in an X moved load from the weak center to the stiffer outer frame.',
  axle: 'A shorter front-wheel axle stiffened the structure further.'
};
let bow = 0, lastFix = null, fraf = 0;
function drawFrame(b, on) {
  const L = 150 + b, R = 370 - b, load = +$('load').value, wx = on.axle ? 96 : 60, len = 14 + load * .34;
  const side = (x, c) => `<path d="M${x} 92Q${c} 190 ${x} 288" fill="none" stroke="#1b2a47" stroke-width="24"/><path d="M${x} 92Q${c} 190 ${x} 288" fill="none" stroke="#86b4d0" stroke-width="20"/>`;
  const bar = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#1b2a47" stroke-width="2"/>`;
  let s = bar(wx, 306, 520 - 2 * wx, 10, '#a3b5cc');
  for (const x of [wx - 12, 520 - wx - 12]) s += `<rect x="${x}" y="262" width="24" height="98" rx="7" fill="#a3b5cc"/>`;
  s += side(150, 150 + 2 * b) + side(370, 370 - 2 * b);
  s += bar(128, 74, 264, 22, '#c3ccd8') + bar(128, 284, 264, 22, '#c3ccd8');
  if (on.brace) for (const d of ['M176 112H206L330 250V270', 'M344 112H314L190 250V270']) s += `<path d="${d}" fill="none" stroke="#1b2a47" stroke-width="16" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#9a9da1" stroke-width="12" stroke-linejoin="round"/>`;
  if (on.bars) s += bar(160, 98, 200, 16, '#dcc48c') + bar(160, 266, 200, 16, '#dcc48c');
  if (load > 2) for (const x of [190, 260, 330]) s += `<path d="M${x} ${70 - len}V62" stroke="#dcc48c" stroke-width="3"/><path d="M${x - 7} 58h14l-7 13z" fill="#dcc48c"/>`;
  $('frame').innerHTML = s;
}
function frame() {
  const on = Object.fromEntries([...$('fixes').querySelectorAll('input')].map(i => [i.value, i.checked]));
  const n = Object.values(on).filter(Boolean).length, load = +$('load').value;
  const goal = load / 100 * 58 * [1, .55, .22, 0][n];
  if (lastFix && !on[lastFix]) lastFix = Object.keys(on).find(k => on[k]) || null;
  const state = n === 3 ? 'With all three, the frame holds its shape.' : load < 8 ? 'Add load to see the sides move.' : n ? 'It bows less, but it still bows.' : 'The sides bow inward under load.';
  const text = (lastFix ? FIX[lastFix] + ' ' : '') + state;
  if ($('fstate').textContent !== text) $('fstate').textContent = text;
  cancelAnimationFrame(fraf);
  const step = () => {
    bow = calm ? goal : bow + (goal - bow) * .2;
    if (Math.abs(goal - bow) < .2) bow = goal;
    drawFrame(bow, on);
    if (bow !== goal) fraf = requestAnimationFrame(step);
  };
  step();
}
$('load').oninput = frame;
$('fixes').onchange = e => { if (e.target.checked) lastFix = e.target.value; frame(); };
frame();

// ---------- Rover: test course ----------
const ROUTE = 'M30 120H200C250 120 245 50 295 50S345 180 400 180 440 120 480 120H770C800 120 800 40 830 40S860 190 890 190 915 60 940 60 960 120 975 120';
$('track').innerHTML = `<rect x="500" y="62" width="130" height="116" fill="#27426f" stroke="#86b4d0" stroke-width="2"/><path d="M532 62V178M598 62V178" stroke="#86b4d0" stroke-width="1.5"/>
<path id="route" d="${ROUTE}" fill="none" stroke="none"/><path d="M30 120H200" stroke="#dfe8f3" stroke-width="9" stroke-dasharray="26 16"/>
<path d="M200 120C250 120 245 50 295 50S345 180 400 180 440 120 480 120H770" fill="none" stroke="#dfe8f3" stroke-width="9"/>
<path d="M770 120C800 120 800 40 830 40S860 190 890 190 915 60 940 60 960 120 975 120" fill="none" stroke="#5d779f" stroke-width="9"/>
<path d="M686 84V156" stroke="#a3b5cc" stroke-width="8" stroke-linecap="round"/><rect id="cargo" x="-11" y="-11" width="22" height="22" fill="#dcc48c" stroke="#1b2a47" stroke-width="2"/>
<g id="mini"><g fill="#a3b5cc"><rect x="-20" y="-25" width="17" height="9"/><rect x="-20" y="16" width="17" height="9"/><rect x="8" y="-22" width="14" height="7"/><rect x="8" y="15" width="14" height="7"/></g><rect x="-24" y="-16" width="46" height="32" fill="#86b4d0" stroke="#1b2a47" stroke-width="2.5"/><rect x="-13" y="-9" width="20" height="18" fill="#2f7a5a" stroke="#1b2a47" stroke-width="1.5"/><rect x="22" y="-11" width="7" height="22" fill="#9a9da1" stroke="#1b2a47" stroke-width="1.5"/></g>`;
const STAGES = ['Broken line', 'Turns', 'Slope', 'Cargo', 'Sharp curves'], AT = [200, 480, 640, 765, 9999];
const PROOF = [
  { end: 512, text: 'November 1: completed the broken line and turns; stalled on the hill climb.', res: ['Completed', 'Completed', 'Stalled', 'Not completed', 'Still open'] },
  { end: 768, text: 'November 21: completed every task, with cargo pickup over the dowel, upright drop-off, and the slope with a running start. Sharp curves were still open, so we went on to test separate front axles, then a wider shared axle and a color sensor.', res: ['Completed', 'Completed', 'Completed', 'Completed', 'Still open'] }
];
const route = $('route'), total = route.getTotalLength();
const lenAt = x => { let a = 0, b = total; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; route.getPointAtLength(m).x < x ? a = m : b = m; } return a; };
function place(l) {
  const p = route.getPointAtLength(l), q = route.getPointAtLength(Math.min(total, l + 2));
  $('mini').setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI})`);
  // The dragger pulls the cargo behind the rover after the dowel
  const c = p.x > 700 ? route.getPointAtLength(l - 40) : { x: 706, y: 120 };
  $('cargo').setAttribute('transform', `translate(${Math.max(706, c.x)} ${c.y})`);
  return p.x;
}
function stages(x, r) {
  $('stages').innerHTML = STAGES.map((s, i) => {
    const show = r && (x >= AT[i] - 4 || x >= r.end - 1 || i === 4), t = show ? r.res[i] : i === 4 ? 'Still open' : 'Not run yet';
    return `<li class="${t === 'Completed' ? 'done' : 'open'}"><b>${s}</b><span>${t}</span></li>`;
  }).join('');
}
let praf = 0;
$('proof').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  press($('proof'), b);
  const r = PROOF[[...$('proof').children].indexOf(b)], end = lenAt(r.end), t0 = performance.now(), ms = calm ? 1 : end * 5.2;
  $('ptext').textContent = r.text;
  cancelAnimationFrame(praf);
  const run = t => {
    const k = Math.max(0, Math.min(1, (t - t0) / ms));
    stages(place(end * k), r);
    if (k < 1) praf = requestAnimationFrame(run);
  };
  praf = requestAnimationFrame(run);
};
place(0); stages(0);
$('ptext').textContent = 'Run either test to see how far the rover got.';

// ---------- UAV hotspots ----------
const SPOTS = [
  [59, 34.5, 'Compartments', 'Separate bays for electronics'],
  [52.4, 59.4, 'Standoffs', 'Internal standoffs for mounting boards'],
  [28, 36.2, 'Vent slots', 'Slots cut through the body walls'],
  [17.5, 62, 'Arm mounts', 'Side brackets for the arms, which teammates designed']
];
SPOTS.forEach(([x, y, name, text], i) => {
  const d = document.createElement('button'), r = document.createElement('button');
  d.className = 'dot'; d.style.left = x + '%'; d.style.top = y + '%'; d.setAttribute('aria-label', name);
  r.innerHTML = `<b>${name}</b><span>${text}</span>`;
  $('spots').append(d); $('spotlist').append(r);
  const on = () => { document.querySelectorAll('.dot,#spotlist button').forEach(b => b.classList.remove('on')); d.classList.add('on'); r.classList.add('on'); };
  for (const b of [d, r]) { b.onmouseenter = b.onfocus = b.onclick = on; }
  if (!i) on();
});

// ---------- Headrest model ----------
let pulled = false; // once someone uses the button, scrolling leaves the shells alone
if (M.headrest) {
  const flip = b => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); return on; };
  $('pull').onclick = () => { pulled = true; const on = flip($('pull')); $('pull').textContent = on ? 'Fit together' : 'Pull apart'; M.headrest.pull(on); };
  $('dims').onclick = () => M.headrest.dims(flip($('dims')));
}

// ---------- Survey: 70.7% of 164 is 116 ----------
$('dots').innerHTML = '<i></i>'.repeat(164);
$('g').oninput = () => { $('gv').textContent = $('g').value + '%'; };
function reveal() {
  if (!$('answer').hidden) return;
  $('answer').hidden = false;
  $('guess').hidden = true;
  $('gt').textContent = `You guessed ${$('g').value}%.`;
  [...$('dots').children].slice(0, 116).forEach((d, i) => { d.style.transitionDelay = calm ? '0s' : i * 9 + 'ms'; d.classList.add('y'); });
  $('dots').setAttribute('aria-label', '164 dots, one per respondent, with 116 filled in');
}
$('reveal').onclick = reveal;

// ---------- Foundry drawings ----------
const VIEWS = [
  ['3D model', 'foundry', '3D Revit model of the building, parking and amphitheater along the river', 'The full site in Revit', ['Two-level building with an outdoor amphitheater', 'Parking, paths and play areas along the river']],
  ['Site plan', 'site', 'Site plan', 'Site plan', ['About 15,000 sq ft of parking for 60–65 cars, including accessible spaces', 'Circulation resolved on a narrow, irregular parcel', 'Amphitheater placed to use the natural grade toward the river', 'Riverbank buffer preserved'], 'Sheet drawn by a teammate'],
  ['Floor plans', 'floor', 'Floor plans, both levels', 'Floor plans, both levels', ['Plans at 1 in = 10 ft with full dimension strings', '75 × 70 ft footprint with a loft study area', 'Designed to a commercial occupancy classification', 'Five restrooms, and egress at grade']],
  ['Elevations', 'north', 'North elevation', 'North elevation', ['Main entrance, with window seating on both sides']],
  ['Electrical, main', 'elec-1', 'Electrical plan, main level', 'Electrical plan, main level', ['Lighting, switching and outlets for the main level']],
  ['Electrical, loft', 'elec-loft', 'Electrical plan, loft', 'Electrical plan, loft', ['Lighting, switching and outlets for the loft']]
];
const SIDES = [['N', 'north', 'North', 'Main entrance, with window seating on both sides'], ['E', 'east', 'East', 'Solid end wall'], ['S', 'south', 'South', 'Loft-level window wall and covered terrace'], ['W', 'west', 'West', 'Loft terrace behind a railing']];
const vi = $('vz').querySelector('img');
let turn = 0, side = 0;
$('tabs').innerHTML = VIEWS.map(v => `<button>${v[0]}</button>`).join('');
$('compass').innerHTML = `<circle r="96" fill="#14274a" stroke="#5d779f" stroke-width="2"/><g id="needle"><path d="M0 -44L11 0H-11Z" fill="#dcc48c" stroke="none"/><path d="M0 44L11 0H-11Z" fill="#a3b5cc" stroke="none"/></g>` +
  SIDES.map((s, i) => `<g role="button" tabindex="0" aria-label="${s[2]} elevation" transform="translate(${[0, 70, 0, -70][i]} ${[-70, 0, 70, 0][i]})"><circle class="hit" r="24"/><text>${s[0]}</text></g>`).join('');
const marks = [...$('compass').querySelectorAll('[role=button]')];
function show(src, alt, title, pts, note) {
  vi.src = `img/${src}.png`; vi.alt = alt;
  $('vtext').innerHTML = `<h3>${title}</h3><ul>${pts.map(t => `<li>${t}</li>`).join('')}</ul>${note ? `<p class="cap">${note}</p>` : ''}`;
}
function view(n) {
  press($('tabs'), $('tabs').children[n]);
  $('compass').toggleAttribute('hidden', n !== 3);
  if (n === 3) face(side); else { const v = VIEWS[n]; show(v[1], v[2], v[3], v[4], v[5]); }
}
function face(i) {
  const d = ((i - side + 6) % 4) - 2;
  turn += d * 90; side = i;
  $('needle').style.transform = `rotate(${turn}deg)`;
  marks.forEach((m, j) => m.setAttribute('aria-pressed', i === j));
  const s = SIDES[i];
  show(s[1], s[2] + ' elevation', s[2] + ' elevation', [s[3]]);
}
$('tabs').onclick = e => { const i = [...$('tabs').children].indexOf(e.target); if (i >= 0) view(i); };
marks.forEach((m, i) => {
  m.onclick = () => face(i);
  m.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); face(i); }
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 3, ArrowUp: 3 }[e.key];
    if (d) { e.preventDefault(); const j = (i + d) % 4; face(j); marks[j].focus(); }
  };
});
view(0);

// ---------- Image viewer: step, zoom, drag, pinch ----------
const box = $('box'), pan = $('pan'), pic = pan.querySelector('img'), pts = new Map();
let set = [], at = 0, Z = 1, X = 0, Y = 0, gap = 0;
const DRAW = [...VIEWS.slice(0, 3).map(v => [v[1], v[2]]), ...SIDES.map(s => [s[1], s[2] + ' elevation']), ...VIEWS.slice(4).map(v => [v[1], v[2]])].map(v => [`img/${v[0]}.png`, v[1]]);
function put() {
  if (Z <= 1.01) { Z = 1; X = Y = 0; }
  pic.style.transform = `translate(${X}px,${Y}px) scale(${Z})`;
  $('fit').textContent = Z > 1 ? 'Zoom out' : 'Zoom in';
}
function zoomAt(f, cx, cy) {
  const r = pan.getBoundingClientRect(), z = Math.max(1, Math.min(7, Z * f)), px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2;
  X = px - (px - X) * z / Z; Y = py - (py - Y) * z / Z; Z = z; put();
}
function go(n) { at = (n + set.length) % set.length; pic.src = set[at][0]; pic.alt = $('btitle').textContent = set[at][1]; Z = 1; put(); }
document.querySelectorAll('.z').forEach(b => {
  const im = b.querySelector('img');
  b.setAttribute('aria-label', 'Enlarge: ' + im.alt);
  b.addEventListener('click', () => {
    if (b === $('vz')) { set = DRAW; at = DRAW.findIndex(d => d[0] === vi.getAttribute('src')); }
    else { const l = [...b.closest('section').querySelectorAll('.z img')]; set = l.map(i => [i.getAttribute('src'), i.alt]); at = l.indexOf(im); }
    $('prev').hidden = $('next').hidden = set.length < 2;
    box.showModal(); go(at);
  });
});
$('prev').onclick = () => go(at - 1);
$('next').onclick = () => go(at + 1);
$('shut').onclick = () => box.close();
$('fit').onclick = () => { const r = pan.getBoundingClientRect(); if (Z > 1) { Z = 1; put(); } else zoomAt(2.4, r.left + r.width / 2, r.top + r.height / 2); };
pan.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .0016), e.clientX, e.clientY); }, { passive: false });
pan.addEventListener('dblclick', e => zoomAt(Z > 1 ? .01 : 2.4, e.clientX, e.clientY));
pan.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); pan.setPointerCapture(e.pointerId); gap = 0; });
pan.addEventListener('pointermove', e => {
  const old = pts.get(e.pointerId);
  if (!old) return;
  pts.set(e.pointerId, e);
  if (pts.size === 2) {
    const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    if (gap) zoomAt(d / gap, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    gap = d;
  } else if (Z > 1) { X += e.clientX - old.clientX; Y += e.clientY - old.clientY; put(); }
});
for (const n of ['pointerup', 'pointercancel']) pan.addEventListener(n, e => { pts.delete(e.pointerId); gap = 0; });
box.addEventListener('keydown', e => { if (set.length < 2) return; if (e.key === 'ArrowLeft') go(at - 1); if (e.key === 'ArrowRight') go(at + 1); });

// ---------- Copy buttons ----------
document.querySelectorAll('.copy').forEach(b => b.onclick = async () => {
  try { await navigator.clipboard.writeText(b.dataset.c); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Press Ctrl+C'; getSelection().selectAllChildren(b.previousElementSibling); }
  setTimeout(() => { b.textContent = 'Copy'; }, 1800);
});

// ---------- Headrest shells separate as they cross the screen ----------
function shells() {
  if (!M.headrest || calm || pulled || head.hidden) return;
  const r = $('cog3').getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  // Together on arrival, apart mid-screen, back together on the way out
  const k = (r.top + r.height / 2) / innerHeight;
  M.headrest.pull(Math.max(0, Math.min(1, 1.7 - Math.abs(k - .5) * 4.2)));
}

// ---------- Background: Hohmann transfer ----------
// Low circular orbit, burn at periapsis, half an ellipse, burn at apoapsis, high circular orbit.
// Position along the ellipse follows Kepler's equation, so the craft slows as it climbs.
const FX = 1010, FY = 540, R1 = 215, R2 = 610, SMA = (R1 + R2) / 2, ECC = (R2 - R1) / (R2 + R1);
const START = Math.PI * 1.15, BURN = Math.PI * 2.75;
const xy = (r, t) => [FX + r * Math.cos(t), FY - r * Math.sin(t)];
function craftAt(p) {
  if (p < .3) return xy(R1, START + (BURN - START) * p / .3);
  if (p < .75) {
    const m = Math.PI * (p - .3) / .45;
    let E = m;
    for (let i = 0; i < 6; i++) E -= (E - ECC * Math.sin(E) - m) / (1 - ECC * Math.cos(E));
    const v = 2 * Math.atan2(Math.sqrt(1 + ECC) * Math.sin(E / 2), Math.sqrt(1 - ECC) * Math.cos(E / 2));
    return xy(SMA * (1 - ECC * Math.cos(E)), BURN + v);
  }
  return xy(R2, BURN + Math.PI + 1.9 * (p - .75) / .25);
}
const PATH = Array.from({ length: 501 }, (_, i) => craftAt(i / 500));
const line = a => a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
{
  let ticks = '';
  for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36; ticks += `M${line([xy(R2, a), xy(R2 + (i % 6 ? 9 : 20), a)])}`; }
  const burns = [xy(R1, BURN), xy(R2, BURN + Math.PI)].map(([x, y]) => `M${x - 13} ${y}h26M${x} ${y - 13}v26`).join('');
  $('orbit').innerHTML = `<circle class="planet" cx="${FX}" cy="${FY}" r="96"/><g class="far"><circle cx="${FX}" cy="${FY}" r="${R1}"/><circle cx="${FX}" cy="${FY}" r="${R2}"/>
<path stroke-dasharray="7 9" d="M${line(PATH.slice(150, 376))}"/><path d="${ticks}${burns}"/></g><path class="trail"/><circle class="craft" r="6"/>`;
}
const trail = $('orbit').querySelector('.trail'), craft = $('orbit').querySelector('.craft');
let want = 0, now = 0, oraf = 0;
function orbit() {
  now += (want - now) * (calm ? 1 : .12);
  if (Math.abs(want - now) < .0004) now = want;
  const c = craftAt(now), n = Math.floor(now * 500);
  trail.setAttribute('d', 'M' + line([...PATH.slice(Math.max(0, n - 110), n + 1), c]));
  craft.setAttribute('cx', c[0]); craft.setAttribute('cy', c[1]);
  oraf = now === want ? 0 : requestAnimationFrame(orbit);
}
function fly(p) { want = Math.max(0, Math.min(1, p)); if (!oraf) oraf = requestAnimationFrame(orbit); }

// ---------- Scroll reveals ----------
if (!calm && 'IntersectionObserver' in window) {
  const all = q => [...document.querySelectorAll(q)];
  const rise = all('#full h2, #full .lead, #full .facts, #full h3, #full .measure, #full .plain, #full .chips, #tiles a, #full .rows > div, #full details, #spotlist button, #stages, #proof, .buckle > div, #guess, .vinfo, .three p, #dots, .cogview, #contact h2, #contact .lead, #contact dl > div');
  const wipe = all('#full .two > figure > .z, .pair .z, .prints .z, .draws .z, .spots, .viewer .z, .three .z, .sheet svg');
  const groups = new Map();
  for (const el of [...rise, ...wipe]) {
    el.classList.add(wipe.includes(el) ? 'wipe' : 'rv');
    // Neighbors follow one another by a beat
    const key = el.closest('.pair, .prints, .three') || el.parentElement, n = groups.get(key) || 0;
    if (el.matches('#tiles a, .rows > div, details, #spotlist button, .pair .z, .prints .z, .three .z, .draws .z, #contact dl > div')) { el.style.setProperty('--d', Math.min(n, 5) * .08 + 's'); groups.set(key, n + 1); }
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    io.unobserve(e.target);
    e.target.classList.add('in');
    // Hand the element back to its own hover styles when it has arrived
    setTimeout(() => e.target.classList.remove('rv', 'wipe', 'in'), 1700);
  }), { rootMargin: '0px 0px -9% 0px' });
  [...rise, ...wipe].forEach(el => io.observe(el));
  document.documentElement.classList.add('js');

  // Demos play once when they come into view
  const once = (el, fn) => new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: .6 }).observe(el);
  let touched = false;
  $('load').addEventListener('pointerdown', () => { touched = true; });
  $('load').value = 0; frame();
  once($('frame'), () => {
    const t0 = performance.now();
    const ramp = t => {
      if (touched) return;
      const k = Math.max(0, Math.min(1, (t - t0 - 500) / 1500));
      $('load').value = 70 * k * k * (3 - 2 * k); frame();
      if (k < 1) requestAnimationFrame(ramp);
    };
    requestAnimationFrame(ramp);
  });
  once($('track'), () => { if (!$('proof').querySelector('[aria-pressed=true]')) $('proof').children[1].click(); });
}
onScroll();
