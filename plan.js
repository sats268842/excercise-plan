'use strict'

// One week that repeats. The steps match custom workouts on Apple Watch, so they stay fixed:
// progress comes from the treadmill's speed and from running through walk breaks.
// A step is [name, seconds, km/h]. A repeat is { times, steps }.
const MIN = 60
const STRENGTH_MIN = 30

const warmUp = ['Warm-up walk', 5 * MIN, 4.5]
const longWarmUp = [warmUp, ['Brisk walk', 5 * MIN, 6.2]]
const coolDown = ['Cool-down walk', 5 * MIN, 4.5]
const run = (minutes, speed, name = 'Run') => [name, minutes * MIN, speed]
const walk = minutes => ['Walk', minutes * MIN, 5]
const repeat = (times, ...steps) => ({ times, steps })

const WEEK = [
  { day: 'Monday', name: 'Easy run', watch: 'Indoor Run', strength: true, main: [warmUp, run(40, 6.6, 'Easy run'), coolDown],
    what: 'A steady run at a comfortable speed.',
    why: 'Easy minutes build the stamina that the harder days rest on, without tiring you for them.',
    how: 'You should be able to talk in full sentences. If not, slow down by 0.2 km/h. If your legs feel heavy after Sunday, walk instead.' },
  { day: 'Tuesday', name: 'Recovery walk', watch: 'Indoor Walk', main: [walk(35)],
    what: 'An easy walk between Monday’s run and your interval day.',
    why: 'It keeps you moving while your legs recover from Monday’s run and strength.',
    how: 'Keep it gentle. If it feels like exercise, slow down.' },
  { day: 'Wednesday', name: 'VO2 max intervals', watch: 'Indoor Run', strength: true,
    main: [...longWarmUp, repeat(5, run(3, 8, 'Fast run'), walk(2)), coolDown],
    what: 'Five fast runs with a walk after each one.',
    why: 'VO2 max is the most oxygen your body can use. Time spent breathing hard raises it, and then your easy speed feels easier.',
    how: 'You should manage only a few words. If you cannot finish the session, walk through the last fast run.',
    next: 'Raise the fast runs by 0.2 km/h. Stop at 9.0.' },
  { day: 'Thursday', name: 'Brisk walk', watch: 'Indoor Walk', main: [warmUp, ['Brisk walk', 25 * MIN, 6.2], coolDown],
    what: 'A walk at one steady, quick speed.',
    why: 'It adds easy training time between your two hard days, and keeps your legs fresh for tempo.',
    how: 'Walk tall and let your arms swing. You should be able to talk in full sentences.' },
  { day: 'Friday', name: 'Tempo intervals', watch: 'Indoor Run',
    main: [...longWarmUp, repeat(4, run(5, 7, 'Tempo run'), walk(2)), coolDown],
    what: 'A tempo run split into four parts. Tempo means comfortably hard, between easy and fast.',
    why: 'It trains you to hold a quicker speed for longer before you tire.',
    how: 'You should be able to say a short sentence, but not chat. If you cannot, slow down by 0.2 km/h.',
    next: 'Keep running through one walk break. When that feels easy for two weeks, run through one more, until it is one tempo run. Then raise the speed by 0.2 km/h and stop at 8.0.' },
  { day: 'Saturday', name: 'Rest day',
    what: 'No workout. Normal daily movement is fine.',
    why: 'Your muscles and bones repair and get stronger while you rest. It also gives you fresh legs for the long run.',
    how: 'Do not use this day to catch up on a missed session.' },
  { day: 'Sunday', name: 'Long run', watch: 'Indoor Run', main: [warmUp, run(50, 6.6, 'Long run'), coolDown],
    what: 'Your longest run of the week, without a break.',
    why: 'It builds endurance, so shorter runs feel easier.',
    how: 'Keep it as easy as Monday. If your legs are tired, slow down by 0.2 km/h. You should finish feeling that you could do ten more minutes.',
    next: 'Raise the speed by 0.2 km/h. Stop at 6.8, so it stays slower than your tempo run.' }
]

// The plan starts on Friday 1 January 2027, the day after a hard run, so that Friday is a walk.
// This stops by itself on 2 January and can then be deleted.
if (new Date() < new Date(2027, 0, 2)) {
  WEEK[4] = { ...WEEK[3], day: 'Friday',
    what: 'A walk at one steady, quick speed. Your plan starts on this day, 1 January.',
    why: 'You did a hard run the day before, so your legs need an easy day. Tempo starts next Friday.' }
}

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
const TOP_SPEED = 8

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
  ${next ? `<dt>When it feels easy</dt><dd>${next}</dd>` : ''}<dt>Also every day</dt><dd>Walk for 10 minutes after lunch and 10 minutes after dinner, at an easy pace.</dd></dl>`

function workout(d, isToday) {
  const card = d.main ? `
    <p class="hero-number">${time(totalSeconds(d))}</p>
    <p class="secondary">About ${km(d).toFixed(1)} km</p>
    <p class="secondary">Apple Watch workout: <b>${d.watch}</b></p>
    ${chart(d)}${stepList(d)}` : ''
  return `<header><p class="label">${isToday ? `Today, ${d.day}` : d.day}</p><h1 tabindex="-1">${d.name}</h1></header>
    <div class="card hero">${card}${about(d)}</div>`
}

const weekRow = (d, i, picked, today) => `
  <a class="row" href="#${short(d).toLowerCase()}" ${i === picked ? 'aria-current="true"' : ''}>
    <span class="day ${i === today ? 'today' : ''}">${short(d)}</span>
    <span class="name">${d.name}${d.watch ? `<small>${d.watch}${d.strength ? ' + strength' : ''}</small>` : ''}</span>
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
