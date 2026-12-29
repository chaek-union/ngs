/*
 * RNA 변형을 다루는 장의 애니메이션이 함께 쓰는 벡터 부품: 이노신까지 적는 염기, 메틸기와 글리옥살이 붙은 가닥, 퓨린의 구조식, 위치 하나를 읽은 read.
 * 장면은 paint 안에서 const k = gloriParts(pen, time, view)를 부른다. pore-parts.js의 부품도 그대로 쓴다.
 */
window.gloriParts = (c, t, view) => {
  const { mix } = motion, k = poreParts(c, t, view), { WHITE, INK, rgb, tint, ROLE } = k, INO = [150, 112, 176], ME = [208, 86, 143], GLY = [122, 104, 186]

  /** 염기 네모. 이노신(I)도 그린다. to가 있으면 f만큼 그 염기로 바뀐다. */
  function nt(b, x, y, s = 20, { alpha = 1, to, f = 0 } = {}) {
    if (to && f > 0) { const q = Math.cos(Math.PI * Math.min(1, f)); c.save(); c.translate(x, y); c.scale(Math.max(0.06, Math.abs(q)), 1); nt(q > 0 ? b : to, 0, 0, s, { alpha }); c.restore(); return }
    if (b !== 'I') return k.nt(b, x, y, s, { alpha })
    k.shown(alpha, () => { k.round(x - s / 2, y - s / 2, s, s, s * 0.19); k.fill(rgb(tint(INO, WHITE, 0.4))); k.stroke(rgb(tint(INO, INK, 0.35)), 1.4); k.text('I', x, y, Math.max(12, s * 0.66), '#1d2b2d', 'center', 800) })
  }
  /** 가운데가 (x, y)인 메틸기. up은 염기에서 위로 떨어진 거리다. */
  const me = (x, y, s, { r = Math.max(5, s * 0.2), word, on = 1, side = 1 } = {}) => k.shown(on, () => { k.line([[x, y - side * s / 2], [x, y - side * (s / 2 + r * 1.5)]], '#8a2b5b', 2); k.methyl(x, y - side * (s / 2 + r * 2.1), r); if (word) k.text(word, x + r + 4, y - side * (s / 2 + r * 2.1), Math.max(12.5, s * 0.42), '#a03468', 'left', 800) })
  /** 구아닌을 덮은 글리옥살 */
  const cap = (x, y, s, on = 1) => { if (on <= 0) return; k.shown(Math.min(1, on * 2), () => { const u = (1 - on) * 26, r = s * 0.66; c.save(); c.translate(0, -u); c.beginPath(); c.moveTo(x - r, y + s * 0.12); c.lineTo(x - r, y - s * 0.3); c.arc(x, y - s * 0.3, r, Math.PI, 0); c.lineTo(x + r, y + s * 0.12); c.lineWidth = Math.max(4, s * 0.17); c.lineCap = 'round'; c.strokeStyle = rgb(tint(GLY, INK, 0.35)); c.stroke(); c.lineWidth = Math.max(2.4, s * 0.11); c.strokeStyle = rgb(tint(GLY, WHITE, 0.32)); c.stroke(); c.lineCap = 'butt'; c.restore() }) }
  /**
   * 퓨린의 구조식. (x, y)는 6원자 고리의 가운데, u는 결합의 길이다. kind는 'A', 'm6A', 'G'다.
   * oxo(0~1)는 아미노기가 산소로 바뀐 정도, gly(0~1)는 글리옥살이 고리를 만든 정도다.
   */
  function purine(x, y, u, kind, { oxo = 0, gly = 0, hue = [84, 156, 130], size = Math.max(12.5, u * 0.52) } = {}) {
    const P = (a, b) => [x + a * u, y + b * u], R = { C6: P(0, -1), N1: P(-0.866, -0.5), C2: P(-0.866, 0.5), N3: P(0, 1), C4: P(0.866, 0.5), C5: P(0.866, -0.5), N7: P(1.817, -0.809), C8: P(2.405, 0), N9: P(1.817, 0.809) }, col = '#2f4247', w = Math.max(1.8, u * 0.085)
    const bond = (a, b, two = 0, on = 1) => k.shown(on, () => { const [x0, y0] = a, [x1, y1] = b; k.line([a, b], col, w); if (two) { const d = Math.hypot(x1 - x0, y1 - y0), nx = (-(y1 - y0) / d) * two * u * 0.16, ny = ((x1 - x0) / d) * two * u * 0.16, e = 0.14; k.line([[mix(x0, x1, e) + nx, mix(y0, y1, e) + ny], [mix(x1, x0, e) + nx, mix(y1, y0, e) + ny]], col, w * 0.85) } })
    // 고리의 면
    c.beginPath(); ['C6', 'N1', 'C2', 'N3', 'C4', 'N9', 'C8', 'N7', 'C5'].forEach((n, i) => c[i ? 'lineTo' : 'moveTo'](...R[n])); c.closePath(); c.fillStyle = rgb(tint(hue, WHITE, 0.62)); c.fill()
    const keto = kind === 'G' ? 1 : oxo, O6 = P(0, -2.05), N2 = P(-1.75, 1.02)
    bond(R.C6, R.N1, 0); if (keto < 0.5) bond(R.C6, R.N1, -1, 1 - keto * 2); bond(R.N1, R.C2); bond(R.C2, R.N3, -1); bond(R.N3, R.C4); bond(R.C4, R.C5, -1); bond(R.C5, R.C6); bond(R.C5, R.N7); bond(R.N7, R.C8, -1 * -1); bond(R.C8, R.N9); bond(R.N9, R.C4); bond(R.N9, P(2.1, 1.75)); bond(R.C6, O6); if (keto > 0.5) bond(P(0.09, -1), P(0.09, -2.0), -1, keto * 2 - 1)
    const atom = (s, [a, b], color = '#2f4a8a', on = 1, z = size, pad = 0.62) => k.shown(on, () => { c.font = `800 ${z}px Pretendard, sans-serif`; const ww = c.measureText(s).width; k.round(a - ww / 2 - 2, b - z * pad, ww + 4, z * pad * 2, 4); k.fill('rgba(251,253,253,.96)'); k.text(s, a, b + 0.5, z, color, 'center', 800) })
    if (kind === 'G') { bond(R.C2, N2); if (gly > 0) k.shown(gly, () => { const e = (1 - gly) * 1.4, a = P(-1.95 - e, -0.95 - e * 0.4), b = P(-2.75 - e, 0.12 - e * 0.4), g = rgb(tint(GLY, INK, 0.1)); k.line([R.N1, a], g, w * 1.3); k.line([a, b], g, w * 1.3); k.line([b, N2], g, w * 1.3); k.line([a, P(-2.35 - e, -1.85 - e * 0.4)], g, w * 1.2); k.line([b, P(-3.65 - e, -0.35 - e * 0.4)], g, w * 1.2); k.disc(...a, u * 0.15); k.fill(g); k.disc(...b, u * 0.15); k.fill(g); atom('OH', P(-2.45 - e, -2.05 - e * 0.4), g); atom('OH', P(-3.85 - e, -0.45 - e * 0.4), g) }); atom(gly > 0.5 ? 'NH' : 'NH₂', N2) }
    for (const n of ['N1', 'N3', 'N7', 'N9']) atom('N', R[n])
    if (kind === 'm6A') { const M = P(-1.05, -2.6); bond(O6, M); atom('NH', O6); k.methyl(M[0], M[1], u * 0.42); k.text('CH₃', M[0] - u * 0.6, M[1] - u * 0.12, size, '#a03468', 'right', 800) }
    else if (kind === 'A') { atom('NH₂', [O6[0], O6[1] - oxo * u * 1.1], '#2f4a8a', Math.max(0, 1 - oxo * 1.6)); atom('O', O6, '#c2453a', Math.max(0, oxo * 1.6 - 0.6), size * 1.1) } else atom('O', O6, '#c2453a')
    return { O6, N2, sugar: P(2.1, 1.75) }
  }
  /** 위치 하나를 읽은 짧은 read */
  function call(b, x, y, w, s, { alpha = 1, hue = [148, 170, 184], h = s * 0.42 } = {}) { k.shown(alpha, () => { k.round(x - w / 2, y - h / 2, w, h, h / 2); k.fill(rgb(tint(hue, WHITE, 0.25))); k.stroke(rgb(tint(hue, INK, 0.3)), 1); nt(b, x, y, s) }) }
  /** 염기 서열이 매달린 가닥. mods는 {자리: {to, f, me, cap}}이다. */
  function seqline(seq, x, y, dx, { s = dx - 3, hue = ROLE.body, side = -1, over = 6, mods = {}, from = 0, to = seq.length, w = 5, word } = {}) {
    if (to <= from) return; const yb = y + side * (s / 2 + 1); k.ribbon([[x + from * dx - over, yb], [x + to * dx + over, yb]], hue, false, w)
    for (let i = Math.floor(from); i < to; i++) { const m = mods[i] || {}, X = x + (i + 0.5) * dx; nt(seq[i], X, y, s, { to: m.to, f: m.f }); if (m.me) me(X, y, s, { side: -side * -1 === 1 ? 1 : -1, word: m.word }); if (m.cap) cap(X, y, s, m.cap) }
  }
  return { ...k, INO, GLY, nt, me, cap, purine, call, seqline }
}
