// The site used to have separate pages at #/toolbox and #/pwhl, and credits at #projects.
// Returns the section id a link should land on, or null to leave the page where it is.
const MOVED = { '#/toolbox': 'tools', '#/pwhl': 'top', '#/': 'top', '#projects': 'credits' }
const SECTIONS = ['top', 'about', 'credits', 'tools', 'contact']

export function sectionFor(hash) {
  if (MOVED[hash]) return MOVED[hash]
  const id = hash.slice(1)
  return SECTIONS.includes(id) ? id : null
}
