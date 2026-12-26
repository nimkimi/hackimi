/** Drawings move while an ancestor has the data-play attribute. Their motion itself is CSS, beside each drawing. */

export const still = matchMedia('(prefers-reduced-motion: reduce)')

/** Runs the motion inside an element from the start, unless it is already running. */
export function replay(el: HTMLElement) {
  if (el.getAnimations({ subtree: true }).some((run) => run instanceof CSSAnimation && run.playState === 'running'))
    return
  el.style.setProperty('--start', '0s')
  delete el.dataset.play
  void el.offsetWidth // Without this the browser sees no change, and nothing starts over.
  el.dataset.play = ''
}

/**
 * Performs when `drawing` comes into view, once, and again each time a link on the page leads to its section.
 * Never after the visitor has started using the part themselves.
 */
export function onArrival(part: HTMLElement, drawing: Element, perform: () => void) {
  let used = false
  for (const event of ['pointerdown', 'keydown']) part.addEventListener(event, () => (used = true))
  const watch = () =>
    new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        if (!used && !still.matches) perform()
      },
      { threshold: 0.35 },
    ).observe(drawing)
  const id = part.closest('[id]')?.id
  for (const link of document.querySelectorAll(`a[href="#${id}"]`)) link.addEventListener('click', watch)
  watch()
}
