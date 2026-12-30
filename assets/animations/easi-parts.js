/*
 * EASI-FISH 3D 공간전사체(ch49)와 snRNA-seq 대 scRNA-seq(ch17) 공용 입체 부품 (v1).
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 저채도 파스텔+INK 58% 균일 윤곽선,
 * blob+fillLobe 좌상단 광원 3D 음영, back/middle/front 3층 깊이 분리, 3중 리본 RNA와 3D 슬랩/하이드로젤/대물렌즈/세포/핵,
 * 절제된 halo와 4px 외곽선 note) 및 전 뷰포트 최소 11 px 비축척 타이포그래피를 구현한다.
 * 의존: player.js (motion 제공, view.font = Pretendard 그대로 사용).
 */
window.easiParts = (c, t, view) => {
  const { clamp, mix, phase } = motion
  const clampR = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  const TAU = 2 * Math.PI
  const MINUS = '\u2212'
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]
  const DARK_TXT = [223, 234, 236]
  const FONT = view.font

  // 인쇄 CVD 6색과 1:1 대응하는 저채도 파스텔 RGB 매핑 (design.md §4.1)
  const COL = {
    exp: [110, 152, 208],       // EASI_EXP (#004C97)
    expDeep: [54, 102, 168],
    d3: [96, 178, 156],         // EASI_3D (#008A68)
    d3Deep: [40, 128, 106],
    opt: [228, 134, 96],        // EASI_OPT (#D55E00)
    optDeep: [186, 78, 38],
    warn: [182, 140, 198],      // EASI_WARN (#B8659E)
    warnDeep: [132, 74, 150],
    probe: [238, 194, 84],      // EASI_PROBE (#E0AE00)
    probeText: [116, 96, 48],   // #746030 (#F1F5F7 바탕 WCAG 대비 >= 5.5:1)
    mark: [255, 206, 76],
    grey: [198, 208, 212],      // EASI_NEUTRAL (#D0D0D0)
    greyDeep: [96, 110, 118],
    steel: [176, 192, 204],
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
    c.fillRect(0, 0, 820, 980)
  }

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

  function fillLobe(path, hue, gx, gy, r, lw = 1.4, darkEdge = false, fillAlpha = 1) {
    c.save()
    c.globalAlpha *= clamp(fillAlpha)
    const g = c.createRadialGradient(gx - 0.32 * r, gy - 0.42 * r, r * 0.06, gx, gy, r)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.60)))
    g.addColorStop(0.54, rgb(tint(hue, WHITE, 0.14)))
    g.addColorStop(1, rgb(tint(hue, INK, 0.15)))
    c.fillStyle = g
    c.fill(path)
    c.strokeStyle = darkEdge ? rgb(tint(hue, WHITE, 0.42)) : edge(hue, 0.58)
    c.lineWidth = lw
    c.lineJoin = 'round'
    c.stroke(path)
    c.restore()
  }

  function halo(x, y, r, hue, opacity) {
    if (opacity <= 0.004 || r <= 0) return
    c.save()
    c.globalAlpha *= clamp(opacity)
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.84)))
    g.addColorStop(0.24, rgb(tint(hue, WHITE, 0.34), 0.88))
    g.addColorStop(0.55, rgb(hue, 0.36))
    g.addColorStop(1, rgb(hue, 0))
    c.fillStyle = g
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.fill()
    c.restore()
  }

  function note(x, y, str, alpha = 1, { size = 12.5, weight = 600, align = 'center', color = null, dark = false, outline = true } = {}) {
    if (alpha <= 0.004 || !str) return
    const w = weight >= 500 ? 600 : 400
    const s = Math.max(11.2, size)
    const fillCol = color || (dark ? DARK_TXT : INK)
    c.save()
    c.globalAlpha *= clamp(alpha)
    c.font = `${w} ${s}px ${FONT}`
    c.textAlign = align
    c.textBaseline = 'middle'
    if (outline) {
      c.lineJoin = 'round'
      c.lineWidth = 4
      c.strokeStyle = dark ? 'rgba(16, 29, 35, 0.92)' : '#ffffffdc'
      c.strokeText(str, x, y + 0.5)
    }
    c.fillStyle = rgb(fillCol)
    c.fillText(str, x, y + 0.5)
    c.restore()
  }

  function badge(x, y, str, hue, { alpha = 1, size = 11.4, dark = false } = {}) {
    if (alpha <= 0.004 || !str) return
    const s = Math.max(11.2, size)
    c.save()
    c.globalAlpha *= clamp(alpha)
    c.font = `600 ${s}px ${FONT}`
    const tw = c.measureText(str).width
    const bw = tw + 18
    const bh = s + 10
    const bx = x - bw / 2
    const by = y - bh / 2
    c.fillStyle = dark ? rgb(tint(hue, [16, 29, 35], 0.72)) : rgb(tint(hue, WHITE, 0.86))
    c.strokeStyle = dark ? rgb(tint(hue, WHITE, 0.35)) : edge(hue, 0.55)
    c.lineWidth = 1.15
    c.beginPath()
    c.roundRect(bx, by, bw, bh, bh / 2)
    c.fill()
    c.stroke()
    c.fillStyle = dark ? rgb(DARK_TXT) : rgb(tint(hue, INK, 0.65))
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(str, x, y + 0.5)
    c.restore()
  }

  function orb(x, y, r, hue, { alpha = 1, lw = 1.25, darkEdge = false } = {}) {
    if (alpha <= 0.004 || r <= 0) return
    c.save()
    c.globalAlpha *= clamp(alpha)
    const g = c.createRadialGradient(x - 0.32 * r, y - 0.38 * r, r * 0.08, x, y, r)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.72)))
    g.addColorStop(0.55, rgb(tint(hue, WHITE, 0.14)))
    g.addColorStop(1, rgb(tint(hue, INK, 0.18)))
    c.fillStyle = g
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.fill()
    c.strokeStyle = darkEdge ? rgb(tint(hue, WHITE, 0.45)) : edge(hue, 0.58)
    c.lineWidth = lw
    c.stroke()
    c.restore()
  }

  function ribbon(pts, hue, w = 4.2, { alpha = 1, back = false, dash = null, darkEdge = false } = {}) {
    if (alpha <= 0.004 || pts.length < 2) return
    const strokePts = (arr) => {
      c.beginPath()
      c.moveTo(arr[0][0], arr[0][1])
      for (let i = 1; i < arr.length; i++) c.lineTo(arr[i][0], arr[i][1])
      c.stroke()
    }
    c.save()
    c.globalAlpha *= clamp(alpha)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    if (dash) c.setLineDash(dash)
    c.strokeStyle = darkEdge ? rgb(tint(hue, WHITE, 0.38)) : edge(hue, 0.60)
    c.lineWidth = w * 1.48
    strokePts(pts)
    c.strokeStyle = rgb(back ? tint(hue, INK, 0.20) : hue)
    c.lineWidth = w
    strokePts(pts)
    if (!back && !dash) {
      c.strokeStyle = rgb(tint(hue, WHITE, 0.55), 0.74)
      c.lineWidth = Math.max(0.8, w * 0.26)
      strokePts(pts.map(([x, y]) => [x, y - 0.22 * w]))
    }
    c.restore()
  }

  function rnaWave(x0, x1, y, hue, { amp = 4.0, waves = 2.5, w = 3.8, alpha = 1, darkEdge = false } = {}) {
    const pts = []
    const steps = 26
    for (let i = 0; i <= steps; i++) {
      const f = i / steps
      pts.push([x0 + (x1 - x0) * f, y + Math.sin(f * waves * TAU) * amp])
    }
    ribbon(pts, hue, w, { alpha, darkEdge })
  }

  function bar(x, y, w, h, hue, { alpha = 1, ghost = false, horiz = false } = {}) {
    if (alpha <= 0.004 || h <= 0.5 || w <= 0.5) return
    const radii = horiz ? 4 : [4, 4, 0, 0]
    c.save()
    c.globalAlpha *= clamp(alpha)
    if (ghost) {
      c.setLineDash([4, 3])
      c.strokeStyle = rgb(tint(hue, INK, 0.35), 0.78)
      c.lineWidth = 1.3
      c.beginPath()
      c.roundRect(x, y, w, h, radii)
      c.stroke()
      c.restore()
      return
    }
    const g = horiz
      ? c.createLinearGradient(x, y, x + w, y)
      : c.createLinearGradient(x, y, x, y + h)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.34)))
    g.addColorStop(1, rgb(tint(hue, INK, 0.10)))
    c.fillStyle = g
    c.strokeStyle = edge(hue, 0.58)
    c.lineWidth = 1.25
    c.beginPath()
    c.roundRect(x, y, w, h, radii)
    c.fill()
    c.stroke()
    c.restore()
  }

  /** 3층 투명 3D 조직 슬랩: back (후면/윗면/우측면) -> middle 내용물 -> front (전면 유리 광택 테두리) */
  function slabBack(x, y, w, h, dx, dy, hue, { alpha = 1 } = {}) {
    shown(alpha, () => {
      // Back wall
      c.fillStyle = rgb(tint(hue, WHITE, 0.86), 0.85)
      c.fillRect(x + dx, y + dy, w, h)
      // Top face
      c.beginPath()
      c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.lineTo(x + w + dx, y + dy); c.lineTo(x + w, y); c.closePath()
      c.fillStyle = rgb(tint(hue, WHITE, 0.76), 0.90)
      c.fill()
      c.strokeStyle = edge(hue, 0.45); c.lineWidth = 1.05; c.stroke()
      // Right face
      c.beginPath()
      c.moveTo(x + w, y); c.lineTo(x + w + dx, y + dy); c.lineTo(x + w + dx, y + h + dy); c.lineTo(x + w, y + h); c.closePath()
      c.fillStyle = rgb(tint(hue, WHITE, 0.62), 0.88)
      c.fill()
      c.strokeStyle = edge(hue, 0.50); c.lineWidth = 1.05; c.stroke()
      // Dashed back interior edges
      c.save(); c.setLineDash([3, 3]); c.strokeStyle = edge(hue, 0.32); c.lineWidth = 0.85
      c.beginPath()
      c.moveTo(x + dx, y + dy); c.lineTo(x + dx, y + h + dy)
      c.lineTo(x + w + dx, y + h + dy)
      c.moveTo(x, y + h); c.lineTo(x + dx, y + h + dy)
      c.stroke(); c.restore()
    })
  }

  function slabFront(x, y, w, h, hue, { alpha = 1 } = {}) {
    shown(alpha, () => {
      const g = c.createLinearGradient(x, y, x, y + h)
      g.addColorStop(0, 'rgba(255,255,255,0.22)')
      g.addColorStop(0.5, rgb(tint(hue, WHITE, 0.70), 0.12))
      g.addColorStop(1, 'rgba(255,255,255,0.06)')
      c.fillStyle = g
      c.fillRect(x, y, w, h)
      c.strokeStyle = edge(hue, 0.58)
      c.lineWidth = 1.4
      c.strokeRect(x, y, w, h)
      // Specular glass streak on top-left
      c.strokeStyle = 'rgba(255,255,255,0.82)'
      c.lineWidth = 2.0
      c.beginPath()
      c.moveTo(x + 8, y + 6); c.lineTo(x + Math.min(w * 0.42, 46), y + 6)
      c.stroke()
    })
  }

  /** 팽창 가능 폴리아크릴아마이드 하이드로젤 격자 */
  function hydrogelMesh(cx, cy, halfW, halfH, nx, ny, hue = COL.exp, { alpha = 1 } = {}) {
    shown(alpha, () => {
      const x0 = cx - halfW, x1 = cx + halfW, y0 = cy - halfH, y1 = cy + halfH
      c.strokeStyle = rgb(tint(hue, WHITE, 0.35), 0.65)
      c.lineWidth = 1.05
      for (let i = 0; i <= nx; i++) {
        const xx = x0 + (x1 - x0) * (i / nx)
        c.beginPath(); c.moveTo(xx, y0); c.lineTo(xx, y1); c.stroke()
      }
      for (let j = 0; j <= ny; j++) {
        const yy = y0 + (y1 - y0) * (j / ny)
        c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke()
      }
      for (let i = 0; i <= nx; i++) {
        for (let j = 0; j <= ny; j++) {
          const xx = x0 + (x1 - x0) * (i / nx)
          const yy = y0 + (y1 - y0) * (j / ny)
          orb(xx, yy, 2.2, hue, { lw: 0.7 })
        }
      }
    })
  }

  /** 3층 금속 수침 대물렌즈 (back 본체 -> middle 광선/표본 -> front 유리 하이라이트 림) */
  function lensBack(cx, cy, sc = 1, { alpha = 1 } = {}) {
    shown(alpha, () => {
      c.save(); c.translate(cx, cy); c.scale(sc, sc)
      const g = c.createLinearGradient(-22, 0, 22, 0)
      g.addColorStop(0, '#9eb0be'); g.addColorStop(0.35, '#eef3f7'); g.addColorStop(0.75, '#b6c6d2'); g.addColorStop(1, '#798c9b')
      c.fillStyle = g; c.strokeStyle = edge(COL.steel, 0.62); c.lineWidth = 1.35 / Math.max(sc, 0.55)
      c.beginPath(); c.roundRect(-22, -32, 44, 18, 3); c.fill(); c.stroke()
      c.beginPath(); c.moveTo(-22, -14); c.lineTo(22, -14); c.lineTo(12, 0); c.lineTo(-12, 0); c.closePath()
      c.fill(); c.stroke()
      c.restore()
    })
  }

  function lensFront(cx, cy, sc = 1, { alpha = 1 } = {}) {
    shown(alpha, () => {
      c.save(); c.translate(cx, cy); c.scale(sc, sc)
      const g = c.createLinearGradient(-11, 0, 11, 0)
      g.addColorStop(0, rgb(tint(COL.exp, WHITE, 0.25))); g.addColorStop(0.45, '#ffffff'); g.addColorStop(1, rgb(COL.exp))
      c.fillStyle = g; c.strokeStyle = edge(COL.exp, 0.60); c.lineWidth = 1.15 / Math.max(sc, 0.55)
      c.beginPath(); c.roundRect(-11, 0, 22, 4.5, 2); c.fill(); c.stroke()
      c.restore()
    })
  }

  /** 유기적 3D 세포체 (3층 분리: cellBack -> middle 소기관/RNA -> cellFront 막 광택) */
  function cellPoints(cx, cy, rx, ry, seed = 0) {
    const pts = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU
      const jitter = 1 + 0.08 * Math.sin(a * 3 + seed)
      pts.push([cx + Math.cos(a) * rx * jitter, cy + Math.sin(a) * ry * jitter])
    }
    return pts
  }

  function cellBack(cx, cy, rx, ry, hue, { alpha = 1, seed = 0, ghost = false } = {}) {
    shown(alpha, () => {
      const p = blobPath(cellPoints(cx, cy, rx, ry, seed))
      if (ghost) {
        c.save(); c.setLineDash([4.5, 3.5])
        c.strokeStyle = edge(hue, 0.55); c.lineWidth = 1.45; c.stroke(p)
        c.restore()
        return
      }
      fillLobe(p, tint(hue, WHITE, 0.34), cx, cy, Math.max(rx, ry) * 1.12, 1.45)
    })
  }

  function cellFront(cx, cy, rx, ry, hue, { alpha = 1 } = {}) {
    shown(alpha, () => {
      c.strokeStyle = 'rgba(255,255,255,0.78)'
      c.lineWidth = 2.1
      c.beginPath()
      c.arc(cx - rx * 0.10, cy - ry * 0.10, Math.min(rx, ry) * 0.68, -Math.PI * 0.84, -Math.PI * 0.48)
      c.stroke()
    })
  }

  /** HCR v3.0 분지 헤어핀 증폭 */
  function hcrBranch(x, y, angDeg, hue, prog = 1, { scale = 1 } = {}) {
    if (prog <= 0.02) return
    const rad = (angDeg * Math.PI) / 180
    const dx = Math.cos(rad), dy = Math.sin(rad)
    const px = -dy, py = dx
    const count = 3
    for (let k = 0; k < count; k++) {
      const kp = clamp((prog * count) - k)
      if (kp <= 0.01) continue
      const bx = x + k * 9.5 * scale * dx
      const by = y + k * 9.5 * scale * dy
      const ex = bx + 8.5 * scale * kp * dx
      const ey = by + 8.5 * scale * kp * dy
      c.strokeStyle = edge(hue, 0.65); c.lineWidth = 1.5; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke()
      const side = k % 2 === 0 ? 1 : -1
      const fx = ex + side * 6.5 * scale * kp * px
      const fy = ey + side * 6.5 * scale * kp * py
      c.strokeStyle = edge(hue, 0.55); c.lineWidth = 1.1; c.beginPath(); c.moveTo(ex, ey); c.lineTo(fx, fy); c.stroke()
      halo(fx, fy, 9 * scale * kp, hue, 0.55 * kp)
      orb(fx, fy, 3.6 * scale * kp, hue, { lw: 0.9 })
    }
  }

  return {
    COL, WHITE, INK, DARK_TXT, FONT, MINUS, TAU,
    clamp, clampR, mix, phase, rgb, tint, edge, shown,
    ground, card, blobPath, fillLobe, halo, note, badge, orb,
    ribbon, rnaWave, bar, slabBack, slabFront, hydrogelMesh,
    lensBack, lensFront, cellBack, cellFront, hcrBranch,
  }
}
