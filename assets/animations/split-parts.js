/*
 * 50장(SPLiT-seq와 Parse Evercode의 조합 바코딩) 입체 개념 애니메이션 공용 부품 (v1).
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 저채도 파스텔+INK 58% 균일 윤곽선,
 * Catmull-Rom blob+좌상단 광원 3-stop fillLobe, back/middle/front 3층 깊이 분리,
 * 3중 리본 cDNA, 절제된 4-stop halo와 4px 흰 외곽선 note) 및 design.md §4 웰-색상-기호 비중복 매핑 준수.
 * 의존: player.js (motion 제공, view.font 그대로 사용, 굵기 400/600, 글자 >= 11.2 px).
 */
window.splitParts = (c, t, view) => {
  const { clamp, mix, phase } = motion
  const TAU = 2 * Math.PI
  const MINUS = '\u2212'
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]
  const FONT = view.font

  // design.md §4.1 7요소 비중복 팔레트 (같은 색 = 같은 웰, UMI는 흰 다이아몬드 기호로 분리)
  const COL = {
    w7: [92, 134, 194],       // 1차 웰 7 (슬레이트 블루)
    w7Deep: [52, 92, 152],
    w18: [56, 152, 132],      // 2차 웰 18 (청록)
    w18Deep: [32, 112, 96],
    w23: [224, 124, 102],     // 2차 웰 23, 세포 나 분리 (코랄 테라코타)
    w23Deep: [176, 76, 58],
    w42: [166, 126, 202],     // 3차 웰 42 (라벤더 플럼)
    w42Deep: [120, 82, 162],
    subA: [212, 188, 136],    // 4차 하위 라이브러리 A (웜 샌드)
    subADeep: [134, 108, 52],
    subB: [242, 186, 56],     // 4차 하위 라이브러리 B, 세포 다 분리 (웜 골드)
    subBDeep: [164, 116, 18],
    conflict: [218, 86, 74],  // 가와 라 끝까지 동일 조합 충돌 경고
    conflictDeep: [168, 46, 38],
    cell: [152, 188, 204],    // 고정 세포막 기본 중립 파스텔
    tube: [204, 220, 228],    // 유리 튜브 / 웰 벽체
    shutter: [118, 136, 146], // 4차 인덱스 가림막 셔터
    grey: [182, 194, 200],
    greyDeep: [92, 108, 114],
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

  function ribbon(pts, hue, w = 2.8, back = false, alpha = 1) {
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
    trace(0)
    c.strokeStyle = edge(hue, 0.60)
    c.lineWidth = w * 1.48
    c.stroke()
    trace(0)
    c.strokeStyle = rgb(back ? tint(hue, INK, 0.20) : hue)
    c.lineWidth = w
    c.stroke()
    if (!back) {
      trace(-0.22 * w)
      c.strokeStyle = rgb(tint(hue, WHITE, 0.55), 0.74)
      c.lineWidth = Math.max(0.7, w * 0.26)
      c.stroke()
    }
    c.restore()
  }

  function wavyPts(x0, y0, x1, y1, amp = 2.2, waves = 1.6, n = 12, phaseOff = 0) {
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

  // 3-layer fixed permeabilized cell: back membrane -> middle internal cDNA ribbon -> front translucent membrane rim
  function fixedCell(cx, cy, r, hue, { label = '', seed = 0, lyse = 0, tags = [], sc = 1 } = {}) {
    const n = 9
    const pts = []
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * TAU
      const wob = 1 + 0.07 * Math.sin(ang * 3 + seed) + 0.05 * Math.cos(ang * 2 - seed)
      const expand = 1 + 0.06 * lyse
      pts.push([cx + Math.cos(ang) * r * wob * expand, cy + Math.sin(ang) * r * wob * expand])
    }
    const p = blobPath(pts)

    // Layer 1 (BACK): fixed permeabilized membrane back volume
    if (lyse < 0.85) {
      c.save()
      c.globalAlpha *= clamp(1 - lyse * 0.78)
      const g = c.createRadialGradient(cx - 0.32 * r, cy - 0.40 * r, r * 0.06, cx, cy, r)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.76)))
      g.addColorStop(0.6, rgb(tint(hue, WHITE, 0.44)))
      g.addColorStop(1, rgb(tint(hue, INK, 0.06)))
      c.fillStyle = g
      c.fill(p)
      c.restore()
    }

    // Layer 2 (MIDDLE): internal cDNA 3-pass ribbon + attached barcode dots inside cell (or released on lysis)
    const span = r * (0.64 + 0.22 * lyse)
    const strandCol = tags.length > 0 ? tags[tags.length - 1] : COL.w7
    ribbon(wavyPts(cx - span, cy + r * 0.22, cx + span, cy + r * 0.22, 1.8, 1.5, 10, seed), strandCol, 2.2)
    if (tags.length > 0) {
      const dotR = Math.max(2.3, r * 0.16)
      const step = dotR * 2.35
      const sx = cx - ((tags.length - 1) * step) / 2
      for (let i = 0; i < tags.length; i++) {
        c.save()
        c.beginPath()
        c.arc(sx + i * step, cy + r * 0.22, dotR, 0, TAU)
        c.fillStyle = rgb(tags[i])
        c.fill()
        c.strokeStyle = edge(tags[i], 0.62)
        c.lineWidth = 0.9
        c.stroke()
        c.restore()
      }
    }

    // Layer 3 (FRONT): permeabilized dashed rim (solidifying into broken lysis fragments when lyse > 0)
    c.save()
    c.globalAlpha *= clamp(1 - lyse * 0.42)
    c.setLineDash(lyse > 0.15 ? [3.2, 4.0] : [4.5, 2.2])
    c.strokeStyle = edge(hue, 0.58)
    c.lineWidth = (lyse > 0.15 ? 1.2 : 1.45) / Math.max(sc, 0.55)
    c.stroke(p)
    c.restore()

    if (label) {
      note(cx, cy - r * 0.28, label, 1, { size: Math.max(11.2, r * 0.72), weight: 600, color: INK })
    }
  }

  // 3D cylindrical plate well cup (back tint -> contents -> front lip & wall)
  function wellCupBack(x, y, w, h, hue) {
    c.save()
    const g = c.createLinearGradient(x, y, x, y + h)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.86)))
    g.addColorStop(1, rgb(tint(hue, WHITE, 0.66)))
    c.fillStyle = g
    c.beginPath()
    c.roundRect(x, y, w, h, [6, 6, 12, 12])
    c.fill()
    c.restore()
  }

  function wellCupFront(x, y, w, h, hue, badgeText) {
    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, [6, 6, 12, 12])
    c.strokeStyle = edge(hue, 0.58)
    c.lineWidth = 1.45
    c.stroke()
    // Top rim highlight
    c.beginPath()
    c.moveTo(x + 6, y + 2)
    c.lineTo(x + w - 6, y + 2)
    c.strokeStyle = 'rgba(255,255,255,0.78)'
    c.lineWidth = 1.8
    c.stroke()
    // Small colored well badge pill anchored at top-left edge
    if (badgeText) {
      const bw = Math.max(36, badgeText.length * 7.8 + 12)
      const bh = 18
      const bx = x + w / 2 - bw / 2
      const by = y - 10
      const bg = c.createLinearGradient(bx, by, bx, by + bh)
      bg.addColorStop(0, rgb(tint(hue, WHITE, 0.34)))
      bg.addColorStop(1, rgb(hue))
      c.fillStyle = bg
      c.beginPath()
      c.roundRect(bx, by, bw, bh, 5)
      c.fill()
      c.strokeStyle = edge(hue, 0.60)
      c.lineWidth = 1.2
      c.stroke()
      note(bx + bw / 2, by + bh / 2, badgeText, 1, { size: 11.2, weight: 600, color: INK, outline: true })
    }
    c.restore()
  }

  // 3-layer conical sublibrary glass tube (back liquid -> contents -> front meniscus & rim)
  function subTubeBack(x, y, w, h, hue) {
    const cx = x + w / 2
    const midY = y + h * 0.68
    const p = new Path2D()
    p.moveTo(x, y)
    p.lineTo(x + w, y)
    p.lineTo(x + w, midY)
    p.lineTo(cx + w * 0.24, y + h)
    p.lineTo(cx - w * 0.24, y + h)
    p.lineTo(x, midY)
    p.closePath()
    c.save()
    const g = c.createLinearGradient(x, y, x + w, y)
    g.addColorStop(0, '#eef4f7')
    g.addColorStop(0.5, '#ffffff')
    g.addColorStop(1, '#e5eef3')
    c.fillStyle = g
    c.fill(p)
    c.clip(p)
    const ly = y + h * 0.16
    const lg = c.createLinearGradient(cx, ly, cx, y + h)
    lg.addColorStop(0, rgb(tint(hue, WHITE, 0.78), 0.76))
    lg.addColorStop(1, rgb(tint(hue, WHITE, 0.45), 0.88))
    c.fillStyle = lg
    c.fillRect(x - 2, ly, w + 4, y + h - ly + 2)
    c.restore()
  }

  function subTubeFront(x, y, w, h, hue, badgeText) {
    const cx = x + w / 2
    const midY = y + h * 0.68
    const ly = y + h * 0.16
    c.save()
    // Meniscus
    c.beginPath()
    c.moveTo(x + 2, ly)
    c.quadraticCurveTo(cx, ly + 4, x + w - 2, ly)
    c.strokeStyle = edge(hue, 0.45)
    c.lineWidth = 1.2
    c.stroke()
    // Glass wall contour
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + w, y)
    c.lineTo(x + w, midY)
    c.lineTo(cx + w * 0.24, y + h)
    c.lineTo(cx - w * 0.24, y + h)
    c.lineTo(x, midY)
    c.closePath()
    c.strokeStyle = edge(hue, 0.58)
    c.lineWidth = 1.45
    c.stroke()
    // Specular streak
    c.beginPath()
    c.moveTo(x + 5, y + 6)
    c.lineTo(x + 5, midY - 4)
    c.strokeStyle = 'rgba(255,255,255,0.82)'
    c.lineWidth = 2.4
    c.stroke()
    // Tube cap
    c.fillStyle = rgb(tint(hue, WHITE, 0.28))
    c.beginPath()
    c.roundRect(x - 4, y - 7, w + 8, 7, 2.5)
    c.fill()
    c.strokeStyle = edge(hue, 0.58)
    c.lineWidth = 1.25
    c.stroke()
    if (badgeText) {
      note(cx, y - 16, badgeText, 1, { size: 11.4, weight: 600, color: INK })
    }
    c.restore()
  }

  // Rectangular barcode segment tile (2-tone pastel gradient + 1.3px dark harmonious border)
  function barcodeTile(x, y, w, h, hue, txt, { round = 4, alpha = 1, textSize = 11.4 } = {}) {
    shown(alpha, () => {
      const g = c.createLinearGradient(x, y, x, y + h)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.42)))
      g.addColorStop(1, rgb(tint(hue, WHITE, 0.12)))
      c.fillStyle = g
      c.beginPath()
      c.roundRect(x, y, w, h, round)
      c.fill()
      c.strokeStyle = edge(hue, 0.60)
      c.lineWidth = 1.3
      c.stroke()
      if (txt) {
        note(x + w / 2, y + h / 2, txt, 1, { size: textSize, weight: 600, color: INK })
      }
    })
  }

  // UMI-only diamond glyph (white fill + dark INK border + subtle specular, completely separate from well colors)
  function umiDiamond(cx, cy, r = 6.5, { alpha = 1, label = '', fill = WHITE } = {}) {
    shown(alpha, () => {
      const p = new Path2D()
      p.moveTo(cx, cy - r)
      p.lineTo(cx + r, cy)
      p.lineTo(cx, cy + r)
      p.lineTo(cx - r, cy)
      p.closePath()
      const g = c.createRadialGradient(cx - 0.3 * r, cy - 0.3 * r, 0.5, cx, cy, r * 1.2)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(1, rgb(tint(fill, INK, 0.12)))
      c.fillStyle = g
      c.fill(p)
      c.strokeStyle = rgb(INK, 0.92)
      c.lineWidth = 1.4
      c.stroke(p)
      if (label) {
        note(cx, cy, label, 1, { size: 11.2, weight: 600, color: INK, outline: false })
      }
    })
  }

  // 3D rounded gradient bar for matrix counts
  function countBar(x, yBot, w, h, hue, { alpha = 1 } = {}) {
    if (h <= 0.5 || alpha <= 0.004) return
    shown(alpha, () => {
      const yTop = yBot - h
      const g = c.createLinearGradient(x, yTop, x + w, yTop)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.36)))
      g.addColorStop(0.55, rgb(hue))
      g.addColorStop(1, rgb(tint(hue, INK, 0.10)))
      c.fillStyle = g
      c.beginPath()
      c.roundRect(x, yTop, w, h, [5, 5, 0, 0])
      c.fill()
      c.strokeStyle = edge(hue, 0.58)
      c.lineWidth = 1.35
      c.stroke()
    })
  }

  // Smooth cubic ease
  const ease = (u) => {
    const k = clamp(u)
    return k * k * (3 - 2 * k)
  }

  return {
    clamp, mix, phase, ease, TAU, MINUS, WHITE, INK, FONT, COL,
    rgb, tint, edge, shown, ground, card, blobPath, fillLobe, halo, note,
    ribbon, wavyPts, fixedCell, wellCupBack, wellCupFront, subTubeBack, subTubeFront,
    barcodeTile, umiDiamond, countBar,
  }
}
