'use strict'

// The 12 week plan. A step is [name, seconds, km/h].
// `main` holds steps and repeats. A repeat drops its last walk unless `lastWalk` is set.
const MIN = 60
const STRENGTH_MIN = 30
const SATURDAY_MIN = 60
const PLAN_START = new Date(2027, 0, 4)

const warmUp = ['Warm-up walk', 5 * MIN, 4.5]
const coolDown = ['Cool-down walk', 5 * MIN, 4.5]
const run = (minutes, speed = 7.5) => [speed > 7.5 ? 'Fast run' : 'Run', minutes * MIN, speed]
const walk = minutes => ['Walk', minutes * MIN, 5]
const brisk = minutes => ['Brisk walk', minutes * MIN, 6.2]
const repeat = (times, ...steps) => ({ times, steps })
const strides = { times: 4, steps: [['Stride', 20, 8.5], walk(1)], lastWalk: true }

// Tuesday builds speed, Thursday and Saturday build time. Weeks 4 and 8 are lighter so the legs catch up.
const WALK_RUN = 'Run/walk intervals', STRIDES = 'Easy run with strides', SPEED = 'Speed intervals', TEMPO = 'Tempo run'
const RUNS = [
  { tue: [WALK_RUN, repeat(6, run(2), walk(2))], thu: [repeat(4, run(3), walk(2))], sat: [repeat(4, run(3), walk(2))] },
  { tue: [WALK_RUN, repeat(5, run(3), walk(2))], thu: [repeat(3, run(5), walk(2.5))], sat: [repeat(3, run(5), walk(2.5))] },
  { tue: [WALK_RUN, repeat(6, run(3), walk(1.5))], thu: [repeat(3, run(6), walk(2))], sat: [repeat(2, run(10), walk(3))] },
  { tue: [WALK_RUN, repeat(5, run(3), walk(1.5))], thu: [repeat(2, run(8), walk(3))], sat: [run(20)] },
  { tue: [WALK_RUN, repeat(5, run(4), walk(2))], thu: [repeat(2, run(10), walk(2))], sat: [run(25)] },
  { tue: [WALK_RUN, repeat(4, run(5), walk(2))], thu: [run(22)], sat: [run(28)] },
  { tue: [WALK_RUN, repeat(5, run(5), walk(2))], thu: [run(25)], sat: [run(30)] },
  { tue: [STRIDES, run(20), strides], thu: [run(20)], sat: [run(25)] },
  { tue: [SPEED, repeat(4, run(4, 8), walk(2))], thu: [run(28)], sat: [run(33)] },
  { tue: [SPEED, repeat(5, run(3, 8.5), walk(2))], thu: [run(30)], sat: [run(36)] },
  { tue: [TEMPO, repeat(2, run(10, 8), walk(2))], thu: [run(30)], sat: [run(39)] },
  { tue: [TEMPO, run(20, 8)], thu: [run(30)], sat: [run(42)] }
]

