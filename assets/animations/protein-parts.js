/*
 * 항체와 단백질을 쓰는 장들의 애니메이션이 함께 쓰는 벡터 부품: 사슬이 보이는 IgG, 항원결정기가 있는 단백질, 가교 표시, 작은 시험관, 막대와 눈금.
 * 장면은 paint 안에서 const k = proteinParts(pen, time, view)를 부른다. chrom-parts.js의 부품도 그대로 쓴다.
 * 무거운 사슬은 청록색(HC), 가벼운 사슬은 파란색(LC), 항원결정기는 붉은색(EPI)이다.
 */
window.proteinParts = (c, t, view) => {
  const { clamp, mix } = motion
  const k = chromParts(c, t, view), { WHITE, INK, rgb, tint } = k, TAU = 2 * Math.PI
  const HC = [72, 160, 146], LC = [104, 142, 208], EPI = [206, 62, 56], PP = [240, 162, 92], RP = [172, 140, 206], QP = [158, 174, 180], ACID = { O: [226, 98, 88], N: [92, 124, 208], H: [246, 248, 250], C: [120, 132, 138] }

  const lobe = (a, b, r, rx, ry, hue, lw) => { c.save(); c.translate(a, b); c.rotate(r); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); const g = c.createRadialGradient(-rx * 0.35, -ry * 0.4, rx * 0.1, 0, 0, ry * 1.15); g.addColorStop(0, rgb(tint(hue, WHITE, 0.62))); g.addColorStop(1, rgb(hue)); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(tint(hue, INK, 0.42)); c.lineWidth = lw; c.stroke(); c.restore() }
  /**
   * IgG. (x, y)는 두 팔과 줄기가 만나는 곳이다. turn이 0이면 팔이 위로 벌어진다. size 1이면 팔 끝까지 60이다.
   * 두 팔 끝 tips = [[x, y, 각도], …]와 줄기 끝 fc를 돌려준다. spread는 두 팔 사이 각의 반이다.
   */
  function igg(x, y, size = 1, turn = 0, { alpha = 1, heavy = HC, light = LC, spread = 0.72, loops = size > 0.75, ss = size > 0.6 } = {}) {
    const lw = 1.3 / Math.max(0.55, size)
    k.shown(alpha, () => {
      c.save(); c.translate(x, y); c.rotate(turn); c.scale(size, size); c.lineCap = 'round'
      for (const s of [-1, 1]) { k.line([[s * 7, 8], [s * 5, 0], [s * 9 * Math.cos(spread), -9]], rgb(tint(heavy, INK, 0.3)), 3.4); lobe(s * 8, 44, 0, 8.4, 13.5, heavy, lw); lobe(s * 7.6, 19, 0, 8, 13, heavy, lw) }
      if (ss) for (const y1 of [1, 5.5]) k.line([[-5, y1], [5, y1]], '#d3a21c', 2)
      for (const s of [-1, 1]) {
        c.save(); c.rotate(s * spread)
        if (loops) for (const [q, hue] of [[-s * 8.2, heavy], [s * 8.6, light]]) for (const d of [-4.6, 0, 4.6]) { c.beginPath(); c.moveTo(q + d - 1.7, -50); c.bezierCurveTo(q + d - 3, -65, q + d + 3, -65, q + d + 1.7, -50); c.strokeStyle = rgb(tint(hue, INK, 0.25)); c.lineWidth = 2; c.stroke() }
        lobe(-s * 8.2, -18, 0, 8.2, 12.6, heavy, lw); lobe(s * 8.6, -19, 0, 7.9, 12.2, light, lw); lobe(-s * 8.2, -42, 0, 8.2, 12.6, heavy, lw); lobe(s * 8.6, -42, 0, 7.9, 12.2, light, lw)
        c.restore()
      }
      c.restore()
    })
    const at = (a, r) => [x + Math.sin(a) * r * size, y - Math.cos(a) * r * size]
    return { tips: [-1, 1].map((s) => [...at(turn + s * spread, 60), turn + s * spread]), fc: at(turn + Math.PI, 58) }
  }
  /** 단백질. epi가 있으면 그 방향(라디안, 0은 오른쪽)의 표면을 붉게 칠해 항원결정기를 나타낸다. */
  function prot(x, y, r, { hue = PP, label = '', seed = 1.3, epi = null, turn = 0, alpha = 1, size = r * 0.8, color = '#3a2410', ry = r, amp = 0.07, wide = 0.5 } = {}) {
    k.shown(alpha, () => {
      k.blob(x, y, r, ry, { hue, seed, turn, amp })
      if (epi !== null) { const pts = []; for (let i = 0; i <= 16; i++) { const a = epi - wide + (2 * wide * i) / 16, z = 1 + amp * Math.sin(3 * a + seed) + amp * 0.6 * Math.sin(5 * a + seed * 2.3), X = Math.cos(a) * r * z, Y = Math.sin(a) * ry * z; pts.push([x + X * Math.cos(turn) - Y * Math.sin(turn), y + X * Math.sin(turn) + Y * Math.cos(turn)]) } k.line(pts, rgb(EPI), Math.max(3, r * 0.2)) }
      if (label) k.text(label, x, y + 0.5, size, color, 'center', 800)
    })
  }
  /** 공유결합으로 이은 가교. 붉은 ×로 나타낸다. */
  const link = (x, y, s = 6, alpha = 1) => k.shown(alpha, () => { for (const w of [[s * 0.75, '#fff'], [s * 0.42, '#d23b34']]) { k.line([[x - s, y - s], [x + s, y + s]], w[1], w[0]); k.line([[x - s, y + s], [x + s, y - s]], w[1], w[0]) } })
  /** 밑이 좁은 작은 시험관. (x, y)는 입구의 왼쪽 끝이다. level은 수면의 높이(0~1)다. */
  function vial(x, y, w, h, { level = 0.8, hue = [198, 222, 236], cap = true } = {}) {
    const b = w * 0.17, m = y + h * 0.62, left = (yy) => (yy <= m ? x : mix(x, x + w / 2 - b, (yy - m) / (y + h - m - b * 0.7))), path = (top) => { const q = new Path2D(); q.moveTo(left(top), top); if (top < m) q.lineTo(x, m); q.lineTo(x + w / 2 - b, y + h - b * 0.7); q.quadraticCurveTo(x + w / 2, y + h + b * 0.35, x + w / 2 + b, y + h - b * 0.7); if (top < m) q.lineTo(x + w, m); q.lineTo(2 * x + w - left(top), top); return q }
    const top = y + h * (1 - level); if (level > 0) { const q = path(top); q.closePath(); const g = c.createLinearGradient(0, top, 0, y + h); g.addColorStop(0, rgb(tint(hue, WHITE, 0.62))); g.addColorStop(1, rgb(hue)); c.fillStyle = g; c.fill(q); k.line([[left(top), top], [2 * x + w - left(top), top]], rgb(tint(hue, INK, 0.25)), 1.4) }
    c.lineWidth = 2.2; c.strokeStyle = '#7b929b'; c.stroke(path(y)); if (cap) { k.round(x - 5, y - 6, w + 10, 7, 3); k.fill('#c4d2d7'); k.stroke('#7b929b', 1.4) }
  }
  /** 막대. (x, y)는 밑변의 왼쪽 끝이고 위로 h만큼 자란다. */
  const bar = (x, y, w, h, hue, { alpha = 1, r = 2.5 } = {}) => { if (h <= 0.4) return; k.shown(alpha, () => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, rgb(tint(hue, WHITE, 0.3))); g.addColorStop(1, rgb(hue)); c.beginPath(); c.roundRect(x, y - h, w, h, [r, r, 0, 0]); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(tint(hue, INK, 0.35)); c.lineWidth = 1.1; c.stroke() }) }
  /** 가로로 뻗는 막대 */
  const hbar = (x, y, w, h, hue, { alpha = 1, r = 3 } = {}) => { if (w <= 0.4) return; k.shown(alpha, () => { const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, rgb(tint(hue, WHITE, 0.34))); g.addColorStop(1, rgb(hue)); c.beginPath(); c.roundRect(x, y - h / 2, w, h, r); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(tint(hue, INK, 0.35)); c.lineWidth = 1.1; c.stroke() }) }
  /** 눈금이 있는 가로축. ticks = [[x, 글], …] */
  const axis = (x0, x1, y, ticks = [], { size = 13, color = '#5b7179', len = 5 } = {}) => { k.line([[x0, y], [x1, y]], '#7d9098', 1.7); ticks.forEach(([x, w]) => { k.line([[x, y], [x, y + len]], '#7d9098', 1.5); if (w !== undefined && w !== '') k.text(w, x, y + len + size * 0.8, size, color, 'center', 700) }) }
  /** 세로축. ticks = [[y, 글], …]이고 grid가 있으면 그 x까지 옅은 가로선을 긋는다. */
  const vaxis = (x, y0, y1, ticks = [], { size = 13, color = '#5b7179', grid = 0 } = {}) => { if (grid) ticks.forEach(([y]) => k.line([[x, y], [grid, y]], '#e2e9eb', 1.2)); k.line([[x, y0], [x, y1]], '#7d9098', 1.7); ticks.forEach(([y, w]) => { k.line([[x - 4, y], [x, y]], '#7d9098', 1.5); k.text(w, x - 8, y, size, color, 'right', 700) }) }
  /** 공 모양 원자 */
  const ball = (word, x, y, r, { hue = ACID[word[0]] || ACID.C, size = r * 1.15, alpha = 1, color } = {}) => k.shown(alpha, () => { k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.7))); g.addColorStop(1, rgb(hue)); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.42)), 1.3); if (word) k.text(word, x, y + 0.5, size, color || (hue === ACID.H ? '#33484f' : '#fff'), 'center', 800) })
  return { ...k, HC, LC, EPI, PP, RP, QP, ACID, igg, prot, link, vial, bar, hbar, axis, vaxis, ball }
}
