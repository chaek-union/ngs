/*
 * RNA를 다루는 장의 애니메이션이 함께 쓰는 벡터 부품: 염기가 매달린 RNA 한 가닥, poly(A) 꼬리, oligo(dT) 구슬, 자석, 리보솜, 세포, 막대로 쌓은 판독 깊이.
 * 장면은 paint 안에서 const k = rnaParts(pen, time, view)를 부른다. people-parts.js와 sv-parts.js의 부품도 그대로 쓴다.
 */
window.rnaParts = (c, t, view) => {
  const k = { ...peopleParts(c, t, view), ...svParts(c, t, view) }, { WHITE, INK, rgb, tint } = k
  const EX = { a: [92, 132, 200], b: [84, 160, 132], c: [222, 160, 70], d: [206, 112, 104], e: [146, 116, 184], i: [190, 194, 204], t: [58, 142, 128], cds: [92, 132, 200], utr: [176, 196, 222], r: [186, 126, 104], u: [150, 162, 172] }
  const DT = [214, 106, 84], BEAD = [122, 86, 62]

  /**
   * RNA 한 가닥. at(q)가 0에서 1까지의 자리를 [x, y]로 돌려주고 parts는 [[색 이름이나 색, 비율], ...]이다.
   * teeth는 염기 하나의 길이고 side는 염기가 매달린 쪽(1은 아래)이다.
   */
  function rnaAt(at, parts, { w = 7, teeth = 6, pitch = 6.5, side = 1, from = 0, to = 1 } = {}) {
    const N = 90, pts = Array.from({ length: N + 1 }, (_, i) => at(i / N)), sum = parts.reduce((a, q) => a + q[1], 0)
    let len = 0; const S = pts.map((q, i) => (len += i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0)); if (len < 1) return at
    const hueAt = (q) => { let a = 0; for (const [n, z] of parts) { a += z / sum; if (q <= a + 1e-6) return EX[n] || n } const l = parts.at(-1)[0]; return EX[l] || l }
    const where = (s) => { let i = 1; while (i < N && S[i] < s) i++; const f = clamp01((s - S[i - 1]) / Math.max(1e-6, S[i] - S[i - 1])), a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / d, (b[1] - a[1]) / d] }
    if (teeth) { c.lineCap = 'round'; for (let s = pitch * 0.6; s < len; s += pitch) { const q = s / len; if (q < from || q > to) continue; const [x, y, dx, dy] = where(s), h = hueAt(q); k.line([[x, y], [x - dy * side * (w / 2 + teeth), y + dx * side * (w / 2 + teeth)]], rgb(tint(h, INK, 0.12)), 2.6) } }
    let a = 0; const cuts = []; for (const [n, z] of parts) { const b = a + z / sum; const u = Math.max(a, from), v = Math.min(b, to); if (v > u) cuts.push([u, v, EX[n] || n]); a = b }
    const path = (u, v) => { const o = []; for (let i = 0; i <= 28; i++) { const [x, y] = where((u + ((v - u) * i) / 28) * len); o.push([x, y]) } return o }
    c.lineJoin = 'round'
    cuts.forEach(([u, v]) => { c.lineCap = 'round'; k.line(path(u, v), rgb(tint(INK, WHITE, 0.12)), w + 2) })
    cuts.forEach(([u, v, h], i) => { c.lineCap = i && i < cuts.length - 1 ? 'butt' : 'round'; k.line(path(u, v), rgb(h), w); c.lineCap = 'butt' })
    c.save(); c.globalAlpha *= 0.45; c.lineCap = 'round'; const hi = path(from, to).map(([x, y]) => [x, y - w * 0.2]); k.line(hi, '#fff', w * 0.24); c.restore()
    return (q) => where(q * len)
  }
  const clamp01 = (v) => Math.max(0, Math.min(1, v))
  /** 옆으로 놓인 RNA. parts는 [[색 이름, 폭], ...]이고 살짝 일렁인다. 구간 경계의 x좌표를 돌려준다. cap은 5′ 캡, tail은 꼬리의 폭이다. */
  function rna(x, y, parts, { w = 7, amp = 1.6, cap = false, tail = 0, seed = 0, teeth = 6, side = 1, pitch } = {}) {
    const all = tail ? [...parts, ['t', tail]] : parts, W = all.reduce((a, q) => a + q[1], 0), xs = [x]; if (W < 2) return xs
    rnaAt((q) => [x + W * q, y + amp * Math.sin(q * W * 0.045 + t * 1.3 + seed)], all, { w, teeth, side, pitch })
    let q = x; for (const [, z] of all) xs.push((q += z))
    if (cap) { k.disc(x - w * 0.35, y + amp * Math.sin(t * 1.3 + seed), w * 0.85); k.fill('#5f4a8a'); k.stroke('#37285a', 1) }
    return xs
  }
  /** oligo(dT)가 달린 자석 구슬. turns는 가닥이 향하는 각도다. */
  function bead(x, y, r, { arms = [], hue = BEAD, len = r * 0.9 } = {}) {
    for (const a of arms) { const u = Math.cos(a), v = Math.sin(a); rnaAt((q) => [x + u * (r * 0.9 + len * q), y + v * (r * 0.9 + len * q)], [[DT, 1]], { w: Math.max(3, r * 0.2), teeth: r * 0.17, pitch: Math.max(4, r * 0.26) }) }
    k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.62))); g.addColorStop(0.55, rgb(hue)); g.addColorStop(1, rgb(tint(hue, INK, 0.45))); k.fill(g); k.stroke('rgba(40,28,22,.8)', 1.2)
  }
  /** 막대자석. 붉은 끝이 왼쪽이다. */
  function magnet(x, y, w, h) {
    ;[['#c9574a', '#e58b7e', 0, 'N'], ['#7f8f98', '#c3ced4', 1, 'S']].forEach(([a, b, i, s]) => { const X = x + (i * w) / 2, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, b); g.addColorStop(0.5, a); g.addColorStop(1, a); c.beginPath(); c.roundRect(X, y, w / 2, h, i ? [0, 5, 5, 0] : [5, 0, 0, 5]); c.fillStyle = g; c.fill(); k.text(s, X + w / 4, y + h / 2 + 0.5, Math.min(15, h * 0.62), '#fff', 'center', 800) }); k.round(x, y, w, h, 5); k.stroke('#4a3634', 1.3)
  }
  /** 리보솜. (x, y)는 mRNA가 지나는 자리다. */
  function ribosome(x, y, r, { hue = [196, 150, 116] } = {}) {
    const lump = (pts, h) => { const path = new Path2D(), n = pts.length, at = (i) => pts[(i + n) % n]; path.moveTo((at(0)[0] + at(-1)[0]) / 2, (at(0)[1] + at(-1)[1]) / 2); for (let i = 0; i < n; i++) path.quadraticCurveTo(at(i)[0], at(i)[1], (at(i)[0] + at(i + 1)[0]) / 2, (at(i)[1] + at(i + 1)[1]) / 2); path.closePath(); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.9, r * 0.1, x, y - r * 0.2, r * 1.6); g.addColorStop(0, rgb(tint(h, WHITE, 0.55))); g.addColorStop(1, rgb(tint(h, INK, 0.06))); k.fill(g, path); k.stroke(rgb(tint(h, INK, 0.5)), 1.3, path) }
    lump([[-1.05, -0.15], [-1.1, -0.9], [-0.6, -1.45], [-0.1, -1.3], [0.25, -1.6], [0.9, -1.25], [1.1, -0.6], [1, -0.12]].map(([a, b]) => [x + a * r, y + b * r]), hue)
    lump([[-0.95, 0.1], [0.95, 0.1], [1.05, 0.45], [0.5, 0.85], [-0.35, 0.78], [-1, 0.5]].map(([a, b]) => [x + a * r, y + b * r]), tint(hue, [120, 140, 190], 0.45))
  }
  /** 핵이 보이는 세포 */
  function cell(x, y, r, { hue = [168, 188, 206], nucleus = 0.44, edge = 0.4 } = {}) {
    k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.72))); g.addColorStop(1, rgb(tint(hue, WHITE, 0.12))); k.fill(g); k.stroke(rgb(tint(hue, INK, edge)), Math.max(0.6, Math.min(1.4, r * 0.09)))
    if (nucleus) { k.disc(x + r * 0.08, y + r * 0.06, r * nucleus); k.fill(rgb(tint(hue, INK, 0.28))) }
  }
  /** 역전사효소나 중합효소처럼 가닥을 감싸는 효소. dir이 1이면 오른쪽으로 간다. */
  function enzyme(x, y, r, { hue = [132, 168, 146], dir = 1, alpha = 0.9 } = {}) {
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(dir, 1); const path = new Path2D(); path.moveTo(-r * 1.05, -r * 0.1); path.bezierCurveTo(-r * 1.15, -r * 0.95, -r * 0.2, -r * 1.15, r * 0.35, -r * 0.9); path.bezierCurveTo(r * 1, -r * 0.7, r * 1.15, -r * 0.35, r * 0.62, -r * 0.14); path.bezierCurveTo(r * 0.3, 0, r * 0.3, r * 0.12, r * 0.66, r * 0.26); path.bezierCurveTo(r * 1.15, r * 0.5, r * 0.8, r * 0.95, r * 0.2, r * 0.95); path.bezierCurveTo(-r * 0.7, r * 1.05, -r * 1.1, r * 0.6, -r * 1.05, -r * 0.1); path.closePath()
    const g = c.createRadialGradient(-r * 0.3, -r * 0.5, r * 0.1, 0, 0, r * 1.2); g.addColorStop(0, rgb(tint(hue, WHITE, 0.6))); g.addColorStop(1, rgb(hue)); c.fillStyle = g; c.fill(path); c.strokeStyle = rgb(tint(hue, INK, 0.5)); c.lineWidth = 1.3; c.stroke(path); c.restore()
  }
  /** 깊이를 채운 면. f(0~1)는 그 자리의 높이다. */
  function depth(x0, x1, y, f, hue, { on = 1, n = 120 } = {}) {
    c.beginPath(); c.moveTo(x0, y); for (let i = 0; i <= n * on; i++) c.lineTo(x0 + ((x1 - x0) * i) / n, y - f(i / n)); c.lineTo(x0 + (x1 - x0) * on, y); c.closePath(); c.fillStyle = typeof hue === 'string' ? hue : rgb(tint(hue, WHITE, 0.3)); c.fill(); k.line([[x0, y], [x1, y]], '#6b7f86', 1.2)
  }
  /** 5′와 3′ 표시 */
  const ends = (x0, x1, y, { size = 13, color = '#5d7177', gap = 14 } = {}) => { k.text('5′', x0 - gap, y, size, color, 'center', 700); k.text('3′', x1 + gap, y, size, color, 'center', 700) }
  return { ...k, EX, DT, BEAD, rnaAt, rna, bead, magnet, ribosome, cell, enzyme, depth, ends }
}