const ABOUT = {
  'Steady brisk walk': {
    what: 'A walk at one steady, quick speed.',
    why: 'It trains your heart and builds stamina with less impact than running. That keeps your legs fresh for your next run.',
    how: 'Walk tall and let your arms swing. You should be able to talk in full sentences.' },
  'Run/walk intervals': {
    what: 'Short runs with walking breaks. The runs get longer over the weeks, until you no longer need the breaks.',
    why: 'The breaks let you do more running in total than you could in one go. Building up slowly gives your shins, calves and knees time to get used to the impact.',
    how: 'Take quick, light steps, and keep walking during the breaks. If you cannot say a short sentence while running, slow down by 0.2 or 0.3 km/h.' },
  'Easy run/walk': {
    what: 'Longer, gentle runs with walking breaks.',
    why: 'It gets your legs used to running for longer at a time. Tuesday builds speed and this day builds stamina.',
    how: 'Run more gently than on Tuesday. You should be able to say a short sentence. If you cannot, slow down by 0.2 or 0.3 km/h.' },
  'Speed intervals': {
    what: 'A few minutes of fast running, then an easy walk, repeated.',
    why: 'Hard efforts of a few minutes push your heart and lungs more than steady running does. That makes your easy speed feel easier.',
    how: 'The fast parts should feel hard, with only a few words possible. Keep every repeat at the same speed. If the last one falls apart, start 0.3 km/h slower next time.' },
  'Tempo run': {
    what: 'A longer stretch at one firm, steady speed.',
    why: 'It teaches your body to hold a faster speed before it tires.',
    how: 'Aim for comfortably hard. You should manage short phrases but not a chat. Slow down if your breathing gets out of control.' },
  'Recovery walk': {
    what: 'An easy walk between two harder days.',
    why: 'It keeps you moving while your legs recover from running.',
    how: 'Keep it gentle. If it feels like exercise, slow down.' },
  'Easy run': {
    what: 'One nonstop run at a relaxed speed.',
    why: 'Easy running builds the stamina that longer and faster runs depend on. Keeping it easy helps you recover in time for the next run.',
    how: 'Find a speed you could hold for longer than planned. Anything from 7.0 to 7.5 km/h is fine if you can say a short sentence.' },
  'Easy run with strides': {
    what: 'An easy run, then four short bursts of faster running called strides.',
    why: 'Strides teach your legs to move quickly. They are too short to tire you much, so they are a safe first step towards speed work.',
    how: 'Speed up smoothly and stay relaxed. The 20 seconds include the belt speeding up. Skip the strides if your legs feel heavy.' },
  'Long run/walk': {
    what: 'Your longest session: run/walk intervals, then brisk walking up to an hour.',
    why: 'More time on your feet builds endurance. The brisk walk adds that time with less impact than running.',
    how: 'Start slower than you think you need to. Finish with an easy walk if your legs get sore.' },
  'Long run': {
    what: 'Your longest nonstop run, then brisk walking up to an hour.',
    why: 'It trains your body to keep going for longer. This is the session that takes you past 30 minutes.',
    how: 'Keep a speed at which you can say a short sentence, from 7.0 to 7.5 km/h. Slow down early if you start to struggle.' },
  'Rest day': {
    what: 'No workout. Normal daily movement is fine.',
    why: 'Your muscles and bones repair and get stronger while you rest.',
    how: 'Do not use this day to catch up on a missed session.' }
}

const minutes = steps => steps.reduce((sum, [, s]) => sum + s, 0) / MIN
const flat = main => main.flatMap(item => item.times
  ? Array.from({ length: item.times }, () => item.steps).flat().slice(0, item.lastWalk ? undefined : -1)
  : [item])

function week(number) {
  const { tue: [tueName, ...tue], thu, sat } = RUNS[number - 1]
  const nonstop = main => !main[0].times
  const session = (day, name, main, strength) => ({ day, name, strength, main: [warmUp, ...main, coolDown] })
  return [
    session('Monday', 'Steady brisk walk', [brisk(40)], true),
    session('Tuesday', tueName, tue),
    { day: 'Wednesday', name: 'Recovery walk', main: [walk(35)] },
    session('Thursday', nonstop(thu) ? 'Easy run' : 'Easy run/walk', thu, true),
    session('Friday', 'Steady brisk walk', [brisk(25)]),
    session('Saturday', nonstop(sat) ? 'Long run' : 'Long run/walk',
      [...sat, brisk(SATURDAY_MIN - 10 - minutes(flat(sat)))]),
    { day: 'Sunday', name: 'Rest day' }
  ]
}

// The Monday of week 1. "Make this my current week" moves it, so a repeated week keeps the dates right.
const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n)
const today = () => addDays(new Date(), 0)
const thisMonday = () => addDays(today(), -((today().getDay() + 6) % 7))
const daysBetween = (a, b) => Math.round((b - a) / 864e5)
function startDate() {
  const saved = Number(localStorage.getItem('stride-start'))
  return saved ? new Date(saved) : PLAN_START
}
const planStarted = () => today() >= PLAN_START
function currentWeek() {
  const day = planStarted() ? today() : PLAN_START
  return Math.min(RUNS.length, Math.max(1, Math.floor(daysBetween(startDate(), day) / 7) + 1))
}
function setCurrentWeek(number) {
  const monday = planStarted() ? thisMonday() : PLAN_START
  localStorage.setItem('stride-start', addDays(monday, -7 * (number - 1)).getTime())
}

const $ = selector => document.querySelector(selector)
const short = d => d.day.slice(0, 3)
const link = (w, d) => `#w${w}-${short(d).toLowerCase()}`

const allSteps = d => flat(d.main ?? [])
const totalSeconds = d => minutes(allSteps(d)) * MIN + (d.strength ? STRENGTH_MIN * MIN : 0)
const km = d => allSteps(d).reduce((sum, [, s, speed]) => sum + speed * s / 3600, 0)

