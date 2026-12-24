// Lighter copies of the kids for when they are small on screen. Same points, same colours, fewer triangles.
import * as THREE from 'three';
let S = null; export async function loadLod(from) { const m = await from(); await m.MeshoptSimplifier.ready; if (m.MeshoptSimplifier.supported) S = m.MeshoptSimplifier; }
/** body and ink share points; each gets its own list of triangles: full, half, small */
export function lighten(body, ink) {
  const g = body.geometry, n = g.attributes.position.count, P = g.attributes.position.array, C = g.attributes.aCol, N = g.attributes.normal, E = g.attributes.aE, Li = g.attributes.aLine, all = Uint32Array.from(g.index.array), keep = (ix, f) => { const o = []; for (let i = 0; i < ix.length; i += 3) if (f(ix[i])) o.push(ix[i], ix[i + 1], ix[i + 2]); return Uint32Array.from(o); }, full = keep(all, i => E.getX(i) < 1.5), L = [full];
  if (S) { const A = new Float32Array(n * 7); for (let i = 0; i < n; i++) A.set([C.getX(i), C.getY(i), C.getZ(i), N.getX(i), N.getY(i), N.getZ(i), Li.getX(i)], i * 7); for (const [q, e] of [[.36, .006], [.13, .03]]) L.push(S.simplifyWithAttributes(full, P, 3, A, 7, [1.5, 1.5, 1.5, .35, .35, .35, 2], null, Math.floor(full.length * q / 3) * 3, e)[0]); }
  const g2 = new THREE.BufferGeometry(); for (const a in g.attributes) g2.setAttribute(a, g.attributes[a]); ink.geometry = g2; const big = n > 65535, at = a => new THREE.BufferAttribute(big ? a : Uint16Array.from(a), 1), B = L.map(at), I = L.map(x => at(keep(x, i => Li.getX(i) > .5))); let now = -1;
  const lod = { n: L.map(x => x.length / 3), small: L[L.length - 1], use(k) { k = Math.min(k, L.length - 1); if (k === now) return; now = k; g.setIndex(B[k]); g2.setIndex(I[k]); } }; lod.use(0); return lod; }
