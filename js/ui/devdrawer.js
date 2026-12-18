'use strict'
// ================= dev drawer =================
// Collapsible tuning panel: ` (backtick) or the ⚙ button. Values persist in localStorage; "Copy" puts the JSON on the clipboard.
const DevDrawer = (() => {
  // v2 stores only the values you changed, so new defaults in config.js still reach you.
  // (v1 stored a full snapshot of TUNE, which silently overrode every later default; it is dropped.)
  const KEY = 'overhead.tune.v2'
  const DEFAULTS = { ...TUNE }
  try {
    localStorage.removeItem('overhead.tune.v1')
    Object.assign(TUNE, JSON.parse(localStorage.getItem(KEY) || '{}'))
  } catch (e) {}
  const save = () => {
    const diff = {}
    for (const k in TUNE) if (TUNE[k] !== DEFAULTS[k]) diff[k] = TUNE[k]
    try {
      localStorage.setItem(KEY, JSON.stringify(diff))
    } catch (e) {}
  }
  // [key, label, min, max, step, unit, onChange]
  const SLIDERS = [
    ['Light', null],
    ['sunAngle', 'Sun angle', 3, 80, 1, '°', () => applyLook(TUNE.sunMode, false)],
    ['warmth', 'Warmth', 0, 1.6, 0.05, ''],
    ['cloudDrift', 'Cloud drift', 0, 4, 0.1, '×'],
    ['cloudShadow', 'Cloud shadows', 0, 0.8, 0.05, ''],
    ['grassDensity', 'Grass density', 0, 1, 0.05, ''],
    ['dapple', 'Leaf dapple', 0, 1, 0.05, ''],
    ['strideRate', 'Stride rate', 0.8, 1.5, 0.02, '×'],
    ['playerStyle', 'Players: old · kids · new', 0, 2, 1, ''],
    ['playerHeight', 'Player height', 1.3, 2.2, 0.05, ' m'],
    ['runSpeed', 'Run speed', 0.5, 1.2, 0.02, '×'],
    ['ink', 'Ink outlines', 0, 1, 0.05, ''],
    ['cameraAim', 'Camera aim', 0.5, 6, 0.1, ' m'],
    ['Game feel', null],
    ['hitStopMs', 'Hit-stop', 0, 140, 5, ' ms'],
    ['slowMoSec', 'Bicycle slow-mo', 0, 1.5, 0.05, ' s'],
    ['slowMoScale', 'Slow-mo speed', 0.1, 1, 0.05, '×'],
    ['goalSlowMo', 'Goal slow-mo', 0, 2, 0.05, ' s'],
    ['replaySec', 'Goal replay', 0, 7, 0.1, ' s'],
    ['bikeForgive', 'Bicycle window', 0.7, 1.6, 0.05, '×'],
  ]
  let el = null
  function build() {
    el = document.createElement('aside')
    el.id = 'dev'
    el.className = 'hand'
    el.innerHTML = `<header class="disp">DEV DRAWER <button id="devX" title="Close (\`)">✕</button></header>
      <label class="row mode">Sun mode <select id="devMode">${LOOK_ORDER.map((m) => `<option value="${m}">${m}</option>`).join('')}</select></label>
      <div id="devRows"></div>
      <footer><button id="devReset">Reset</button><button id="devCopy">Copy JSON</button></footer>`
    document.body.appendChild(el)
    const rows = el.querySelector('#devRows')
    for (const [key, label, min, max, step, unit, cb] of SLIDERS) {
      if (label === null) {
        rows.insertAdjacentHTML('beforeend', `<h4 class="disp">${key}</h4>`)
        continue
      }
      const row = document.createElement('label')
      row.className = 'row'
      row.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}"><output></output>`
      const inp = row.querySelector('input'),
        out = row.querySelector('output')
      const show = () => (out.textContent = (+TUNE[key]).toFixed(step < 1 ? 2 : 0) + unit)
      inp.value = TUNE[key]
      show()
      inp.addEventListener('input', () => {
        TUNE[key] = +inp.value
        show()
        cb && cb()
        save()
      })
      row.sync = () => {
        inp.value = TUNE[key]
        show()
      }
      rows.appendChild(row)
    }
    const sel = el.querySelector('#devMode')
    sel.value = TUNE.sunMode
    sel.onchange = () => applyLook(sel.value)
    Bus.on('look', ({ mode }) => {
      sel.value = mode
      rows.querySelectorAll('.row').forEach((r) => r.sync && r.sync())
      save()
    })
    el.querySelector('#devX').onclick = toggle
    el.querySelector('#devReset').onclick = () => {
      Object.assign(TUNE, DEFAULTS)
      applyLook(TUNE.sunMode)
      save()
    }
    el.querySelector('#devCopy').onclick = (e) => {
      navigator.clipboard?.writeText(JSON.stringify(TUNE, null, 2))
      e.target.textContent = 'Copied'
      setTimeout(() => (e.target.textContent = 'Copy JSON'), 1200)
    }
    // keep keys typed into the drawer from steering the kid
    el.addEventListener('keydown', (e) => e.code !== 'Backquote' && e.stopPropagation())
  }
  function toggle() {
    if (!el) build()
    el.classList.toggle('open')
  }
  return { toggle }
})()
