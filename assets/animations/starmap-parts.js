/*
 * 51장(STARmap과 Pyxa의 3차원 조직 내 RNA 시퀀싱) 입체 개념 애니메이션 공용 부품 (v1).
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 형광 검출 다크 카드,
 * 저채도 파스텔+INK 58% 균일 윤곽선, Catmull-Rom blob+좌상단 광원 3-stop fillLobe,
 * back/middle/front 3층 깊이 분리, 3중 리본 RNA/DNA, 절제된 4-stop halo와 4px 흰 외곽선 note) 준수.
 * 의존: player.js (motion 제공, view.font 그대로 사용, 굵기 400/600, 글자 >= 11.5 px).
 */
window.starmapParts = (c, t, view) => {
  const { clamp, mix, phase } = motion
  const TAU = 2 * Math.PI
  const MINUS = '\u2212'
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]
  const DARK_TXT = [223, 234, 236]
  const FONT = view.font

  // ANIMATION-RULES.md §2 표준 색감 + 고정 염기 색
  const COL = {
    blue: [86, 134, 198],       // 3D 거리, 증폭산물 DNA, 실측 세포
    blueDeep: [44, 84, 146],
    teal: [54, 148, 128],       // 패드록, 하이드로젤, 최근접 C, Alexa 488
    tealDeep: [28, 104, 88],
    coral: [224, 118, 92],      // 2D 투영 착시 B, SEDAL Alexa 594
    coralDeep: [172, 68, 46],
    plum: [172, 132, 202],      // SEDAL Alexa 647, 불일치/경고, 효소
    plumDeep: [122, 82, 160],
    gold: [242, 186, 56],       // 프라이머, 활성 형광, Alexa 546
    goldDeep: [164, 114, 16],
    sand: [224, 202, 160],      // 지질과 단백질 덩어리
    sandDeep: [126, 98, 52],
    dna: [84, 110, 142],        // 중립 DNA/RNA 골격
    grey: [182, 194, 200],
    greyDeep: [94, 110, 118],
    // ANIMATION-RULES.md §2 공통 염기 고정 색 (항상 글자 병기)
    baseA: [58, 142, 128],
    baseC: [92, 126, 178],
    baseG: [214, 150, 20],
    baseT: [214, 106, 84],
  }

  const ease = (u) => {
    const x = clamp(u)
    return x * x * (3 - 2 * x)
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

  function card([x, y, w, h], { r = view.narrow ? 10 : 12, dark = false } = {}, fn) {
    c.save()
    c.shadowColor = dark ? 'rgba(12, 24, 30, 0.28)' : 'rgba(36, 58, 57, 0.16)'
    c.shadowBlur = 10
    c.shadowOffsetY = 3
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = dark ? '#162830' : '#ffffff'
    c.fill()
    c.restore()

    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.clip()
    c.translate(x, y)
    const g = c.createLinearGradient(0, 0, 0, h)
    if (dark) {
      g.addColorStop(0, '#1d333b')
      g.addColorStop(1, '#101d23')
    } else {
      g.addColorStop(0, '#ffffff')
      g.addColorStop(1, '#f1f5f7')
    }
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    fn(w, h)
    c.restore()

    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.strokeStyle = dark ? '#2f4c56' : '#d4dfe1'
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

  function sphere(x, y, r, hue, { lw = 1.35, alpha = 1, strokeDark = false } = {}) {
    if (alpha <= 0.004 || r <= 0) return
    c.save()
    c.globalAlpha *= clamp(alpha)
    const g = c.createRadialGradient(x - 0.32 * r, y - 0.38 * r, r * 0.08, x, y, r)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.68)))
    g.addColorStop(0.52, rgb(tint(hue, WHITE, 0.14)))
    g.addColorStop(1, rgb(tint(hue, INK, 0.22)))
    c.fillStyle = g
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.fill()
    c.strokeStyle = strokeDark ? rgb(tint(hue, WHITE, 0.45), 0.9) : edge(hue, 0.58)
    c.lineWidth = lw
    c.stroke()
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

  function note(x, y, str, alpha = 1, { size = 12.2, weight = 600, align = 'center', color = INK, outline = true, dark = false } = {}) {
    if (alpha <= 0.004 || !str) return
    const w = weight >= 500 ? 600 : 400
    const s = Math.max(11.5, size)
    c.save()
    c.globalAlpha *= clamp(alpha)
    c.font = `${w} ${s}px ${FONT}`
    c.textAlign = align
    c.textBaseline = 'middle'
    if (outline) {
      c.lineJoin = 'round'
      c.lineWidth = 4
      c.strokeStyle = dark ? 'rgba(16, 29, 35, 0.88)' : '#ffffffdc'
      c.strokeText(str, x, y + 0.5)
    }
    c.fillStyle = rgb(dark && color === INK ? DARK_TXT : color)
    c.fillText(str, x, y + 0.5)
    c.restore()
  }

  // 3-pass glossy nucleic acid ribbon (outline -> body -> top sheen)
  function ribbon(pts, hue, w = 4.2, back = false, alpha = 1) {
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
    c.strokeStyle = rgb(back ? tint(hue, INK, 0.22) : hue)
    c.lineWidth = w
    c.stroke()

    if (!back) {
      trace(-0.22 * w)
      c.strokeStyle = rgb(tint(hue, WHITE, 0.55), 0.74)
      c.lineWidth = w * 0.26
      c.stroke()
    }
    c.restore()
  }

  // 3-layer enzyme shell (back body with recessed active groove, middle substrate drawn by caller, front clamp lobe)
  function enzymeBack(cx, cy, rx, ry, hue, alpha = 1) {
    shown(alpha, () => {
      const pts = [
        [cx - rx, cy - ry * 0.35],
        [cx - rx * 0.55, cy - ry],
        [cx + rx * 0.55, cy - ry * 0.95],
        [cx + rx, cy - ry * 0.25],
        [cx + rx * 0.85, cy + ry * 0.75],
        [cx + rx * 0.10, cy + ry],
        [cx - rx * 0.75, cy + ry * 0.78],
      ]
      const p = blobPath(pts)
      fillLobe(p, tint(hue, INK, 0.10), cx, cy, Math.max(rx, ry) * 1.25, 1.4)
      // Recessed catalytic groove
      c.save()
      c.clip(p)
      c.fillStyle = rgb(tint(hue, INK, 0.32), 0.35)
      c.beginPath()
      c.ellipse(cx, cy + ry * 0.06, rx * 0.62, ry * 0.30, 0, 0, TAU)
      c.fill()
      c.restore()
    })
  }

  function enzymeFront(cx, cy, rx, ry, hue, alpha = 1) {
    shown(alpha, () => {
      const pts = [
        [cx - rx * 0.72, cy + ry * 0.16],
        [cx - rx * 0.25, cy - ry * 0.06],
        [cx + rx * 0.38, cy - ry * 0.04],
        [cx + rx * 0.76, cy + ry * 0.22],
        [cx + rx * 0.48, cy + ry * 0.88],
        [cx - rx * 0.45, cy + ry * 0.88],
      ]
      const p = blobPath(pts)
      fillLobe(p, tint(hue, WHITE, 0.12), cx, cy + ry * 0.3, Math.max(rx, ry) * 0.95, 1.35)
    })
  }

  // Organic protein / lipid blob (solid before clearing, dashed ghost after clearing)
  function tissueBlob(cx, cy, rx, ry, seed, hue, { alpha = 1, ghost = 0 } = {}) {
    const pts = []
    for (let k = 0; k < 7; k++) {
      const ang = (k / 7) * TAU
      const wob = 0.86 + 0.18 * Math.sin(k * 2.3 + seed)
      pts.push([cx + rx * wob * Math.cos(ang), cy + ry * wob * Math.sin(ang)])
    }
    const p = blobPath(pts)
    if (ghost < 0.98) {
      shown(alpha * (1 - ghost), () => {
        fillLobe(p, hue, cx, cy, Math.max(rx, ry) * 1.15, 1.3)
      })
    }
    if (ghost > 0.02) {
      shown(alpha * ghost * 0.65, () => {
        c.save()
        c.setLineDash([3.5, 3.0])
        c.strokeStyle = rgb(COL.greyDeep, 0.62)
        c.lineWidth = 1.2
        c.stroke(p)
        c.restore()
      })
    }
  }

  // Base tile using ANIMATION-RULES.md §2 fixed colors with bold letter
  function baseTile(x, y, w, h, letter, alpha = 1) {
    const cmap = { A: COL.baseA, C: COL.baseC, G: COL.baseG, T: COL.baseT, U: COL.baseT }
    const hue = cmap[letter] || COL.grey
    shown(alpha, () => {
      const g = c.createLinearGradient(x, y, x, y + h)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.45)))
      g.addColorStop(1, rgb(tint(hue, INK, 0.08)))
      c.beginPath()
      c.roundRect(x, y, w, h, 4)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, 0.60)
      c.lineWidth = 1.2
      c.stroke()
      note(x + w / 2, y + h / 2, letter, 1, { size: 11.5, weight: 600, color: WHITE, outline: false })
    })
  }

  function pillBadge(x, y, w, h, str, hue, alpha = 1, { dark = false } = {}) {
    shown(alpha, () => {
      const g = c.createLinearGradient(x, y, x, y + h)
      g.addColorStop(0, rgb(tint(hue, WHITE, dark ? 0.15 : 0.78)))
      g.addColorStop(1, rgb(tint(hue, WHITE, dark ? 0.05 : 0.64)))
      c.beginPath()
      c.roundRect(x, y, w, h, h / 2)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = dark ? rgb(tint(hue, WHITE, 0.45), 0.75) : edge(hue, 0.52)
      c.lineWidth = 1.15
      c.stroke()
      note(x + w / 2, y + h / 2, str, 1, {
        size: 11.6,
        weight: 600,
        color: dark ? DARK_TXT : INK,
        outline: false,
      })
    })
  }

  return {
    clamp, mix, phase, ease, TAU, MINUS, WHITE, INK, DARK_TXT, FONT, COL,
    rgb, tint, edge, shown, ground, card, blobPath, fillLobe, sphere,
    halo, note, ribbon, enzymeBack, enzymeFront, tissueBlob, baseTile, pillBadge,
  }
}
