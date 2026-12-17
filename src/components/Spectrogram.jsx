import { useEffect, useRef } from 'react'
import { drawSpectrogram } from '../lib/spectrogram'

// `options` goes to drawSpectrogram, or is a function of the window width that returns it.
// `onTextBottom` is told how far down the burned-in text ends, from 0 to 1.
export default function Spectrogram({ options, className, onTextBottom }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    let width = 0
    let timer
    let gone = false

    const draw = () => {
      if (gone) return
      width = canvas.clientWidth
      const bottom = drawSpectrogram(canvas, typeof options === 'function' ? options(window.innerWidth) : options)
      if (bottom !== null) onTextBottom?.(bottom)
    }
    // Width only: on phones the height changes every time the browser's toolbar slides away
    const onResize = () => {
      if (canvas.clientWidth === width) return
      clearTimeout(timer)
      timer = setTimeout(draw, 200)
    }

    draw()
    // Draw again once the real typeface has arrived
    document.fonts?.load('700 80px "Bodoni Moda"').then(draw, () => {})
    window.addEventListener('resize', onResize)
    return () => {
      gone = true
      clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [options, onTextBottom])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
