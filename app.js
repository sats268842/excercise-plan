'use strict'

// Draws the plan in plan.js. Each day is a page you can swipe; the address says which one is open.
const $ = selector => document.querySelector(selector)
const id = d => d.day.slice(0, 3).toLowerCase()
const short = d => d.day.slice(0, 3)
const todayIndex = () => (new Date().getDay() + 6) % 7

const allSteps = d => (d.main ?? []).flatMap(item =>
  item.times ? Array.from({ length: item.times }, () => item.steps).flat() : [item])
const treadmillMin = d => allSteps(d).reduce((sum, [, s]) => sum + s, 0) / MIN
const totalMin = d => treadmillMin(d) + (d.strength ? STRENGTH_MIN : 0)
const km = d => allSteps(d).reduce((sum, [, s, speed]) => sum + speed * s / 3600, 0)

const TOP_SPEED = 8
// Colour shows effort: easy walking, brisk walking or easy running, fast running.
const effort = speed => speed <= 5 ? 'walk' : speed < 7 ? 'easy' : 'fast'

// A block's height is its time and its width is its speed.
const block = ([name, seconds, speed]) => `
  <li class="step" style="--min:${seconds / MIN};--speed:${speed / TOP_SPEED}">
    <span class="block ${effort(speed)}"><b>${seconds / MIN} min</b>${name}</span>
    <span class="speed">${speed.toFixed(1)}</span></li>`

function track(d) {
  const items = d.main.map(item => item.times
    ? `<li class="repeat"><p>Repeat ${item.times} times</p><ol>${item.steps.map(block).join('')}</ol></li>`
    : block(item))
  if (d.strength) {
    items.push(`<li class="step strength" style="--min:${STRENGTH_MIN}">
      <span class="block"><b>${STRENGTH_MIN} min</b>Full body strength</span></li>`)
  }
  return `<p class="unit">km/h</p><ol class="track">${items.join('')}</ol>`
}

const facts = d => `<dl class="facts">
  <div><dt>Total</dt><dd>${totalMin(d)} min</dd></div>
  <div><dt>Distance</dt><dd>About ${km(d).toFixed(1)} km</dd></div>
  <div><dt>Apple Watch</dt><dd>${d.watch}</dd></div></dl>`

const about = ({ what, why, how }) => `<dl class="about">
  <div><dt>How to do it</dt><dd>${how}</dd></div>
  <div><dt>What it is</dt><dd>${what}</dd></div>
  <div><dt>Why you do it</dt><dd>${why}</dd></div>
  <div><dt>Also every day</dt><dd>Walk for 10 minutes after lunch and 10 minutes after dinner, at an easy pace.</dd></div></dl>`

const page = (d, i, today) => `<article aria-label="${d.day}">
  <div class="field"><p class="when">${i === today ? `Today, ${d.day}` : d.day}</p>
    <h1 tabindex="-1">${d.name}</h1>${d.main ? facts(d) + track(d) : ''}</div>
  <div class="notes">${about(d)}${d.main ? $('.stop').outerHTML : ''}</div></article>`

const lane = (d, i, today) => `<li><a href="#${id(d)}" ${i === today ? 'class="today"' : ''}>
  <span class="day">${short(d)}</span>
  <span class="name">${d.name}<small>${i === today ? 'Today' : ''}</small></span>
  <span class="total">${d.main ? `${totalMin(d)} min` : ''}</span>
  ${d.main ? `<span class="bar"><i style="flex-grow:${treadmillMin(d)}">${d.watch}</i>
    ${d.strength ? `<i class="lift" style="flex-grow:${STRENGTH_MIN}">Strength</i>` : ''}
    <i class="rest" style="flex-grow:${longest - totalMin(d)}"></i></span>` : ''}</a></li>`
const longest = Math.max(...WEEK.map(totalMin))

const pager = $('#pager')
let today, current

function draw() {
  today = todayIndex()
  $('#days').innerHTML = WEEK.map((d, i) => `<a href="#${id(d)}" aria-label="${d.day}${i === today ? ', today' : ''}"
    ${i === today ? 'class="today"' : ''}>${short(d)}</a>`).join('')
  pager.innerHTML = WEEK.map((d, i) => page(d, i, today)).join('')
  $('#lanes').innerHTML = WEEK.map((d, i) => lane(d, i, today)).join('')
}

function mark(i) {
  current = i
  document.querySelectorAll('#days a').forEach((a, n) => a.toggleAttribute('aria-current', n === i))
  // Pages off screen can't be reached with the keyboard or a screen reader.
  ;[...pager.children].forEach((article, n) => { article.inert = n !== i })
}

// Opens what the address asks for: a day, the week or the guide. Anything else is today.
function open(slide) {
  const hash = location.hash.slice(1)
  const view = hash === 'week' || hash === 'guide' ? hash : 'workout'
  const wasWorkout = !$('#view-workout').hidden
  for (const v of ['workout', 'week', 'guide']) $(`#view-${v}`).hidden = v !== view
  document.querySelectorAll('#tabs a').forEach(a => a.toggleAttribute('aria-current', a.dataset.view === view))
  if (view !== 'workout') return
  const linked = WEEK.findIndex(d => id(d) === hash)
  const i = linked < 0 ? today : linked
  if (i !== current) pager.children[i].scrollTop = 0
  mark(i)
  pager.scrollTo({ left: i * pager.clientWidth, behavior: slide && wasWorkout ? 'smooth' : 'instant' })
}

// After a swipe comes to rest, the address follows the page.
let resting
pager.addEventListener('scroll', () => {
  clearTimeout(resting)
  resting = setTimeout(() => {
    if (!pager.clientWidth) return
    const i = Math.round(pager.scrollLeft / pager.clientWidth)
    if (i === current) return
    mark(i)
    history.replaceState(null, '', i === today ? '#' : `#${id(WEEK[i])}`)
  }, 100)
}, { passive: true })

draw()
open(false)
addEventListener('hashchange', () => {
  open(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const heading = $('main > section:not([hidden]) article:not([inert]) h1') ?? $('main > section:not([hidden]) h1')
  heading.focus({ preventScroll: true })
})
// Turning the phone changes the width of a page, so line the open one up again.
addEventListener('resize', () => pager.scrollTo({ left: current * pager.clientWidth, behavior: 'instant' }))
// A page left open overnight moves on to the new day.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || today === todayIndex()) return
  draw()
  open(false)
})
