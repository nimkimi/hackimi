// One set of horizontal lines draws every picture on the page. Each picture is an ink map
// (how thick a line is) and a relief map (how far it bends); moving between two pictures
// interpolates the lines themselves.
(() => {
  // Layout of plates.webp: the portrait, five objects beside it, the relief maps below those.
  const FACE = [0, 0, 448, 448], OBJECT = [448, 0, 232, 260], RELIEF = [448, 268, 58, 65], FACE_RELIEF = [748, 268, 96, 96];
  const OBJECTS = 5, CLOSE_UP = 6;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 56.25rem) and (min-height: 33rem)');
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  let maps;

  function sample({ map, w, h }, u, v) {
    const x = Math.min(w - 1.001, Math.max(0, u * w - 0.5));
    const y = Math.min(h - 1.001, Math.max(0, v * h - 0.5));
    const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * w + i;
    return (map[k] * (1 - a) + map[k + 1] * a) * (1 - b) + (map[k + w] * (1 - a) + map[k + w + 1] * a) * b;
  }

  class Plate {
    constructor(canvas, frame) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.frame = frame;
      this.shown = false;
      new ResizeObserver(() => this.fit()).observe(canvas);
    }

    fit() {
      const { clientWidth: w, clientHeight: h } = this.canvas;
      if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio || 1, 2.5);
      Object.assign(this, { w, h, dpr });
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      // A whole number of device pixels between lines keeps every resting line equally sharp.
      const aim = Math.min(h / 72, wide.matches ? h / 160 : 2.4);
      this.pitch = Math.max(3, Math.round(aim * dpr)) / dpr;
      this.rows = Math.ceil(h / this.pitch) + 10;
      this.s = Math.ceil(w / 4) + 1;
      this.now = this.shape(this.shown ? this.frame : -1);
      this.draw(this.now);
    }

    // Centre and thickness of every line at every sample. Frame -1 is the empty, flat plate.
    shape(frame) {
      const { w, h, dpr, pitch, rows, s } = this;
      const y = new Float32Array(rows * s), t = new Float32Array(rows * s);
      const rest = Math.max(1 / dpr, pitch * 0.085);
      const close = frame === CLOSE_UP, face = frame === 0 || close, big = wide.matches;
      const ph = h * (close ? 1.25 : face ? (big ? 1 : 1.08) : big ? 0.84 : 0.94);
      const pw = ph * (face ? 1 : 0.892);
      let left = (w - pw) / 2, top = (h - ph) / 2;
      if (face) top = close ? h * -0.2 : big ? 0 : h * -0.05;
      if (big) left = close ? w * 0.58 - pw * 0.5 : face ? w - pw * 0.96 : Math.min(w - pw * 1.04, w * 0.56 - pw / 2);
      const bend = (face ? 5 : 3.3) * pitch;
      for (let i = 0; i < rows; i++) {
        const y0 = i * pitch + rest / 2;
        for (let j = 0; j < s; j++) {
          const x = (j / (s - 1)) * w, k = i * s + j;
          const u = (x - left) / pw, v = (y0 - top) / ph;
          let ink = 0, lift = 0, line = rest;
          if (maps && frame >= 0 && u > 0 && u < 1 && v > 0 && v < 1.06) {
            const m = maps[close ? 0 : frame];
            const inside = smooth(u * 14) * smooth((1 - u) * 14);
            lift = sample(m.relief, u, v) * bend * inside;
            ink = sample(m.ink, u, v - lift / ph) * inside;
            // In the brightest parts of a picture the line lifts off, as an engraver would do it.
            line = rest * (1 - smooth(sample(m.relief, u, v - lift / ph) * inside * 5 - 0.8));
          }
          y[k] = y0 - lift;
          t[k] = Math.max(ink > 0.05 ? ink * pitch : 0, line);
        }
      }
      return { y, t };
    }

    draw({ y, t }) {
      const { ctx, dpr, rows, s, w } = this;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, this.h);
      ctx.fillStyle = getComputedStyle(this.canvas).color;
      ctx.beginPath();
      const dx = w / (s - 1);
      for (let i = 0; i < rows; i++) {
        const k = i * s;
        ctx.moveTo(0, y[k] - t[k] / 2);
        for (let j = 1; j < s; j++) ctx.lineTo(j * dx, y[k + j] - t[k + j] / 2);
        for (let j = s - 1; j >= 0; j--) ctx.lineTo(j * dx, y[k + j] + t[k + j] / 2);
      }
      ctx.fill();
    }

    show(frame, ms = 850) {
      if (this.shown && frame === this.frame) return;
      this.frame = frame;
      this.shown = true;
      cancelAnimationFrame(this.raf);
      if (!this.now) return;
      const from = this.now, to = this.shape(frame);
      if (still.matches || !ms) return this.draw((this.now = to));
      const mix = { y: new Float32Array(from.y.length), t: new Float32Array(from.t.length) };
      const { rows, s } = this;
      let start;
      const step = (time) => {
        if (this.now !== from && this.now !== mix) return;
        start ??= time;
        const p = (time - start) / ms;
        for (let i = 0; i < rows; i++) {
          // The change runs down the plate, line by line.
          const e = ease(Math.min(1, Math.max(0, p * 1.55 - (i / rows) * 0.55)));
          for (let k = i * s, end = k + s; k < end; k++) {
            mix.y[k] = from.y[k] + (to.y[k] - from.y[k]) * e;
            mix.t[k] = from.t[k] + (to.t[k] - from.t[k]) * e;
          }
        }
        this.now = mix;
        this.draw(mix);
        if (p < 1) this.raf = requestAnimationFrame(step);
        else this.now = to;
      };
      this.raf = requestAnimationFrame(step);
    }
  }

  async function load() {
    const img = new Image();
    img.src = 'plates.webp';
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const read = ([x, y, w, h], i = 0) => {
      const { data } = g.getImageData(x + i * w, y, w, h);
      return { w, h, map: Float32Array.from({ length: w * h }, (_, p) => data[p * 4] / 255) };
    };
    maps = [{ ink: read(FACE), relief: read(FACE_RELIEF) }];
    for (let i = 0; i < OBJECTS; i++) maps.push({ ink: read(OBJECT, i), relief: read(RELIEF, i) });
  }

  const sections = [...document.querySelectorAll('[data-plate]')];
  const main = new Plate(document.querySelector('.intro canvas'), 0);
  const small = new Map([...document.querySelectorAll('article')].map((a) => [a, new Plate(a.querySelector('canvas'), +a.dataset.plate)]));
  let reading = 0;

  new IntersectionObserver(([e]) => document.documentElement.classList.toggle('at-top', e.isIntersecting), {
    rootMargin: '-60px 0px 0px',
  }).observe(document.querySelector('h1'));

  load().then(() => {
    main.show(0, 1500);

    const follow = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) reading = +e.target.dataset.plate;
      if (wide.matches) main.show(reading);
    }, { rootMargin: '-50% 0px -50% 0px' });
    sections.forEach((s) => follow.observe(s));

    const arrive = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) {
        const p = small.get(e.target.closest('article'));
        p.show(p.frame, 1100);
        arrive.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -18% 0px' });
    small.forEach((_, a) => arrive.observe(a.querySelector('.plate')));

    for (const link of document.querySelectorAll('[data-show]')) {
      const on = () => wide.matches && main.show(+link.dataset.show, 650);
      const off = () => wide.matches && main.show(reading, 650);
      link.addEventListener('pointerenter', on);
      link.addEventListener('focus', on);
      link.addEventListener('pointerleave', off);
      link.addEventListener('blur', off);
    }
    wide.addEventListener('change', () => main.show(wide.matches ? reading : 0, 0));
  }).catch(() => {});
})();
