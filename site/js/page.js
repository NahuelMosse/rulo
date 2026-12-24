/* Open or closed now, the parts of the bike, the sitting dogs and the button that follows. */
(() => {
  const { dog, shopNow, opensOn, openDays } = window.Rulo;
  const { opens, closes } = window.RULO;
  const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  document.querySelectorAll('svg[data-pose]').forEach((svg) => dog(svg, [svg.dataset.pose]).pose(svg.dataset.pose));

  const status = document.querySelector('[data-status]');
  function tellTime() {
    const { date, hour } = shopNow();
    const open = opensOn(date) && hour >= opens && hour < closes;
    let text = `Abierto hasta las ${closes}`;
    if (!open) {
      const away = opensOn(date) && hour < opens ? 0 : openDays(2).find((d) => d.away > 0).away;
      const day = new Date(date.getTime() + away * 864e5);
      const when = away === 0 ? 'hoy' : away === 1 ? 'mañana' : `el ${DAYS[day.getUTCDay()]}`;
      text = `Abre ${when} a las ${opens}`;
    }
    status.classList.toggle('is-open', open);
    status.classList.toggle('is-shut', !open);
    status.querySelector('[data-status-text]').textContent = text;
    document.querySelectorAll('[data-week] li').forEach((li, i) => li.classList.toggle('is-today', (i + 1) % 7 === date.getUTCDay()));
  }
  tellTime();
  setInterval(tellTime, 30000);

  const parts = [...document.querySelectorAll('.part')];
  function choose(part) {
    if (part.classList.contains('is-on')) return;
    for (const p of parts) {
      p.classList.toggle('was-on', p.classList.contains('is-on'));
      p.classList.toggle('is-on', p === part);
      p.firstElementChild.setAttribute('aria-pressed', String(p === part));
    }
  }
  for (const part of parts) {
    part.firstElementChild.addEventListener('click', () => choose(part));
    part.firstElementChild.addEventListener('focus', () => choose(part));
  }

  /* The clipped photos count as out of view, so they are asked for when the list gets near. */
  const nearParts = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    for (const part of parts) part.querySelector('img').loading = 'eager';
    nearParts.disconnect();
  }, { rootMargin: '800px 0px' });
  nearParts.observe(document.querySelector('[data-parts]'));

  const follow = document.querySelector('[data-follow]');
  const inView = new Set();
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) inView.add(target);
      else inView.delete(target);
    }
    follow.classList.toggle('is-on', inView.size === 0);
  });
  document.querySelectorAll('.hero, .door .btn, .book, .end').forEach((n) => watch.observe(n));
})();
