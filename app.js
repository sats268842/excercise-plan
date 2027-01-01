'use strict'

// Draws the plan in plan.js with the SalaryMap design system. Each day is a page you can swipe;
// the address says which one is open.
const $ = selector => document.querySelector(selector)
const id = d => d.day.slice(0, 3).toLowerCase()
const short = d => d.day.slice(0, 3)
const todayIndex = () => (new Date().getDay() + 6) % 7

const allSteps = d => (d.main ?? []).flatMap(item =>
  item.times ? Array.from({ length: item.times }, () => item.steps).flat() : [item])
const treadmillMin = d => allSteps(d).reduce((sum, [, s]) => sum + s, 0) / MIN
const totalMin = d => treadmillMin(d) + (d.strength ? STRENGTH_MIN : 0)
const km = d => allSteps(d).reduce((sum, [, s, speed]) => sum + speed * s / 3600, 0)

const icon = (name, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`
const tile = (name, tint = '') => `<span class="icon ${tint}">${icon(name)}</span>`

// Colour shows effort: lavender for easy walking, blue for brisk walking and easy running, peach for fast running.
const tint = speed => speed <= 5 ? 'lavender' : speed < 7 ? 'blue' : 'peach'
const FASTEST_WALK = 6.2

const row = (left, name, second, amount, tag = 'li') => `<${tag} class="row">${left}
  <span class="name">${name}${second ? `<small>${second}</small>` : ''}</span><b>${amount}</b></${tag}>`
const stepRow = ([name, seconds, speed]) =>
  row(tile(speed <= FASTEST_WALK ? 'walk' : 'run', tint(speed)), name, `${seconds / MIN} min`, `${speed.toFixed(1)} km/h`)

function steps(d) {
  const rows = d.main.map((item, i) => item.times
    ? `<li class="label">Repeat ${item.times} times</li>${item.steps.map(stepRow).join('')}`
    : (d.main[i - 1]?.times ? '<li class="label">Then</li>' : '') + stepRow(item))
  if (d.strength) rows.push(row(tile('barbell'), 'Full body strength', '', `${STRENGTH_MIN} min`))
  return `<section class="card"><h2>Steps</h2><ol>${rows.join('')}</ol></section>`
}

// The hero picture: a walk or run over the hills. The front hill is the workout itself,
// its width the time and its height the speed.
const W = 350, H = 176
function hill(d) {
  const list = allSteps(d), total = treadmillMin(d) * MIN
  const speedAt = x => {
    let t = Math.min(Math.max(x / W, 0), .9999) * total
    return list.find(([, s]) => (t -= s) < 0)[2]
  }
  const points = []
  for (let x = 0; x <= W; x += 2) {
    let sum = 0, weights = 0
    for (let k = -14; k <= 14; k++) {
      const weight = 1 + Math.cos(k / 15 * Math.PI)
      sum += speedAt(x + k) * weight
      weights += weight
    }
    points.push(`${x} ${(H - 34 - (sum / weights - 4.5) * 17).toFixed(1)}`)
  }
  return `M${points.join('L')}`
}
const palm = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})" fill="none" stroke="#4a6a9c" stroke-linecap="round">
  <path stroke-width="3" d="M0 0Q3-18-2-36"/><path stroke-width="3.5" d="M-2-36Q-12-46-22-36M-2-36Q-14-38-19-26M-2-36Q8-48 19-39M-2-36Q10-39 16-27M-2-36Q-3-48 6-53"/></g>`
function picture(d) {
  const path = d.main ? hill(d) : `M0 ${H - 40}Q${W / 2} ${H - 76} ${W} ${H - 34}`
  const walking = d.watch === 'Indoor Walk'
  const figure = d.main
    ? `<g class="mover"><svg x="-15" y="-29" width="30" height="30" fill="#152437"><use href="#i-${walking ? 'walk' : 'run'}"/></svg>
        <animateMotion begin="-5s" dur="${walking ? 40 : 26}s" repeatCount="indefinite" path="${path}"/></g>`
    : `<svg x="146" y="78" width="52" height="52" fill="#152437"><use href="#i-tent"/></svg>`
  return `<svg class="picture" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect width="${W}" height="${H}" fill="#fcdcc0"/><rect width="${W}" height="96" fill="url(#sky)"/>
    <circle cx="262" cy="62" r="25" fill="#f5b69e"/>
    <path fill="#c4bfec" d="M0 104Q50 58 104 92T206 84T300 88T350 70V176H0Z"/>
    <path fill="#a9b9ee" d="M0 122Q44 98 96 116T196 108T290 116T350 98V176H0Z"/>
    ${palm(34, 114, .62)}${palm(52, 113, .46)}${palm(322, 108, .7)}
    <path fill="#8db9f0" d="${path}L${W} ${H}L0 ${H}Z"/>${figure}</svg>`
}

const stat = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`
const hero = d => `<section class="card hero">${picture(d)}${d.main ? `<dl class="stats">
  ${stat('Total', `${totalMin(d)} min`)}${stat('Distance, about', `${km(d).toFixed(1)} km`)}
  ${stat('Best time', BEST_TIME)}</dl>` : ''}</section>`

const how = ({ what, why, how }) => `<section class="card text"><h2>How to do it</h2><p>${how}</p>
  <details><summary class="link">About this day${icon('arrow', 'arrow')}</summary>
    <h3>What it is</h3><p>${what}</p><h3>Why you do it</h3><p>${why}</p></details></section>`

const everyDay = `<section class="card"><h2>Also every day</h2><ul>
  ${row(tile('sun'), 'Walk after lunch', 'Easy pace', '10 min')}${row(tile('rest'), 'Walk after dinner', 'Easy pace', '10 min')}</ul></section>`

const page = (d, i, today) => `<article aria-label="${d.day}">
  <div><p class="label">${i === today ? `Today, ${d.day}` : d.day}${d.main ? ` · Apple Watch: ${d.watch}` : ''}</p>
    <h1 tabindex="-1">${d.name}</h1>${hero(d)}</div>
  ${d.main ? `<div class="steps">${steps(d)}</div>` : ''}
  <div>${how(d)}${everyDay}${d.main ? `<div class="card">${$('.stop').outerHTML}</div>` : ''}</div></article>`

const weekRow = (d, i, today) => `<a class="row" href="#${id(d)}">
  ${tile(d.main ? d.watch === 'Indoor Walk' ? 'walk' : 'run' : 'rest', d.main ? tint(Math.max(...allSteps(d).map(s => s[2]))) : '')}
  <span class="name">${d.day}${i === today ? ' <em>Today</em>' : ''}<small>${d.name}${d.strength ? ' and strength' : ''}</small></span>
  ${d.main ? `<b>${totalMin(d)} min<small>${d.watch}</small></b>` : ''}${icon('arrow', 'arrow')}</a>`

const pager = $('#pager')
let today, current

function draw() {
  today = todayIndex()
  $('#days').innerHTML = WEEK.map((d, i) => `<a href="#${id(d)}" aria-label="${d.day}${i === today ? ', today' : ''}"
    ${i === today ? 'class="today"' : ''}><span>${short(d)}</span></a>`).join('')
  pager.innerHTML = WEEK.map((d, i) => page(d, i, today)).join('')
  $('#week').innerHTML = WEEK.map((d, i) => weekRow(d, i, today)).join('')
}

const still = matchMedia('(prefers-reduced-motion: reduce)')
function mark(i) {
  current = i
  document.querySelectorAll('#days a').forEach((a, n) => a.toggleAttribute('aria-current', n === i))
  // Pages off screen can't be reached with the keyboard or a screen reader, and their pictures rest.
  ;[...pager.children].forEach((article, n) => {
    article.inert = n !== i
    const picture = article.querySelector('.picture')
    if (still.matches) picture.setCurrentTime(9)
    if (n === i && !still.matches) picture.unpauseAnimations()
    else picture.pauseAnimations()
  })
}

// Opens what the address asks for: a day, the week or the guide. Anything else is today.
function open(slide) {
  const hash = location.hash.slice(1)
  const view = hash === 'week' || hash === 'guide' ? hash : 'workout'
  const wasWorkout = !$('#view-workout').hidden
  for (const v of ['workout', 'week', 'guide']) $(`#view-${v}`).hidden = v !== view
  document.querySelectorAll('#dock a').forEach(a => a.toggleAttribute('aria-current', a.dataset.view === view))
  $('#dock').style.setProperty('--picked', ['workout', 'week', 'guide'].indexOf(view))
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
  open(!still.matches)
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
