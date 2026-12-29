/*
 * 염색질 장들의 애니메이션이 함께 쓰는 벡터 부품: 굽은 이중가닥 DNA, 옆에서 본 이중나선, 뉴클레오솜, 단백질, 어댑터를 든 Tn5, MNase.
 * 장면은 paint 안에서 const k = chromParts(pen, time, view)를 부른다. space-parts.js의 부품도 그대로 쓴다.
 * 어댑터는 주황색(AD)과 보라색(AD2), 히스톤은 옅은 남색 계열, 메틸기는 붉은색(ME)이다.
 */
window.chromParts = (c, t, view) => {
  const { clamp, mix, seeded } = motion
  const k = spaceParts(c, t, view), { WHITE, INK, rgb, tint } = k, TAU = 2 * Math.PI
  const DA = [84, 124, 186], DB = [70, 154, 140], AD = [232, 134, 58], AD2 = [142, 100, 184], ME = [212, 78, 70], HIS = [[150, 168, 214], [176, 160, 208], [146, 190, 200], [196, 178, 204]], TN = [214, 170, 92], MN = [206, 112, 120]

  /** 꺾은선을 같은 간격의 점으로 다시 나눈다 */
  function even(pts, n) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L.at(-1), out = []; let j = 0; for (let i = 0; i <= n; i++) { const s = (T * i) / n; while (j < L.length - 2 && L[j + 1] < s) j++; const u = L[j + 1] > L[j] ? (s - L[j]) / (L[j + 1] - L[j]) : 0; out.push([mix(pts[j][0], pts[j + 1][0], u), mix(pts[j][1], pts[j + 1][1], u)]) } out.len = T; return out }
  /** 점들을 따라 꼬인 이중가닥 DNA. w는 굵기, pitch는 한 바퀴의 길이다. hues는 두 가닥의 색이다. paint(u)가 있으면 자리(0~1)마다 색을 바꾼다. */
  function rope(pts, { w = 10, pitch = w * 2.3, hues = [DA, DB], alpha = 1, phase = 0, paint = null, from = 0, to = 1 } = {}) {
    if (alpha <= 0 || to <= from) return
    const probe = even(pts, 2), n = Math.max(8, Math.round(probe.len / 2)), q = even(pts, n), N = q.map((a, i) => { const b = q[Math.max(0, i - 1)], d = q[Math.min(n, i + 1)], l = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1; return [-(d[1] - b[1]) / l, (d[0] - b[0]) / l] }), st = probe.len / n, i0 = Math.ceil(from * n), i1 = Math.floor(to * n)
    const P = (i, s) => { const a = (i * st * TAU) / pitch + phase + s * 2.5, h = Math.sin(a) * w * 0.42; return [q[i][0] + N[i][0] * h, q[i][1] + N[i][1] * h, Math.cos(a)] }
    k.shown(alpha, () => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; const step = Math.max(2, Math.round(pitch / 6 / st)); c.beginPath(); for (let i = i0 + 1; i < i1; i += step) { const a = P(i, 0), b = P(i, 1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]) } c.strokeStyle = 'rgba(120,140,152,.7)'; c.lineWidth = Math.max(0.9, w * 0.13); c.stroke()
      for (const front of [0, 1]) for (const s of [0, 1]) { let run = []; const flush = () => { if (run.length > 1) { const base = paint ? paint(run[run.length >> 1][2])[s] : hues[s], l = run.map((a) => [a[0], a[1]]); k.line(l, rgb(tint(base, INK, front ? 0.42 : 0.25)), w * 0.36); k.line(l, rgb(front ? base : tint(base, WHITE, 0.42)), w * 0.24); if (front && w > 7) k.line(l, rgb(tint(base, WHITE, 0.55)), w * 0.07) } run = [] }; for (let i = i0; i <= i1; i++) { const a = P(i, s); if ((a[2] > 0) === !!front) run.push([a[0], a[1], i / n]); else { if (run.length) run.push([a[0], a[1], i / n]); flush() } } flush() }
      c.restore() })
  }
  /** 직선 DNA */
  const straight = (x0, x1, y, o = {}) => rope([[x0, y], [x1, y]], o)
  /** 뉴클레오솜을 감는 DNA의 길. 왼쪽에서 들어와 앞, 뒤, 앞을 지나 오른쪽으로 나간다. 앞면과 뒷면의 길을 나누어 돌려준다. */
  function wound(x, y, r) { const at = (a) => [x + r * Math.cos(a), y + r * (0.36 - 0.72 * ((Math.PI - a) / (3 * Math.PI))) * 1.15 + r * 0.3 * Math.sin(a)], arc = (a, b) => Array.from({ length: 25 }, (_, i) => at(a + ((b - a) * i) / 24)); return { f1: arc(Math.PI, 0), b: arc(0, -Math.PI), f2: arc(-Math.PI, -2 * Math.PI), all: arc(Math.PI, 0).concat(arc(0, -Math.PI), arc(-Math.PI, -2 * Math.PI)), inn: at(Math.PI), out: at(-2 * Math.PI) } }
  /** 뉴클레오솜. r은 DNA가 감긴 반지름이다. marks는 히스톤 꼬리 끝에 달린 표지의 색 목록이다. dna가 0이면 히스톤만 그린다. */
  function nuc(x, y, r, { alpha = 1, w = r * 0.34, marks = [], dna = 1, his = 1, hues, tails = marks.length > 0, seed = 0, paint = null, tone = 0 } = {}) {
    k.shown(alpha, () => { const P = wound(x, y, r), o = { w, hues, pitch: w * 2.3, paint }; if (dna) rope(P.b, o)
      if (his > 0) k.shown(his, () => { if (tails) for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, v = i < 2 ? -1 : 1, a = [x + s * r * 0.45, y + v * r * 0.45], e = [x + s * r * 0.92, y + v * r * (1.16 + 0.05 * Math.sin(t * 1.6 + i + seed))], pts = Array.from({ length: 13 }, (_, j) => { const u = j / 12; return [mix(a[0], e[0], u) + Math.sin(u * 9 + i) * r * 0.05, mix(a[1], e[1], u)] }); k.line(pts, rgb(tint(HIS[i], INK, 0.3)), Math.max(1.6, r * 0.07)); const m = marks[i]; if (m) { k.disc(...e, r * 0.15); k.fill(rgb(m)); k.stroke('#fff', 1.2) } }
        const lobe = (a, b, h) => { c.beginPath(); c.ellipse(x + a * r, y + b * r, r * 0.45, r * 0.42, 0, 0, TAU); const g = c.createRadialGradient(x + a * r - r * 0.16, y + b * r - r * 0.18, r * 0.04, x + a * r, y + b * r, r * 0.5); const q = tint(h, WHITE, tone); g.addColorStop(0, rgb(tint(q, WHITE, 0.6))); g.addColorStop(1, rgb(q)); c.fillStyle = g; c.fill(); c.strokeStyle = rgb(tint(q, INK, 0.35)); c.lineWidth = Math.max(0.8, r * 0.025); c.stroke() }
        lobe(-0.36, -0.3, HIS[2]); lobe(0.36, -0.3, HIS[3]); lobe(-0.36, 0.3, HIS[1]); lobe(0.36, 0.3, HIS[0]); lobe(0, 0, HIS[0]) })
      if (dna) { rope(P.f1, o); rope(P.f2, o) } })
  }
  /** 뉴클레오솜이 놓인 염색질. list는 뉴클레오솜 가운데의 x 목록이다. */
  function fiber(x0, x1, y, r, list, { w = r * 0.34, hues, alpha = 1, marks = () => [], paint } = {}) { k.shown(alpha, () => { let a = x0; const lift = r * 0.414; const link = (p, q, up, dn) => rope(Array.from({ length: 17 }, (_, i) => { const u = i / 16, s = u * u * (3 - 2 * u); return [mix(p, q, u), y + mix(up ? -lift : 0, dn ? lift : 0, s)] }), { w, hues, paint }); list.forEach((x, i) => { link(a, x - r, i > 0, true); a = x + r }); link(a, x1, list.length > 0, false); list.forEach((x, i) => nuc(x, y, r, { w, hues, marks: marks(i) || [], seed: i })) }) }
  /** 단백질 한 덩어리 */
  function blob(x, y, rx, ry = rx, { hue = TN, seed = 1, alpha = 1, label = '', size = 14, color = '#fff', turn = 0, amp = 0.09 } = {}) { k.shown(alpha, () => { c.save(); c.translate(x, y); c.rotate(turn); const path = new Path2D(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, z = 1 + amp * Math.sin(3 * a + seed) + amp * 0.6 * Math.sin(5 * a + seed * 2.3); path[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rx * z, Math.sin(a) * ry * z) } path.closePath(); const g = c.createRadialGradient(-rx * 0.35, -ry * 0.45, rx * 0.05, 0, 0, Math.max(rx, ry) * 1.15); g.addColorStop(0, rgb(tint(hue, WHITE, 0.62))); g.addColorStop(1, rgb(hue)); c.fillStyle = g; c.fill(path); c.strokeStyle = rgb(tint(hue, INK, 0.42)); c.lineWidth = 1.4; c.stroke(path); c.restore(); if (label) k.text(label, x, y + 0.5, size, color, 'center', 800) }) }
  /** 어댑터를 하나씩 든 Tn5 이량체. (x, y)는 두 단백질이 맞닿은 곳의 가운데다. load는 어댑터를 들고 있는 정도다. */
  function tn5(x, y, s = 1, { alpha = 1, turn = 0, load = 1, hues = [AD, AD2], label = '' } = {}) { k.shown(alpha, () => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); if (load > 0) k.shown(load, () => [-1, 1].forEach((d, i) => rope([[d * 9, 13], [d * 15, -8], [d * 30, -34]], { w: 8, hues: [hues[i], tint(hues[i], WHITE, 0.35)] }))); [-1, 1].forEach((d) => blob(d * 15, -2, 17, 20, { hue: TN, seed: d + 2, turn: d * 0.25 })); c.restore(); if (label) k.text(label, x, y - 2 * s, 13, '#4a3510', 'center', 800) }) }
  /** 조각 끝에 붙은 어댑터. dir이 -1이면 왼쪽으로 뻗는다. */
  const adapter = (x, y, len, dir = 1, { hue = AD, w = 10, alpha = 1 } = {}) => straight(Math.min(x, x + dir * len), Math.max(x, x + dir * len), y, { w, hues: [hue, tint(hue, WHITE, 0.35)], alpha })
  /** 가위처럼 벌어진 MNase. (x, y)는 자르는 자리다. */
  function mnase(x, y, r, { turn = 0, alpha = 1, on = 1, label = '' } = {}) { k.shown(alpha, () => { c.save(); c.translate(x, y); c.rotate(turn); k.enzyme(-r * 0.75, 0, r, { hue: on > 0.5 ? MN : tint(MN, [170, 170, 176], 0.65), alpha: 1 }); c.restore(); if (label) k.text(label, x - Math.cos(turn) * r * 0.95, y - Math.sin(turn) * r * 0.95, 12.5, '#fff', 'center', 800) }) }
  /** 칼슘이나 마그네슘 같은 이온 */
  const ion = (x, y, r, word, { hue = [98, 178, 120], alpha = 1, size = r * 0.9 } = {}) => k.shown(alpha, () => { k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.75))); g.addColorStop(1, rgb(hue)); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.35)), 1.1); if (word) k.text(word, x, y + 0.5, size, '#17322a', 'center', 800) })
  /** DNA에 붙은 메틸기. (x, y)는 DNA 축의 자리이고 up만큼 떨어진 곳에 붉은 구슬을 그린다. */
  const me = (x, y, { r = 4, up = 12, alpha = 1, hue = ME } = {}) => k.shown(alpha, () => { k.line([[x, y], [x, y - up]], rgb(tint(hue, INK, 0.25)), Math.max(1.3, r * 0.42)); k.disc(x, y - up, r); const g = c.createRadialGradient(x - r * 0.35, y - up - r * 0.4, r * 0.05, x, y - up, r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.6))); g.addColorStop(1, rgb(hue)); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.4)), 1) })
  return { ...k, me, DA, DB, AD, AD2, ME, HIS, TN, MN, even, rope, straight, wound, nuc, fiber, blob, tn5, adapter, mnase, ion }
}
