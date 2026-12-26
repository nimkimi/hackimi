import { citiesWithin, reachSentence } from '../lib/radar'
import { onArrival } from './play'

const easeOut = (t: number) => 1 - (1 - t) ** 3

class RadarAxis extends HTMLElement {
  input = this.querySelector('input')!
  says = this.querySelector('.says')!
  cities = [...this.querySelectorAll('li')].map((el) => ({
    el,
    name: el.firstChild!.textContent!.trim(),
    km: Number(el.dataset.km),
  }))
  frame = 0

  connectedCallback() {
    this.input.addEventListener('input', () => {
      cancelAnimationFrame(this.frame)
      const km = Number(this.input.value)
      this.show(km)
      this.says.role = 'status'
      this.says.textContent = reachSentence(km, citiesWithin(km, this.cities))
      this.input.ariaValueText = `${km} km`
    })
    this.addEventListener('pointerdown', () => cancelAnimationFrame(this.frame))
    onArrival(this, this.querySelector('.reach')!, () => this.sweep())
  }

  show(km: number) {
    this.style.setProperty('--km', String(km))
    for (const city of this.cities) city.el.classList.toggle('near', city.km <= km)
  }

  /** Reaches out a little too far, and settles where the page started, so that the sentence below is true. */
  sweep() {
    const rest = Number(this.input.defaultValue)
    const peak = rest + 25
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min((now - start) / 2600, 1)
      const km = t < 0.6 ? peak * easeOut(t / 0.6) : peak - (peak - rest) * easeOut((t - 0.6) / 0.4)
      this.input.value = String(km)
      this.show(km)
      if (t < 1) this.frame = requestAnimationFrame(step)
    }
    this.frame = requestAnimationFrame(step)
  }
}
customElements.define('radar-axis', RadarAxis)
