/*
 * 1장의 부품(ch01-parts.js)에 여러 장이 함께 쓰는 부품을 더한다.
 * 장면은 paint 안에서 const k = ngsParts(pen, time, view)를 부른다.
 */
window.ngsParts = (c, t, view) => {
  const { clamp, mix, phase } = motion
  const k = ch01Parts(c, t, view), { PART, PAIR, PITCH, HALF, HUE, WHITE, INK, rgb, tint } = k

  /**
   * 작은 크기로 그린 염기쌍. 새 가닥은 아래에서 오른쪽으로 자란다. dx가 -1이면 왼쪽으로, dy가 -1이면 위 가닥이 자란다.
   * x는 첫 염기가 시작하는 끝, y는 염기쌍의 가운데, read는 새 가닥에 붙는 순서로 적은 염기, grown은 붙은 염기의 수다.
   */
  function pairs(x, y, size, read, { grown = read.length, left = 60, upper = PART.navy, lower = PART.plum, faint = 0.3, letters = Math.max(11.5, 19 * size), over = 14, dx = 1, dy = 1 } = {}) {
    const seq = [...read], at = (i) => PITCH * (i + 0.5), full = Math.floor(grown + 1e-6)
    c.save(); c.translate(x, y); c.scale(size * dx, size * dy)
    k.untwisting({
      left: -left / size, start: 0, cy: 0, top: PITCH * seq.length + over, bottom: PITCH * full, rung: 12, w: 7, upper, lower,
      between: () => seq.forEach((b, i) => { k.base(PAIR[b], at(i), 0, true, { faint, letter: false }); if (i < full) k.base(b, at(i), 0, false, { letter: false }) }),
    })
    c.restore()
    seq.forEach((b, i) => {
      const X = x + dx * size * at(i), d = size * 23 * dy
      k.text(PAIR[b], X, y - d, letters, '#1d2b2dcc', 'center', 700)
      if (i < full) k.text(b, X, y + d, letters, '#1d2b2d', 'center', 700)
    })
    return (i) => x + dx * size * at(i)
  }
  /** 뉴클레오타이드 하나가 들어와 붙고 빛난 뒤 형광체를 잃는다. f는 0에서 1까지의 진행이다. */
  function arrive(b, x, y, size, f, { from = [70, 34], bright = 1, dx = 1, dy = 1, letters = Math.max(11.5, 19 * size) } = {}) {
    if (f <= 0 || f >= 1) return
    const q = phase(f, 0, 0.3), X = x + mix(from[0], 0, q) * dx, Y = y + mix(from[1], 0, q) * dy
    k.shown(q * 4, () => {
      c.save(); c.translate(X, Y); c.scale(size * dx, size * dy)
      if (f < 0.3) {
        k.line([[-13, HALF], [15, HALF]], '#6e3458', 8.4); k.line([[-12, HALF], [14, HALF]], rgb(PART.plum), 6)
        k.base(b, 0, 0, false, { letter: false })
        for (const i of [2, 1, 0]) k.phosphate(-20 - 9 * i, HALF, 4.8)
        k.blocker(22, HALF)
      } else k.shown(1 - phase(f, 0.86, 1), () => k.blocker(22, HALF))
      k.dye(3, 34, b, bright * phase(f, 0.34, 0.45) * (1 - phase(f, 0.72, 0.9)), 1 - phase(f, 0.86, 1))
      c.restore()
      if (f < 0.3) k.text(b, X, Y + size * 23 * dy, letters, '#1d2b2d', 'center', 700)
    })
  }
  /** 알약 모양 이름표 */
  function pill(words, x, y, hue, { w = 0, h = 20, size = 13, color = rgb(INK) } = {}) {
    k.text(words, -999, 0, size, color, 'center', 700)
    const wide = w || c.measureText(words).width + 16
    k.round(x - wide / 2, y - h / 2, wide, h, 5); k.fill(rgb(tint(hue, WHITE, 0.5))); k.text(words, x, y, size, color, 'center', 700)
    return wide
  }
  /** 노란 테. 지금 읽거나 계산하는 부분에만 쓴다. */
  const mark = (x, y, w, h, on = 1, r = 8) => k.shown(on, () => { k.round(x, y, w, h, r); k.stroke('#ffcd48', 3.2) })
  /** 둥근 모서리의 상자를 color 테두리로 두른다 */
  const frame = (x, y, w, h, color, on = 1, r = 8, thick = 2.2) => k.shown(on, () => { k.round(x, y, w, h, r); k.stroke(color, thick) })
  const arrow = (x0, y0, x1, y1, color = '#4b6164', w = 2) => {
    const a = Math.atan2(y1 - y0, x1 - x0), h = 4 + 2 * w
    k.line([[x0, y0], [x1, y1]], color, w)
    k.line([[x1 - h * Math.cos(a - 0.5), y1 - h * Math.sin(a - 0.5)], [x1, y1], [x1 - h * Math.cos(a + 0.5), y1 - h * Math.sin(a + 0.5)]], color, w)
  }
  /** 가위. (x, y)는 날이 만나는 끝이고 open은 0에서 1까지 벌어진 정도다. 손잡이는 위에 있다. */
  function scissors(x, y, size, open, turn = 0) {
    k.placed(x, y, size, () => {
      for (const s of [-1, 1]) {
        c.save(); c.translate(0, -34); c.rotate(s * mix(0.05, 0.42, open))
        k.trace([[-3, -12], [3.6, -10], [2.4, 24], [0, 36], [-2.4, 24]], true); k.fill(s < 0 ? '#aebcc3' : '#d3dde1'); k.stroke('#40585b', 1.3)
        k.line([[0, -10], [-s * 2, -26]], '#40585b', 6); k.line([[0, -10], [-s * 2, -26]], '#cc6a4e', 3.6)
        c.beginPath(); c.ellipse(-s * 5, -38, 8, 12, s * 0.2, 0, 2 * Math.PI); k.stroke('#7a3324', 6.4); k.stroke('#d98468', 4)
        c.restore()
      }
      k.disc(0, -34, 2.6); k.fill('#40585b')
    }, turn)
  }
  /** 염기를 끼운 한 가닥. y는 염기의 가운데다. '-'는 빈칸이고 at(i)로 염기마다 자리를 옮길 수 있다. hue가 null이면 골격을 그리지 않는다. */
  function oligo(seq, x, y, dx, { hue = PART.read1, size = dx / PITCH * 0.98, tall = size, faint = 0.12, letters = Math.max(12, 19 * size), cap = 6, at = (i) => x + dx * (i + 0.5), up = false, dim } = {}) {
    const s = up ? -1 : 1, n = [...seq].length, h = 17 * tall + 6, yb = y + s * (h - 1)
    if (n && hue) k.ribbon([[at(0) - dx / 2 - cap, yb], [at(n - 1) + dx / 2 + cap, yb]], hue, false, Math.max(4, 6.5 * size))
    ;[...seq].forEach((b, i) => {
      const X = at(i)
      if (b === '-') { c.save(); c.setLineDash([3, 3]); k.round(X - dx / 2 + 2, y - h * 0.72, dx - 4, h * 1.5, 3); k.fill('#ffffffcc'); k.stroke('#a32d30', 1.6); c.restore(); return }
      c.save(); if (dim) c.globalAlpha *= dim(i); c.translate(X, yb - s * (HALF * tall - 2)); c.scale(size, tall); k.base(b, 0, 0, up, { letter: false, faint }); c.restore()
      c.save(); if (dim) c.globalAlpha *= dim(i); k.text(b, X, y, letters, '#1d2b2d', 'center', 700); c.restore()
    })
    return at
  }
  /** oligo의 염기 n개를 두르는 노란 테. x는 첫 염기의 가운데, y와 tall은 oligo에 준 값이다. */
  const ring = (x, y, dx, tall, n = 1, on = 1) => mark(x - dx / 2 - 1, y - 33 * tall - 1, dx * n + 2, 50 * tall + 13, on, 6)
  /** 위아래로 짝지은 두 글자를 잇는 선. 맞으면 초록 선, 다르면 붉은 가위표를 단다. */
  const link = (x, y0, y1, ok, on = 1, w = 3) => k.shown(on, () => {
    k.line([[x, y0], [x, y1]], ok ? '#2d8f78' : '#c2453a', w)
    if (ok) return
    const m = (y0 + y1) / 2; k.disc(x, m, 8.5); k.fill('#fff'); k.stroke('#c2453a', 1.8)
    for (const s of [-1, 1]) k.line([[x - 4 * s, m - 4], [x + 4 * s, m + 4]], '#c2453a', 2.2)
  })
  /** 점선으로 두른 빈칸 */
  const slot = (x, y, dx, tall, word = '-') => { const h = 17 * tall + 6; c.save(); c.setLineDash([4, 3]); k.round(x - dx / 2 + 3, y - h * 0.86, dx - 6, h * 1.68, 4); k.fill('#fff3c9'); k.stroke('#c99a1c', 2); c.restore(); if (word) k.text(word, x, y, Math.max(13, 18 * tall), '#7a5a00', 'center', 700) }
  return { ...k, ring, link, slot, oligo, pairs, arrive, pill, mark, frame, arrow, scissors }
}
