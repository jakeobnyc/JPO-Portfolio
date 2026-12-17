const links = [
  ['mailto:jakeobnyc@gmail.com', 'jakeobnyc@gmail.com'],
  ['https://www.imdb.com/name/nm14477749/', 'imdb.com/name/nm14477749'],
  ['https://www.instagram.com/jaketheirishman', '@jaketheirishman'],
  ['https://www.linkedin.com/in/jake-obrien-nyc/', 'linkedin.com/in/jake-obrien-nyc'],
]

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="details">
        <h2>Contact</h2>
        <p>Available for features, episodic, and shorts. Based in Brooklyn, NY.</p>
        {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </div>
      <div
        className="photo"
        role="img"
        aria-label="Jake in headphones, drinking coffee and holding a microphone in a blimp"
      />
    </section>
  )
}
