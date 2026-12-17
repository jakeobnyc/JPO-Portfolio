import { useEffect } from 'react'
import { sectionFor } from './lib/oldLinks'
import Title from './sections/Title'
import About from './sections/About'
import Credits from './sections/Credits'
import Tools from './sections/Tools'
import Contact from './sections/Contact'

export default function App() {
  // The page is drawn after the browser looks for the link's section, so go there once it exists
  useEffect(() => {
    const go = () => {
      const id = sectionFor(window.location.hash)
      if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    }
    go()
    // The text settles by a few pixels when the fonts arrive, so line up again unless the visitor has moved
    const landed = window.scrollY
    document.fonts?.ready.then(() => {
      if (Math.abs(window.scrollY - landed) < 60) go()
    })
    const onHashChange = () => {
      if (!document.getElementById(window.location.hash.slice(1))) go()
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return (
    <>
      <Title />
      <main>
        <About />
        <Credits />
        <Tools />
        <Contact />
      </main>
    </>
  )
}
