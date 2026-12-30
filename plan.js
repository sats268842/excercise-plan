'use strict'

// The plan. A step is [name, seconds, km/h]. `repeat` steps run `times` times, between `before` and `after`.
const MIN = 60
const STRENGTH_MIN = 20
const warmUp = ['Warm-up walk', 5 * MIN, 4.5]
const coolDown = ['Cool-down walk', 5 * MIN, 4.5]
const WEEK = [
  { day: 'Monday', name: 'Easy run', strength: true,
    before: [warmUp, ['Easy run', 40 * MIN, 6.6], coolDown],
    tip: 'Run slowly enough to speak in full sentences.' },
  { day: 'Tuesday', name: 'Interval run',
    before: [warmUp, ['Warm-up jog', 5 * MIN, 6]],
    times: 4, repeat: [['Fast run', 2 * MIN, 8], ['Walk', 3 * MIN, 5]],
    after: [coolDown],
    tip: 'Build up to 8.0 once all four fast runs feel controlled at 7.2. If your legs still feel heavy after the warm-up, run easy or walk for 20 minutes instead.' },
  { day: 'Wednesday', name: 'Recovery walk',
    before: [['Walk', 35 * MIN, 5]],
    tip: 'Walk upright with relaxed shoulders.' },
  { day: 'Thursday', name: 'Easy run with strides', strength: true,
    before: [warmUp, ['Easy run', 20 * MIN, 6.6]],
    times: 4, repeat: [['Stride', 20, 8], ['Walk', 1 * MIN, 5]],
    after: [coolDown],
    tip: 'A stride is a short burst of quick, relaxed steps. The 20 seconds include the belt speeding up. Skip the strides if the controls feel rushed.' },
  { day: 'Friday', name: 'Short easy run',
    before: [warmUp, ['Easy run', 25 * MIN, 6.6], coolDown],
    tip: 'Keep the last five minutes as relaxed as the first.' },
  { day: 'Saturday', name: 'Long run',
    before: [warmUp, ['Long run', 60 * MIN, 6.2], coolDown],
    tip: 'Build from 50 to 55 minutes, then to 60 when you can still talk comfortably. Finish early if your form changes.' },
  { day: 'Sunday', name: 'Rest day', tip: 'Normal daily movement is enough.' }
]

const $ = selector => document.querySelector(selector)
const short = d => d.day.slice(0, 3)
const todayIndex = () => (new Date().getDay() + 6) % 7

const allSteps = d => [
  ...(d.before ?? []),
  ...Array.from({ length: d.times ?? 0 }, () => d.repeat).flat(),
  ...(d.after ?? [])
]
const totalSeconds = d =>
  allSteps(d).reduce((sum, [, s]) => sum + s, 0) + (d.strength ? STRENGTH_MIN * MIN : 0)
const km = d => allSteps(d).reduce((sum, [, s, speed]) => sum + speed * s / 3600, 0)

function time(seconds) {
  const m = Math.floor(seconds / MIN), s = seconds % MIN
  return [m && `${m} min`, s && `${s} s`].filter(Boolean).join(' ')
}

// Thursday's 20 seconds of strides are dropped from its total.
const total = d => d.before ? `${Math.floor(totalSeconds(d) / MIN)} min` : ''

// Colour shows effort: walking, easy running, fast running.
const effort = speed => speed <= 5 ? 'walk' : speed < 8 ? 'easy' : 'fast'

const stepRow = ([name, seconds, speed]) => `
  <li class="row step"><i class="dot ${effort(speed)}"></i><span class="name">${name}</span>
    <span class="amount">${time(seconds)}</span><span class="amount speed">${speed.toFixed(1)} km/h</span></li>`

function stepList(d) {
  const rows = [...d.before.map(stepRow)]
  if (d.repeat) {
    rows.push(`<li class="group">Repeat ${d.times} times</li>`, ...d.repeat.map(stepRow),
      '<li class="group">Then</li>', ...d.after.map(stepRow))
  }
  if (d.strength) {
    rows.push(`<li class="row step"><i class="dot"></i><span class="name">Full body strength</span>
      <span class="amount">${STRENGTH_MIN} min</span><span class="speed"></span></li>`)
  }
  return `<ol>${rows.join('')}</ol>`
}

// Each bar is one step: its width is the time, its height the speed.
const chart = d => `<div class="chart" aria-hidden="true">${allSteps(d).map(([, s, speed]) =>
  `<i class="${effort(speed)}" style="flex-grow:${s};height:${speed / 8 * 100}%"></i>`).join('')}</div>`

function workout(d, isToday) {
  const card = d.before ? `
    <p class="hero-number">${total(d)}</p>
    <p class="secondary">About ${km(d).toFixed(1)} km</p>
    ${chart(d)}${stepList(d)}` : ''
  return `<header><p class="label">${isToday ? `Today, ${d.day}` : d.day}</p><h1 tabindex="-1">${d.name}</h1></header>
    <div class="card hero">${card}<p class="tip">${d.tip}</p></div>`
}

const weekRow = (d, i, picked, today) => `
  <a class="row" href="#${short(d).toLowerCase()}" ${i === picked ? 'aria-current="true"' : ''}>
    <span class="day ${i === today ? 'today' : ''}">${short(d)}</span>
    <span class="name">${d.name}${d.strength ? '<small>With strength</small>' : ''}</span>
    <span class="amount">${total(d)}</span>
    <svg class="arrow" viewBox="0 0 256 256" aria-hidden="true"><path d="M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z"/></svg></a>`

let shown = ''
function render() {
  const today = todayIndex()
  const linked = WEEK.findIndex(d => '#' + short(d).toLowerCase() === location.hash)
  const picked = linked < 0 ? today : linked
  if (shown === `${picked} ${today}`) return
  shown = `${picked} ${today}`
  $('#workout').innerHTML = workout(WEEK[picked], picked === today)
  $('#week').innerHTML = WEEK.map((d, i) => weekRow(d, i, picked, today)).join('')
}

render()
addEventListener('hashchange', () => {
  render()
  $('h1').focus({ preventScroll: true })
  scrollTo({ top: 0 })
})
// A page left open overnight moves on to the new day.
document.addEventListener('visibilitychange', render)
