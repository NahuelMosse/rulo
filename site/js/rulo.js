/* Rulo, the dog: one drawing per pose. And the shop's clock, in Buenos Aires. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const RUN = ['run0', 'run1', 'run2', 'run3', 'run4', 'run5', 'run6', 'run7'];
  const STRIDE = 640; // drawing units the dog covers in one gallop cycle

  function el(name, attrs, parent) {
    const node = document.createElementNS(NS, name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    if (parent) parent.append(node);
    return node;
  }

  function dog(parent, poses) {
    const group = el('g', { class: 'dog' }, parent);
    const drawn = {};
    for (const pose of poses) {
      const [outline, body] = window.RULO_POSES[pose];
      const g = el('g', { display: 'none' }, group);
      el('path', { class: 'halo', d: outline }, g);
      el('path', { class: 'body', d: body }, g);
      drawn[pose] = g;
    }
    let shown = null;
    return {
      group,
      get shown() { return shown; },
      pose(name) {
        if (name === shown) return;
        if (shown) drawn[shown].setAttribute('display', 'none');
        drawn[name].removeAttribute('display');
        shown = name;
      },
      gallop(distance) {
        const i = Math.floor((Math.abs(distance) / STRIDE) * RUN.length) % RUN.length;
        this.pose(RUN[i]);
      },
    };
  }

  /* The date and hour on the shop's wall, whatever the visitor's time zone. */
  function shopNow() {
    const parts = {};
    for (const { type, value } of new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Argentina/Buenos_Aires', hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(new Date())) parts[type] = Number(value);
    return {
      date: new Date(Date.UTC(parts.year, parts.month - 1, parts.day)),
      hour: (parts.hour % 24) + parts.minute / 60,
    };
  }

  function opensOn(date) {
    const { shutWeekday, shutDates } = window.RULO;
    return date.getUTCDay() !== shutWeekday && !shutDates.includes(date.toISOString().slice(5, 10));
  }

  /* The next open days, counting today while there is still an hour to receive a bike. */
  function openDays(count) {
    const { date, hour } = shopNow();
    const days = [];
    for (let i = 0; days.length < count; i += 1) {
      const day = new Date(date.getTime() + i * 864e5);
      if (opensOn(day) && (i > 0 || hour < window.RULO.closes - 1)) days.push({ date: day, away: i });
    }
    return days;
  }

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.Rulo = { el, dog, RUN, shopNow, opensOn, openDays, calm };
})();
