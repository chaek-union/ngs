/*
 * 2장 애니메이션이 함께 쓰는 벡터 부품: SMRTbell, 고리를 도는 중합효소, ZMW, 표지가 인산에 달린 뉴클레오타이드, 형광 기록.
 * 장면은 paint 안에서 const k = ch02Parts(pen, time, view)를 부른다. ngs-parts.js의 부품도 그대로 쓴다.
 * 색은 그림 2-1과 같다. 주형의 위쪽 가닥은 옅은 갈색, 아래쪽 가닥은 짙은 갈색, 새 가닥은 파랑과 주황, 프라이머는 자주색이다.
 */
window.ch02Parts = (c, t, view) => {
  const { clamp, mix, phase, seeded } = motion
  const k = ngsParts(c, t, view), { HUE, GLOW, PART, WHITE, INK, rgb, tint } = k, TAU = 2 * Math.PI
  const BELL = { top: [226, 202, 160], low: [190, 148, 92], loop: [150, 166, 184], copy1: [104, 138, 206], copy2: [232, 138, 84], primer: [172, 98, 142] }
  const along = (at, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => at(mix(a, b, i / n)))

  /** 중합효소. 작은 크기에서는 한 겹으로 그린다. */
  const enzyme = (x, y, size, opacity = 1, name = '') => { k.polymerase(x, y, opacity, 1, 'back', { size, name }); k.polymerase(x, y, opacity, 1, 'front', { size }) }

  /** 막대 모양 SMRTbell. x0과 x1은 인서트의 두 끝이다. */
  function bell(x0, x1, cy, { amp = 9, turn = 26, w = 3.2, r = amp * 1.25, top = BELL.top, low = BELL.low } = {}) {
    for (const d of [-1, 1]) {
      const x = d < 0 ? x0 : x1, cx = x + d * (r + 5)
      const pts = [[x - d * 1, cy - amp], [x + d * 3, cy - amp * 0.8], ...Array.from({ length: 21 }, (_, i) => { const a = mix(-2.5, 2.5, i / 20); return [cx + d * r * Math.cos(a), cy + r * Math.sin(a)] }), [x + d * 3, cy + amp * 0.8], [x - d * 1, cy + amp]]
      k.ribbon(pts, BELL.loop, false, w)
    }
    k.helix([[x0, x1, top, low]], cy, { amp, turn: (x1 - x0) / Math.max(1, Math.round((x1 - x0) / turn)), w })
  }

  /**
   * 벌어진 고리 모양 SMRTbell과 그 위를 도는 중합효소. laps는 돈 바퀴 수(0.5면 위쪽 가닥을 다 읽었다)다.
   * 인서트의 두 가닥은 위와 아래의 곧은 부분이고 어댑터는 양 끝의 반원이다.
   */
  function track(x0, x1, cy, h, laps = 0, { w = 5, gap = w * 1.7, show = 1, size = h / 170, top = BELL.top, low = BELL.low, copy = true } = {}) {
    const R = h / 2, straight = x1 - x0, arc = Math.PI * R, whole = 2 * straight + 2 * arc
    const at = (q, inset = 0) => {
      let s = (((q % 1) + 1) % 1) * whole; const r = R - inset
      if (s < straight) return [x0 + s, cy - r]
      s -= straight; if (s < arc) return [x1 + r * Math.sin(s / R), cy - r * Math.cos(s / R)]
      s -= arc; if (s < straight) return [x1 - s, cy + r]
      s -= straight; return [x0 - r * Math.sin(s / R), cy + r * Math.cos(s / R)]
    }
    const u = straight / whole, v = 0.5
    k.ribbon(along(at, u, v), BELL.loop, false, w); k.ribbon(along(at, v + u, 1), BELL.loop, false, w)
    k.ribbon(along(at, 0, u), top, false, w); k.ribbon(along(at, v, v + u), low, false, w)
    // 새 가닥은 프라이머가 붙은 왼쪽 고리에서 시작한다. 한 바퀴를 넘으면 앞부분이 안쪽으로 밀려난다.
    const start = -0.04, end = laps, inner = (q) => at(q, gap)
    if (copy && laps > -0.03) {
      const from = Math.max(start, end - 0.93)
      if (from > start) { const p = inner(from), q = inner(from + 0.02), dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy) || 1; k.ribbon([p, [p[0] - (dx / n) * 6 + (-dy / n) * 5, p[1] - (dy / n) * 6 + (dx / n) * 5], [p[0] - (dx / n) * 8 + (-dy / n) * 14, p[1] - (dy / n) * 8 + (dx / n) * 14]], BELL.copy1, false, w * 0.8) }
      const cut = [from]
      for (let n = Math.floor(from * 2) / 2; n <= end + 0.5; n += 0.5) for (const e of [n, n + u]) if (e > from && e < end) cut.push(e)
      cut.sort((a, b) => a - b); cut.push(end)
      for (let i = 0; i < cut.length - 1; i++) {
        const m = (cut[i] + cut[i + 1]) / 2, f = ((m % 0.5) + 0.5) % 0.5, hue = m < 0 ? BELL.primer : f > u ? tint(BELL.loop, INK, 0.12) : Math.floor(m * 2) % 2 ? BELL.copy2 : BELL.copy1
        k.ribbon(along(inner, cut[i], cut[i + 1], 24), hue, false, w * 0.8)
      }
    }
    const [ex, ey] = at(laps, gap / 2)
    if (show) k.placed(ex, ey, 1, () => enzyme(0, 0, size * 0.42, show), (() => { const a = at(laps - 0.003), b = at(laps + 0.003); return Math.atan2(b[1] - a[1], b[0] - a[0]) })())
    return { at, ex, ey, u }
  }

  /** 인산에 형광 표지가 달린 뉴클레오타이드. (x, y)는 염기의 가운데다. from은 남아 있는 첫 인산이다. */
  function tagged(b, x, y, size = 1, power = 0, { dir = 1, base = true, from = 0, letter = true, turn = 0, sway = 1 } = {}) {
    c.save(); c.translate(x, y); c.rotate(turn); c.scale(size, size)
    const px = (i) => dir * (17 + 8.4 * i), sx = dir * (17 + 8.4 * 2 + 21), wob = (i) => 1.6 * sway * Math.sin(2.1 * t + i + x * 0.03)
    c.beginPath()
    for (let i = 0; i <= 20; i++) { const q = i / 20; c[i ? 'lineTo' : 'moveTo'](mix(px(2), sx, q), 3 * Math.sin(q * 11) * Math.sin(q * Math.PI) + wob(3) * q) }
    k.stroke(rgb(tint(HUE[b], INK, 0.25)), 1.6)
    for (let i = 2; i >= from; i--) k.phosphate(px(i), 0, 4.4)
    k.star(sx, wob(3), b, power, 7.5)
    if (base) { c.save(); c.rotate(-turn); if (letter) k.tile(b, 0, 0, 22); else { k.round(-9, -9, 18, 18, 3.5); k.fill(rgb(tint(HUE[b], WHITE, 0.3))); k.stroke(rgb(tint(HUE[b], INK, 0.42)), 1.3) } c.restore() }
    c.restore()
  }

  /** 뉴클레오타이드 하나가 들어와 붙고, 표지가 피로인산과 함께 떠난다. f는 0에서 1까지다. 붙은 염기는 장면이 그린다. */
  function join(b, x, y, size, f, { from = [80, -60], away = [90, -80], dir = 1, letter = true } = {}) {
    if (f <= 0 || f >= 1) return
    const q = phase(f, 0, 0.32), e = phase(f, 0.66, 1), glow = phase(f, 0.28, 0.4) * (1 - phase(f, 0.66, 0.8))
    if (f < 0.66) k.shown(q * 4, () => tagged(b, x + mix(from[0], 0, q), y + mix(from[1], 0, q), size, 0.25 + 0.75 * glow, { dir, base: f < 0.32, letter }))
    else k.shown(1.3 * (1 - e), () => tagged(b, x + away[0] * e, y + away[1] * e, size, 0.25 * (1 - e) + glow, { dir, base: false, from: 1 }))
  }

  /** ZMW 단면. x는 구멍의 가운데, y는 유리 바닥, w는 구멍의 폭, h는 금속막의 두께다. inside는 구멍 안에 그릴 것이다. */
  function zmw(x, y, w, h, { side = 40, glass = 16, light = 1, inside, hue = [120, 200, 236], arrows = true } = {}) {
    const g = c.createLinearGradient(0, y - h, 0, y)
    g.addColorStop(0, '#0f1b21'); g.addColorStop(0.55, '#152830'); g.addColorStop(1, '#1d3b48')
    c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h)
    k.shown(light, () => { const f = c.createLinearGradient(0, y - 0.62 * h, 0, y); f.addColorStop(0, rgb(hue, 0)); f.addColorStop(0.6, rgb(hue, 0.16)); f.addColorStop(1, rgb(tint(hue, WHITE, 0.35), 0.8)); c.fillStyle = f; c.fillRect(x - w / 2, y - 0.62 * h, w, 0.62 * h) })
    if (inside) { c.save(); c.beginPath(); c.rect(x - w / 2, y - h - 60, w, h + 60); c.clip(); inside(); c.restore() }
    for (const s of [-1, 1]) {
      const a = x + (s * w) / 2, m = c.createLinearGradient(a, 0, a + s * side, 0)
      m.addColorStop(0, '#66757f'); m.addColorStop(0.18, '#a9b7bf'); m.addColorStop(1, '#8796a0')
      c.fillStyle = m; c.fillRect(Math.min(a, a + s * side), y - h, side, h)
      k.line([[a, y - h], [a, y]], '#40525b', 1.4); k.line([[a, y - h], [a + s * side, y - h]], '#d3dde1', 1.6)
    }
    const gl = c.createLinearGradient(0, y, 0, y + glass); gl.addColorStop(0, '#d9eef6'); gl.addColorStop(1, '#a9cfdf')
    c.fillStyle = gl; c.fillRect(x - w / 2 - side, y, w + 2 * side, glass); k.line([[x - w / 2 - side, y], [x + w / 2 + side, y]], '#6f9bae', 1.2)
    if (arrows) k.shown(light, () => { for (const d of [-0.3, 0, 0.3]) k.arrow(x + d * w, y + glass + 24, x + d * w, y + glass + 5, '#3c93b8', 2) })
  }
  /** 중합효소에서 위로 뻗은 SMRTbell의 나머지 부분 */
  function tail(x, y, h, w = 4) {
    const at = (s) => (q) => [x + s * w * 0.95 + 11 * Math.sin(q * 5.2 + 0.5 * t) * q, y - h * q]
    for (let i = 1; i < 16; i++) { const q = i / 16; k.line([at(-1)(q), at(1)(q)], '#cdbb97', 1.4) }
    k.ribbon(along(at(-1), 0, 1), BELL.top, false, w * 0.8); k.ribbon(along(at(1), 0, 1), BELL.low, false, w * 0.8)
    const [ax, ay] = at(0)(1); k.ribbon(Array.from({ length: 20 }, (_, i) => { const a = mix(2.2, 7.22, i / 19); return [ax + 8 * Math.cos(a), ay - 7 + 8 * Math.sin(a)] }), BELL.loop, false, w * 0.8)
  }

  /** 칩 단면. 구멍 n개를 같은 간격으로 뚫는다. y는 유리 바닥, h는 금속막의 두께다. 구멍의 가운데 x를 돌려준다. */
  function wells(x, y, w, n, h, { hole = 0.52, glass = 10, lit = () => 0, hue = [120, 200, 236] } = {}) {
    const dx = w / n, at = (i) => x + dx * (i + 0.5), r = (dx * hole) / 2
    const m = c.createLinearGradient(0, y - h, 0, y); m.addColorStop(0, '#a9b7bf'); m.addColorStop(1, '#76858f')
    c.fillStyle = m; c.fillRect(x, y - h, w, h)
    for (let i = 0; i < n; i++) {
      c.fillStyle = '#14242b'; c.fillRect(at(i) - r, y - h, 2 * r, h)
      const on = lit(i)
      if (on > 0) { const g = c.createLinearGradient(0, y - 0.8 * h, 0, y); g.addColorStop(0, rgb(hue, 0)); g.addColorStop(1, rgb(tint(hue, WHITE, 0.3), 0.85 * on)); c.fillStyle = g; c.fillRect(at(i) - r, y - 0.8 * h, 2 * r, 0.8 * h) }
      k.line([[at(i) - r, y - h], [at(i) - r, y]], '#40525b', 1.2); k.line([[at(i) + r, y - h], [at(i) + r, y]], '#40525b', 1.2)
    }
    const g = c.createLinearGradient(0, y, 0, y + glass); g.addColorStop(0, '#d9eef6'); g.addColorStop(1, '#a9cfdf')
    c.fillStyle = g; c.fillRect(x, y, w, glass)
    return at
  }
  /** 중합효소가 붙은 작은 SMRTbell. (x, y)는 중합효소의 자리이고 분자는 위로 뻗는다. */
  function mini(x, y, size = 1, turn = 0, { loop = BELL.loop, top = BELL.top, low = BELL.low, body = 1 } = {}) {
    k.placed(x, y, size, () => {
      const w = 7, pts = (s, a, b) => [[s * w, a], [s * w, b]]
      k.ribbon(pts(-1, -10, -34), top, false, 3); k.ribbon(pts(1, -10, -34), low, false, 3)
      k.ribbon(Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i * Math.PI) / 12; return [w * Math.cos(a), -34 + w * Math.sin(a)] }), loop, false, 3)
      k.ribbon(Array.from({ length: 13 }, (_, i) => { const a = (i * Math.PI) / 12; return [w * Math.cos(a), -10 + w * Math.sin(a)] }), loop, false, 3)
      if (body) enzyme(0, 0, 0.14, body)
    }, turn)
  }

  const random = seeded(77), NOISE = Array.from({ length: 700 }, () => random() - 0.5)
  /**
   * 형광 기록. (x, y)는 바탕선의 왼쪽 끝이고 pulses = [[시작, 끝, 염기, 높이], …]는 x를 따라 잰 값(0~w)이다. now까지만 그린다.
   */
  function signal(x, y, w, h, pulses, now = w, { noise = 4, seed = 0, letters = true, axis = true, size = 15, fillTone = 0.15 } = {}) {
    const level = (u) => { let v = 0; for (const [a, b, , high = 1] of pulses) v = Math.max(v, high * clamp((u - a) / 2.5) * clamp((b - u) / 2.5)); return v }
    if (axis) k.line([[x, y], [x + w, y]], '#8fa3ab', 1.2)
    const yy = (u) => { const v = level(u), n = NOISE[(Math.floor(u / 1.6) + seed) % 700]; return y - 3 - h * v - noise * n * (v > 0.2 ? 1.1 : 0.9) }
    for (const [a, b, base] of pulses) {
      if (now <= a) continue
      const e = Math.min(b, now), pts = [[x + a, y]]
      for (let u = a; u <= e; u += 1.6) pts.push([x + u, yy(u)])
      pts.push([x + e, y]); k.trace(pts, true); k.fill(rgb(tint(HUE[base], WHITE, fillTone), 0.85))
      if (letters && now >= b && b - a > size * 0.8) k.text(base, x + (a + b) / 2, y - 14, size, '#1d2b2d', 'center', 700)
    }
    const pts = []; for (let u = 0; u <= Math.min(now, w); u += 1.6) pts.push([x + u, yy(u)])
    if (pts.length > 1) k.line(pts, '#33484f', 1.3)
    return yy
  }

  /** 당. 위쪽 꼭짓점에 염기가 붙는다. */
  const sugar = (x, y, r, hue = [226, 232, 236], word = '') => {
    k.trace(Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * TAU) / 5; return [x + r * Math.cos(a), y + r * Math.sin(a)] }), true)
    k.fill(rgb(tint(hue, WHITE, 0.45))); k.stroke(rgb(tint(hue, INK, 0.5)), 1.6); if (word) k.text(word, x, y + 1, Math.max(11, r * 0.62))
  }
  /** 원자나 인산. 글자를 안에 적는다. */
  const atom = (word, x, y, r, hue, color = '#1d2b2d') => {
    k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 0, x, y, r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.7))); g.addColorStop(1, rgb(tint(hue, WHITE, 0.12)))
    k.fill(g); k.stroke(rgb(tint(hue, INK, 0.5)), 1.5); if (word) k.text(word, x, y + 0.5, Math.max(11, r * 1.12), color, 'center', 700)
  }
  /** 구불구불한 연결 고리 */
  const linker = (x0, y0, x1, y1, hue = [130, 90, 170], w = 2) => {
    const n = 30, a = Math.atan2(y1 - y0, x1 - x0); c.beginPath()
    for (let i = 0; i <= n; i++) { const q = i / n, o = 4 * Math.sin(q * 19) * Math.sin(q * Math.PI); c[i ? 'lineTo' : 'moveTo'](mix(x0, x1, q) - o * Math.sin(a), mix(y0, y1, q) + o * Math.cos(a)) }
    k.stroke(rgb(hue), w)
  }
  return { ...k, BELL, along, enzyme, bell, track, tagged, join, zmw, wells, mini, tail, signal, sugar, atom, linker }
}
