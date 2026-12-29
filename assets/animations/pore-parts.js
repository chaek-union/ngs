/*
 * 직접 RNA 시퀀싱 장의 애니메이션이 함께 쓰는 벡터 부품: 나노포어를 지나는 RNA, U까지 적는 염기 네모, 염기 가닥, 엑손을 이은 롱리드.
 * 장면은 paint 안에서 const k = poreParts(pen, time, view)를 부른다. ch03-parts.js의 통로, 막, 모터 단백질, 전류와 rna-parts.js의 부품도 그대로 쓴다.
 */
window.poreParts = (c, t, view) => {
  const k = { ...ch03Parts(c, t, view), ...rnaParts(c, t, view) }, { WHITE, INK, rgb, tint, EX } = k
  // 가닥의 색: 모터 단백질이 붙는 어댑터, 역전사 어댑터, 꼬리, 몸통, cDNA
  const ROLE = { rla: [226, 160, 62], rta: [128, 108, 172], tail: [58, 142, 128], body: [92, 132, 200], cdna: [222, 150, 124] }

  /** 염기 하나를 적는 네모. U도 그린다. */
  function nt(b, x, y, s = 20, { alpha = 1 } = {}) {
    k.shown(alpha, () => { if (b !== 'U') return k.tile(b, x, y, s); const h = [214, 106, 84]; k.round(x - s / 2, y - s / 2, s, s, s * 0.19); k.fill(rgb(tint(h, WHITE, 0.3))); k.stroke(rgb(tint(h, INK, 0.42)), 1.3); k.text('U', x, y, Math.max(11, s * 0.62), '#1d2b2d', 'center', 700) })
  }
  /** 염기를 한 줄로 늘어놓은 가닥. 첫 염기의 왼쪽 끝이 x다. side는 등뼈가 놓이는 쪽(-1은 위)이다. from과 to로 그릴 염기를 고른다. */
  function strand(seq, x, y, dx, { s = dx - 2, hue = ROLE.body, side = -1, from = 0, to = seq.length, over = 0, w = 5 } = {}) {
    if (to <= from) return
    k.ribbon([[x + from * dx - over, y + side * (s / 2 + 1)], [x + to * dx + over, y + side * (s / 2 + 1)]], hue, false, w)
    for (let i = Math.floor(from); i < to; i++) nt(seq[i], x + (i + 0.5) * dx, y, s)
  }
  /** 점들을 지나는 길. s만큼 나아간 자리를 돌려주고 끝을 넘으면 곧게 잇는다. */
  function road(pts) {
    const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    return (s) => { let i = 1; while (i < pts.length - 1 && S[i] < s) i++; const f = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), a = pts[i - 1], b = pts[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] }
  }
  const curve = (a, b, d, e, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map((j) => v * v * v * a[j] + 3 * v * v * u * b[j] + 3 * v * u * u * d[j] + u * u * u * e[j]) })
  /**
   * 나노포어를 지나는 한 분자. (x, y)는 통로에서 가장 좁은 자리다. parts는 먼저 들어가는 쪽부터 [[색, 길이], ...]이고 q(0~1)는 지나간 비율이다.
   * side는 아직 들어가지 않은 쪽이 뻗는 방향(1은 오른쪽)이다. mate는 짝을 이룬 가닥의 색이고 mateFrom부터 mateTo까지(먼저 들어가는 끝에서 잰 비율)에 있다.
   */
  function reader(x, y, size, { parts = [], q = 0, w = 5, side = 1, reach = 200, motor = true, beat = 0, left = x - 150 * size, right = x + 150 * size, mate, mateFrom = 0, mateTo = 1, teeth = 4, under, wave = 5, lift = 0 } = {}) {
    const len = parts.reduce((a, v) => a + v[1], 0), T = 116 * size, top = y - T - 58 * size - lift, D = 96 * size
    const up = [[x, y], [x, top + 16 * size], ...curve([x, top + 16 * size], [x, top - 20 * size], [x + side * 8 * size, top - 30 * size], [x + side * 50 * size, top - 30 * size]).slice(1)], u0 = up.at(-1); for (let i = 1; i <= 60; i++) up.push([u0[0] + (side * reach * i) / 60, u0[1] + wave * Math.sin(i * 0.33 + t * 1.2) * Math.min(1, i / 8)])
    const dn = [[x, y], [x, y + D], ...curve([x, y + D], [x, y + D + 26 * size], [x - side * 6 * size, y + D + 32 * size], [x - side * 46 * size, y + D + 34 * size]).slice(1)], d0 = dn.at(-1); for (let i = 1; i <= 60; i++) dn.push([d0[0] - (side * reach * i) / 60, d0[1] + wave * 0.8 * Math.sin(i * 0.33 - t * 1.2) * Math.min(1, i / 8)])
    const U = road(up), V = road(dn), P = (s) => (s >= 0 ? U(s) : V(-s)), at = (u) => P(u * len - q * len), draw = () => { if (len) k.rnaAt(at, parts, { w, teeth, pitch: 5.5 }) }
    if (motor) k.motor(x, y - T - 8 * size, size, 'back', beat)
    k.pore(x, y, { size, neck: 10, bore: 11, left, right, inside: () => { under?.(); draw() } })
    // 막 위아래로 나온 부분은 통로 앞에도 보인다
    c.save(); c.beginPath(); c.rect(-20, -20, 2000, y - T + 20); c.rect(-20, y + D + 4, 2000, 900); c.clip(); draw(); c.restore()
    if (mate) { const a = Math.max(mateFrom, q + (T + 74 * size) / len), b = mateTo; if (b - a > 0.02) { const off = w + 9; k.rnaAt((u) => { const [X, Y] = at(a + (b - a) * u); return [X, Y - off] }, [[mate, 1]], { w: w * 0.9, teeth: 4, pitch: 5.5, side }) } }
    if (motor) k.motor(x, y - T - 8 * size, size, 'front', beat)
    return { at, top, bottom: y + D, P, len }
  }
  /** 엑손을 이은 롱리드나 전사산물. at은 유전체 좌표를 x로 바꾸고 exons는 [[시작, 끝, 색, 글], ...]이다. 사이의 인트론은 가는 선이다. */
  function spliced(at, exons, y, { h = 12, size = 12, line = '#7d8f96', dash = false, alpha = 1, tail = 0 } = {}) {
    k.shown(alpha, () => {
      const a = at(exons[0][0]), b = at(exons.at(-1)[1]); if (exons.length > 1) dash ? k.dash([[a, y], [b, y]], line, 1.6) : k.line([[a, y], [b, y]], line, 1.8)
      for (const [s, e, hue, word] of exons) { const x0 = at(s), x1 = at(e), H = EX[hue] || hue, g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, rgb(tint(H, WHITE, 0.36))); g.addColorStop(0.5, rgb(H)); g.addColorStop(1, rgb(tint(H, INK, 0.12))); k.round(x0, y - h / 2, Math.max(1.5, x1 - x0), h, Math.min(3, h * 0.25)); k.fill(g); k.stroke(rgb(tint(H, INK, 0.45)), 1); if (word) k.text(word, (x0 + x1) / 2, y + 0.5, size, '#fff', 'center', 800) }
      if (tail) k.rna(b + 1, y, [['t', tail]], { w: h * 0.42, teeth: h * 0.35, pitch: 4.5, amp: 0.4 })
    })
  }
  return { ...k, ROLE, nt, strand, road, curve, reader, spliced }
}
