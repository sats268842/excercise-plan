'use strict'

// One week that repeats. The steps match custom workouts on Apple Watch, so they stay fixed:
// progress comes from the treadmill's speed and from running through walk breaks.
// A step is [name, seconds, km/h]. A repeat is { times, steps }.
const MIN = 60
const STRENGTH_MIN = 30

const warmUp = ['Warm-up walk', 5 * MIN, 4.5]
const coolDown = ['Cool-down walk', 5 * MIN, 4.5]
const run = minutes => ['Run', minutes * MIN, 7.5]
const walk = minutes => ['Walk', minutes * MIN, 5]
const brisk = minutes => ['Brisk walk', minutes * MIN, 6.2]
const repeat = (times, ...steps) => ({ times, steps })

const BRISK_WALK = {
  name: 'Steady brisk walk',
  what: 'A walk at one steady, quick speed.',
  why: 'It trains your heart and builds stamina with less impact than running. That keeps your legs fresh for your next run.',
  how: 'Walk tall and let your arms swing. You should be able to talk in full sentences.' }

const WEEK = [
  { ...BRISK_WALK, day: 'Monday', strength: true, main: [warmUp, brisk(40), coolDown] },
  { day: 'Tuesday', name: 'Speed intervals',
    main: [warmUp, repeat(6, run(2), walk(2)), coolDown],
    what: 'Short, fast runs with a walk after each one.',
    why: 'Hard efforts push your heart and lungs more than steady exercise does. That makes your easy speed feel easier.',
    how: 'Keep all six runs at the same speed. The last one should feel hard, but not fall apart.',
    next: 'Raise the run speed by 0.2 km/h. Stop at 9.0.' },
  { day: 'Wednesday', name: 'Recovery walk', main: [walk(35)],
    what: 'An easy walk between two harder days.',
    why: 'It keeps you moving while your legs recover from running.',
    how: 'Keep it gentle. If it feels like exercise, slow down.' },
  { day: 'Thursday', name: 'Easy run/walk', strength: true,
    main: [warmUp, repeat(5, run(3), walk(2)), coolDown],
    what: 'Longer, gentle runs with walk breaks.',
    why: 'It gets your shins, calves and knees used to running for longer at a time.',
    how: 'Take quick, light steps. If you cannot say a short sentence, slow down by 0.2 or 0.3 km/h.',
    next: 'Keep running through one walk break. Add one more break each time, until you run the whole 25 minutes.' },
  { ...BRISK_WALK, day: 'Friday', main: [warmUp, brisk(25), coolDown] },
  { day: 'Saturday', name: 'Long run/walk',
    main: [warmUp, repeat(10, run(2), brisk(3)), coolDown],
    what: 'Your longest session, switching between running and brisk walking.',
    why: 'More time on your feet builds endurance. The brisk walks add that time with less impact than running.',
    how: 'On your first two Saturdays, run in the first five rounds and stay at the brisk walk for the rest. After that, run in all ten.',
    next: 'Keep running through one brisk walk. Add one more each time.' },
  { day: 'Sunday', name: 'Rest day',
    what: 'No workout. Normal daily movement is fine.',
    why: 'Your muscles and bones repair and get stronger while you rest.',
    how: 'Do not use this day to catch up on a missed session.' }
]

const $ = selector => document.querySelector(selector)
const short = d => d.day.slice(0, 3)
const todayIndex = () => (new Date().getDay() + 6) % 7

const allSteps = d => (d.main ?? []).flatMap(item =>
  item.times ? Array.from({ length: item.times }, () => item.steps).flat() : [item])
const totalSeconds = d =>
  allSteps(d).reduce((sum, [, s]) => sum + s, 0) + (d.strength ? STRENGTH_MIN * MIN : 0)
const km = d => allSteps(d).reduce((sum, [, s, speed]) => sum + speed * s / 3600, 0)

function time(seconds) {
  const m = Math.floor(seconds / MIN), s = seconds % MIN
  return [m && `${m} min`, s && `${s} s`].filter(Boolean).join(' ')
}

// Colour shows effort: easy walking, brisk walking, running.
const effort = speed => speed <= 5 ? 'walk' : speed < 7 ? 'easy' : 'fast'
const TOP_SPEED = 7.5

const stepRow = ([name, seconds, speed]) => `
  <li class="row step"><i class="dot ${effort(speed)}"></i><span class="name">${name}</span>
    <span class="amount">${time(seconds)}</span><span class="amount speed">${speed.toFixed(1)} km/h</span></li>`

function stepList(d) {
  const rows = d.main.map((item, i) => {
    if (item.times) return `<li class="group">Repeat ${item.times} times</li>${item.steps.map(stepRow).join('')}`
    return (d.main[i - 1]?.times ? '<li class="group">Then</li>' : '') + stepRow(item)
  })
  if (d.strength) {
    rows.push(`<li class="row step"><i class="dot"></i><span class="name">Full body strength</span>
      <span class="amount">${STRENGTH_MIN} min</span><span class="speed"></span></li>`)
  }
  return `<ol>${rows.join('')}</ol>`
}

// Each bar is one step: its width is the time, its height the speed.
const chart = d => `<div class="chart" aria-hidden="true">${allSteps(d).map(([, s, speed]) =>
  `<i class="${effort(speed)}" style="flex-grow:${s};height:${speed / TOP_SPEED * 100}%"></i>`).join('')}</div>`

const about = ({ what, why, how, next }) => `
  <dl class="about"><dt>What it is</dt><dd>${what}</dd><dt>Why you do it</dt><dd>${why}</dd><dt>How to do it</dt><dd>${how}</dd>
  ${next ? `<dt>When it feels easy</dt><dd>${next}</dd>` : ''}</dl>`

function workout(d, isToday) {
  const card = d.main ? `
    <p class="hero-number">${time(totalSeconds(d))}</p>
    <p class="secondary">About ${km(d).toFixed(1)} km</p>
    ${chart(d)}${stepList(d)}` : ''
  return `<header><p class="label">${isToday ? `Today, ${d.day}` : d.day}</p><h1 tabindex="-1">${d.name}</h1></header>
    <div class="card hero">${card}${about(d)}</div>`
}

const weekRow = (d, i, picked, today) => `
  <a class="row" href="#${short(d).toLowerCase()}" ${i === picked ? 'aria-current="true"' : ''}>
    <span class="day ${i === today ? 'today' : ''}">${short(d)}</span>
    <span class="name">${d.name}${d.strength ? '<small>With strength</small>' : ''}</span>
    <span class="amount">${d.main ? time(totalSeconds(d)) : ''}</span>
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
