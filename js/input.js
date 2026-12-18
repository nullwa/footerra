'use strict'
// ================= input =================
const keys = {}
const held = { up: 0, down: 0, left: 0, right: 0, pass: 0, shoot: 0, lob: 0, thru: 0, dash: 0 }
const pressed = new Set(),
  released = new Set()
const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyJ: 'pass', KeyK: 'shoot', KeyL: 'lob', KeyI: 'thru', KeyS: 'pass', KeyD: 'shoot', KeyA: 'lob', KeyW: 'thru', Space: 'dash', KeyQ: 'lob' }
function setAct(a, v) {
  if (v && !held[a]) pressed.add(a)
  if (!v && held[a]) released.add(a)
  held[a] = v ? 1 : 0
}
addEventListener('keydown', (e) => {
  audio()
  if (e.code === 'Enter' || e.code === 'NumpadEnter') {
    onEnter()
    e.preventDefault()
    return
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    togglePause()
    e.preventDefault()
    return
  }
  if (e.code === 'KeyM') {
    toggleMute()
    return
  }
  if (e.code === 'Backquote') {
    DevDrawer.toggle()
    e.preventDefault()
    return
  }
  if (e.code === 'KeyN' && !e.repeat) {
    cycleLook()
    return
  }
  if (game.state === 'menu') {
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      moveSel(e.code === 'ArrowUp' ? -1 : 1)
      e.preventDefault()
    } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      menuCycle(e.code === 'ArrowLeft' ? -1 : 1)
      e.preventDefault()
    }
    return
  }
  if (game.mode === 'practice' && !e.repeat) {
    if (e.code === 'Digit1') {
      drill(1)
      return
    }
    if (e.code === 'Digit2') {
      drill(2)
      return
    }
    if (e.code === 'KeyR') {
      drill(0)
      return
    }
  }
  const a = KEYMAP[e.code]
  if (a) {
    setAct(a, true)
    e.preventDefault()
  }
})
addEventListener('keyup', (e) => {
  const a = KEYMAP[e.code]
  if (a) setAct(a, false)
})
addEventListener('blur', () => {
  for (const k in held) setAct(k, false)
})

// touch
const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window
const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }
cv.addEventListener('pointerdown', (e) => {
  audio()
  if (game.state !== 'play' && game.state !== 'kickoff') return
  if (e.pointerType === 'mouse') return
  if (e.clientX < SW * 0.55 && stick.id === null) {
    stick.id = e.pointerId
    stick.ox = e.clientX
    stick.oy = e.clientY
    stick.x = 0
    stick.y = 0
    const s = $('stick')
    s.style.display = 'block'
    s.style.left = e.clientX + 'px'
    s.style.top = e.clientY + 'px'
    $('knob').style.transform = ''
  }
})
addEventListener('pointermove', (e) => {
  if (e.pointerId !== stick.id) return
  let dx = e.clientX - stick.ox,
    dy = e.clientY - stick.oy
  const l = hyp(dx, dy),
    m = 50
  if (l > m) {
    dx *= m / l
    dy *= m / l
  }
  stick.x = dx / m
  stick.y = dy / m
  $('knob').style.transform = `translate(${dx}px,${dy}px)`
})
function endStick(e) {
  if (e.pointerId !== stick.id) return
  stick.id = null
  stick.x = stick.y = 0
  $('stick').style.display = 'none'
}
addEventListener('pointerup', endStick)
addEventListener('pointercancel', endStick)
document.querySelectorAll('.tb').forEach((b) => {
  const k = b.dataset.k
  b.addEventListener('pointerdown', (e) => {
    audio()
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    b.classList.add('on')
    setAct(k, true)
  })
  const up = (e) => {
    b.classList.remove('on')
    setAct(k, false)
  }
  b.addEventListener('pointerup', up)
  b.addEventListener('pointercancel', up)
  b.addEventListener('lostpointercapture', up)
})
function moveInput() {
  let x = held.right - held.left,
    y = held.down - held.up
  if (stick.id !== null) {
    x = stick.x
    y = stick.y
  }
  // screen-down = toward camera = +y in world
  const l = hyp(x, y)
  if (l > 1) {
    x /= l
    y /= l
  }
  return [x, y]
}

