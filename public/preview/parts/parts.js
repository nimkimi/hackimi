const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const still = matchMedia('(prefers-reduced-motion: reduce)')
const wait = (ms) => new Promise((r) => setTimeout(r, still.matches ? 0 : ms))

/* Each part performs once when it comes into view, unless the visitor got there first.
   Its text becomes a live region only when the visitor uses it. */
const part = (el, demo) => {
  const used = () => { el.used = true; $('[data-live]', el)?.setAttribute('role', 'status') }
  el.addEventListener('pointerdown', used)
  el.addEventListener('keydown', used)
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return
    io.disconnect()
    if (!el.used && !still.matches) demo()
  }, { rootMargin: '0px 0px -30% 0px', threshold: .35 }).observe(el)
  return el
}

/* First view: pointing at a station runs it again. */
$$('.four a').forEach((a) => a.addEventListener('pointerenter', (e) => {
  if (e.pointerType !== 'mouse' || still.matches) return
  const runs = a.getAnimations({ subtree: true }).filter((n) => n.animationName)
  if (runs.some((n) => n.playState === 'running')) return
  const first = Math.min(...runs.map((n) => n.effect.getTiming().delay))
  runs.forEach((n) => { n.currentTime = first; n.play() })
}))

/* The parts that only need to be seen: their motion is in the stylesheet. */
;['.flow', '#syncward', '#dovetail'].forEach((s) => { const el = part($(s), () => el.classList.add('play')) })

/* Sonari: one queue, one voice, and a sound when a decision is yours. */
{
  const el = part($('#sonari .stage'), () => read()), sound = $('[data-sound]', el), lines = $$('.queue li', el)
  let run = 0, ctx
  const loud = () => sound.getAttribute('aria-pressed') === 'true'
  const tone = () => {
    ctx ??= new AudioContext()
    ;[[392, 0], [659, .15]].forEach(([f, at]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + .02 + at
      o.type = 'triangle'; o.frequency.value = f
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .01); g.gain.linearRampToValueAtTime(0, t + .26)
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .28)
    })
  }
  const say = (text) => new Promise((done) => {
    const voice = window.speechSynthesis?.getVoices().find((v) => v.localService && v.lang.startsWith('en'))
    if (!loud() || !voice) return done()
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice; u.onend = u.onerror = done
    speechSynthesis.speak(u)
  })
  async function read() {
    const id = ++run
    window.speechSynthesis?.cancel()
    lines.forEach((li) => { li.classList.add('wait'); $('.full', li).getAnimations().forEach((a) => a.cancel()) })
    for (const li of lines) {
      const asks = li.classList.contains('ask'), text = $('span', li).textContent
      if (asks) {
        if (loud()) tone()
        if (!still.matches) $('.tone', li).animate([{ transform: 'scaleY(.05)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' })
        await wait(420)
        if (id !== run) return
      }
      li.classList.remove('wait')
      const ms = still.matches ? 0 : text.length * 48
      await Promise.all([say(text), $('.full', li).animate([{ clipPath: 'inset(-10% 105% -10% -5%)' }, { clipPath: 'inset(-10% -5% -10% -5%)' }], ms).finished.catch(() => {})])
      if (id !== run) return
      await wait(120)
      if (id !== run) return
    }
  }
  $('[data-read]', el).addEventListener('click', read)
  sound.addEventListener('click', () => {
    const on = !loud()
    sound.setAttribute('aria-pressed', on)
    if (on) read(); else window.speechSynthesis?.cancel()
  })
}

/* Concert Radar: the edge of the circle is how far you would travel. */
{
  const el = part($('#radar .stage'), demo), km = $('#km'), cities = $$('li', el), tell = $('.tell', el)
  const names = new Intl.ListFormat('en-GB', { type: 'disjunction' })
  const show = (v) => {
    el.style.setProperty('--km', v)
    cities.forEach((c) => c.classList.toggle('in', +c.style.getPropertyValue('--at') <= v))
  }
  const say = () => {
    const near = $$('.in', el).map((c) => c.firstChild.textContent.trim())
    tell.textContent = `Within ${km.value} km of Bergen, ` + (near.length ? `a show in ${names.format(near)} reaches you.` : 'none of these shows would reach you.')
    km.setAttribute('aria-valuetext', km.value + ' km')
  }
  function demo() {
    const from = performance.now()
    const tick = (now) => {
      if (el.used) return
      const t = Math.min((now - from) / 2600, 1)
      const v = t < .6 ? 260 * (1 - (1 - t / .6) ** 3) : 260 - 80 * (1 - (1 - (t - .6) / .4) ** 3)
      km.value = v; show(v)
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  km.addEventListener('input', () => { el.used = true; show(+km.value); say() })
}
