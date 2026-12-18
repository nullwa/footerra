'use strict'
// ================= HUD (DOM) =================
// Reads snapshot() every frame and listens to core events. A Rive HUD can replace this file 1:1 (see rive-adapter.js).
const HUD = (() => {
  let hintKey = ''
  const lblCache = {}
  function setLbl(id, t) {
    if (lblCache[id] !== t) {
      lblCache[id] = t
      $(id).textContent = t
    }
  }
  // squash-and-stretch pop on any HUD pill
  function pop(el) {
    el.classList.remove('pop')
    void el.offsetWidth
    el.classList.add('pop')
  }

  Bus.on('score', ({ score }) => {
    for (const i of [0, 1]) {
      const el = $('s' + i)
      if (el.textContent !== String(score[i])) {
        el.textContent = score[i]
        pop(el)
      }
    }
  })
  Bus.on('goldenGoal', () => $('clock').classList.add('gg'))
  Bus.on('reset', ({ reason }) => reason === 'drill' && pop($('hint')))
  Bus.on('matchEnd', ({ score: [a, c], golden, diff, size }) => {
    $('endT').textContent =
      a > c ? 'YOU WIN!'
      : a < c ? 'YOU LOSE'
      : 'DRAW'
    $('endLead').textContent = 'Full time · ' + DIFF[diff].name.toLowerCase() + ' · ' + size + ' v ' + size + (golden ? ' · golden goal' : '')
    $('endScore').innerHTML = `<span style="color:#1d9a91">${a}</span> – <span style="color:#ea6235">${c}</span>`
    showScreen('end')
    $('hud').style.display = 'none'
    $('touch').style.display = 'none'
  })

  function update(snap) {
    if (snap.state === 'title' || snap.state === 'menu' || snap.state === 'end') return
    let s
    if (snap.hasBall)
      s =
        snap.isCharging ? 'Release on gold!'
        : isTouch ? 'PASS · LOB · hold SHOOT'
        : 'S pass · A lob · W through · hold D to shoot'
    else if (snap.canBicycle) s = '⭐ Ball in the air — SHOOT for a bicycle kick!'
    else if (snap.teamHasBall === 1) s = 'Get open for a pass'
    else if (snap.teamHasBall === -1) s = isTouch ? 'SLIDE to tackle · PASS to switch' : 'W slide · D poke · S switch · A call a press'
    else
      s =
        snap.mode === 'practice' ?
          isTouch ? 'Drills: buttons 1 and 2, top right'
          : 'Drills: 1 cross · 2 bicycle · R reset'
        : isTouch ? 'Drag on the left to move'
        : 'Arrows to move'
    if (s !== hintKey) {
      hintKey = s
      $('hint').textContent = s
    }
    const m = Math.max(0, Math.ceil(snap.time))
    const ct = snap.mode === 'practice' ? 'PRACTICE' : (snap.golden ? 'GG ' : '') + `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
    if ($('clock').textContent !== ct) $('clock').textContent = ct
    if (isTouch) {
      setLbl('bPass', snap.hasBall ? 'PASS' : 'SWITCH')
      setLbl('bThru', snap.hasBall ? 'THRU' : 'SLIDE')
      setLbl(
        'bShoot',
        snap.hasBall ? 'SHOOT'
        : snap.canBicycle ? 'BIKE!'
        : 'KICK'
      )
      $('bShoot').classList.toggle('bike', snap.canBicycle)
    }
  }
  return { update, pop }
})()
