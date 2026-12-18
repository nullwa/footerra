'use strict'
// ================= menus / flow =================
let menuSel = 0
function showScreen(id) {
  document.querySelectorAll('.scr').forEach((s) => s.classList.toggle('show', s.id === id))
  document.body.classList.toggle('bd', id === 'title' || id === 'menu')
  backdropTime()
}
// the painted backdrop follows the light mode: daylight park, or the floodlit version at dusk / night
function backdropTime() {
  document.body.classList.toggle('bd-night', TUNE.sunMode === 'dusk' || TUNE.sunMode === 'night')
}
Bus.on('look', backdropTime)
function moveSel(d) {
  const opts = [...document.querySelectorAll('#menu .opt')]
  menuSel = (menuSel + d + opts.length) % opts.length
  opts.forEach((o, i) => o.classList.toggle('sel', i === menuSel))
}
function menuOpts() {
  return [...document.querySelectorAll('#menu .opt')]
}
function refreshMenu() {
  $('diffName').textContent = DIFF[game.diff].name
  $('diffStars').textContent = '★'.repeat(game.diff + 1)
  $('diffDesc').textContent = DESC[game.diff]
  $('sizeName').textContent = `${game.size} V ${game.size}`
}
function menuCycle(dir) {
  const m = menuOpts()[menuSel].dataset.m
  if (m === 'diff') game.diff = (game.diff + dir + 3) % 3
  else if (m === 'size') game.size = [2, 3, 4][([2, 3, 4].indexOf(game.size) + dir + 3) % 3]
  refreshMenu()
}
function menuAct(i) {
  const m = menuOpts()[i].dataset.m
  if (m === 'quick' || m === 'practice') startMatch(m)
  else {
    menuSel = i
    moveSel(0)
    menuCycle(1)
  }
}
function toggleMute() {
  muted = !muted
  $('mute').textContent = muted ? '🔇' : '🔊'
}
function onEnter() {
  audio()
  if (game.state === 'title') {
    toMenu()
  } else if (game.state === 'menu') {
    menuAct(menuSel)
  } else if (game.state === 'end') {
    startMatch(game.mode)
  } else if (game.state === 'paused') {
    togglePause()
  }
}
function toMenu() {
  game.state = 'menu'
  showScreen('menu')
  $('hud').style.display = 'none'
  $('touch').style.display = 'none'
}
function startMatch(mode) {
  game.mode = mode
  $('clock').classList.remove('gg')
  $('drillBtns').style.display = mode === 'practice' ? 'inline-flex' : 'none'
  $('rot').style.display = SW < SH ? 'block' : 'none'
  setTimeout(() => ($('rot').style.display = 'none'), 4000)
  setupMatch()
  showScreen(null)
  $('hud').style.display = 'block'
  if (isTouch) $('touch').style.display = 'block'
  for (const k in held) held[k] = 0
  pressed.clear()
  released.clear()
}
let prevState = 'play'
function togglePause() {
  if (game.state === 'play' || game.state === 'kickoff' || game.state === 'goal') {
    prevState = game.state
    game.state = 'paused'
    showScreen('pause')
  } else if (game.state === 'paused') {
    game.state = prevState
    showScreen(null)
    last = performance.now()
  }
}
$('title').addEventListener('click', () => {
  audio()
  toMenu()
})
menuOpts().forEach((o, i) => {
  o.addEventListener('click', () => {
    audio()
    menuAct(i)
  })
  o.addEventListener('mouseenter', () => {
    menuSel = i
    moveSel(0)
  })
})
$('dr1').onclick = () => drill(1)
$('dr2').onclick = () => drill(2)
$('drR').onclick = () => drill(0)
$('toTitle').onclick = () => {
  game.state = 'title'
  showScreen('title')
}
$('toControls').onclick = () => {
  showScreen('controls')
}
$('ctlBack').onclick = () => {
  showScreen('menu')
}
$('resume').onclick = () => togglePause()
$('quit').onclick = () => toMenu()
$('again').onclick = () => startMatch(game.mode)
$('toMenu').onclick = () => toMenu()
$('pauseB').onclick = () => togglePause()
$('mute').onclick = toggleMute
$('sunB').onclick = () => cycleLook()
$('devB').onclick = () => DevDrawer.toggle()
Bus.on('look', ({ mode }) => ($('sunB').textContent = { day: '☀', golden: '🌇', dusk: '🌆', night: '🌙' }[mode]))
if (isTouch) $('startTxt').textContent = 'TAP TO START'

// the title screen is up from the start, without a showScreen call
if (game.state === 'title') {
  document.body.classList.add('bd')
  backdropTime()
}
