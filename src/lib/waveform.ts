/** Draws a sentence as sound: two bars for each letter, a pause between words. The same sentence always looks the same. */
export function waveform(sentence: string) {
  let slot = 0
  let path = ''
  for (const word of sentence.split(' ')) {
    for (let i = 0; i < word.length * 2; i++) {
      const noise = Math.abs(Math.sin((word.charCodeAt(i >> 1) + i * 7) * 12.9898 + slot) * 43758.5453) % 1
      const reach = Math.round(8 + 87 * noise ** 1.7)
      path += `M${slot + 0.5} ${100 - reach}V${100 + reach}`
      slot++
    }
    slot += 2
  }
  return { path, width: slot - 2 }
}
