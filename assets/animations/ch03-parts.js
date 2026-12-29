/*
 * 3장 애니메이션이 함께 쓰는 벡터 부품: 나노포어와 막, 모터 단백질, 통로를 지나는 가닥, 이온, 전류 기록.
 * 장면은 paint 안에서 const k = ch03Parts(pen, time, view)를 부른다. ngs-parts.js의 부품도 그대로 쓰고, ch02-parts.js를 함께 실으면 팩바이오 부품도 쓴다.
 * 색은 그림 3-1과 같다. 나노포어는 회청색, 모터 단백질은 황토색, 통로를 지나는 가닥은 진한 파랑, 풀려 나온 가닥은 옅은 파랑이다.
 */
window.ch03Parts = (c, t, view) => {
  const { clamp, mix, phase, seeded } = motion
  const k = (window.ch02Parts || ngsParts)(c, t, view), { HUE, WHITE, INK, rgb, tint } = k, TAU = 2 * Math.PI
  const BODY = [146, 163, 194], MOTOR = [232, 194, 136], LEAD = [66, 110, 178], MATE = [166, 204, 236], PLUS = [244, 158, 138], MINUS = [160, 200, 236]

  /** 점들을 지나는 매끄러운 닫힌 곡선 */
  const smooth = (pts) => {
    const path = new Path2D(), n = pts.length, at = (i) => pts[(i + n) % n]
    path.moveTo(...pts[0])
    for (let i = 0; i < n; i++) { const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; path.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]) }
    path.closePath(); return path
  }
  /** 지질 이중층. 위아래로 머리가 있고 사이에 꼬리가 있다. */
  function membrane(x0, x1, y0, y1, r = 5) {
    if (x1 - x0 < 2) return
    c.fillStyle = '#eef0f6'; c.fillRect(x0, y0, x1 - x0, y1 - y0)
    const n = Math.max(1, Math.round((x1 - x0) / (2.1 * r))), dx = (x1 - x0) / n, m = (y0 + y1) / 2
    for (let i = 0; i < n; i++) {
      const x = x0 + dx * (i + 0.5)
      for (const [a, b] of [[y0, m - 1], [y1, m + 1]]) for (const s of [-1, 1]) k.line([[x + s * r * 0.35, a], [x + s * r * (0.45 + 0.2 * Math.sin(i + s)), mix(a, b, 0.5)], [x + s * r * 0.3, b]], '#a7adbf', 1)
    }
    for (let i = 0; i < n; i++) for (const y of [y0, y1]) { k.disc(x0 + dx * (i + 0.5), y, r); k.fill(rgb(tint([176, 188, 210], WHITE, 0.1))); k.stroke('#5b6780', 1) }
  }
  /**
   * 막을 관통하는 나노포어의 단면. (x, y)는 좁은 부분의 가운데, neck은 좁은 부분의 반길이다.
   * inside는 통로 벽 뒤에 그릴 것(이온, 가닥)이고 left와 right는 막이 끝나는 x다.
   */
  function pore(x, y, { size = 1, neck = 12, bore = 13, left = x - 150 * size, right = x + 150 * size, inside, skin = true } = {}) {
    const m0 = y + (neck * 0.2 + 2) * size, m1 = m0 + 56 * size
    if (skin) { membrane(left, x - 58 * size, m0, m1, 5.4 * size); membrane(x + 58 * size, right, m0, m1, 5.4 * size) }
    const T = -(104 + neck), D = 84 + neck
    const wall = [[34, -58 - neck], [32, -86 - neck], [48, T], [74, T + 2], [90, -74 - neck], [82, -44 - neck], [64, -16 - neck], [61, 20], [61, D - 12], [52, D], [40, D - 4], [36, D - 24], [32, 22 + neck], [bore + 3, neck + 3], [bore, 0], [bore + 3, -neck - 3], [30, -26 - neck]]
    // 안쪽 벽
    c.save(); c.translate(x, y); c.scale(size, size)
    c.beginPath(); c.moveTo(-40, T + 6); c.quadraticCurveTo(0, T - 14, 40, T + 6); c.lineTo(38, D - 6); c.quadraticCurveTo(0, D + 12, -38, D - 6); c.closePath()
    const g = c.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, '#cbd4e4'); g.addColorStop(0.5, '#eef2f8'); g.addColorStop(1, '#cbd4e4'); k.fill(g); k.stroke('#7f8ca6', 1.2 / size)
    c.restore()
    inside?.()
    c.save(); c.translate(x, y); c.scale(size, size)
    for (const s of [-1, 1]) {
      const path = smooth(wall.map(([a, b]) => [s * a, b])), w = c.createLinearGradient(s * 12, 0, s * 92, 0)
      w.addColorStop(0, rgb(tint(BODY, WHITE, 0.34))); w.addColorStop(0.45, rgb(BODY)); w.addColorStop(1, rgb(tint(BODY, INK, 0.2)))
      k.fill(w, path); k.stroke(rgb(tint(BODY, INK, 0.62)), 1.8 / Math.sqrt(size), path)
      k.line([[s * 60, T + 14], [s * 49, T + 22], [s * 48, -42 - neck], [s * 50, -14 - neck], [s * 50, D - 26]], '#ffffff70', 5)
    }
    c.restore()
    return { top: y + T * size, bottom: y + D * size, m0, m1 }
  }
  /** 모터 단백질. (x, y)는 통로 입구 바로 위의 가운데다. part가 'back'이면 가닥 뒤, 'front'면 앞의 두 덩어리를 그린다. */
  function motor(x, y, size = 1, part = 'front', beat = 0) {
    k.placed(x, y, size, () => {
      if (part === 'back') { const b = smooth([[-46, -36], [-22, -58], [10, -62], [40, -52], [56, -28], [44, 2], [0, 10], [-44, 2]]); k.fill(rgb(tint(MOTOR, INK, 0.16)), b); k.stroke('#8a6532', 1.6, b); return }
      for (const s of [-1, 1]) {
        c.save(); c.translate(s * (3 + 2.4 * beat), 0); c.rotate(s * 0.05 * beat)
        const b = smooth([[4, -16], [16, -38], [40, -48], [66, -40], [77, -16], [70, 10], [44, 20], [18, 12]].map(([a, d]) => [s * a, d]))
        const g = c.createRadialGradient(s * 34, -26, 2, s * 40, -14, 48); g.addColorStop(0, rgb(tint(MOTOR, WHITE, 0.55))); g.addColorStop(0.5, rgb(MOTOR)); g.addColorStop(1, rgb(tint(MOTOR, [120, 80, 30], 0.28)))
        k.fill(g, b); k.stroke('#8a6532', 1.8, b); c.restore()
      }
    })
  }
  const ion = (plus, x, y, r = 8, arrow = true) => {
    if (arrow) k.arrow(x, y + (plus ? -r : r), x, y + (plus ? -r - 13 : r + 13), '#4b6164', 1.5)
    k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 0, x, y, r), h = plus ? PLUS : MINUS
    g.addColorStop(0, rgb(tint(h, WHITE, 0.55))); g.addColorStop(1, rgb(h)); k.fill(g); k.stroke(rgb(tint(h, INK, 0.5)), 1.3)
    k.line([[x - r * 0.45, y], [x + r * 0.45, y]], '#26383a', 1.7); if (plus) k.line([[x, y - r * 0.45], [x, y + r * 0.45]], '#26383a', 1.7)
  }
  const random = seeded(33), DRIFT = Array.from({ length: 40 }, () => [random(), random(), random()])
  /** 통로를 지나는 이온. 양이온은 위로, 음이온은 아래로 간다. bias는 가닥이 있을 때 옆으로 밀리는 정도다. */
  function ions(x, y, size, { n = 10, top = 150, bottom = 130, rate = 0.13, bias = 0, spread = 60, neck = 12, r = 7.5, arrow = false } = {}) {
    for (let i = 0; i < n; i++) {
      const [a, b, d] = DRIFT[i], plus = i % 2 === 0, q = (((t * rate * (0.85 + 0.3 * d) + a) % 1) + 1) % 1, v = mix(-top - neck, bottom + neck, plus ? 1 - q : q)
      const away = clamp((Math.abs(v) - neck) / 60), lane = (b - 0.5) * 2, half = mix(5, v < 0 ? 24 : 26, away) + Math.max(0, Math.abs(v) - 95 - neck) * 0.9 * (spread / 60)
      const side = bias ? (i % 4 < 2 ? -1 : 1) * mix(bias, Math.max(bias, half * 0.75), away) : lane * half
      k.shown(Math.min(1, 8 * q, 8 * (1 - q)), () => ion(plus, x + side * size, y + v * size, r * size, arrow))
    }
  }
  /**
   * 세로로 늘어선 가닥. (x, y)는 seq의 첫 염기의 자리이고 다음 염기는 위에 놓인다. 5′ 쪽이 먼저 통로로 들어가므로 아래가 5′이다.
   * on(i)는 염기마다의 진하기, top과 bottom은 골격이 이어지는 y다.
   */
  function chain(seq, x, y, pitch, { s = pitch - 3, hue = LEAD, top, bottom, on = () => 1, ring = -1, w = 5 } = {}) {
    const n = seq.length, at = (i) => y - pitch * i
    k.ribbon([[x, bottom ?? at(0) + pitch / 2], [x, top ?? at(n - 1) - pitch / 2]], hue, false, w)
    ;[...seq].forEach((b, i) => { k.shown(0.3 + 0.7 * on(i), () => k.tile(b, x, at(i), s)); if (i === ring) { k.round(x - s / 2 - 1.5, at(i) - s / 2 - 1.5, s + 3, s + 3, 4); k.stroke('#26383a', 2.6) } })
    return at
  }
  /** 염기에 달린 메틸기 */
  const methyl = (x, y, r = 6, on = 1) => k.shown(on, () => { k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 0, x, y, r); g.addColorStop(0, '#f7c6dc'); g.addColorStop(1, '#d0568f'); k.fill(g); k.stroke('#8a2b5b', 1.4) })
  const NOISE = Array.from({ length: 900 }, () => random() - 0.5)
  /**
   * 전류 기록. (x, y)는 0 pA인 바탕선의 왼쪽 끝이다. steps = [[끝나는 자리(0~1), 높이(0~1)], …]이고 now(0~1)까지 그린다.
   * dots가 있으면 그 자리(0~1)마다 측정점을 찍는다. level(u)를 돌려준다.
   */
  function current(x, y, w, h, steps, now = 1, { noise = 5, seed = 0, color = '#33484f', width = 1.8, dots, dotColor = '#26383a', soft = 0.006, base = true, r = 3.2 } = {}) {
    const flat = (u) => { let v = steps[0][1]; for (let i = 0; i < steps.length - 1; i++) v = mix(v, steps[i + 1][1], clamp((u - steps[i][0] + soft) / (2 * soft))); return v }
    const level = (u) => y - h * flat(u) - noise * NOISE[(Math.floor(u * w / 1.7) + seed) % 900]
    if (base) k.line([[x, y], [x + w, y]], '#8fa3ab', 1.3)
    const pts = []; for (let u = 0; u <= now + 1e-6; u += 1.7 / w) pts.push([x + u * w, level(u)])
    if (pts.length > 1) k.line(pts, color, width)
    if (dots) for (const u of dots) if (u <= now) { k.disc(x + u * w, level(u), r); k.fill(dotColor); k.stroke('#fff', 1) }
    return level
  }
  return { ...k, BODY, MOTOR, LEAD, MATE, PLUS, MINUS, smooth, membrane, pore, motor, ion, ions, chain, methyl, current }
}
