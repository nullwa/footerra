// The player list. Everyone here is invented. This is the only file to change (or to load from a server) when the list grows.
// id: never changes, saved in the squad. pos: natural position. base: which 3D kid. look: colours only. stats 0-100. price: for a future market, not used by the game yet.
import { FORMS } from './sim.js';
export const POS = { st: ['Striker', 'Strikers'], wg: ['Winger', 'Wingers'], df: ['Defender', 'Defenders'], gk: ['Keeper', 'Keepers'] }, JOB = { striker: 'st', winger: 'wg', defender: 'df', keeper: 'gk' };
/** the four positions of a shape, as codes */
export const slotsOf = form => (FORMS[form] || FORMS.tri).slots.map(q => JOB[q.role]);
const P = (id, name, pos, base, [pac, sho, pas, dri, def, phy], style, look = null, save = 40) => ({ id, name, pos, base, look, style, A: { pac, sho, pas, dri, def, phy, save, style } });
const skin = { a: ['#f0c09a', '#a86b53'], b: ['#dfa273', '#9c5a3c'], c: ['#c4804f', '#87472c'], d: ['#99583a', '#6b311f'], e: ['#74412b', '#4f2417'] };
const L = (s, hair, shorts, shoe, band) => ({ skin: skin[s][0], skin_fold: skin[s][1], hair, brow: hair, shorts, shoe, band });
export const PLAYERS = [
  // the first eight are the kids the game started with
  P('blaze', 'Blaze', 'st', 'striker', [80, 88, 74, 82, 44, 72], 'Curler'), P('puffs', 'Puffs', 'wg', 'winger', [88, 72, 80, 90, 50, 60], 'Quick feet'), P('rusty', 'Rusty', 'df', 'defender', [70, 60, 82, 68, 90, 84], 'Wall'), P('mitts', 'Mitts', 'gk', 'keeper', [66, 50, 78, 60, 70, 80], 'Cat', null, 82),
  P('spark', 'Spark', 'st', 'spark', [92, 80, 70, 84, 46, 66], 'Rocket'), P('cloud', 'Cloud', 'wg', 'cloud', [74, 84, 78, 78, 60, 86], 'Hammer'), P('bobbie', 'Bobbie', 'df', 'bobbie', [80, 62, 86, 74, 84, 66], 'Playmaker'), P('cap', 'Cap', 'gk', 'cap', [64, 50, 78, 60, 74, 82], 'Rock', null, 82),
  P('zito', 'Zito', 'st', 'spark', [76, 92, 68, 80, 40, 82], 'Hammer', L('d', '#1f191c', '#2f4a63', '#e6b23c')), P('nour', 'Nour', 'st', 'bobbie', [84, 86, 80, 84, 42, 60], 'Curler', L('b', '#5a3524', '#6a5a4a', '#c9472f')), P('kiko', 'Kiko', 'st', 'striker', [94, 82, 66, 86, 38, 72], 'Rocket', L('e', '#17120f', '#c9b48a', '#3a7fa0', '#e6b23c')), P('tamo', 'Tamo', 'st', 'cloud', [68, 90, 74, 72, 52, 88], 'Hammer', L('c', '#30201b', '#39404f', '#d9502f')),
  P('lulu', 'Lulu', 'wg', 'winger', [94, 70, 76, 88, 48, 62], 'Rocket', L('b', '#6b3a20', '#39404f', '#3a7fa0', '#7fd1c4')), P('fenek', 'Fenek', 'wg', 'spark', [90, 74, 72, 92, 46, 64], 'Quick feet', L('c', '#8a4a22', '#4d5a44', '#f3ecdc')), P('mimo', 'Mimo', 'wg', 'striker', [78, 76, 90, 86, 52, 60], 'Playmaker', L('a', '#7a4a2a', '#74533c', '#c9472f', '#3a7fa0')), P('jasmin', 'Jasmin', 'wg', 'defender', [82, 80, 84, 82, 54, 60], 'Curler', L('d', '#221819', '#d8c29a', '#e6b23c')),
  P('rocco', 'Rocco', 'df', 'cloud', [66, 58, 72, 62, 92, 92], 'Wall', L('b', '#4a2d1e', '#3f4456', '#3f4456')), P('dalia', 'Dalia', 'df', 'defender', [78, 56, 84, 74, 88, 64], 'Playmaker', L('c', '#1f191c', '#39404f', '#d9502f')), P('bundo', 'Bundo', 'df', 'spark', [82, 60, 70, 66, 86, 80], 'Hammer', L('e', '#1a1413', '#6a5a4a', '#e6b23c')), P('sisi', 'Sisi', 'df', 'winger', [84, 64, 78, 80, 82, 56], 'Quick feet', L('a', '#a4502a', '#4d5a44', '#c9472f', '#f3ecdc')),
  P('pilo', 'Pilo', 'gk', 'cap', [74, 52, 70, 64, 66, 72], 'Cat', L('e', '#17120f', '#2b2a33', '#d9502f', '#3a7fa0'), 86), P('goma', 'Goma', 'gk', 'keeper', [58, 48, 72, 52, 78, 90], 'Rock', L('a', '#8a4a22', '#2b2a33', '#3f4456', '#4d8f5a'), 85), P('tiko', 'Tiko', 'gk', 'keeper', [76, 58, 88, 70, 62, 64], 'Playmaker', L('d', '#221819', '#2b2a33', '#e6b23c', '#e6b23c'), 78), P('salsa', 'Salsa', 'gk', 'cap', [70, 50, 82, 62, 68, 76], 'Cat', L('b', '#30201b', '#2b2a33', '#c9472f', '#c9472f'), 82),
];
const W = { st: { sho: .34, pac: .2, dri: .2, pas: .1, phy: .16 }, wg: { dri: .3, pac: .26, pas: .24, sho: .15, phy: .05 }, df: { def: .44, phy: .2, pas: .2, pac: .16 }, gk: { save: .7, pas: .1, phy: .1, pac: .1 } };
/** how good somebody is in a position: the same kid is worth less out of place */
export const rate = (p, pos) => { let s = 0; for (const k in W[pos]) s += W[pos][k] * p.A[k]; return Math.round(s); };
for (const p of PLAYERS) p.price = Math.round((rate(p, p.pos) - 60) ** 2 / 5) * 10;
export const byId = Object.fromEntries(PLAYERS.map(p => [p.id, p])), HOME = ['blaze', 'puffs', 'rusty', 'mitts'], AWAY = ['spark', 'cloud', 'bobbie', 'cap'];
export const fits = (p, slot) => !!p && (p.pos === 'gk') === (slot === 3);
/** a saved squad, checked: four different kids, a keeper in goal. Anything wrong goes back to the starting four */
export const squadOf = ids => { const s = Array.isArray(ids) ? ids.map(i => byId[i]) : []; return s.length === 4 && s.every(fits) && new Set(s).size === 4 ? s : HOME.map(i => byId[i]); };
/** the other team keeps its usual four; whoever you took is replaced by the best free kid in that position */
export const rivalsOf = squad => { const out = []; for (const id of AWAY) { let p = byId[id]; if (squad.includes(p)) p = PLAYERS.filter(q => q.pos === byId[id].pos && !squad.includes(q) && !out.includes(q)).sort((a, b) => rate(b, b.pos) - rate(a, a.pos))[0]; out.push(p); } return out; };

