'use strict'
// ================= loop =================
let last = performance.now(),
  acc = 0,
  clock = 0
const STEP = 1 / 120
function frame(now) {
  // rAF timestamps can be slightly older than performance.now() taken at start or on unpause: never step backwards
  let dt = clamp((now - last) / 1000, 0, 0.05)
  last = now
  clock += dt
  const [mx, my] = moveInput()
  game.input.mx = mx
  game.input.my = my
  game.input.pressed = pressed
  game.input.released = released
  if (game.state !== 'paused' && game.state !== 'title' && game.state !== 'menu') {
    acc += dt * game.ts
    let n = 0
    while (acc >= STEP && n < 12) {
      update(STEP)
      acc -= STEP
      n++
    }
    if (n >= 12) acc = 0
  } else if (game.state === 'title' || game.state === 'menu') {
    CAM.x = L / 2 + Math.sin(clock * 0.15) * 8
  }
  render(clock)
  const snap = snapshot()
  if (!RiveAdapter.owns('hud')) HUD.update(snap)
  RiveAdapter.update(snap)
  requestAnimationFrame(frame)
}
// demo field behind the title
setupMatch()
game.state = 'title'
FX.banner = null
applyLook(TUNE.sunMode, false)
RiveAdapter.init()
refreshMenu()
requestAnimationFrame(frame)
window.__game = game
window.__update = update
window.__cam = CAM
