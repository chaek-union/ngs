/*
 * 1장 애니메이션이 함께 쓰는 벡터 부품: DNA 가닥, 염기, 뉴클레오타이드, 중합효소, 플로셀, 대물렌즈, 사진, 튜브.
 * 장면은 paint 안에서 const k = ch01Parts(pen, time, view)를 부르고 k.base(...)처럼 쓴다.
 * 크기는 염기 간격 46, 골격에서 염기쌍 가운데까지 46을 기준으로 하고 장면이 scale로 줄인다.
 */
(() => {
  const { clamp, mix, seeded } = motion
  const TAU = 2 * Math.PI, PITCH = 46, HALF = 46
  const HUE = { A: [58, 142, 128], C: [92, 126, 178], G: [214, 150, 20], T: [214, 106, 84] }
  const GLOW = { A: [84, 226, 184], C: [120, 170, 255], G: [255, 206, 92], T: [255, 134, 112] }
  const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' }
  const WHITE = [255, 255, 255], INK = [38, 56, 58]
  // 구간의 색은 그림 1-2, 1-3, 1-9와 같다. 끝에 c가 붙은 이름은 상보적인 서열이다.
  const PART = {
    navy: [70, 96, 134], plum: [172, 98, 142], red: [204, 62, 62], amber: [240, 170, 62],
    P5: [104, 172, 196], P5c: [168, 212, 224], P7: [192, 128, 168], P7c: [224, 188, 210],
    site1: [172, 190, 230], site2: [164, 204, 188], insert: [198, 156, 100], insertc: [228, 206, 168],
    i5: [232, 146, 70], i7: [246, 194, 72], read1: [110, 142, 210], read2: [96, 154, 128], gray: [168, 178, 190],
  }
  const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`
  const tint = (c, d, k) => c.map((v, i) => v + (d[i] - v) * k)

  /** 점들을 지나는 매끄러운 닫힌 곡선 */
  function blob(points) {
    const path = new Path2D(), n = points.length, at = (i) => points[(i + n) % n]
    path.moveTo(...points[0])
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
      path.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1])
    }
    path.closePath()
    return path
  }
  // 중합효소. 원점은 새 염기쌍이 생기는 곳이다. 손바닥은 DNA 뒤에, 엄지와 손가락은 앞에 있다.
  const PALM = blob([[-108, -30], [-92, -70], [-52, -92], [-8, -86], [36, -95], [74, -72], [88, -28], [80, 14], [86, 58], [58, 98], [8, 110], [-44, 116], [-90, 92], [-104, 44]])
  const GROOVE = blob([[-120, -58], [-70, -56], [-10, -60], [50, -57], [100, -50], [100, 0], [96, 50], [40, 60], [-20, 56], [-70, 62], [-120, 56], [-122, 0]])
  const THUMB = blob([[-101, 78], [-92, 50], [-68, 39], [-42, 46], [-25, 68], [-26, 96], [-50, 116], [-82, 111]])
  const FINGERS = blob([[24, 108], [32, 88], [46, 72], [50, 50], [64, 33], [84, 38], [94, 60], [90, 88], [70, 110], [44, 119]])

  // 클러스터의 가닥이 서 있는 곳. 가운데에서 바깥으로 번호를 매기고 뒤에서 앞으로 그린다.
  const random = seeded(11)
  const STRANDS = Array.from({ length: 27 }, (_, i) => {
    const r = Math.sqrt((i + 0.6) / 27), a = i * 2.39996
    return { order: i, x: r * Math.cos(a) * 64 + 3 * (random() - 0.5), y: r * Math.sin(a) * 19, lean: (random() - 0.5) * 5, wave: random() * TAU, tall: 0.94 + 0.12 * random() }
  }).sort((a, b) => a.y - b.y)
  const LAWN = Array.from({ length: 80 }, () => [random(), random(), 4 + 4 * random()])

  window.ch01Parts = (c, t, { font }) => {
    const shown = (opacity, fn) => {
      if (opacity <= 0.003) return
      c.save(); c.globalAlpha *= clamp(opacity); fn(); c.restore()
    }
    const placed = (x, y, size, fn, turn = 0) => { c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.scale(size, size); fn(); c.restore() }
    const fill = (color, path) => { c.fillStyle = color; path ? c.fill(path) : c.fill() }
    const stroke = (color, w, path) => { c.strokeStyle = color; c.lineWidth = w; path ? c.stroke(path) : c.stroke() }
    const trace = (points, close) => { c.beginPath(); points.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (close) c.closePath() }
    const line = (points, color, w) => { trace(points); stroke(color, w) }
    const dash = (points, color, w, gap = [4, 4]) => { c.save(); c.setLineDash(gap); line(points, color, w); c.restore() }
    const round = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r) }
    const disc = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU) }
    const text = (s, x, y, size = 13, color = rgb(INK), align = 'center', weight = 600) => {
      c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'
      c.fillStyle = color; c.fillText(s, x, y + 0.5)
    }
    /** 그림 위에 놓는 이름표. 둘레를 희게 비운다. */
    const note = (s, x, y, size = 13, color = rgb(INK), align = 'center', weight = 700) => {
      c.save(); c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'
      c.lineJoin = 'round'; c.strokeStyle = '#ffffffd0'; c.lineWidth = 4; c.strokeText(s, x, y + 0.5); c.restore()
      text(s, x, y, size, color, align, weight)
    }
    const halo = (x, y, r, hue, opacity) => shown(opacity, () => {
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.85))); g.addColorStop(0.18, rgb(tint(hue, WHITE, 0.35), 0.95))
      g.addColorStop(0.45, rgb(hue, 0.42)); g.addColorStop(1, rgb(hue, 0))
      disc(x, y, r); fill(g)
    })
    const card = (x, y, w, h, color = '#fff', r = 12) => {
      c.save(); c.shadowColor = '#243a3926'; c.shadowBlur = 9; c.shadowOffsetY = 3
      round(x, y, w, h, r); fill(color); c.restore()
    }
    /** 카드 안에서 그린다. 원점은 카드의 왼쪽 위다. */
    const panel = ([x, y, w, h], dark, fn) => {
      card(x, y, w, h, dark ? '#16272e' : '#fff')
      c.save(); round(x, y, w, h, 12); c.clip(); c.translate(x, y)
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, dark ? '#1d333b' : '#ffffff'); g.addColorStop(1, dark ? '#101d23' : '#f1f5f7')
      c.fillStyle = g; c.fillRect(0, 0, w, h); fn(w, h); c.restore()
    }
    const ground = () => { c.lineCap = c.lineJoin = 'round'; c.fillStyle = '#e9eeee'; c.fillRect(0, 0, 722, 900) }

    /** 염기 조각. up이면 위 가닥, 아니면 아래 가닥이다. (x, y)는 염기쌍의 가운데다. */
    function base(b, x, y, up, { letter = true, faint = 0 } = {}) {
      const w = PITCH / 2 - 1.6, top = -HALF + 3, s = up ? 1 : -1, hue = tint(HUE[b], WHITE, 0.3 + faint)
      c.save(); c.translate(x, y); c.scale(1, s)
      c.beginPath(); c.moveTo(-w, top); c.lineTo(w, top)
      if (b === 'T') { c.lineTo(w, -5); c.lineTo(0, 7); c.lineTo(-w, -5) }
      if (b === 'A') { c.lineTo(w, 4); c.lineTo(0, -8); c.lineTo(-w, 4) }
      if (b === 'G') { c.lineTo(w, 5); c.quadraticCurveTo(0, -17, -w, 5) }
      if (b === 'C') { c.lineTo(w, -6); c.quadraticCurveTo(0, 16, -w, -6) }
      c.closePath(); c.lineJoin = 'round'
      const g = c.createLinearGradient(0, top * s, 0, 6 * s)
      g.addColorStop(up ? 0 : 1, rgb(tint(hue, WHITE, up ? 0.18 : 0))); g.addColorStop(up ? 1 : 0, rgb(tint(hue, WHITE, up ? 0 : 0.18)))
      fill(g); stroke(rgb(tint(HUE[b], INK, 0.42)), 1.3)
      c.restore()
      if (letter) text(b, x, y - s * 23, 19, '#1d2b2d', 'center', 700)
    }
    /** 판독한 염기를 적는 네모 */
    const tile = (b, x, y, s = 30) => {
      round(x - s / 2, y - s / 2, s, s, s * 0.19); fill(rgb(tint(HUE[b], WHITE, 0.3))); stroke(rgb(tint(HUE[b], INK, 0.42)), 1.3)
      text(b, x, y, Math.max(11, s * 0.62), '#1d2b2d', 'center', 700)
    }
    const phosphate = (x, y, r = 4.6) => {
      disc(x, y, r)
      const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 0, x, y, r)
      g.addColorStop(0, rgb(tint(PART.amber, WHITE, 0.6))); g.addColorStop(1, rgb(PART.amber))
      fill(g); stroke('#8a5a12', 0.9)
    }
    const blocker = (x, y) => {
      round(x - 5, y - 13, 11, 26, 4)
      const g = c.createLinearGradient(x - 5, 0, x + 6, 0)
      g.addColorStop(0, rgb(tint(PART.red, WHITE, 0.32))); g.addColorStop(1, rgb(PART.red))
      fill(g); stroke('#7d1f22', 1.2)
    }
    /** 형광체 */
    const star = (x, y, b, power = 0, r = 10) => {
      halo(x, y, r * (2 + 2.4 * power), GLOW[b], 0.35 + 0.65 * power)
      c.beginPath()
      for (let i = 0; i < 16; i++) {
        const q = i % 2 ? 0.54 * r : r, a = (i * TAU) / 16 + 0.25 * t
        c[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a))
      }
      c.closePath(); fill(rgb(tint(GLOW[b], WHITE, 0.25 * power))); stroke(rgb(tint(HUE[b], INK, 0.45)), 0.12 * r)
      disc(x, y, 0.28 * r); fill('#fff')
    }
    /** 형광 표지. 염기에서 나온 연결기 끝에 달려 흔들린다. */
    const dye = (x, y, b, power, tail = 1) => {
      const sway = 2.2 * Math.sin(1.7 * t + x * 0.05), ex = x + 5 + sway, ey = y + 41
      c.beginPath()
      for (let i = 0; i <= 26; i++) {
        const q = 1 - (i / 26) * tail
        c[i ? 'lineTo' : 'moveTo'](mix(x, ex, q) + 3.4 * Math.sin(q * 14) * Math.sin(q * Math.PI), mix(y, ey, q))
      }
      stroke(rgb(tint(HUE[b], INK, 0.3)), 2)
      star(ex, ey, b, power)
    }
    /** 뉴클레오타이드. (x, y)는 염기쌍의 가운데에 올 점이다. */
    function nucleotide(b, x, y, size, power = 0) {
      placed(x, y, size, () => {
        line([[-13, HALF], [15, HALF]], '#6e3458', 8.4); line([[-12, HALF], [14, HALF]], rgb(PART.plum), 6)
        base(b, 0, 0, false)
        for (const i of [2, 1, 0]) phosphate(-20 - 9 * i, HALF, 4.8)
        blocker(22, HALF)
        dye(3, 34, b, power)
      })
    }

    /** 골격 한 줄 */
    function ribbon(points, hue, back = false, w = 6.4) {
      if (points.length < 2) return
      const tone = back ? tint(hue, INK, 0.28) : hue
      c.lineCap = c.lineJoin = 'round'
      line(points, rgb(tint(hue, INK, 0.62)), w * 1.4); line(points, rgb(tone), w)
      if (!back) line(points.map(([x, y]) => [x, y - 0.23 * w]), rgb(tint(hue, WHITE, 0.5), 0.75), 0.23 * w)
    }
    /** start의 왼쪽은 휘감긴 이중나선, 오른쪽은 펼친 염기쌍으로 잇는다. top과 bottom은 두 가닥이 끝나는 x다. */
    function twist(x, start, turn) {
      const s = start - x, L0 = 0.574 * turn
      return s <= 0 ? 0 : TAU * (s < L0 ? (s * s) / (2 * L0 * turn) : (s - L0 / 2) / turn)
    }
    function untwisting({ left = -8, start, cy, top, bottom, upper = PART.navy, lower = PART.plum, turn = 108, half = HALF, rung = 10.8, w = 6.4, between, lowerFrom = left }) {
      const strand = (sign, hue, from, to, front) => {
        let run = []
        for (let x = from; x <= to + 0.01; x += 1.5) {
          const f = twist(x, start, turn), here = sign * Math.sin(f) >= -1e-6
          if (here === front) run.push([x, cy + sign * half * Math.cos(f)])
          if (here !== front || x + 1.5 > to + 0.01) { ribbon(run, hue, !front, w); run = [] }
        }
      }
      strand(-1, upper, left, Math.min(start, top), false); strand(1, lower, lowerFrom, Math.min(start, bottom), false)
      for (let x = left + 4; x < start - 4; x += rung) {
        const f = twist(x, start, turn), h = half * Math.cos(f), side = 0.15 * Math.abs(Math.sin(f))
        line([[x, cy - h], [x, cy]], rgb(tint([150, 168, 194], WHITE, side)), rung / 2)
        if (x >= lowerFrom) line([[x, cy], [x, cy + h]], rgb(tint([216, 170, 196], WHITE, side)), rung / 2)
      }
      between?.()
      strand(-1, upper, left, top, true); strand(1, lower, lowerFrom, bottom, true)
    }
    /** 구간마다 색이 다른 작은 이중나선. parts = [[시작, 끝, 색, 짝의 색], ...] */
    function helix(parts, cy, { amp = 13, turn = 34, w = 4, shift = 0, upper = true, lower = true } = {}) {
      const from = parts[0][0], to = parts.at(-1)[1]
      const at = (x) => parts.find((p) => x <= p[1] + 1e-6) || parts.at(-1)
      const phi = (x) => (TAU * (x - from + shift)) / turn
      const pass = (front) => {
        for (const [sign, column, on] of [[-1, 2, upper], [1, 3, lower]]) {
          if (!on) continue
          let run = [], hue = null
          const flush = () => { ribbon(run, hue, !front, w); run = run.length ? [run.at(-1)] : [] }
          for (let x = from; x <= to + 0.01; x += 1) {
            const f = phi(x), here = sign * Math.sin(f) >= 0, next = at(x)[column]
            if (here === front) { if (hue && next !== hue) flush(); hue = next; run.push([x, cy + sign * amp * Math.cos(f)]) }
            else { flush(); run = [] }
          }
          flush()
        }
      }
      pass(false)
      if (upper && lower) for (let x = from + 2; x < to; x += turn / 7) {
        const h = amp * Math.cos(phi(x)), p = at(x)
        line([[x, cy - h], [x, cy]], rgb(tint(p[2], WHITE, 0.35)), w * 0.55); line([[x, cy], [x, cy + h]], rgb(tint(p[3], WHITE, 0.35)), w * 0.55)
      }
      pass(true)
    }
    /** 곡선을 따라가는 한 가닥. at(q)는 0에서 1까지의 위치, parts = [[시작, 끝, 색], ...] */
    function thread(at, parts, w = 7, from = 0, to = 1) {
      const cut = parts.map(([a, b, hue]) => [Math.max(a, from), Math.min(b, to), hue]).filter(([a, b]) => b > a)
      const path = (a, b) => Array.from({ length: 25 }, (_, i) => at(mix(a, b, i / 24)))
      c.lineCap = 'round'; c.lineJoin = 'round'
      cut.forEach(([a, b, hue]) => line(path(a, b), rgb(tint(hue, INK, 0.6)), w * 1.36))
      cut.forEach(([a, b, hue], i) => {
        c.lineCap = i ? 'butt' : 'round'; line(path(a, b), rgb(hue), w)
        if (i === cut.length - 1) { c.lineCap = 'round'; line(path(mix(a, b, 0.9), b), rgb(hue), w) }
        c.lineCap = 'butt'; line(path(a, b).map(([x, y]) => [x - 0.2 * w, y]), rgb(tint(hue, WHITE, 0.5), 0.7), 0.2 * w)
      })
      c.lineCap = 'round'
    }
    /** 두 곡선 사이의 염기쌍 */
    function rungs(one, two, from, to, n = 34) {
      for (let i = 0; i <= n; i++) {
        const q = i / n
        if (q >= from && q <= to) line([one(q), two(q)], '#8c97a6', 1.7)
      }
    }

    /** 읽어 나가는 쪽을 가리키는 화살촉. d는 오른쪽 1, 왼쪽 -1이다. */
    function head(x, y, d, hue, h = 9) {
      c.save(); c.lineJoin = 'round'
      c.beginPath(); c.moveTo(x - 9 * d, y - h); c.lineTo(x + 4 * d, y); c.lineTo(x - 9 * d, y + h); c.closePath()
      fill(rgb(tint(hue, WHITE, 0.12))); stroke(rgb(tint(hue, INK, 0.45)), 1.4); c.restore()
    }

    /** 플로셀에 고정된 가닥이 휘어 다리가 되는 모양. bend는 0(곧음)에서 1(다리)까지다. */
    function bridge(x0, floor, long, d, bend) {
      const K = Math.PI * bend, x1 = x0 + (2 * long) / Math.PI - d
      const arc = (x, side, len) => (q) => (K < 0.02 ? [x + side * 1.5 * Math.sin(1.1 * t + x) * q * q, floor - len * q] : [x + side * (len / K) * (1 - Math.cos(K * q)), floor - (len / K) * Math.sin(K * q)])
      const beside = (at, side) => (q) => { const [x, y] = at(q); return [x + side * d * Math.cos(K * q), y + d * Math.sin(K * q)] }
      const one = arc(x0, 1, long), two = arc(x1, -1, long - d * Math.PI * bend)
      return { x1, one, two, besideOne: beside(one, 1), besideTwo: beside(two, -1) }
    }

    function polymerase(x, y, opacity, close, layer, { size = 1, turn = 0, name = '' } = {}) {
      const lobe = (path, hue, gx, gy, r) => {
        const g = c.createRadialGradient(gx - 0.35 * r, gy - 0.45 * r, r * 0.05, gx, gy, r)
        g.addColorStop(0, rgb(tint(hue, WHITE, 0.62))); g.addColorStop(0.55, rgb(tint(hue, WHITE, 0.16))); g.addColorStop(1, rgb(tint(hue, INK, 0.14)))
        fill(g, path); stroke('#53648f', 1.6 / Math.max(size, 0.6), path)
      }
      shown(opacity, () => placed(x, y, size, () => {
        if (layer === 'back') {
          lobe(PALM, [168, 184, 222], -8, 6, 128)
          c.save(); c.clip(PALM); fill(rgb([112, 130, 178], 0.42), GROOVE); c.restore()
          if (name) text(name, -10, -75, 13 / size, '#33436b')
          return
        }
        lobe(THUMB, [146, 166, 214], -62, 78, 46)
        c.save(); c.translate(58, 112); c.rotate(mix(0.5, 0, close)); c.translate(-58, -112)
        lobe(FINGERS, [146, 166, 214], 64, 78, 48)
        c.restore()
      }, turn))
    }

    /** 플로셀 표면. mx, y는 클러스터의 가운데다. */
    function surface(mx, y, wide, light = 0, hue = GLOW.A) {
      const w = wide * 0.47, b = wide * 0.36, top = y - 26, low = y + 30, thick = 13
      trace([[mx - w, low], [mx + w, low], [mx + w, low + thick], [mx - w, low + thick]], true); fill('#4a6773')
      const g = c.createLinearGradient(0, top, 0, low)
      g.addColorStop(0, '#7f9eaa'); g.addColorStop(1, '#a9c3cc')
      trace([[mx - b, top], [mx + b, top], [mx + w, low], [mx - w, low]], true); fill(g)
      line([[mx - w, low], [mx + w, low]], '#d5e6eb', 1.2)
      for (const [u, v, h] of LAWN) {
        const yy = mix(top + 4, low - 4, v), x = mx + (2 * u - 1) * (mix(b, w, v) - 6)
        line([[x, yy], [x, yy - h]], '#5f808d', 1.1)
      }
      c.save(); c.translate(mx, y); c.scale(1, 0.32); halo(0, 0, w * 0.95, hue, 0.55 * light); c.restore()
    }
    /** 어두운 바탕에 선 가닥 하나. bend(q)는 높이 q에서의 [x, y]다. */
    function filament(x, y, h, s, hue, from = 0, to = 1, dx = 0) {
      const at = (q) => [x + dx + (s.lean + 2.2 * Math.sin(1.1 * t + s.wave)) * q * q, y - h * q]
      const path = Array.from({ length: 9 }, (_, j) => at(mix(from, to, j / 8)))
      c.lineCap = 'round'; line(path, '#0f1c22', 4); line(path, hue, 2.3)
      return at
    }
    /** 대물렌즈. (x, y)는 렌즈 끝이고 light와 hue는 받은 빛이다. */
    function objective(x, y, size, light = 0, hue = GLOW.A) {
      placed(x, y, size, () => {
        const metal = (w0, w1, y0, y1, a, b) => {
          const g = c.createLinearGradient(-w0, 0, w0, 0)
          g.addColorStop(0, a); g.addColorStop(0.32, b); g.addColorStop(0.5, '#ffffff'); g.addColorStop(0.62, b); g.addColorStop(1, a)
          trace([[-w0, y0], [w0, y0], [w1, y1], [-w1, y1]], true); fill(g); stroke('#22363e', 1.1)
        }
        metal(30, 30, -150, -58, '#75878f', '#c9d4d9'); metal(30, 30, -58, -50, '#1d3a5c', '#3f6796')
        metal(27, 27, -50, -26, '#75878f', '#c9d4d9'); metal(27, 17, -26, -6, '#6a7c84', '#bcc9cf')
        c.beginPath(); c.ellipse(0, -5, 16, 4.6, 0, 0, TAU); fill(rgb(tint([150, 200, 220], hue, light))); stroke('#22363e', 1.1)
      })
    }
    const beam = (x, y0, w0, y1, w1, hue, light) => shown(light, () => {
      const g = c.createLinearGradient(0, y0, 0, y1)
      g.addColorStop(0, rgb(hue, 0.5)); g.addColorStop(1, rgb(hue, 0.1))
      trace([[x - w0, y0], [x + w0, y0], [x + w1, y1], [x - w1, y1]], true); fill(g)
    })
    /** 검출기의 사진. spots = [[u, v, 반지름, 색, 세기], ...] */
    function photo(x, y, w, h, develop, spots, ring = 0) {
      round(x, y, w, h, 7); fill('#e3eaeb')
      shown(develop, () => {
        c.save(); round(x, y, w, h, 7); c.clip()
        c.fillStyle = '#14242b'; c.fillRect(x, y, w, h)
        for (const [u, v, r, hue, power] of spots) halo(x + u * w, y + v * h, r, hue, power)
        if (ring) { disc(x + w / 2, y + h / 2, ring); stroke('#ffffffd9', 1.4) }
        c.restore()
      })
    }
    /** 뚜껑이 열린 튜브. (x, y)는 입구의 가운데다. */
    function tube(x, y, size, liquid, level = 0.62) {
      placed(x, y, size, () => {
        const body = new Path2D('M-17 0 L-17 44 Q-15 62 -5 80 Q0 87 5 80 Q15 62 17 44 L17 0 Z')
        fill('#f4f9fbcc', body)
        c.save(); c.clip(body)
        const top = mix(86, 6, level), g = c.createLinearGradient(-17, 0, 17, 0)
        g.addColorStop(0, rgb(tint(liquid, INK, 0.12), 0.75)); g.addColorStop(0.45, rgb(tint(liquid, WHITE, 0.4), 0.75)); g.addColorStop(1, rgb(liquid, 0.75))
        c.fillStyle = g; c.fillRect(-20, top, 40, 90)
        c.beginPath(); c.ellipse(0, top, 17, 3, 0, 0, TAU); fill(rgb(tint(liquid, WHITE, 0.55), 0.9))
        c.restore()
        line([[-11, 8], [-11, 42]], '#ffffffb0', 3)
        stroke('#5d7580', 1.5, body)
        round(-21, -5, 42, 7, 3); fill('#dbe6ea'); stroke('#5d7580', 1.4)
        c.beginPath(); c.moveTo(21, -2); c.quadraticCurveTo(30, -4, 28, -14); stroke('#5d7580', 3)
        c.save(); c.translate(28, -14); c.rotate(-1.15); round(-2, -6, 34, 8, 3); fill('#dbe6ea'); stroke('#5d7580', 1.4); c.restore()
      })
    }
    /** 양쪽에 화살촉이 있는 길이 표시 */
    function span(x0, x1, y, label, { color = '#4b6164', size = 13, below = true } = {}) {
      line([[x0, y], [x1, y]], color, 1.3)
      for (const [x, d] of [[x0, 1], [x1, -1]]) { line([[x + 5 * d, y - 3.5], [x, y], [x + 5 * d, y + 3.5]], color, 1.3) }
      if (label) text(label, (x0 + x1) / 2, y + (below ? 14 : -13), size, rgb(INK), 'center', 700)
    }

    return { PITCH, HALF, HUE, GLOW, PAIR, PART, WHITE, INK, STRANDS, rgb, tint, shown, placed, fill, stroke, trace, line, dash, round, disc, text, note, halo, card, panel, ground,
      base, tile, phosphate, blocker, star, dye, nucleotide, ribbon, untwisting, helix, thread, rungs, head, bridge, polymerase, surface, filament, objective, beam, photo, tube, span }
  }

  /** 시각과 두 언어의 설명 목록에서 지금 문구를 고른다. */
  window.ch01Caption = (cues) => (t, { L }) => {
    const [, ko, en] = cues.filter(([from]) => from <= t).pop()
    return L(ko, en)
  }
})()
