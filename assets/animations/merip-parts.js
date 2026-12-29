/*
 * 항체로 RNA 조각을 모으는 장의 애니메이션이 함께 쓰는 벡터 부품: 항체, 항체를 매단 구슬, m⁶A가 있는 RNA 조각, 조각이 쌓인 깊이.
 * 장면은 paint 안에서 const k = meripParts(pen, time, view)를 부른다. glori-parts.js의 부품도 그대로 쓴다.
 */
window.meripParts = (c, t, view) => {
  const k = gloriParts(c, t, view), { WHITE, INK, rgb, tint, ROLE } = k, HEAVY = [96, 126, 186], LIGHT = [160, 190, 222], TEAL = [70, 140, 132], GREY = [150, 162, 168]

  /** 항체. (x, y)는 두 팔이 갈라지는 자리이고 size 1이면 팔 끝까지 약 34다. turn이 0이면 팔이 위로 벌어진다. 두 팔 끝의 자리를 돌려준다. */
  function antibody(x, y, size = 1, turn = 0, { alpha = 1 } = {}) {
    const lobe = (a, b, r, h, hue) => { c.save(); c.translate(a, b); c.rotate(r); c.beginPath(); c.ellipse(0, 0, 4.7, h, 0, 0, 2 * Math.PI); const g = c.createRadialGradient(-1.5, -2, 0.5, 0, 0, h * 1.2); g.addColorStop(0, rgb(tint(hue, WHITE, 0.5))); g.addColorStop(1, rgb(hue)); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(tint(hue, INK, 0.45)); c.lineWidth = 1.1 / Math.max(0.6, size); c.stroke(); c.restore() }
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(turn); c.scale(size, size)
    for (const s of [-1, 1]) { lobe(s * 4.4, 9, 0, 7, HEAVY); lobe(s * 4.6, 21.5, 0, 7, HEAVY) }
    for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.72); lobe(-s * 4.4, -8.5, 0, 6.8, HEAVY); lobe(-s * 4.4, -21, 0, 6.8, HEAVY); lobe(s * 4.8, -9.5, 0, 6.6, LIGHT); lobe(s * 4.8, -21.5, 0, 6.6, LIGHT); c.restore() }
    c.restore()
    return [-1, 1].map((s) => { const a = turn + s * 0.72; return [x + Math.sin(a) * 31 * size, y - Math.cos(a) * 31 * size, a] })
  }
  /** RNA 조각. (x, y)는 가운데, w는 길이다. me는 메틸기가 있는 자리(0~1)의 목록이다. */
  function frag(x, y, w, { me = [], hue = TEAL, th = 5, teeth = 5, amp = 2.4, turn = 0, seed = 0, r = 5, alpha = 1, side = 1, pitch = 6 } = {}) {
    k.shown(alpha, () => { const u = Math.cos(turn), v = Math.sin(turn), at = (q) => { const s = (q - 0.5) * w, z = amp * Math.sin(q * w * 0.09 + seed + t * 1.5); return [x + s * u - z * v, y + s * v + z * u] }; k.rnaAt(at, [[hue, 1]], { w: th, teeth, pitch, side }); for (const q of me) { const [a, b] = at(q); k.line([[a, b], [a + v * side * r * 2, b - u * side * r * 2]], '#8a2b5b', 1.6); k.methyl(a + v * side * r * 2.2, b - u * side * r * 2.2, r) } })
  }
  /** 항체를 매단 구슬. arms는 항체가 향하는 각도(0이면 위)의 목록이고 팔 끝의 자리를 돌려준다. */
  function probe(x, y, r, arms, size = 1) { const tips = arms.map((a) => antibody(x + Math.sin(a) * (r + 27 * size), y - Math.cos(a) * (r + 27 * size), size, a)); k.bead(x, y, r); return tips }
  /** 짧은 막대로 나타낸 RNA 조각 */
  const bit = (x, y, w, hue, { h = 6, me = false, alpha = 1 } = {}) => k.shown(alpha, () => { k.round(x, y - h / 2, w, h, h / 2); k.fill(rgb(hue)); k.stroke(rgb(tint(hue, INK, 0.35)), 0.9); if (me) { k.disc(x + w / 2, y, h * 0.62); k.fill('#d0568f'); k.stroke('#fff', 0.8) } })
  /** 조각이 겹친 깊이. f(0~1)는 그 자리의 높이다. */
  function pile(x0, x1, y, h, f, hue, { on = 1, n = 160, line = true } = {}) { c.beginPath(); c.moveTo(x0, y); const pts = []; for (let i = 0; i <= n * on; i++) { const p = [x0 + ((x1 - x0) * i) / n, y - h * f(i / n)]; pts.push(p); c.lineTo(...p) } if (!pts.length) return; c.lineTo(pts.at(-1)[0], y); c.closePath(); const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, rgb(tint(hue, WHITE, 0.25))); g.addColorStop(1, rgb(tint(hue, WHITE, 0.62))); c.fillStyle = g; c.fill(); if (line && pts.length > 1) k.line(pts, rgb(tint(hue, INK, 0.2)), 2) }
  return { ...k, HEAVY, TEAL, GREY, antibody, frag, probe, bit, pile }
}
