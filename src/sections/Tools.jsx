import { apps, tools } from '../data/tools'

export default function Tools() {
  return (
    <section id="tools" className="tools">
      <div className="wrap">
        <h2>Built in the cutting room</h2>
        <div className="apps">
          {apps.map((app) => (
            <article key={app.name}>
              <img src={app.image} alt={`${app.name}, shown on a made-up show`} width="1000" height="667" loading="lazy" />
              <h3>{app.name}</h3>
              <p>{app.description}</p>
            </article>
          ))}
        </div>
        <div className="more-tools">
          {tools.map((tool) => (
            <article key={tool.name}>
              <h3>{tool.name}</h3>
              <p>{tool.description}</p>
            </article>
          ))}
        </div>
        <p className="share">
          Interested in using any of these tools? <a href="mailto:jakeobnyc@gmail.com">Get in touch</a>.
          I'm happy to share them with fellow assistants and post-production teams.
        </p>
      </div>
    </section>
  )
}
