import Awards from '../components/Awards'
import Spectrogram from '../components/Spectrogram'
import { listed, posters } from '../data/credits'

const faint = { map: 'pale', seed: 'wm', floor: 0.03, gain: 1.05, top: 0.55 }

function Poster({ credit }) {
  return (
    <a className="card" href={credit.imdb} target="_blank" rel="noopener noreferrer">
      <span className="poster">
        <img src={credit.poster} alt={`${credit.title} poster`} width="500" height="750" loading="lazy" />
        {credit.awards && <Awards awards={credit.awards} />}
      </span>
      <h3>{credit.title}</h3>
      <p>
        {credit.role}
        <br />
        {credit.description}, {credit.year}
        {credit.awards?.map((a) => (
          <b key={a.text}>{a.result}, {a.short}</b>
        ))}
      </p>
    </a>
  )
}

function Row({ credit }) {
  return (
    <li>
      <h3>
        {credit.imdb ? (
          <a href={credit.imdb} target="_blank" rel="noopener noreferrer">{credit.title}</a>
        ) : (
          credit.title
        )}
      </h3>
      <i>{credit.upcoming && 'Upcoming, '}{credit.year}</i>
      <p>{credit.role}. {credit.description}</p>
    </li>
  )
}

export default function Credits() {
  return (
    <div className="credits">
      <Spectrogram options={faint} className="faint" />
      <section id="credits" className="wrap">
        <h2>Selected credits</h2>
        <div className="posters">
          {posters.map((c) => <Poster key={c.title} credit={c} />)}
        </div>
        <ul className="listed">
          {listed.map((c) => <Row key={c.title} credit={c} />)}
        </ul>
      </section>
    </div>
  )
}
