// The old radar: ships are seen only as the beam passes; touch the right echoes before they reach the middle.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { text, place, put, pic, line, glow, disc } from '../../engines/paint/1/play.js';
import { art, ground, board } from '../../engines/hand/1.js';
import { props, shape } from '../../engines/props/1.js';
import { C, RR } from './rules.js';
const A = await art('bg', 'glass'); await props('shapes');
const CO = ['#ff6b4a', '#ffd257', '#7ff0b0'];
/* an echo in its colour on a dark edge: right behind the beam the screen is at its lightest */
const echo = ({ k, c }, s) => pic(`re${k}${c}${s}`, s * 2 + 12, s * 2 + 12, g => { for (let i = 0; i < 8; i++) shape(g, k, Math.cos(i * Math.PI / 4) * 1.8, Math.sin(i * Math.PI / 4) * 1.8, s, '#0b1f18'); shape(g, k, 0, 0, s, CO[c]); }, 1);
export default (api, W) => {
  const { bits } = api, P = place((g, X) => { g.imageSmoothingQuality = 'high'; ground(g, A.bg, X); }, { lamps: () => [[215, 452, 260, .5, '#8effc4'], [70, 210, 120, .7], [360, 210, 120, .7], [215, 770, 190, .6]] });
  return {
    on: {
      hit({ X, Y }) { bits.add(X, Y, 14, { v: 120, r: 3, star: 1, life: .7, col: ['#c8ffd8', '#fff', '#7ff0b0'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { g.save(); g.beginPath(); g.arc(...C, RR, 0, 7); g.clip(); const q = g.createRadialGradient(...C, 10, ...C, RR); q.addColorStop(0, 'rgba(60,190,130,.42)'); q.addColorStop(1, 'rgba(20,110,80,.08)'); g.fillStyle = q; g.fillRect(0, 240, 430, 430); if (W.inner) { g.beginPath(); g.arc(...C, RR * .56, 0, 7); g.fillStyle = `rgba(150,255,190,${.13 + Math.sin(now / 200) * .04})`; g.fill(); } g.strokeStyle = 'rgba(150,255,200,.3)'; g.lineWidth = 1.6; for (const r of [.28, .56, .84]) { g.beginPath(); g.arc(...C, RR * r, 0, 7); g.stroke(); } if (W.inner) { g.beginPath(); g.arc(...C, RR * .56, 0, 7); line(g, 3.4, '#c8ffd8'); } g.beginPath(); g.moveTo(C[0] - RR, C[1]); g.lineTo(C[0] + RR, C[1]); g.moveTo(C[0], C[1] - RR); g.lineTo(C[0], C[1] + RR); g.strokeStyle = 'rgba(150,255,200,.22)'; g.lineWidth = 1.4; g.stroke(); const cg = g.createConicGradient ? g.createConicGradient(W.a, ...C) : null; if (cg) { cg.addColorStop(0, 'rgba(130,255,180,0)'); cg.addColorStop(.78, 'rgba(130,255,180,0)'); cg.addColorStop(1, 'rgba(130,255,180,.5)'); g.fillStyle = cg; g.fillRect(0, 240, 430, 430); } g.beginPath(); g.moveTo(...C); g.lineTo(C[0] + Math.cos(W.a) * RR, C[1] + Math.sin(W.a) * RR); line(g, 3, 'rgba(220,255,230,.9)'); for (const s of W.S) if (s.seen > .02) { const [x, y] = W.pos(s); g.save(); g.globalAlpha = Math.min(1, s.seen * 1.3); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 27, CO[s.c], .5); g.globalCompositeOperation = 'source-over'; g.beginPath(); g.arc(x, y + 1, 16, 0, 7); g.fillStyle = 'rgba(4,22,16,.6)'; g.fill(); put(g, echo(s, 13.5), x, y); g.restore(); } disc(g, ...C, 9, 9, '#c8ffd8', 2); g.imageSmoothingQuality = 'high'; g.drawImage(A.glass, C[0] - RR, C[1] - RR, RR * 2, RR * 2); g.restore(); g.beginPath(); g.arc(...C, RR, 0, 7); line(g, 3.4); P.light(g, now); board(g, 215, 182, 240, 72, '#2f6f7a'); text(g, api.word('target'), 312, 182, 22, '#fff6dc', { al: 'right', edge: 3 }); g.beginPath(); g.roundRect(118, 155, 74, 54, 10); g.fillStyle = '#0f3329'; g.fill(); line(g, 2.6); put(g, echo(W.goal, 19), 155, 182); bits.draw(g, dt); }
  };
};
