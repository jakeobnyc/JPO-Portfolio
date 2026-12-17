import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { posters, listed } from '../src/data/credits.js'
import { apps, tools } from '../src/data/tools.js'
import { sectionFor } from '../src/lib/oldLinks.js'

const all = [...posters, ...listed]

test('16 posters lead with Weapons, and every poster file exists', () => {
  assert.equal(posters.length, 16)
  assert.equal(posters[0].title, 'Weapons')
  for (const c of posters) assert.ok(existsSync(`public${c.poster}`), c.title)
})

test('every credit has a title, role and year, and no title repeats', () => {
  for (const c of all) assert.ok(c.title && c.role && /^20\d\d$/.test(c.year), c.title)
  assert.equal(new Set(all.map((c) => c.title)).size, 24)
})

test('only the three shorts with no IMDb page are unlinked', () => {
  const unlinked = all.filter((c) => !c.imdb).map((c) => c.title)
  assert.deepEqual(unlinked.sort(), ['!ALBUM_FINAL-REAL', 'The Cost of Living', 'The Gift'])
  for (const c of all.filter((c) => c.imdb)) assert.match(c.imdb, /^https:\/\/www\.imdb\.com\/title\/tt\d+\/$/)
})

test('the five upcoming films come first in the list', () => {
  assert.deepEqual(listed.slice(0, 5).map((c) => [c.title, c.year, c.upcoming]), [
    ['The Revenge of La Llorona', '2027', true],
    ['Ruby', '2027', true],
    ["The 99'ers", '2027', true],
    ['Hello Darkness', '2027', true],
    ['Thirsty Girl', '2027', true],
  ])
})

test('Ripley is the Emmy winner', () => {
  const won = all.filter((c) => c.awards)
  assert.deepEqual(won.map((c) => c.title), ['Ripley'])
  assert.equal(won[0].awards[0].result, 'Emmy winner')
})

test('three pictured apps and nine more tools', () => {
  assert.deepEqual(apps.map((a) => a.name), ['Trinity', 'Labyrinth', 'Alt Finder'])
  for (const a of apps) assert.ok(existsSync(`public${a.image}`), a.name)
  assert.equal(tools.length, 9)
})

test('old links land somewhere useful', () => {
  assert.equal(sectionFor('#/toolbox'), 'tools')
  assert.equal(sectionFor('#/pwhl'), 'top')
  assert.equal(sectionFor('#/'), 'top')
  assert.equal(sectionFor('#projects'), 'credits')
  assert.equal(sectionFor('#contact'), 'contact')
  assert.equal(sectionFor(''), null)
  assert.equal(sectionFor('#nonsense'), null)
})

test('nothing retired is left in the source', () => {
  const files = readdirSync('src', { recursive: true }).filter((f) => /\.(jsx?|css)$/.test(f))
  for (const f of files) {
    const text = readFileSync(`src/${f}`, 'utf8').replaceAll('#/pwhl', '')
    assert.doesNotMatch(text, /pwhl|nominat|DF Toolkit|Bodyguard/i, f)
  }
  assert.ok(!existsSync('public/PWHL') && !existsSync('public/toolbox'))
})
