(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const posters = [...document.querySelectorAll('.poster')];

  // Each device runs once on arrival, and again when pointed at.
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) {
      e.target.classList.add('play');
      seen.unobserve(e.target);
    }
  }, { threshold: 0.45 });
  const replay = (el) => {
    const runs = el.getAnimations({ subtree: true }).filter((a) => a.animationName);
    if (runs.length) return;
    el.classList.remove('play');
    void el.offsetWidth;
    el.classList.add('play');
  };
  for (const p of posters) {
    seen.observe(p);
    p.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && replay(p));
  }

  // A click takes the poster off the wall and opens it full size.
  const dialog = document.createElement('dialog');
  document.body.append(dialog);
  const byId = (id) => document.getElementById(id);
  const title = (p) => p.querySelector('h3').textContent;
  let origin, shown;

  const fill = (poster) => {
    shown = poster;
    const next = posters[(posters.indexOf(poster) + 1) % posters.length];
    const face = poster.querySelector('.face').cloneNode(true);
    face.querySelector('.open').remove();
    const h = document.createElement('h2');
    h.id = 'open-title';
    h.className = 'title';
    h.append(...face.querySelector('h3').childNodes);
    face.querySelector('h3').replaceWith(h);

    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    const panel = document.createElement('div');
    panel.className = 'panel';
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'next';
    go.textContent = `Next: ${title(next)}`;
    go.onclick = () => { history.replaceState(history.state, '', `#${next.id}`); swap(() => { fill(next); dialog.querySelector('.x').focus(); }); };
    panel.append(poster.querySelector('.more').cloneNode(true), go);
    sheet.append(face, panel);

    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'x';
    x.append('Close', poster.querySelector('.plus').cloneNode(true));
    x.onclick = leave;

    dialog.className = [...poster.classList].filter((c) => c.startsWith('p-')).join(' ') + ' play';
    dialog.setAttribute('aria-labelledby', 'open-title');
    dialog.replaceChildren(x, sheet);
    dialog.scrollTop = 0;
  };

  const swap = (change, from, to) => {
    if (!document.startViewTransition || still.matches) return change();
    const name = (el, v) => el && (el.style.viewTransitionName = v);
    name(from, 'sheet');
    const t = document.startViewTransition(() => {
      name(from, '');
      change();
      name(to?.(), 'sheet');
    });
    t.finished.finally(() => name(to?.(), ''));
  };
  const big = () => dialog.querySelector('.face');

  // Every open poster has its own address, so it can be shared.
  const poster = () => posters.find((p) => `#${p.id}` === location.hash);
  const close = () => {
    if (!dialog.open) return;
    const home = origin?.closest('.poster');
    swap(() => {
      dialog.close();
      if (home !== shown) shown.querySelector('.open').focus();
    }, big(), () => home === shown && origin);
  };
  function leave() {
    if (history.state?.opened) return history.back();
    history.replaceState(null, '', location.pathname);
    close();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-open]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    origin = a.querySelector('.chip') || a.closest('.face');
    // Without this, closing would jump to #work or #experience instead of back here.
    history.replaceState(null, '', location.pathname);
    history.pushState({ opened: true }, '', `#${a.dataset.open}`);
    swap(() => { fill(byId(a.dataset.open)); dialog.showModal(); }, origin, big);
  });

  const sync = () => {
    const p = poster();
    if (!p) return close();
    fill(p);
    if (!dialog.open) dialog.showModal();
  };
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
  addEventListener('popstate', sync);
  sync();
})();
