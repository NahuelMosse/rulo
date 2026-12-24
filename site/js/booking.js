/* The booking: what the person chooses becomes the message that opens in WhatsApp. */
(() => {
  const form = document.querySelector('[data-book]');
  if (!form) return;
  const { el, dog, RUN, shopNow, openDays, calm } = window.Rulo;
  const NOON = 13;
  const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const days = form.querySelector('[data-days]');
  const title = document.querySelector('[data-book-title]');
  const barrioField = form.querySelector('[data-barrio-field]');
  const note = document.querySelector('[data-note]');
  const send = document.querySelector('[data-send]');

  openDays(6).forEach(({ date, away }, i) => {
    const name = DAYS[date.getUTCDay()];
    const label = document.createElement('label');
    label.className = 'day';
    const input = document.createElement('input');
    Object.assign(input, { type: 'radio', name: 'day', value: `${name} ${date.getUTCDate()}`, checked: i === 0 });
    input.setAttribute('aria-label', input.value);
    input.toggleAttribute('data-today', away === 0);
    const face = document.createElement('span');
    const number = document.createElement('b');
    number.textContent = date.getUTCDate();
    face.append(away === 0 ? 'Hoy' : away === 1 ? 'Mañana' : name[0].toUpperCase() + name.slice(1), number);
    label.append(input, face);
    days.append(label);
  });

  /* Rulo runs along the top of the days to the one that was chosen. */
  const track = form.querySelector('[data-run]');
  const stage = el('svg', { viewBox: '0 -290 360 294' }, track);
  const rulo = dog(stage, [...RUN, 'sit']);
  let at = 0;
  let frame = 0;

  function place(x, facingLeft) {
    at = x;
    stage.style.transform = `translateX(${x}px)`;
    rulo.group.setAttribute('transform', facingLeft ? 'translate(355 0) scale(-1 1)' : 'translate(0 0)');
  }

  function chosenDay() {
    const chosen = days.querySelector('input:checked').parentElement;
    const x = chosen.offsetLeft - days.offsetLeft + (chosen.offsetWidth - stage.clientWidth) / 2;
    return Math.min(Math.max(x, -8), track.clientWidth - stage.clientWidth + 8);
  }

  function runTo(x) {
    cancelAnimationFrame(frame);
    const from = at;
    const way = x - from;
    if (calm.matches || Math.abs(way) < 4) { place(x, false); rulo.pose('sit'); return; }
    const scale = stage.clientWidth / 360;
    const time = 260 + Math.abs(way) * 1.1;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / time));
      const gone = way * t * t * (3 - 2 * t);
      place(from + gone, way < 0);
      if (t < 1) {
        rulo.gallop(gone / scale);
        frame = requestAnimationFrame(step);
      } else {
        rulo.pose('sit');
      }
    };
    frame = requestAnimationFrame(step);
  }

  const thumbs = [...document.querySelectorAll('[data-seg]')].map((seg) => {
    const thumb = document.createElement('i');
    thumb.className = 'seg__thumb';
    seg.prepend(thumb);
    const move = () => {
      const chosen = seg.querySelector('input:checked').parentElement;
      seg.style.setProperty('--tx', `${chosen.offsetLeft}px`);
      seg.style.setProperty('--tw', `${chosen.offsetWidth}px`);
    };
    new ResizeObserver(move).observe(seg);
    return move;
  });

  /* Once the morning is over, today only offers the afternoon. */
  function closeMorning() {
    const [morning, afternoon] = form.elements.half;
    const today = days.querySelector('input:checked').hasAttribute('data-today');
    morning.disabled = today && shopNow().hour >= NOON;
    if (morning.disabled) afternoon.checked = true;
  }

  function writeMessage() {
    closeMorning();
    const data = new FormData(form);
    const pickup = data.get('how') === 'pickup';
    const barrio = data.get('barrio').trim();
    title.textContent = pickup ? '¿Qué día la busca?' : '¿Qué día la traés?';
    barrioField.classList.toggle('is-off', !pickup);
    thumbs.forEach((move) => move());

    const arrives = pickup
      ? `¿Pueden pasar a buscarla por casa?${barrio ? ` Estoy en ${barrio}.` : ''}`
      : 'La llevo yo al taller.';
    const text = `Hola Rulo, quiero reservar la puesta a punto de mi bici para el ${data.get('day')} ${data.get('half')}. ${arrives}`;
    if (note.textContent === text) return;
    note.textContent = text;
    send.href = `https://wa.me/${window.RULO.phone}?text=${encodeURIComponent(text)}`;
  }

  function say() {
    writeMessage();
    note.classList.remove('is-new');
    void note.offsetWidth;
    note.classList.add('is-new');
  }

  form.addEventListener('change', (event) => {
    if (event.target.name === 'barrio') return;
    say();
    if (event.target.name === 'day') runTo(chosenDay());
  });
  form.elements.barrio.addEventListener('input', writeMessage);
  form.addEventListener('submit', (event) => { event.preventDefault(); send.click(); });

  document.querySelectorAll('[data-pick]').forEach((link) => link.addEventListener('click', () => {
    form.elements.how.value = link.dataset.pick;
    say();
  }));

  new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    place(chosenDay(), false);
    rulo.pose('sit');
  }).observe(track);
  writeMessage();
})();
