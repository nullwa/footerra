// Everything drawn on top of the match: buttons, call-outs, impact words and banners.
import * as THREE from 'three';
const $ = i => document.getElementById(i);
/** a dark round button with four coloured ticks around it */
export function ringed(e) { const T = [0, 90, 180, 270].map(a => `<path class="rt" transform="rotate(${a} 50 50)" d="M44.500 5.500 50 .8l5.500 4.700Z"/>`).join(''); e.insertAdjacentHTML('afterbegin', `<svg class="rg" viewBox="0 0 100 100" aria-hidden="true"><circle class="rf" cx="50" cy="50" r="42.500"/>${T}</svg>`); }
// ---------------------------------------------------------------- things that live in the park but are drawn flat
const V = new THREE.Vector3(), layer = $('fx');
const pool = (n, cls, inner) => Array.from({ length: n }, () => { const d = document.createElement('div'); d.className = cls; d.hidden = true; d.innerHTML = inner; layer.append(d); return { d, t: 0, b: d.querySelector('b'), p: new THREE.Vector3(), id: -1 }; });
const bubs = pool(3, 'bub', '<b></b>'), imps = pool(4, 'imp', '<b></b>');
export const ui = { calm: false,
  say(id, text, d = 1.2) { if (bubs.some(b => b.t > 0 && (b.id === id || b.b.textContent === text))) return; const b = bubs.find(b => b.t <= 0) || bubs[0]; b.id = id; b.t = d; b.b.textContent = text; b.d.hidden = false; b.d.classList.remove('in'); void b.d.offsetWidth; b.d.classList.add('in'); },
  word(text, x, y, z, c = '#f7cf3d', s = 1, d = .55) { const b = imps.find(b => b.t <= 0) || imps[0]; b.t = d; b.p.set(x, y, z); b.b.textContent = text; b.d.style.setProperty('--c', c); b.d.style.setProperty('--s', s); b.d.style.setProperty('--r', (Math.random() * 16 - 8).toFixed(1) + 'deg'); b.d.hidden = false; b.d.classList.remove('in'); void b.d.offsetWidth; b.d.classList.add('in'); },
  ribbon(text, c, d = 1.3) { this.hint(''); const r = $('rib'); r.style.setProperty('--pf', c); r.lastElementChild.textContent = text; r.hidden = false; r.classList.remove('in'); void r.offsetWidth; r.classList.add('in'); clearTimeout(this.rt); this.rt = setTimeout(() => { r.hidden = true; }, d * 1000); },
  hint(t) { const h = $('hint'); if (h.lastElementChild.textContent !== t) { h.lastElementChild.textContent = t; h.hidden = !t; } },
  clear() { for (const b of [...bubs, ...imps]) { b.t = 0; b.d.hidden = true; } $('rib').hidden = true; this.hint(''); },
  step(dt, cam, kids) { const w = innerWidth, h = innerHeight; for (const b of bubs) if (b.t > 0) { b.t -= dt; if (b.t <= 0) { b.d.hidden = true; continue; } const q = kids[b.id].root.position; this.put(b, V.set(q.x, 1.62 * kids[b.id].size + q.y, q.z), cam, w, h); } for (const b of imps) if (b.t > 0) { b.t -= dt; if (b.t <= 0) { b.d.hidden = true; continue; } this.put(b, V.copy(b.p), cam, w, h); } },
  put(b, v, cam, w, h) { v.project(cam); b.d.style.transform = `translate(${((v.x * .5 + .5) * w).toFixed(1)}px,${((-v.y * .5 + .5) * h).toFixed(1)}px) scale(var(--k,1))`; } };
document.querySelectorAll('[data-b]').forEach(ringed);