const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
/** the same four, each in the place where the team is strongest */
export const arrange = (four, form) => { const S = slotsOf(form); let best = four, bs = -1; for (const q of perms) { const t = [...q.map(i => four[i]), four[3]], v = t.reduce((a, p, i) => a + rate(p, S[i]), 0); if (v > bs) { bs = v; best = t; } } return best; };
/** the strongest four there are for a shape */
export const strongest = form => { const S = slotsOf(form), out = []; S.forEach((pos, i) => out.push(PLAYERS.filter(p => fits(p, i) && !out.includes(p)).sort((a, b) => rate(b, pos) - rate(a, pos) || b.price - a.price)[0])); return arrange(out, form); };
const top = (a, n) => { const q = [...a].sort((x, y) => y - x).slice(0, n); return q.reduce((x, y) => x + y, 0) / q.length; };
/** what a team is good at, 0-100 */
export const strengths = four => { const o = four.slice(0, 3), R = Math.round; return [['Attack', R(top(o.map(p => (p.A.sho * 2 + p.A.dri) / 3), 2))], ['Defence', R((top(o.map(p => (p.A.def * 3 + p.A.phy) / 4), 2) + four[3].A.save) / 2)], ['Speed', R(top(o.map(p => p.A.pac), 3))], ['Passing', R(top(four.map(p => p.A.pas), 4))]]; };
/** your team as saved, checked: four kids, a formation, and three tactics from -1 to 1 */
export const teamOf = pref => { const t = pref.side || { ids: pref.squad }, n = v => [-1, 0, 1].includes(v) ? v : 0; return { ids: squadOf(t.ids).map(p => p.id), form: FORMS[t.form] ? t.form : 'tri', plan: n(t.plan), hunt: n(t.hunt), help: n(t.help) }; };