function time(seconds) {
  const m = Math.floor(seconds / MIN), s = seconds % MIN
  return [m && `${m} min`, s && `${s} s`].filter(Boolean).join(' ')
}

// Colour shows effort: easy walking, brisk walking, running.
const effort = speed => speed <= 5 ? 'walk' : speed < 7 ? 'easy' : 'fast'
const TOP_SPEED = 8.5

const stepRow = ([name, seconds, speed]) => `
  <li class="row step"><i class="dot ${effort(speed)}"></i><span class="name">${name}</span>
    <span class="amount">${time(seconds)}</span><span class="amount speed">${speed.toFixed(1)} km/h</span></li>`

function stepList(d) {
  const rows = d.main.map((item, i) => {
    if (item.times) return `<li class="group">Repeat ${item.times} times${item.lastWalk ? '' : ', without the last walk'}</li>${item.steps.map(stepRow).join('')}`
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

const about = ({ what, why, how }) => `
  <dl class="about"><dt>What it is</dt><dd>${what}</dd><dt>Why you do it</dt><dd>${why}</dd><dt>How to do it</dt><dd>${how}</dd></dl>`

function workout(d, isToday) {
  const card = d.main ? `
    <p class="hero-number">${time(totalSeconds(d))}</p>
    <p class="secondary">About ${km(d).toFixed(1)} km</p>
    ${chart(d)}${stepList(d)}` : ''
  return `<header><p class="label">${isToday ? `Today, ${d.day}` : d.day}</p><h1 tabindex="-1">${d.name}</h1></header>
    <div class="card hero">${card}${about(ABOUT[d.name])}</div>`
}

const ARROW = '<svg class="arrow" viewBox="0 0 256 256" aria-hidden="true"><path d="M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z"/></svg>'

const weekRow = (w, d, picked, isToday) => `
  <a class="row" href="${link(w, d)}" ${picked ? 'aria-current="true"' : ''}>
    <span class="day ${isToday ? 'today' : ''}">${short(d)}</span>
    <span class="name">${d.name}${d.strength ? '<small>With strength</small>' : ''}</span>
    <span class="amount">${d.main ? `${Math.floor(totalSeconds(d) / MIN)} min` : ''}</span>
    ${ARROW}</a>`

const dayMonth = date => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })

function weekHead(w, d) {
  const step = (to, label, cls) => to >= 1 && to <= RUNS.length
    ? `<a class="turn ${cls}" href="${link(to, d)}" aria-label="${label}">${ARROW}</a>` : '<span class="turn"></span>'
  return `<div><h2>Week ${w} of ${RUNS.length}</h2><small>Starts ${dayMonth(addDays(startDate(), 7 * (w - 1)))}</small></div>
    ${step(w - 1, 'Previous week', 'back')}${step(w + 1, 'Next week', '')}`
}

function render() {
  const now = currentWeek()
  const [, hashWeek, hashDay] = location.hash.match(/^#w(\d+)-([a-z]{3})$/) ?? []
  const w = RUNS[hashWeek - 1] ? Number(hashWeek) : now
  const days = week(w)
  const todayIndex = planStarted() && w === now ? (today().getDay() + 6) % 7 : -1
  const linked = days.findIndex(d => short(d).toLowerCase() === hashDay)
  const picked = linked >= 0 ? linked : Math.max(0, todayIndex)
  $('#workout').innerHTML = workout(days[picked], picked === todayIndex)
  $('#week-head').innerHTML = weekHead(w, days[picked])
  $('#week').innerHTML = days.map((d, i) => weekRow(w, d, i === picked, i === todayIndex)).join('')
  $('#set-week').hidden = w === now
  $('#set-week').onclick = () => { setCurrentWeek(w); render() }
}

render()
let lastHash = location.hash
addEventListener('hashchange', () => {
  const weekTurned = lastHash.split('-')[0] !== location.hash.split('-')[0] && document.activeElement?.closest('#week-head')
  lastHash = location.hash
  render()
  if (weekTurned) return // Browsing weeks keeps the list in view.
  $('h1').focus({ preventScroll: true })
  scrollTo({ top: 0 })
})
// A page left open overnight moves on to the new day.
document.addEventListener('visibilitychange', render)
