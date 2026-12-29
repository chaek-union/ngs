/*
 * 단일세포 장들의 애니메이션이 함께 쓰는 벡터 부품: 세포, mRNA 한 분자, 기름 속 액적, 젤 비드, 세포 바코드와 UMI가 달린 가닥, 그릇.
 * 장면은 paint 안에서 const k = cellParts(pen, time, view)를 부른다. merip-parts.js의 부품도 그대로 쓴다.
 * 유전자 X는 주황색, Y는 초록색이다. 세포 바코드 가는 청록색, 나는 보라색, 다는 갈색이다.
 */
window.cellParts = (c, t, view) => {
  const { clamp, mix, seeded } = motion
  const k = meripParts(c, t, view), { WHITE, INK, rgb, tint } = k, TAU = 2 * Math.PI
  const GX = [232, 122, 70], GY = [92, 158, 96], BC = { a: [52, 128, 122], b: [142, 100, 176], c: [176, 124, 74], d: [92, 116, 158], e: [178, 98, 128] }, UM = { P: [84, 128, 206], Q: [222, 108, 96], R: [204, 158, 48], S: [108, 156, 82] }
  const KIND = { plain: [128, 188, 176], mono: [122, 184, 170], t: [128, 158, 208], human: [234, 152, 132], mouse: [130, 158, 216] }
  const NAME = { a: ['가', 'A'], b: ['나', 'B'], c: ['다', 'C'], d: ['라', 'D'], e: ['마', 'E'] }, name = (b) => view.L(...NAME[b])
  const membrane = (x, y, r, seed, amp) => { const path = new Path2D(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, q = r * (1 + amp * Math.sin(3 * a + seed + t * 0.5) + amp * 0.7 * Math.sin(5 * a + seed * 2 - t * 0.4)); path[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)) } path.closePath(); return path }

  /** 세포. kind는 plain, mono(단핵구), t(T세포), human, mouse이다. burst는 막이 터진 정도(0~1)다. */
  function blood(x, y, r, { kind = 'plain', seed = 0, burst = 0, alpha = 1, hue = KIND[kind], amp = kind === 't' ? 0.012 : 0.03 } = {}) {
    if (alpha <= 0 || burst >= 1) return
    k.shown(alpha * (1 - burst), () => { const R = r * (1 + burst * 0.22), path = membrane(x, y, R, seed, amp), g = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R * 1.05); g.addColorStop(0, rgb(tint(hue, WHITE, 0.82))); g.addColorStop(0.7, rgb(tint(hue, WHITE, 0.55))); g.addColorStop(1, rgb(tint(hue, WHITE, 0.22))); c.fillStyle = g; c.fill(path); c.save(); if (burst > 0.02) c.setLineDash([r * 0.5 * (1 - burst) + 2, r * 0.7 * burst + 1]); c.strokeStyle = rgb(tint(hue, INK, 0.3)); c.lineWidth = Math.max(1.1, r * 0.05); c.stroke(path); c.restore()
      const q = kind === 't' ? 0.62 : kind === 'mono' ? 0.5 : 0.42, nx = x + (kind === 't' ? 0.04 : kind === 'mono' ? 0 : -0.1) * r, ny = y + (kind === 'plain' || kind === 'human' || kind === 'mouse' ? -0.06 * r : 0), n = new Path2D(), nr = r * q
      if (kind === 'mono') { n.moveTo(nx + nr * 0.75, ny - nr * 0.7); n.bezierCurveTo(nx - nr * 0.3, ny - nr * 1.35, nx - nr * 1.25, ny - nr * 0.7, nx - nr * 1.05, ny + nr * 0.25); n.bezierCurveTo(nx - nr * 0.9, ny + nr * 1.15, nx + nr * 0.4, ny + nr * 1.25, nx + nr * 0.85, ny + nr * 0.6); n.bezierCurveTo(nx + nr * 1.05, ny + nr * 0.25, nx + nr * 0.15, ny + nr * 0.35, nx - nr * 0.05, ny + nr * 0.02); n.bezierCurveTo(nx - nr * 0.15, ny - nr * 0.32, nx + nr * 1.2, ny - nr * 0.28, nx + nr * 0.75, ny - nr * 0.7) } else n.ellipse(nx, ny, nr, nr * 0.94, 0.3, 0, TAU)
      const h = tint(hue, [70, 74, 140], 0.45), gg = c.createRadialGradient(nx - nr * 0.3, ny - nr * 0.4, nr * 0.05, nx, ny, nr * 1.2); gg.addColorStop(0, rgb(tint(h, WHITE, 0.42))); gg.addColorStop(1, rgb(h)); c.fillStyle = gg; c.fill(n); c.strokeStyle = rgb(tint(h, INK, 0.4)); c.lineWidth = Math.max(0.8, r * 0.03); c.stroke(n) })
  }
  /** mRNA 한 분자. (x, y)는 가운데다. */
  function mol(x, y, len, { hue = GX, turn = 0, seed = 0, w = 3.4, alpha = 1, amp = len * 0.11, cut = 0 } = {}) {
    k.shown(alpha, () => { const u = Math.cos(turn), v = Math.sin(turn), at = (q) => { const s = (q - 0.5) * len, z = amp * Math.sin(q * 8.2 + seed + t * 1.4); return [x + s * u - z * v, y + s * v + z * u] }, run = (a, b, dx = 0, dy = 0) => { const pts = []; for (let i = 0; i <= 14; i++) { const [X, Y] = at(a + ((b - a) * i) / 14); pts.push([X + dx, Y + dy]) } c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; k.line(pts, rgb(tint(hue, INK, 0.45)), w + 1.7); k.line(pts, rgb(hue), w); k.line(pts.map(([a, b]) => [a, b - w * 0.22]), rgb(tint(hue, WHITE, 0.6)), w * 0.26); c.restore() }
      if (cut <= 0) run(0, 1); else for (let i = 0; i < 4; i++) { const a = i / 4 + 0.03 * cut, b = (i + 1) / 4 - 0.07 * cut, h = (i - 1.5) * len * 0.3 * cut; run(a, b, h * u, h * v + (i % 2 ? 1 : -1) * len * 0.14 * cut) } })
  }
  /** 세포 안에서 핵을 피해 놓인 자리 */
  const inside = (x, y, r, i, n, turn = -0.5) => { const a = turn + (i / n) * TAU; return [x + Math.cos(a) * r * 0.71, y + Math.sin(a) * r * 0.71, a + Math.PI / 2] }
  /** 기름에 둘러싸인 수용액 방울 */
  function drop(x, y, r, { alpha = 1, sx = 1, hue = [176, 214, 226], edge = [96, 152, 172] } = {}) {
    k.shown(alpha, () => { c.save(); c.translate(x, y); c.scale(sx, 1 / Math.sqrt(sx)); c.beginPath(); c.arc(0, 0, r, 0, TAU); const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.55, rgb(tint(hue, WHITE, 0.55))); g.addColorStop(1, rgb(hue)); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(edge); c.lineWidth = Math.max(1.2, r * 0.035); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.84, 3.6, 4.5); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = Math.max(1.4, r * 0.07); c.lineCap = 'round'; c.stroke(); c.restore() })
  }
  /** 젤 비드. bc는 세포 바코드의 이름(a, b, c)이고 melt는 녹은 정도(0~1)다. 가닥의 바깥쪽이 UMI와 T다. */
  function gel(x, y, r, { bc = 'a', melt = 0, n = 14, alpha = 1, arms = 1, turn = 0 } = {}) {
    const hue = BC[bc] || bc; if (melt >= 1) return
    k.shown(alpha * (1 - melt), () => { if (arms > 0) for (let i = 0; i < n; i++) { const a = turn + (i / n) * TAU, u = Math.cos(a), v = Math.sin(a), q = [0.92, 1.18, 1.34, 1.6].map((z) => 0.92 + (z - 0.92) * arms), um = Object.values(UM)[i % 4], at = (z) => [x + u * r * z, y + v * r * z]; k.line([at(q[0]), at(q[1])], rgb(hue), r * 0.13); k.line([at(q[1]), at(q[2])], rgb(um), r * 0.13); k.line([at(q[2]), at(q[3])], '#8b9aa0', r * 0.075) }
      const R = r * (1 + 0.25 * melt); k.disc(x, y, R); const g = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.05, x, y, R); g.addColorStop(0, 'rgba(255,255,255,.96)'); g.addColorStop(0.6, rgb(tint(hue, WHITE, 0.62))); g.addColorStop(1, rgb(tint(hue, WHITE, 0.25))); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.25)), 1.3) })
  }
  /** 비드에서 나온 가닥. 5′ 쪽부터 세포 바코드, UMI, T, 새로 만든 cDNA다. dir이 -1이면 오른쪽이 5′ 끝이다. 각 구간의 경계를 돌려준다. */
  function tag(x, y, { bc = 'a', umi = 'P', s = 1, dt = 30, cdna = 0, hue = [104, 132, 196], dir = 1, alpha = 1, label = true, w = 9, pair = 0 } = {}) {
    const a = 30 * s, b = 22 * s, d = dt * s, h = 17 * s, X = [0, a, a + b, a + b + d, a + b + d + cdna].map((v) => x + dir * v), bar = (p, q, hue, word) => { const l = Math.min(p, q), z = Math.abs(q - p); c.beginPath(); c.roundRect(l, y - h / 2, z, h, 3.4 * s); c.fillStyle = rgb(tint(hue, WHITE, 0.14)); c.fill(); c.strokeStyle = rgb(tint(hue, INK, 0.4)); c.lineWidth = 1.2; c.stroke(); if (label && word) k.text(word, l + z / 2, y + 0.5, Math.max(11, 13 * s), '#fff', 'center', 800) }
    k.shown(alpha, () => { const L0 = Math.min(X[2], X[4]), W0 = Math.abs(X[4] - X[2]); if (W0 > 1) { const teeth = [], n = Math.floor(W0 / (5.6 * s)), side = pair || -1; for (let i = 0; i < n; i++) { const q = L0 + (i + 0.5) * (W0 / n), T = dir > 0 ? q < X[3] : q > X[3]; k.line([[q, y], [q, y + side * 7 * s]], T ? '#d66a54' : rgb(tint(hue, INK, 0.1)), 2.1 * s) } k.round(L0, y - w * s * 0.28, W0, w * s * 0.56, 2.5 * s); k.fill('#8b9aa0'); if (cdna > 0) { const l = Math.min(X[3], X[4]); k.round(l, y - w * s * 0.28, cdna, w * s * 0.56, 2.5 * s); k.fill(rgb(hue)) } k.round(L0, y - w * s * 0.28, W0, w * s * 0.56, 2.5 * s); k.stroke('rgba(40,58,70,.7)', 1) } bar(X[1], X[2], UM[umi] || umi, UM[umi] ? umi : ''); bar(X[0], X[1], BC[bc], NAME[bc] ? name(bc) : '') })
    return X
  }
  /** 이름을 적은 작은 표. 세포 바코드(k.chip('a'))나 UMI(k.chip('P'))다. */
  function chip(id, x, y, { s = 1, alpha = 1, w = BC[id] ? 30 : 24 } = {}) { const hue = BC[id] || UM[id]; k.shown(alpha, () => { c.beginPath(); c.roundRect(x - (w * s) / 2, y - 10 * s, w * s, 20 * s, 4.5 * s); c.fillStyle = rgb(tint(hue, WHITE, 0.12)); c.fill(); c.strokeStyle = rgb(tint(hue, INK, 0.4)); c.lineWidth = 1.2; c.stroke(); k.text(BC[id] ? name(id) : id, x, y + 0.5, 14 * s, '#fff', 'center', 800) }) }
  /** 유리 그릇. level은 수면의 높이(0~1)다. */
  function cup(x, y, w, h, { level = 0.8, hue = [190, 218, 232] } = {}) { const r = Math.min(16, w * 0.2), top = y + h * (1 - level), body = new Path2D(); body.moveTo(x, top); body.lineTo(x, y + h - r); body.quadraticCurveTo(x, y + h, x + r, y + h); body.lineTo(x + w - r, y + h); body.quadraticCurveTo(x + w, y + h, x + w, y + h - r); body.lineTo(x + w, top); body.closePath(); const g = c.createLinearGradient(0, top, 0, y + h); g.addColorStop(0, rgb(tint(hue, WHITE, 0.6))); g.addColorStop(1, rgb(tint(hue, WHITE, 0.15))); c.fillStyle = g; c.fill(body); k.line([[x, top], [x + w, top]], rgb(tint(hue, INK, 0.2)), 1.4); const e = new Path2D(); e.moveTo(x - 5, y); e.lineTo(x, y); e.lineTo(x, y + h - r); e.quadraticCurveTo(x, y + h, x + r, y + h); e.lineTo(x + w - r, y + h); e.quadraticCurveTo(x + w, y + h, x + w, y + h - r); e.lineTo(x + w, y); e.lineTo(x + w + 5, y); c.strokeStyle = '#62808f'; c.lineWidth = 2.2; c.stroke(e) }
  return { ...k, GX, GY, BC, UM, KIND, name, blood, mol, inside, drop, gel, tag, chip, cup }
}
