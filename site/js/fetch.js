/* The street: one scroll progress takes Rulo from the shop to the house and back with the bike. */
(() => {
  const root = document.querySelector('[data-fetch]');
  if (!root) return;
  const { el, dog, RUN, calm } = window.Rulo;
  const world = root.querySelector('[data-world]');
  const cast = root.querySelector('[data-cast]');
  const beats = [...root.querySelectorAll('[data-beat]')];
  const facts = [...root.querySelectorAll('.fetch__facts li')];

  /* Everything in units of the drawing. */
  const STREET_HEIGHT = 748;
  const STREET_WIDTH = 3230;
  const DOG_LENGTH = 350;
  const LEAVES_AT = 560;
  const ARRIVES_AT = 2170;
  const BIKE_AT = 2600;
  const WAY_BACK = 2010;
  const WHEEL = 88;
  const HUBS = [88, 370];

  const bike = el('g', {}, cast);
  const wheels = drawBike(bike);
  const rulo = dog(cast, [...RUN, 'stand', 'sit']);
  rulo.group.style.setProperty('--halo', 'var(--pink)');
  const lead = el('path', { fill: 'none', stroke: 'var(--ball)', 'stroke-width': 9, 'stroke-linecap': 'round' }, cast);

  /* Where the mouth is in each pose. */
  const MOUTH = {
    run0: [326, -180], run1: [374, -176], run2: [390, -183], run3: [359, -181], run4: [340, -186],
    run5: [338, -184], run6: [335, -186], run7: [347, -181], stand: [331, -207], sit: [263, -207],
  };
  const dogAt = { x: 0, hop: 0, tied: 0, bikeX: 0 };

  function drawLead() {
    const { x, hop, tied, bikeX } = dogAt;
    const [reach, height] = MOUTH[rulo.shown];
    const mouth = { x: x + DOG_LENGTH - reach, y: height - hop };
    const tip = { x: mix(mouth.x, bikeX + 138, tied), y: mix(mouth.y, -232, tied) };
    const sag = Math.max(mouth.y, tip.y) + 70 * tied;
    lead.setAttribute('d', `M${mouth.x} ${mouth.y}Q${mix(mouth.x, tip.x, 0.45)} ${sag} ${tip.x} ${tip.y}`);
    lead.style.visibility = tied > 0 ? 'visible' : 'hidden';
  }

  function drawBike(parent) {
    const line = (d, color, width) => el('path', { d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    const tyre = (cx, color, width, into) => el('circle', { cx, cy: -WHEEL, r: WHEEL - 7, fill: 'none', stroke: color, 'stroke-width': width }, into);
    const frame = 'M122-178L135-222M133-206L262-206M124-180L245-95M272-232L245-95L370-88L264-206';
    const fork = 'M122-178C116-140 104-112 88-88';
    const bars = 'M135-222L142-256C120-262 118-276 138-278L186-272';
    const guards = ['M2-124A98 98 0 0 1 158-150', 'M300-160A98 98 0 0 1 464-62'];

    for (const d of [frame, fork, bars, ...guards]) line(d, 'var(--pink)', 26);
    for (const cx of HUBS) tyre(cx, 'var(--pink)', 28, parent);

    const spinning = HUBS.map((cx) => {
      const g = el('g', {}, parent);
      tyre(cx, 'var(--ink)', 14, g);
      for (let i = 0; i < 10; i += 1) {
        const a = (Math.PI * 2 * i) / 10;
        el('path', { d: `M${cx} ${-WHEEL}L${cx + 78 * Math.cos(a)} ${-WHEEL + 78 * Math.sin(a)}`, stroke: 'var(--ink)', 'stroke-width': 3.5 }, g);
      }
      el('circle', { cx, cy: -WHEEL, r: 11, fill: 'var(--ink)' }, g);
      return { g, cx };
    });

    for (const d of guards) line(d, 'var(--green)', 8);
    line(frame, 'var(--green)', 13);
    line(fork, 'var(--green)', 12);
    line(bars, 'var(--ink)', 10);
    line('M168-274L190-271', 'var(--ink)', 17);
    el('path', { d: 'M232-246C236-262 262-258 300-262C322-264 330-246 316-238C296-230 262-236 240-236C234-236 231-240 232-246Z', fill: 'var(--ink)' }, parent);
    el('circle', { cx: 245, cy: -95, r: 24, fill: 'var(--pink)', stroke: 'var(--ink)', 'stroke-width': 9 }, parent);
    line('M245-95L279-62M264-60L296-60M245-95L211-128M194-130L226-130', 'var(--ink)', 9);
    return spinning;
  }

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);

  let lastX = null;
  let rest = 0;

  function draw(p) {
    const out = span(p, 0.03, 0.42);
    const turn = span(p, 0.5, 0.56);
    const back = span(p, 0.6, 0.97);
    const home = back * WAY_BACK;
    const x = mix(LEAVES_AT, ARRIVES_AT, out) - home;
    const hop = Math.sin(Math.PI * turn) * 90;

    rulo.group.setAttribute('transform', turn >= 0.5
      ? `translate(${x + DOG_LENGTH} ${-hop}) scale(-1 1)`
      : `translate(${x} ${-hop})`);

    const running = (out > 0 && out < 1) || (back > 0 && back < 1);
    if (running) rulo.gallop(back > 0 ? home : x - LEAVES_AT);
    else if (turn > 0 && turn < 1) rulo.pose('run6');
    else if (out === 1 && turn === 0) rulo.pose('sit');
    else rulo.pose('stand');

    const bikeX = BIKE_AT - home;
    bike.setAttribute('transform', `translate(${bikeX} 0)`);
    for (const { g, cx } of wheels) g.setAttribute('transform', `rotate(${(-home / WHEEL) * (180 / Math.PI)} ${cx} ${-WHEEL})`);

    Object.assign(dogAt, { x, hop, bikeX, tied: span(p, 0.54, 0.59) });
    drawLead();

    const k = world.offsetHeight / STREET_HEIGHT;
    const view = root.clientWidth / k;
    const ahead = mix(0.44, view < 900 ? 0.34 : 0.4, smooth(span(p, 0.42, 0.62)));
    const camera = clamp(x + DOG_LENGTH / 2 - view * ahead, 0, Math.max(0, STREET_WIDTH - view));
    world.style.transform = `translate3d(${-camera * k}px,0,0)`;

    const beat = p < 0.36 ? 0 : p < 0.6 ? 1 : 2;
    beats.forEach((b, i) => b.classList.toggle('is-on', i <= beat));
    facts.forEach((f, i) => f.classList.toggle('is-on', i === beat));

    /* When the scroll stops, he stops on four legs and not in the middle of a jump. */
    if (x !== lastX) {
      clearTimeout(rest);
      if (running && !calm.matches) rest = setTimeout(() => { rulo.pose('stand'); drawLead(); }, 180);
    }
    lastX = x;
  }

  let queued = false;
  function progress() {
    queued = false;
    root.classList.toggle('is-still', calm.matches);
    if (calm.matches) { draw(0.97); return; }
    const box = root.getBoundingClientRect();
    if (box.bottom < -200 || box.top > innerHeight + 200) return;
    draw(clamp(-box.top / (box.height - innerHeight)));
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(progress); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  calm.addEventListener('change', ask);
  draw(0);
  ask();
})();
