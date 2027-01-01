'use strict'

// One week that repeats. The steps match custom workouts on Apple Watch, so they stay fixed.
// A step is [name, seconds, km/h]. A repeat is { times, steps }.
const MIN = 60
const STRENGTH_MIN = 30
// Late afternoon: the body is warm, lunch has settled, and it ends well before sleep.
const BEST_TIME = '5–7 pm'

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
    main: [...longWarmUp, repeat(5, run(3, 7.5, 'Fast run'), walk(2)), coolDown],
    what: 'Five fast runs with a walk after each one.',
    why: 'VO2 max is the most oxygen your body can use. Time spent breathing hard raises it, and then your easy speed feels easier.',
    how: 'You should manage only a few words. If you cannot finish the session, walk through the last fast run.' },
  { day: 'Thursday', name: 'Brisk walk', watch: 'Indoor Walk', main: [warmUp, ['Brisk walk', 25 * MIN, 6.2], coolDown],
    what: 'A walk at one steady, quick speed.',
    why: 'It adds easy training time between your two hard days, and keeps your legs fresh for tempo.',
    how: 'Walk tall and let your arms swing. You should be able to talk in full sentences.' },
  { day: 'Friday', name: 'Tempo intervals', watch: 'Indoor Run',
    main: [...longWarmUp, repeat(4, run(5, 7, 'Tempo run'), walk(2)), coolDown],
    what: 'A tempo run split into four parts. Tempo means comfortably hard, between easy and fast.',
    why: 'It trains you to hold a quicker speed for longer before you tire.',
    how: 'You should be able to say a short sentence, but not chat. If you cannot, slow down by 0.2 km/h.' },
  { day: 'Saturday', name: 'Rest day',
    what: 'No workout. Normal daily movement is fine.',
    why: 'Your muscles and bones repair and get stronger while you rest. It also gives you fresh legs for the long run.',
    how: 'Do not use this day to catch up on a missed session.' },
  { day: 'Sunday', name: 'Long run', watch: 'Indoor Run', main: [warmUp, run(50, 6.6, 'Long run'), coolDown],
    what: 'Your longest run of the week, without a break.',
    why: 'It builds endurance, so shorter runs feel easier.',
    how: 'Keep it as easy as Monday. If your legs are tired, slow down by 0.2 km/h. You should finish feeling that you could do ten more minutes.' }
]
