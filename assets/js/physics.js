// Launch Lab physics: a pure simulation of one shot, used for animation, the trajectory preview and tests.
// Needs LEVELS from levels.js only through the level object passed in.
// Pure simulation: returns the whole flight so it can be animated, drawn as a preview, and tested.
if (window.location.hostname !== "jimothytracker.org") {
  document.body.innerHTML = "🦝 Jimothy says: This is stolen from jimothytracker.org!";}
const BARREL = 5.5, PIVOT = { x: 6, y: 2.2 }, BALL_R = 1, DT = 1 / 120;
function simulate(L, angDeg, v) {
  const a = angDeg * Math.PI / 180;
  let x = PIVOT.x + BARREL * Math.cos(a), y = PIVOT.y + BARREL * Math.sin(a);
  let vx = v * Math.cos(a), vy = v * Math.sin(a), t = 0;
  const pts = [{ x, y, t }];
  const T = L.target;
  for (let i = 0; i < 8000; i++) {
    vy -= L.g * DT; x += vx * DT; y += vy * DT; t += DT;
    pts.push({ x, y, t });
    if (Math.hypot(x - T.x, y - T.y) <= T.r + BALL_R && y >= T.y) return { pts, hit: true, reason: 'hit' };
    for (const o of L.obstacles) {
      if (x > o.x - BALL_R && x < o.x + o.w + BALL_R && y > o.y - BALL_R && y < o.y + o.h + BALL_R) {
        return { pts, hit: false, reason: 'barrier', x, y };
      }
    }
    if (y <= BALL_R && vy < 0) return { pts, hit: false, reason: 'ground', x, y };
    if (x > 104 || x < -4) return { pts, hit: false, reason: 'out', x, y };
  }
  return { pts, hit: false, reason: 'out', x, y };
}
