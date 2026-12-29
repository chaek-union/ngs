/*
 * 구조 변이를 다루는 장의 애니메이션이 함께 쓰는 벡터 부품: 구간별로 색을 나눈 이중가닥 DNA, 그 색을 그대로 이어받는 read, 참조 좌표의 축소.
 * 장면은 paint 안에서 const k = svParts(pen, time, view)를 부른다. align-parts.js의 부품도 그대로 쓴다.
 */
window.svParts = (c, t, view) => {
  const k = alignParts(c, t, view), { WHITE, INK, rgb, tint } = k
  const SEG = { A: [96, 134, 200], B: [156, 122, 184], C: [84, 156, 130], X: [224, 164, 72], D: [196, 166, 84], E: [218, 128, 104], N: [172, 184, 192] }

  /** 구간별로 색이 다른 이중가닥 DNA. parts는 [[구간, 폭, 글], ...]이다. 경계의 x좌표 목록을 돌려준다. */
  function dna(x, y, parts, { h = 18, size = 13, open = 0, step = 6 } = {}) {
    const W = parts.reduce((a, q) => a + q[1], 0), xs = [x]; if (W < 1) return xs
    const path = new Path2D(), r = open === 3 ? 0 : Math.min(h * 0.45, W / 2); path.roundRect(x, y - h / 2, W, h, [open & 1 ? 0 : r, open & 2 ? 0 : r, open & 2 ? 0 : r, open & 1 ? 0 : r])
    c.save(); c.clip(path); let q = x
    for (const [n, w] of parts) {
      const hue = SEG[n] || n, g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, rgb(tint(hue, WHITE, 0.1))); g.addColorStop(0.3, rgb(tint(hue, WHITE, 0.5))); g.addColorStop(0.5, rgb(tint(hue, WHITE, 0.24))); g.addColorStop(1, rgb(tint(hue, INK, 0.12)))
      c.fillStyle = g; c.fillRect(q, y - h / 2, w + 0.5, h); q += w; xs.push(q)
    }
    c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = 1; c.beginPath(); for (let i = x + step / 2; i < x + W; i += step) { c.moveTo(i, y - h * 0.26); c.lineTo(i, y + h * 0.26) } c.stroke(); c.restore()
    k.stroke('rgba(52,70,78,.72)', 1.2, path)
    parts.forEach(([, w, s], i) => { if (s) { const m = (xs[i] + xs[i + 1]) / 2; c.save(); c.lineJoin = 'round'; c.font = `800 ${size}px Pretendard, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = 'rgba(30,46,56,.62)'; c.strokeText(s, m, y + 0.5); c.restore(); k.text(s, m, y + 0.5, size, '#fff', 'center', 800) } })
    return xs
  }
  /** 화살 모양의 read. 꼬리 x0에서 화살촉 x1 쪽으로 읽는다. parts는 왼쪽부터 [[구간, 폭], ...]이고 없으면 한 색이다. */
  function sread(x0, x1, y, { hue = [104, 138, 206], parts, w = 8 } = {}) {
    const L = Math.min(x0, x1), W = Math.abs(x1 - x0), d = x1 > x0 ? 1 : -1; if (W < 2) return
    const hd = Math.min(w * 1.15, W), b = w / 2, path = new Path2D(); path.moveTo(x0, y - b); path.lineTo(x1 - d * hd, y - b); path.lineTo(x1 - d * hd, y - b * 1.9); path.lineTo(x1, y); path.lineTo(x1 - d * hd, y + b * 1.9); path.lineTo(x1 - d * hd, y + b); path.lineTo(x0, y + b); path.closePath()
    c.save(); c.clip(path); let q = L; for (const [n, wd] of parts || [[hue, W]]) { c.fillStyle = rgb(SEG[n] || n); c.fillRect(q, y - w * 2, wd + 0.5, w * 4); q += wd } c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(L, y - b * 0.6, W, b * 0.55); c.restore()
    k.stroke('rgba(44,62,72,.75)', 1.1, path)
  }
  /** 가운데 구간을 줄여 그린 참조. pins는 [좌표, x] 목록이고 그 사이를 곧게 잇는다. */
  const ruler = (pins) => (v) => { let i = 1; while (i < pins.length - 1 && v > pins[i][0]) i++; const [a, x] = pins[i - 1], [b, z] = pins[i]; return x + ((v - a) * (z - x)) / (b - a) }
  /** 길이를 재는 선 */
  const span = (x0, x1, y, label, { color = '#4b6164', size = 13, below = 0 } = {}) => { k.line([[x0, y], [x1, y]], color, 1.5); for (const x of [x0, x1]) k.line([[x, y - 5], [x, y + 5]], color, 1.5); if (label) k.text(label, (x0 + x1) / 2, y + (below ? 14 : -13), size, color, 'center', 800) }
  /** 두 자리를 잇는 활 모양의 점선 */
  const arc = (x0, x1, y, h, color, w = 1.6, on = 1) => { const pts = []; for (let i = 0; i <= 24 * on; i++) { const u = i / 24; pts.push([x0 + (x1 - x0) * u, y - h * 4 * u * (1 - u)]) } if (pts.length > 1) k.dash(pts, color, w) }
  return { ...k, SEG, dna, sread, ruler, extent: span, arc }
}
