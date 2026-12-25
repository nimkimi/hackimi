import { onArrival, still } from './play'

const wait = (ms: number) => new Promise((done) => setTimeout(done, still.matches ? 0 : ms))

/** Two short notes, low then high. */
function playTone(audio: AudioContext) {
  for (const [frequency, delay] of [
    [392, 0],
    [659, 0.15],
  ]) {
    const note = new OscillatorNode(audio, { type: 'triangle', frequency })
    const volume = new GainNode(audio, { gain: 0 })
    const start = audio.currentTime + 0.02 + delay
    volume.gain.setValueAtTime(0, start).linearRampToValueAtTime(0.2, start + 0.01)
    volume.gain.linearRampToValueAtTime(0, start + 0.26)
    note.connect(volume).connect(audio.destination)
    note.start(start)
    note.stop(start + 0.28)
  }
}

/** Says a sentence with a voice that lives on the visitor's own machine, or stays silent if there is none. */
function speak(sentence: string) {
  return new Promise<void>((done) => {
    const voice = speechSynthesis.getVoices().find((v) => v.localService && v.lang.startsWith('en'))
    if (!voice) return done()
    const speech = new SpeechSynthesisUtterance(sentence)
    speech.voice = voice
    speech.onend = speech.onerror = () => done()
    speechSynthesis.speak(speech)
  })
}

class SonariQueue extends HTMLElement {
  lines = [...this.querySelectorAll('li')]
  sound = this.querySelector<HTMLButtonElement>('[data-sound]')!
  audio?: AudioContext // Made on the first click, since a browser refuses sound before that.
  /** Counts the readings, so that an old one stops when a new one starts. */
  reading = 0

  connectedCallback() {
    speechSynthesis.getVoices() // Chrome starts loading them when first asked, and has none to give until later.
    this.querySelector('[data-again]')!.addEventListener('click', () => this.read())
    this.sound.addEventListener('click', () => (this.loud ? this.stop() : this.read(true)))
    onArrival(this, this.querySelector('svg')!, () => this.read())
  }

  /** Whether it is speaking now, which is when the button says Stop. */
  get loud() {
    return this.sound.textContent === 'Stop'
  }
  set loud(on: boolean) {
    this.sound.textContent = on ? 'Stop' : 'Play with sound'
  }

  stop() {
    this.reading++
    this.loud = false
    speechSynthesis.cancel()
    for (const line of this.lines) {
      line.classList.remove('waiting')
      for (const run of line.getAnimations({ subtree: true })) run.cancel()
    }
  }

  async read(loud = false) {
    this.stop()
    const reading = this.reading
    this.loud = loud
    for (const line of this.lines) line.classList.add('waiting')
    for (const line of this.lines) {
      const tone = line.querySelector('i')
      if (tone) {
        if (this.loud) {
          this.audio ??= new AudioContext()
          playTone(this.audio)
        }
        if (!still.matches) tone.animate([{ transform: 'scaleY(.05)' }, {}], { duration: 420, easing: 'ease-out' })
        await wait(420)
        if (reading !== this.reading) return
      }
      line.classList.remove('waiting')
      const sentence = line.querySelector(':scope > span')!.textContent
      const sweep = line
        .querySelector('.read')!
        .animate([{ clipPath: 'inset(-10% 105% -10% -5%)' }, { clipPath: 'inset(-10% -5% -10% -5%)' }], {
          duration: still.matches ? 0 : sentence.length * 48,
        })
      // A new reading cancels the sweep, which is not an error.
      await Promise.all([this.loud && speak(sentence), sweep.finished.catch(() => {})])
      await wait(120)
      if (reading !== this.reading) return
    }
    this.loud = false
  }
}
customElements.define('sonari-queue', SonariQueue)
