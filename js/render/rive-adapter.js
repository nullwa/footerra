'use strict'
// ================= Rive adapter (stub, safe to ship) =================
// Each slot is one .riv file layered over the 3D view. While a slot's file is missing, or the page runs from file://,
// the matching built-in fallback (DOM HUD, canvas callouts) keeps working. Full contract: docs/rive-migration.md.
//
// Turn it on with ?rive=1 in the URL, or set RIVE_CONFIG.enabled = true. Serve the folder over http for .riv files to load.
const RIVE_CONFIG = {
  enabled: /[?&]rive=1/.test(location.search),
  runtime: 'https://unpkg.com/@rive-app/canvas@2', // pin an exact 2.x version before shipping
  slots: {
    // HUD: score tiles, clock, hint strip, power meter
    hud: { src: 'assets/rive/hud.riv', artboard: 'HUD', stateMachine: 'HUD', viewModel: 'HudVM', fallback: ['#score', '#hint'] },
    // callouts: KICK OFF, GOAL!, SAVED!, BICYCLE KICK!, PASS! bubbles
    callouts: { src: 'assets/rive/callouts.riv', artboard: 'Callouts', stateMachine: 'Callouts', viewModel: 'CalloutVM', fallback: [] },
    // touch controls: stick and the five action buttons
    touch: { src: 'assets/rive/touch.riv', artboard: 'Touch', stateMachine: 'Touch', viewModel: 'TouchVM', fallback: ['#btns'] },
  },
}

const RiveAdapter = (() => {
  const live = {} // slot -> { r, vm, sm, canvas }
  // snapshot field -> view-model property and type. Names match the spec exactly.
  const PROPS = [
    ['aimX', 'number'],
    ['aimY', 'number'],
    ['power', 'number'],
    ['isCharging', 'boolean'],
    ['hasBall', 'boolean'],
    ['canBicycle', 'boolean'],
    ['ballHeight', 'number'],
    ['slowMo', 'boolean'],
    ['time', 'number'],
    ['scoreHome', 'number'],
    ['scoreAway', 'number'],
    ['golden', 'boolean'],
    ['sunMode', 'enum'],
    ['cameraSide', 'enum'],
    ['state', 'enum'],
  ]
  // core event -> trigger name fired on every live slot that has it
  const TRIGGERS = { pass: 'onPass', shoot: 'onShoot', bicycleKick: 'onBicycleKick', goal: 'onGoal', miss: 'onMiss', reset: 'onReset', save: 'onSave', woodwork: 'onWoodwork', callout: 'onCallout', matchEnd: 'onMatchEnd' }

  function loadScript(src) {
    return new Promise((ok, fail) => {
      const s = document.createElement('script')
      s.src = src
      s.onload = ok
      s.onerror = fail
      document.head.appendChild(s)
    })
  }
  async function exists(src) {
    if (location.protocol === 'file:') return false
    try {
      const r = await fetch(src, { method: 'HEAD' })
      return r.ok
    } catch (e) {
      return false
    }
  }
  function layer(name) {
    const c = document.createElement('canvas')
    c.className = 'rive-layer'
    c.dataset.slot = name
    document.body.appendChild(c)
    const fit = () => {
      c.width = innerWidth * DPR
      c.height = innerHeight * DPR
    }
    fit()
    addEventListener('resize', fit)
    return c
  }
  async function mount(name, cfg) {
    if (!(await exists(cfg.src))) return
    const canvas = layer(name)
    await new Promise((done) => {
      const r = new rive.Rive({
        src: cfg.src,
        canvas,
        artboard: cfg.artboard,
        stateMachines: cfg.stateMachine,
        autoplay: true,
        autoBind: true,
        layout: new rive.Layout({ fit: rive.Fit.Layout, alignment: rive.Alignment.Center }),
        onLoad: () => {
          r.resizeDrawingSurfaceToCanvas()
          const vm = r.viewModelInstance || null
          const sm = vm ? null : Object.fromEntries((r.stateMachineInputs(cfg.stateMachine) || []).map((i) => [i.name, i]))
          live[name] = { r, vm, sm, canvas }
          for (const sel of cfg.fallback) document.querySelectorAll(sel).forEach((el) => (el.style.visibility = 'hidden'))
          console.info(`[rive] ${name}: ${vm ? 'view model' : 'state-machine inputs'}`)
          done()
        },
        onLoadError: () => {
          canvas.remove()
          console.info(`[rive] ${name}: could not load, using fallback`)
          done()
        },
      })
    })
  }
  function setProp(slot, key, type, v) {
    if (slot.vm) {
      const p = type === 'enum' ? slot.vm.enum(key) : type === 'boolean' ? slot.vm.boolean(key) : slot.vm.number(key)
      if (p && p.value !== v) p.value = v
    } else if (slot.sm && slot.sm[key] && typeof v !== 'string') {
      slot.sm[key].value = v
    }
  }
  function fire(slot, name) {
    if (slot.vm) {
      const t = slot.vm.trigger(name)
      if (t) t.trigger()
    } else if (slot.sm && slot.sm[name]) slot.sm[name].fire()
  }

  async function init() {
    if (!RIVE_CONFIG.enabled) return
    try {
      await loadScript(RIVE_CONFIG.runtime)
    } catch (e) {
      console.info('[rive] runtime unavailable, using built-in renderer')
      return
    }
    await Promise.all(Object.entries(RIVE_CONFIG.slots).map(([n, c]) => mount(n, c)))
    for (const [ev, trig] of Object.entries(TRIGGERS))
      Bus.on(ev, (e) => {
        for (const s of Object.values(live)) {
          if (ev === 'callout' && s.vm) {
            const t = s.vm.string('calloutText'),
              sub = s.vm.string('calloutSub')
            if (t) t.value = e.text
            if (sub) sub.value = e.sub || ''
          }
          if (ev === 'goal' && s.vm) {
            const k = s.vm.enum('goalKind')
            if (k) k.value = e.ownGoal ? 'own' : e.bike ? 'bicycle' : e.golden ? 'golden' : 'normal'
          }
          fire(s, trig)
        }
      })
  }
  function update(snap) {
    const slots = Object.values(live)
    if (!slots.length) return
    const v = { ...snap, scoreHome: snap.score[0], scoreAway: snap.score[1] }
    for (const s of slots) for (const [k, type] of PROPS) setProp(s, k, type, v[k])
  }
  return { init, update, owns: (name) => !!live[name], live }
})()
