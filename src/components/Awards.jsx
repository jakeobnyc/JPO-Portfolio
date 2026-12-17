// The statuettes that float over an award winner's poster
export default function Awards({ awards }) {
  return awards.map((award) => (
    <span key={award.text} className="award">
      <img src={`/awards/${award.type}.svg`} alt={award.result} />
      <span className="award-tip" aria-hidden="true">
        <b>{award.result}</b>
        {award.text}
      </span>
    </span>
  ))
}
