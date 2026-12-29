/*
 * DNA 메틸화 장(N1) 개념 애니메이션 공용 입체 벡터 부품.
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 다크 계기 카드,
 * 저채도 파스텔+INK 55~62% 균일 윤곽선, blob+fillLobe 3D 명암, back/middle/front 3층 깊이,
 * 3중 리본 DNA, halo와 note)를 구현한다.
 * 의존: player.js (motion 제공). 이 파일이 methParts와 methCaption을 제공한다.
 */
window.methParts = (c, t, view) => {
  const { clamp, mix, phase } = motion
  const TAU = 2 * Math.PI
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]

  // ANIMATION-RULES.md §2 표준 색감 + DNA 메틸화 의미 토큰
  const COL = {
    dna1: [76, 102, 134],      // 원래 윗가닥 (OT)
    dna2: [132, 156, 182],     // 원래 아랫가닥 (OB)
    m5c: [148, 112, 186],      // 5mC (라벤더 플럼)
    m5hmc: [46, 138, 120],     // 5hmC / EM-seq / TET2+T4-BGT (청록)
    conv: [217, 95, 67],       // 탈아미노화 U/T / WGBS / 빨강 형광 (코랄 테라코타)
    gold: [242, 186, 56],      // APOBEC3A / 5caC / 활성 강조 (웜 골드)
    bead: [198, 214, 228],     // 실리카 비드
    neutral: [226, 232, 238],  // Infinium 중립 염기 타일 (형광색과 분리)
    grnGlow: [92, 224, 184],   // 초록 형광 광채 (ddGTP)
    redGlow: [255, 136, 110],  // 빨강 형광 광채 (ddATP)
  }
  const BASE_HUE = {
    A: [58, 142, 128],
    C: [92, 126, 178],
    G: [214, 150, 20],
    T: [214, 106, 84],
    U: [214, 106, 84],
  }

  const rgb = (col, a = 1) => `rgba(${Math.round(col[0])},${Math.round(col[1])},${Math.round(col[2])},${a})`
  const tint = (col, dst, k) => col.map((v, i) => v + (dst[i] - v) * k)
  const edge = (col, k = 0.58) => rgb(tint(col, INK, k))

  const shown = (alpha, fn) => {
    if (alpha <= 0.004) return
    c.save()
    c.globalAlpha *= clamp(alpha)
    fn()
    c.restore()
  }

  const ground = () => {
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.fillStyle = '#e9eeee'
    c.fillRect(0, 0, 800, 900)
  }

  /** 원리 1: 라운드 카드 + 그림자 + 미세 수직 그라데이션 + clip + 1px 테두리 */
  function card([x, y, w, h], { dark = false, r = view.narrow ? 10 : 12 } = {}, fn) {
    c.save()
    c.shadowColor = 'rgba(36, 58, 57, 0.16)'
    c.shadowBlur = 10
    c.shadowOffsetY = 3
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = dark ? '#16272e' : '#ffffff'
    c.fill()
    c.restore()

    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.clip()
    c.translate(x, y)
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, dark ? '#1d333b' : '#ffffff')
    g.addColorStop(1, dark ? '#101d23' : '#f1f5f7')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    fn(w, h)
    c.restore()

    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.strokeStyle = dark ? '#2d4a54' : '#d4dfe1'
    c.lineWidth = 1
    c.stroke()
    c.restore()
  }

  /** 원리 3: 유기적 닫힌 3차 베지어 곡선(Catmull-Rom) */
  function blobPath(points) {
    const p = new Path2D()
    const n = points.length
    const at = (i) => points[(i + n) % n]
    p.moveTo(...points[0])
    for (let i = 0; i < n; i++) {
      const [a, b, q, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
      p.bezierCurveTo(
        b[0] + (q[0] - a[0]) / 6, b[1] + (q[1] - a[1]) / 6,
        q[0] - (d[0] - b[0]) / 6, q[1] - (d[1] - b[1]) / 6,
        q[0], q[1]
      )
    }
    p.closePath()
    return p
  }

  /** 원리 3: 좌상단 광원 3-stop 입체 로브 채움 + 조화로운 진한 윤곽선 */
  function fillLobe(path, hue, gx, gy, r, lw = 1.4) {
    const g = c.createRadialGradient(gx - 0.32 * r, gy - 0.42 * r, r * 0.06, gx, gy, r)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.6)))
    g.addColorStop(0.54, rgb(tint(hue, WHITE, 0.14)))
    g.addColorStop(1, rgb(tint(hue, INK, 0.16)))
    c.fillStyle = g
    c.fill(path)
    c.strokeStyle = edge(hue, 0.58)
    c.lineWidth = lw
    c.lineJoin = 'round'
    c.stroke(path)
  }

  /** 유기적 3D 입체 효소 로브 (layer: 'full' | 'back' | 'front') */
  function enzyme(x, y, rx, ry, hue, { seed = 1.2, layer = 'full', label = '', size = 12, alpha = 1, rot = 0, labelOffsetY = null } = {}) {
    shown(alpha, () => {
      c.save()
      c.translate(x, y)
      if (rot) c.rotate(rot)
      const pts = []
      const N = 12
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU
        const bump = 1 + 0.09 * Math.sin(3 * a + seed) + 0.05 * Math.cos(5 * a + seed * 1.9)
        pts.push([Math.cos(a) * rx * bump, Math.sin(a) * ry * bump])
      }
      if (layer === 'full' || layer === 'back') {
        const body = blobPath(pts)
        fillLobe(body, layer === 'back' ? tint(hue, INK, 0.12) : hue, 0, 0, Math.max(rx, ry) * 1.15, 1.4)
        if (layer === 'back') {
          c.save()
          c.clip(body)
          c.fillStyle = rgb(tint(hue, INK, 0.45), 0.25)
          c.fillRect(-rx * 1.2, -ry * 0.34, rx * 2.4, ry * 0.68)
          c.restore()
        }
      }
      if (layer === 'front') {
        // 앞쪽 집게 로브 (DNA 통과 후 위를 덮는 3층 깊이 분리)
        const clampPts = [
          [-rx * 0.68, ry * 0.22], [-rx * 0.32, ry * 0.06], [rx * 0.32, ry * 0.08],
          [rx * 0.68, ry * 0.28], [rx * 0.52, ry * 0.88], [0, ry * 0.98], [-rx * 0.54, ry * 0.86],
        ]
        fillLobe(blobPath(clampPts), tint(hue, WHITE, 0.1), 0, ry * 0.5, rx * 0.8, 1.35)
      }
      c.restore()
      if (label && layer !== 'back') {
        const ly = labelOffsetY !== null ? y + labelOffsetY : (layer === 'front' ? y + ry * 0.52 : y)
        note(label, x, ly, size, { color: INK, weight: 600 })
      }
    })
  }

  /** 원리 6: 절제된 4-stop 방사형 광채 */
  function halo(x, y, r, hue, opacity) {
    if (opacity <= 0.004) return
    shown(opacity, () => {
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.84)))
      g.addColorStop(0.24, rgb(tint(hue, WHITE, 0.34), 0.88))
      g.addColorStop(0.55, rgb(hue, 0.36))
      g.addColorStop(1, rgb(hue, 0))
      c.fillStyle = g
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fill()
    })
  }

  /** 원리 6: 흰색 둥근 외곽선 이름표 (400/600 굵기, >=11px 준수) */
  function note(str, x, y, size = 12.5, { color = INK, align = 'center', weight = 600, alpha = 1, dark = false } = {}) {
    if (alpha <= 0.004 || !str) return
    shown(alpha, () => {
      c.font = `${weight} ${Math.max(11, size)}px ${view.font}`
      c.textAlign = align
      c.textBaseline = 'middle'
      c.lineJoin = 'round'
      if (!dark) {
        c.lineWidth = 4
        c.strokeStyle = 'rgba(255,255,255,0.88)'
        c.strokeText(str, x, y + 0.5)
      }
      c.fillStyle = typeof color === 'string' ? color : rgb(color)
      c.fillText(str, x, y + 0.5)
    })
  }

  /** 원리 5: 3중 리본 DNA 한 가닥 (외곽선 + 본체 + 앞쪽 1/4 광택 하이라이트) */
  function ribbon3(pts, hue, { back = false, w = 5.6, alpha = 1 } = {}) {
    if (pts.length < 2 || alpha <= 0.004) return
    shown(alpha, () => {
      const trace = (dy = 0) => {
        c.beginPath()
        pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y + dy))
      }
      c.lineCap = 'round'
      c.lineJoin = 'round'
      trace(0)
      c.strokeStyle = edge(hue, 0.6)
      c.lineWidth = w * 1.48
      c.stroke()
      trace(0)
      c.strokeStyle = rgb(back ? tint(hue, INK, 0.22) : hue)
      c.lineWidth = w
      c.stroke()
      if (!back) {
        trace(-0.22 * w)
        c.strokeStyle = rgb(tint(hue, WHITE, 0.55), 0.74)
        c.lineWidth = Math.max(1.0, w * 0.26)
        c.stroke()
      }
    })
  }

  /** 3차원 꼬임 이중나선 (sep=0 꼬임 ~ sep=1 위아래 평행 분리) */
  function duplex(x0, x1, cy, { amp = 14, turn = 76, w = 5.2, hues = [COL.dna1, COL.dna2], sep = 0, shift = 0, rungs = true, alpha = 1 } = {}) {
    shown(alpha, () => {
      const step = 2.5
      const phi = (x) => ((x - x0 + shift) / turn) * TAU
      const strandPts = (sign, front) => {
        const segs = []
        let cur = []
        for (let x = x0; x <= x1 + 0.01; x += step) {
          const f = phi(x)
          const isFront = sep > 0.6 ? true : sign * Math.sin(f) >= 0
          const yTwist = cy + sign * amp * Math.cos(f)
          const ySplit = cy + sign * (amp * 1.35)
          const y = mix(yTwist, ySplit, sep)
          if (isFront === front) cur.push([x, y])
          else if (cur.length) { segs.push(cur); cur = [] }
        }
        if (cur.length) segs.push(cur)
        return segs
      }
      // 1) 뒤 가닥
      for (const [sign, idx] of [[-1, 0], [1, 1]]) {
        strandPts(sign, false).forEach((seg) => ribbon3(seg, hues[idx], { back: true, w }))
      }
      // 2) 투톤 염기쌍 가로대 (sep 커지면 점차 소실)
      if (rungs && sep < 0.85) {
        shown(1 - sep / 0.85, () => {
          for (let x = x0 + 6; x < x1 - 4; x += turn / 7) {
            const h = amp * Math.cos(phi(x))
            c.lineWidth = Math.max(1.4, w * 0.44)
            c.strokeStyle = rgb(tint(hues[0], WHITE, 0.35))
            c.beginPath(); c.moveTo(x, cy - h); c.lineTo(x, cy); c.stroke()
            c.strokeStyle = rgb(tint(hues[1], WHITE, 0.35))
            c.beginPath(); c.moveTo(x, cy); c.lineTo(x, cy + h); c.stroke()
          }
        })
      }
      // 3) 앞 가닥
      for (const [sign, idx] of [[-1, 0], [1, 1]]) {
        strandPts(sign, true).forEach((seg) => ribbon3(seg, hues[idx], { back: false, w }))
      }
    })
  }

  /** 수직 그라데이션 3D 염기 타일 (3D X축 뒤집기 전환 + 중립 모드 지원) */
  function baseTile(b, x, y, s = 22, { to = null, f = 0, neutral = false, alpha = 1, customHue = null } = {}) {
    if (alpha <= 0.004) return
    if (to && f > 0) {
      const q = Math.cos(Math.PI * clamp(f))
      c.save()
      c.translate(x, y)
      c.scale(Math.max(0.06, Math.abs(q)), 1)
      baseTile(q > 0 ? b : to, 0, 0, s, { neutral, alpha, customHue })
      c.restore()
      return
    }
    shown(alpha, () => {
      const hue = customHue || (neutral ? COL.neutral : (BASE_HUE[b] || COL.neutral))
      const r = s * 0.22
      c.beginPath()
      c.roundRect(x - s / 2, y - s / 2, s, s, r)
      const g = c.createLinearGradient(0, y - s / 2, 0, y + s / 2)
      g.addColorStop(0, rgb(tint(hue, WHITE, neutral ? 0.35 : 0.44)))
      g.addColorStop(1, rgb(tint(hue, WHITE, neutral ? 0.05 : 0.18)))
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, neutral ? 0.45 : 0.56)
      c.lineWidth = 1.35
      c.stroke()
      c.font = `600 ${Math.max(11, s * 0.58)}px ${view.font}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = rgb(INK)
      c.fillText(b, x, y + 0.5)
    })
  }

  /** 3D 입체 화학 변형 구슬/캡 (5mC 보라, 5hmC 청록, 5caC 골드, 5gmC 포도당 육각형 캡) */
  function modTag(x, y, kind, { r = 6.5, stem = 12, dir = -1, alpha = 1, drop = 0, label = '' } = {}) {
    shown(alpha, () => {
      const cy = y + dir * (stem + r + drop)
      const palette = {
        '5mC': COL.m5c,
        '5hmC': COL.m5hmc,
        '5caC': COL.gold,
        '5gmC': COL.m5hmc,
      }
      const hue = palette[kind] || COL.m5c
      c.strokeStyle = edge(hue, 0.55)
      c.lineWidth = 1.6
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x, cy - dir * r * 0.85)
      c.stroke()

      if (kind === '5gmC') {
        // 포도당 보호 육각형 캡 (Glc 11px 글자가 여유롭게 들어가도록 r*1.75 반지름)
        const hr = r * 1.78
        const hex = new Path2D()
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6
          const px = x + hr * Math.cos(a)
          const py = cy + hr * Math.sin(a)
          if (i === 0) hex.moveTo(px, py)
          else hex.lineTo(px, py)
        }
        hex.closePath()
        fillLobe(hex, hue, x, cy, hr * 1.12, 1.3)
        note(label || 'Glc', x, cy, 11, { color: WHITE, weight: 600, dark: true })
      } else {
        const circ = new Path2D()
        circ.arc(x, cy, r, 0, TAU)
        fillLobe(circ, hue, x, cy, r * 1.15, 1.3)
        if (label) {
          note(label, x, cy + dir * (r + 11), 11, { color: tint(hue, INK, 0.35), weight: 600 })
        }
      }
    })
  }

  /** 3D 입체 실리카 비드 (좌상단 광원 + 유리 광택) */
  function silicaBead(x, y, r, label = '') {
    const circ = new Path2D()
    circ.arc(x, y, r, 0, TAU)
    fillLobe(circ, COL.bead, x, y, r * 1.1, 1.45)
    // 유리 광택 초승달
    c.save()
    c.beginPath()
    c.arc(x - r * 0.32, y - r * 0.34, r * 0.24, 0, TAU)
    c.fillStyle = 'rgba(255,255,255,0.68)'
    c.fill()
    c.restore()
    if (label) note(label, x, y, Math.max(11, r * 0.48), { color: INK, weight: 600 })
  }

  /** Infinium 형광 별 + 방사형 광채 (channel: 'G' 초록 ddGTP | 'R' 빨강 ddATP) */
  function fluorBurst(x, y, channel, power = 1, r = 9.5) {
    const hue = channel === 'G' ? COL.m5hmc : COL.conv
    const glow = channel === 'G' ? COL.grnGlow : COL.redGlow
    halo(x, y, r * (2.1 + 1.8 * power), glow, 0.3 + 0.65 * power)
    c.save()
    c.beginPath()
    for (let i = 0; i < 16; i++) {
      const rr = i % 2 ? r * 0.54 : r
      const a = (i * TAU) / 16 + t * 0.35
      c[i ? 'lineTo' : 'moveTo'](x + rr * Math.cos(a), y + rr * Math.sin(a))
    }
    c.closePath()
    c.fillStyle = rgb(tint(glow, WHITE, 0.22 * power))
    c.fill()
    c.strokeStyle = edge(hue, 0.52)
    c.lineWidth = 1.1
    c.stroke()
    c.beginPath()
    c.arc(x, y, r * 0.28, 0, TAU)
    c.fillStyle = '#ffffff'
    c.fill()
    c.restore()
  }

  function arrow(x0, y0, x1, y1, { color = INK, w = 1.6, alpha = 1, head = 6.5 } = {}) {
    shown(alpha, () => {
      const ang = Math.atan2(y1 - y0, x1 - x0)
      c.strokeStyle = typeof color === 'string' ? color : rgb(color)
      c.fillStyle = c.strokeStyle
      c.lineWidth = w
      c.beginPath()
      c.moveTo(x0, y0)
      c.lineTo(x1 - Math.cos(ang) * head * 0.6, y1 - Math.sin(ang) * head * 0.6)
      c.stroke()
      c.beginPath()
      c.moveTo(x1, y1)
      c.lineTo(x1 - head * Math.cos(ang - 0.48), y1 - head * Math.sin(ang - 0.48))
      c.lineTo(x1 - head * Math.cos(ang + 0.48), y1 - head * Math.sin(ang + 0.48))
      c.closePath()
      c.fill()
    })
  }

  return {
    WHITE, INK, COL, BASE_HUE, rgb, tint, edge, shown, ground, card,
    blobPath, fillLobe, enzyme, halo, note, ribbon3, duplex, baseTile,
    modTag, silicaBead, fluorBurst, arrow, phase, clamp, mix,
  }
}

window.methCaption = (cues) => (t, { L }) => {
  const [, ko, en] = cues.filter(([from]) => from <= t).pop()
  return L(ko, en)
}
