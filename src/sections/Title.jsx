import { useState } from 'react'
import Spectrogram from '../components/Spectrogram'

const nameOverSignal = (width) => ({
  map: 'ember',
  seed: 'burn',
  textColor: '#E0A526', // the site's mustard
  text: width > 700 ? ["Jake P. O'Brien"] : ['Jake P.', "O'Brien"],
})

export default function Title() {
  const [bottom, setBottom] = useState(0.62)

  return (
    <header id="top" className="title">
      <h1 className="visually-hidden">Jake P. O'Brien</h1>
      <Spectrogram options={nameOverSignal} onTextBottom={setBottom} />
      <nav aria-label="Site">
        <a href="#credits">Credits</a>
        <a href="#tools">Tools</a>
        <a href="#contact">Contact</a>
        <a href="https://www.imdb.com/name/nm14477749/" target="_blank" rel="noopener noreferrer">IMDb</a>
      </nav>
      <p className="role" style={{ '--name-bottom': `${bottom * 100}%` }}>
        Supervising sound editor, dialogue editor and web developer.
      </p>
    </header>
  )
}
