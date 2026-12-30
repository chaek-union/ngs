/*
 * 18장 확장(scFTD-seq) 입체 개념 애니메이션 공용 부품 (v1).
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 저채도 파스텔+INK 58% 균일 윤곽선,
 * Catmull-Rom blob+좌상단 광원 3-stop fillLobe, back/middle/front 3층 깊이 분리,
 * 3중 리본 단일가닥 mRNA/cDNA, 절제된 4-stop halo와 4px 흰 외곽선 note) 준수.
 * 의존: player.js (motion 제공, view.font 그대로 사용, 굵기 400/600, 글자 >= 11.2 px).
 */
window.scftdParts = (c, t, view) => {
  const { clamp, mix, phase } = motion
  const clampR = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  const TAU = 2 * Math.PI
  const MINUS = '\u2212'
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]
  const FONT = view.font

  // ANIMATION-RULES.md §2 표준 파스텔 팔레트 (scFTD-seq CVD 역할 대응)
  const COL = {
    mint: [104, 186, 164],      // 세포 A / 비드 A / 웰 A mRNA (청록 민트)
    mintDeep: [46, 138, 120],
    blue: [118, 156, 212],      // 세포 B / 비드 B / 밀봉 덮개 / 3' cDNA
    blueDeep: [76, 114, 174],
    coral: [224, 124, 102],     // 확산 오염 경고 / doublet 충돌 / 역전사효소
    coralDeep: [176, 76, 58],
    plum: [174, 142, 206],      // 세포 바코드 구간
    plumDeep: [132, 96, 168],
    gold: [242, 186, 56],       // UMI 구간 / 기름 밀봉 / 활성 광채
    goldDeep: [158, 114, 24],
    sand: [228, 206, 162],      // oligo-dT / poly(A) 구간
    pdms: [210, 224, 230],      // PDMS 마이크로웰 벽체
    ice: [164, 212, 238],       // 냉동 얼음 결정
    grey: [182, 194, 200],      // 떨어져 나간 먼 5' 미포획 조각
    greyDeep: [96, 112, 118],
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
    c.fillRect(0, 0, 820, 720)
  }

  function card([x, y, w, h], { r = view.narrow ? 10 : 12 } = {}, fn) {
    c.save()
    c.shadowColor = 'rgba(36, 58, 57, 0.16)'
    c.shadowBlur = 10
    c.shadowOffsetY = 3
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = '#ffffff'
    c.fill()
    c.restore()

    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.clip()
    c.translate(x, y)
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(1, '#f1f5f7')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    fn(w, h)
    c.restore()

    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.strokeStyle = '#d4dfe1'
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

  function fillLobe(path, hue, gx, gy, r, lw = 1.4, sc = 1, fillAlpha = 1) {
    c.save()
    c.globalAlpha *= clamp(fillAlpha)
    const g = c.createRadialGradient(gx - 0.32 * r, gy - 0.42 * r, r * 0.06, gx, gy, r)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.60)))
    g.addColorStop(0.54, rgb(tint(hue, WHITE, 0.14)))
    g.addColorStop(1, rgb(tint(hue, INK, 0.15)))
    c.fillStyle = g
    c.fill(path)
    c.strokeStyle = edge(hue, 0.58)
    c.lineWidth = lw / Math.max(sc, 0.55)
    c.lineJoin = 'round'
    c.stroke(path)
    c.restore()
  }

  function halo(x, y, r, hue, opacity) {
    if (opacity <= 0.004 || r <= 0) return
    c.save()
    c.globalAlpha *= clamp(opacity)
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.82)))
    g.addColorStop(0.24, rgb(tint(hue, WHITE, 0.34), 0.88))
    g.addColorStop(0.55, rgb(hue, 0.36))
    g.addColorStop(1, rgb(hue, 0))
    c.fillStyle = g
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.fill()
    c.restore()
  }

  function note(x, y, str, alpha = 1, { size = 12.2, weight = 600, align = 'center', color = INK, outline = true } = {}) {
    if (alpha <= 0.004 || !str) return
    const w = weight >= 500 ? 600 : 400
    const s = Math.max(11.2, size)
    c.save()
    c.globalAlpha *= clamp(alpha)
    c.font = `${w} ${s}px ${FONT}`
    c.textAlign = align
    c.textBaseline = 'middle'
    if (outline) {
      c.lineJoin = 'round'
      c.lineWidth = 4
      c.strokeStyle = '#ffffffdc'
      c.strokeText(str, x, y + 0.5)
    }
    c.fillStyle = rgb(color)
    c.fillText(str, x, y + 0.5)
    c.restore()
  }

  function ribbon(pts, hue, w = 3.2, back = false, alpha = 1) {
    if (pts.length < 2 || alpha <= 0.004) return
    const trace = (dy = 0) => {
      c.beginPath()
      c.moveTo(pts[0][0], pts[0][1] + dy)
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] + dy)
    }
    c.save()
    c.globalAlpha *= clamp(alpha)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    // 1. Dark harmonious casing
    trace(0)
    c.strokeStyle = edge(hue, 0.60)
    c.lineWidth = w * 1.48
    c.stroke()
    // 2. Main ribbon body
    trace(0)
    c.strokeStyle = rgb(back ? tint(hue, INK, 0.20) : hue)
    c.lineWidth = w
    c.stroke()
    // 3. Front gloss highlight
    if (!back) {
      trace(-0.22 * w)
      c.strokeStyle = rgb(tint(hue, WHITE, 0.55), 0.74)
      c.lineWidth = Math.max(0.7, w * 0.26)
      c.stroke()
    }
    c.restore()
  }

  function wavyPts(x0, y0, x1, y1, amp = 3.0, waves = 2.0, n = 16, phaseOff = 0) {
    const dx = x1 - x0, dy = y1 - y0
    const L = Math.max(1e-4, Math.hypot(dx, dy))
    const nx = -dy / L, ny = dx / L
    const pts = []
    for (let i = 0; i <= n; i++) {
      const k = i / n
      const off = amp * Math.sin(waves * TAU * k + phaseOff)
      pts.push([x0 + dx * k + nx * off, y0 + dy * k + ny * off])
    }
    return pts
  }

  // 3-layer PDMS microwell cross-section (back cavity, middle contents, front translucent wall)
  function wellBack(x, y, w, h) {
    c.save()
    const g = c.createLinearGradient(x, y, x, y + h)
    g.addColorStop(0, '#eef4f6')
    g.addColorStop(1, '#dce7ec')
    c.fillStyle = g
    c.beginPath()
    c.roundRect(x, y, w, h, [0, 0, 7, 7])
    c.fill()
    // Subtle inner depth shadow along side walls
    c.strokeStyle = 'rgba(34, 50, 54, 0.14)'
    c.lineWidth = 2.2
    c.stroke()
    c.restore()
  }

  function wellFront(x, y, w, h, wall = 10, base = 10) {
    c.save()
    // Left wall, bottom slab, right wall in PDMS pastel with subtle translucent highlight
    const p = new Path2D()
    p.moveTo(x - wall, y)
    p.lineTo(x, y)
    p.lineTo(x, y + h)
    p.lineTo(x + w, y + h)
    p.lineTo(x + w, y)
    p.lineTo(x + w + wall, y)
    p.lineTo(x + w + wall, y + h + base)
    p.lineTo(x - wall, y + h + base)
    p.closePath()
    const g = c.createLinearGradient(x - wall, y, x + w + wall, y + h + base)
    g.addColorStop(0, rgb(tint(COL.pdms, WHITE, 0.25)))
    g.addColorStop(1, rgb(tint(COL.pdms, INK, 0.08)))
    c.fillStyle = g
    c.fill(p)
    c.strokeStyle = edge(COL.pdms, 0.56)
    c.lineWidth = 1.35
    c.stroke(p)
    // Gloss rim on top ledges
    c.strokeStyle = 'rgba(255,255,255,0.68)'
    c.lineWidth = 1.4
    c.beginPath()
    c.moveTo(x - wall + 1.5, y + 1.5)
    c.lineTo(x - 1.5, y + 1.5)
    c.moveTo(x + w + 1.5, y + 1.5)
    c.lineTo(x + w + wall - 1.5, y + 1.5)
    c.stroke()
    c.restore()
  }

  function organicCell(cx, cy, r, hue, lyseProgress = 0, seed = 0) {
    const n = 9
    const pts = []
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * TAU
      const wob = 1 + 0.08 * Math.sin(ang * 3 + seed) + 0.05 * Math.cos(ang * 2 - seed)
      const expand = 1 + 0.14 * lyseProgress
      pts.push([cx + Math.cos(ang) * r * wob * expand, cy + Math.sin(ang) * r * wob * expand])
    }
    const p = blobPath(pts)
    if (lyseProgress < 0.08) {
      fillLobe(p, hue, cx, cy, r, 1.4, 1, 1)
      // Organic nucleus
      const np = blobPath(
        Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * TAU
          return [cx - r * 0.12 + Math.cos(a) * r * 0.42, cy + r * 0.06 + Math.sin(a) * r * 0.36]
        })
      )
      fillLobe(np, tint(hue, INK, 0.25), cx - r * 0.12, cy + r * 0.06, r * 0.42, 1.0, 1, 0.9)
    } else {
      // Lysing / broken cell membrane fragments
      c.save()
      c.globalAlpha *= clamp(1 - lyseProgress * 0.52)
      c.fillStyle = rgb(tint(hue, WHITE, 0.65), 0.55)
      c.fill(p)
      c.setLineDash([4, 3.5])
      c.strokeStyle = edge(hue, 0.60)
      c.lineWidth = 1.45
      c.stroke(p)
      c.restore()
    }
  }

  function bead3D(cx, cy, r, hue, { primers = 5, sc = 1 } = {}) {
    const p = new Path2D()
    p.arc(cx, cy, r, 0, TAU)
    fillLobe(p, hue, cx, cy, r, 1.4, sc, 1)
    // Specular highlight dot
    c.save()
    c.fillStyle = 'rgba(255,255,255,0.68)'
    c.beginPath()
    c.arc(cx - r * 0.30, cy - r * 0.32, r * 0.20, 0, TAU)
    c.fill()
    // Radial oligo-dT primers pointing upward
    c.strokeStyle = edge(hue, 0.62)
    c.lineWidth = 1.25 / Math.max(sc, 0.55)
    for (let i = 0; i < primers; i++) {
      const a = -Math.PI * 0.85 + (i / Math.max(1, primers - 1)) * (Math.PI * 0.70)
      c.beginPath()
      c.moveTo(cx + Math.cos(a) * (r + 0.5), cy + Math.sin(a) * (r + 0.5))
      c.lineTo(cx + Math.cos(a) * (r + 6.5), cy + Math.sin(a) * (r + 6.5))
      c.stroke()
    }
    c.restore()
  }

  function sealLid(x, y, w, h = 11, alpha = 1) {
    shown(alpha, () => {
      const g = c.createLinearGradient(x, y, x, y + h)
      g.addColorStop(0, rgb(tint(COL.blue, WHITE, 0.62), 0.92))
      g.addColorStop(0.5, rgb(tint(COL.blue, WHITE, 0.42), 0.88))
      g.addColorStop(1, rgb(tint(COL.blue, INK, 0.05), 0.92))
      c.fillStyle = g
      c.beginPath()
      c.roundRect(x, y, w, h, 3)
      c.fill()
      c.strokeStyle = edge(COL.blue, 0.58)
      c.lineWidth = 1.35
      c.stroke()
      // Glass specular streak
      c.strokeStyle = 'rgba(255,255,255,0.75)'
      c.lineWidth = 1.6
      c.beginPath()
      c.moveTo(x + 8, y + 3)
      c.lineTo(x + w - 8, y + 3)
      c.stroke()
    })
  }

  function iceCrystal(cx, cy, r, alpha) {
    shown(alpha, () => {
      c.save()
      c.translate(cx, cy)
      c.strokeStyle = edge(COL.ice, 0.48)
      c.lineWidth = 1.5
      for (let i = 0; i < 6; i++) {
        c.rotate(Math.PI / 3)
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(0, -r)
        c.moveTo(0, -r * 0.55)
        c.lineTo(-r * 0.28, -r * 0.80)
        c.moveTo(0, -r * 0.55)
        c.lineTo(r * 0.28, -r * 0.80)
        c.stroke()
      }
      c.restore()
    })
  }

  // 3-layer glass tube (back wall & liquid -> middle contents -> front specular wall & meniscus)
  function tubeBack(cx, topY, w, h, liqFrac = 0.58) {
    const x0 = cx - w / 2, x1 = cx + w / 2, midY = topY + h * 0.62, botY = topY + h
    const p = new Path2D()
    p.moveTo(x0, topY)
    p.lineTo(x1, topY)
    p.lineTo(x1, midY)
    p.lineTo(cx + w * 0.16, botY)
    p.lineTo(cx - w * 0.16, botY)
    p.lineTo(x0, midY)
    p.closePath()
    c.save()
    const g = c.createLinearGradient(x0, topY, x1, topY)
    g.addColorStop(0, '#eef4f7')
    g.addColorStop(0.5, '#ffffff')
    g.addColorStop(1, '#e3edf2')
    c.fillStyle = g
    c.fill(p)
    // Liquid inside
    const ly = topY + h * (1 - liqFrac)
    c.save()
    c.clip(p)
    const lg = c.createLinearGradient(cx, ly, cx, botY)
    lg.addColorStop(0, rgb(tint(COL.blue, WHITE, 0.72), 0.75))
    lg.addColorStop(1, rgb(tint(COL.blue, WHITE, 0.48), 0.88))
    c.fillStyle = lg
    c.fillRect(x0 - 2, ly, w + 4, botY - ly + 2)
    c.restore()
    c.restore()
  }

  function tubeFront(cx, topY, w, h, liqFrac = 0.58) {
    const x0 = cx - w / 2, x1 = cx + w / 2, midY = topY + h * 0.62, botY = topY + h
    const ly = topY + h * (1 - liqFrac)
    c.save()
    // Meniscus curve
    c.beginPath()
    c.moveTo(x0 + 1.5, ly)
    c.quadraticCurveTo(cx, ly + 4.5, x1 - 1.5, ly)
    c.strokeStyle = edge(COL.blue, 0.42)
    c.lineWidth = 1.25
    c.stroke()
    // Glass outer contour
    c.beginPath()
    c.moveTo(x0, topY)
    c.lineTo(x1, topY)
    c.lineTo(x1, midY)
    c.lineTo(cx + w * 0.16, botY)
    c.lineTo(cx - w * 0.16, botY)
    c.lineTo(x0, midY)
    c.closePath()
    c.strokeStyle = edge(COL.pdms, 0.60)
    c.lineWidth = 1.5
    c.stroke()
    // Cap
    c.fillStyle = rgb(tint(COL.pdms, WHITE, 0.15))
    c.beginPath()
    c.roundRect(x0 - 4, topY - 7, w + 8, 7, 2.5)
    c.fill()
    c.strokeStyle = edge(COL.pdms, 0.60)
    c.lineWidth = 1.35
    c.stroke()
    // Vertical glass gloss highlight on left front wall
    c.strokeStyle = 'rgba(255,255,255,0.82)'
    c.lineWidth = 2.6
    c.beginPath()
    c.moveTo(x0 + 5, topY + 6)
    c.lineTo(x0 + 5, midY - 4)
    c.stroke()
    c.restore()
  }

  // 3-layer Reverse Transcriptase enzyme (back palm lobe -> middle RNA/cDNA -> front clamp fingers)
  function rtBack(cx, cy, s = 1) {
    const pts = [
      [cx - 24 * s, cy - 16 * s],
      [cx - 6 * s, cy - 23 * s],
      [cx + 18 * s, cy - 18 * s],
      [cx + 26 * s, cy - 2 * s],
      [cx + 20 * s, cy + 18 * s],
      [cx - 4 * s, cy + 22 * s],
      [cx - 22 * s, cy + 14 * s],
      [cx - 28 * s, cy - 2 * s],
    ]
    const p = blobPath(pts)
    fillLobe(p, COL.coral, cx, cy, 26 * s, 1.4, s, 0.96)
    // Inner binding cleft shadow
    c.save()
    c.clip(p)
    c.fillStyle = 'rgba(34, 50, 54, 0.16)'
    c.fillRect(cx - 28 * s, cy - 6 * s, 56 * s, 12 * s)
    c.restore()
  }

  function rtFront(cx, cy, s = 1) {
    const pts = [
      [cx - 12 * s, cy + 5 * s],
      [cx + 4 * s, cy + 3 * s],
      [cx + 16 * s, cy + 8 * s],
      [cx + 14 * s, cy + 19 * s],
      [cx - 4 * s, cy + 21 * s],
      [cx - 15 * s, cy + 15 * s],
    ]
    const p = blobPath(pts)
    fillLobe(p, tint(COL.coral, WHITE, 0.16), cx, cy + 12 * s, 14 * s, 1.35, s, 0.95)
  }

  return {
    clamp, clampR, mix, phase, TAU, MINUS, WHITE, INK, FONT, COL,
    rgb, tint, edge, shown, ground, card, blobPath, fillLobe, halo, note,
    ribbon, wavyPts, wellBack, wellFront, organicCell, bead3D, sealLid,
    iceCrystal, tubeBack, tubeFront, rtBack, rtFront,
  }
}
