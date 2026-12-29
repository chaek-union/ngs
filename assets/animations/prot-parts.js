/*
 * 표적 질량분석 단백체와 혈장, EV 시료 전처리 및 NULISA 장(N3, 임시 ch44) 개념 애니메이션 공용 입체 부품.
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 저채도 파스텔+INK 58% 균일 윤곽선,
 * blob+fillLobe 좌상단 광원 3D 음영, back/middle/front 3층 깊이 분리, 실제 분자/기기 모양과 3중 리본 DNA,
 * ghostCore 점선 유령 실루엣, 절제된 halo와 4px 흰 외곽선 note)를 구현한다.
 * 의존: player.js (motion 제공). PyeojinGothic 400/600만 사용한다.
 */
window.protParts = (c, t, view) => {
  const { clamp, mix, phase, seeded } = motion
  const TAU = 2 * Math.PI
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]
  const FONT = `PyeojinGothic, ${view.font}`

  // ANIMATION-RULES.md §2 + N3 design.md 7색 토큰의 저채도 파스텔 매핑
  const COL = {
    slate: [76, 102, 134],      // 사중극자, Orbitrap, 기준 MS, NEAT
    neutral: [164, 178, 194],   // 배경 이온, 미결합 단백질, 보조 막대
    bead: [204, 218, 232],      // 자기 비드, 나노입자 코어
    violet: [148, 112, 186],    // PRM, Wideband PRM, IS-PRM, NULISA 표적
    teal: [46, 138, 120],       // SISCAPA, 포획 항체, Mag-Net EV, enrichment
    coral: [224, 116, 94],      // 간섭 이온, 오염, 빈 창 낭비, PLA 가짜 배경
    gold: [242, 186, 56],       // SIL 내부 표준, 비오틴, 트리거, 알부민
    mint: [104, 186, 164],      // 보조 청록
    sand: [228, 206, 162],      // 완충액/혈장 배경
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

  /** 원리 1: 라운드 카드 + 부드러운 그림자 + 수직 그라데이션 + clip + 1px 테두리 */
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

  /** 원리 3: Catmull-Rom 닫힌 3차 베지어 곡선 */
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

  /** 원리 6: 절제된 4-stop 방사형 광채 */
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

  /** 원리 6: 흰색 4px 외곽선 이름표 (PyeojinGothic 400/600, >=11px) */
  function note(x, y, str, alpha = 1, { size = 12.5, weight = 600, align = 'center', color = INK, dark = false, outline = true } = {}) {
    if (alpha <= 0.004 || !str) return
    const w = weight >= 500 ? 600 : 400
    const s = Math.max(11, size)
    c.save()
    c.globalAlpha *= clamp(alpha)
    c.font = `${w} ${s}px ${FONT}`
    c.textAlign = align
    c.textBaseline = 'middle'
    if (outline) {
      c.lineJoin = 'round'
      c.lineWidth = 4
      c.strokeStyle = dark ? 'rgba(16, 29, 35, 0.90)' : '#ffffffdc'
      c.strokeText(str, x, y + 0.5)
    }
    c.fillStyle = Array.isArray(color) ? rgb(color) : color
    c.fillText(str, x, y + 0.5)
    c.restore()
  }

  /** 둥근 알약 배지 */
  function badge(x, y, str, hue, { size = 11.5, alpha = 1, padX = 8, h = 21, align = 'center', textCol = null } = {}) {
    if (alpha <= 0.004 || !str) return
    const s = Math.max(11, size)
    shown(alpha, () => {
      c.font = `600 ${s}px ${FONT}`
      const tw = c.measureText(str).width
      const w = tw + padX * 2
      const bx = align === 'left' ? x : align === 'right' ? x - w : x - w / 2
      const by = y - h / 2
      c.beginPath()
      c.roundRect(bx, by, w, h, h / 2)
      c.fillStyle = rgb(tint(hue, WHITE, 0.78))
      c.fill()
      c.strokeStyle = edge(hue, 0.48)
      c.lineWidth = 1.2
      c.stroke()
      c.fillStyle = textCol ? rgb(textCol) : rgb(tint(hue, INK, 0.65))
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(str, bx + w / 2, y + 0.5)
    })
  }

  /** 이동 전 원래 자리의 점선 유령 실루엣 */
  function ghostCore(x, y, r, hue = COL.neutral, alpha = 0.65) {
    shown(alpha, () => {
      c.save()
      c.setLineDash([3.5, 3])
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fillStyle = rgb(tint(hue, WHITE, 0.72), 0.35)
      c.fill()
      c.strokeStyle = rgb(tint(hue, INK, 0.35), 0.8)
      c.lineWidth = 1.2
      c.stroke()
      c.restore()
    })
  }

  /** 단정한 화살표 */
  function arrow(x0, y0, x1, y1, color = '#4c626c', lw = 1.8, head = 7) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy)
    if (L < 2) return
    const ux = dx / L, uy = dy / L
    c.save()
    c.strokeStyle = Array.isArray(color) ? rgb(color) : color
    c.fillStyle = c.strokeStyle
    c.lineWidth = lw
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(x0, y0)
    c.lineTo(x1 - ux * head * 0.7, y1 - uy * head * 0.7)
    c.stroke()
    c.beginPath()
    c.moveTo(x1, y1)
    c.lineTo(x1 - ux * head - uy * head * 0.52, y1 - uy * head + ux * head * 0.52)
    c.lineTo(x1 - ux * head + uy * head * 0.52, y1 - uy * head - ux * head * 0.52)
    c.closePath()
    c.fill()
    c.restore()
  }

  /** 입체 구슬 (이온, 단백질, 알부민, 화물) */
  function orb(x, y, r, hue, { alpha = 1, label = '', size = 11, lw = 1.35, ring = null } = {}) {
    if (alpha <= 0.004 || r <= 0) return
    shown(alpha, () => {
      if (ring) {
        c.beginPath()
        c.arc(x, y, r + 2.2, 0, TAU)
        c.strokeStyle = rgb(ring, 0.9)
        c.lineWidth = 1.5
        c.stroke()
      }
      const g = c.createRadialGradient(x - 0.32 * r, y - 0.40 * r, r * 0.06, x, y, r)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.72)))
      g.addColorStop(0.55, rgb(tint(hue, WHITE, 0.14)))
      g.addColorStop(1, rgb(tint(hue, INK, 0.14)))
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, 0.56)
      c.lineWidth = Math.min(lw, Math.max(0.9, r * 0.28))
      c.stroke()
      if (label) note(x, y, label, 1, { size: Math.max(11, size), weight: 600, color: INK, outline: false })
    })
  }

  /** 3D 구슬 펩타이드 사슬 (중심 x, y) */
  function pepChain(x, y, hues, r = 5.5, { wave = 0.25, alpha = 1, seed = 0, gap = 1.72, heavy = false, rot = 0 } = {}) {
    if (alpha <= 0.004) return
    const n = hues.length
    const u = Math.cos(rot), v = Math.sin(rot)
    const pts = hues.map((_, i) => {
      const a = (i - (n - 1) / 2) * r * gap
      const b = wave * r * Math.sin(i * 1.4 + seed + t * 1.6)
      return [x + a * u - b * v, y + a * v + b * u]
    })
    shown(alpha, () => {
      c.beginPath()
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])))
      c.strokeStyle = '#50606b'
      c.lineWidth = Math.max(1.5, r * 0.34)
      c.stroke()
      pts.forEach((p, i) => {
        orb(p[0], p[1], r, hues[i], { lw: 1.2, ring: heavy && i === n - 1 ? COL.gold : null })
      })
    })
  }

  /** 눕힌 입체 금속 원통 막대 */
  function metalRod(x, y, w, h, { dark = 0, active = 0 } = {}) {
    const base = active > 0 ? tint([152, 168, 190], COL.violet, active * 0.35) : [152, 168, 190]
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2)
    g.addColorStop(0, rgb(tint(base, INK, dark + 0.1)))
    g.addColorStop(0.32, rgb(tint(base, WHITE, 0.72 - dark * 0.35)))
    g.addColorStop(1, rgb(tint(base, INK, dark + 0.25)))
    c.beginPath()
    c.ellipse(x, y, h * 0.24, h / 2, 0, Math.PI / 2, Math.PI * 1.5)
    c.lineTo(x + w, y - h / 2)
    c.ellipse(x + w, y, h * 0.24, h / 2, 0, -Math.PI / 2, Math.PI / 2)
    c.closePath()
    c.fillStyle = g
    c.fill()
    c.strokeStyle = '#3c4e5c'
    c.lineWidth = 1.35
    c.stroke()
    c.beginPath()
    c.ellipse(x + w, y, h * 0.24, h / 2, 0, 0, TAU)
    c.fillStyle = rgb(tint(base, WHITE, 0.22 - dark * 0.2))
    c.fill()
    c.stroke()
  }

  /** 원리 4: 3층 깊이 분리 사중극자 (뒤 2막대 -> inside() -> 앞 2막대) */
  function quad3D(x, y, w, gap = 38, { rod = 12, inside = null, alpha = 1, active = 0 } = {}) {
    shown(alpha, () => {
      metalRod(x + 7, y - gap / 2 + 2, w, rod * 0.86, { dark: 0.22, active })
      metalRod(x + 7, y + gap / 2 - 6, w, rod * 0.86, { dark: 0.22, active })
      if (inside) inside()
      metalRod(x, y - gap / 2 - 3, w, rod, { dark: 0, active })
      metalRod(x, y + gap / 2 + 3, w, rod, { dark: 0, active })
    })
  }

  /** 입체 충돌 칸 (기체 분자 + inside()) */
  function cidCell(x, y, w, h, { n = 10, alpha = 1, seed = 7, inside = null } = {}) {
    shown(alpha, () => {
      c.beginPath()
      c.roundRect(x, y, w, h, 7)
      const g = c.createLinearGradient(0, y, 0, y + h)
      g.addColorStop(0, '#f8fbfd')
      g.addColorStop(1, '#e1e9f0')
      c.fillStyle = g
      c.fill()
      const R = seeded(seed)
      for (let i = 0; i < n; i++) {
        const a = R(), b = R(), s = R()
        const gx = x + 9 + (w - 18) * (0.5 + 0.45 * Math.sin(t * (0.6 + s * 0.8) + a * TAU))
        const gy = y + 9 + (h - 18) * (0.5 + 0.45 * Math.cos(t * (0.7 + a * 0.6) + b * TAU))
        orb(gx, gy, 2.7, COL.neutral, { alpha: 0.72, lw: 0.8 })
      }
      if (inside) inside()
      const m = y + h / 2, mouth = h * 0.42
      c.strokeStyle = '#475c68'
      c.lineWidth = 1.8
      c.beginPath()
      c.moveTo(x, m - mouth / 2); c.lineTo(x, y + 4); c.quadraticCurveTo(x, y, x + 4, y)
      c.lineTo(x + w - 4, y); c.quadraticCurveTo(x + w, y, x + w, y + 4); c.lineTo(x + w, m - mouth / 2)
      c.moveTo(x, m + mouth / 2); c.lineTo(x, y + h - 4); c.quadraticCurveTo(x, y + h, x + 4, y + h)
      c.lineTo(x + w - 4, y + h); c.quadraticCurveTo(x + w, y + h, x + w, y + h - 4); c.lineTo(x + w, m + mouth / 2)
      c.stroke()
    })
  }

  /** 원리 4: 3층 깊이 분리 Orbitrap 분석기 (외통+뒤 궤도 -> 중앙 금속 방추 전극 -> 앞 회전 이온) */
  function orb3D(cx, cy, rx = 56, ry = 30, { alpha = 1, active = 1, insideBack = null, insideFront = null } = {}) {
    shown(alpha, () => {
      // 외통 (어두운 금속 하우징 + 밝은 내부 진공 챔버)
      const gOut = c.createLinearGradient(cx, cy - ry, cx, cy + ry)
      gOut.addColorStop(0, '#eef3f7')
      gOut.addColorStop(0.5, '#ffffff')
      gOut.addColorStop(1, '#d3dfe8')
      c.beginPath()
      c.ellipse(cx, cy, rx, ry, 0, 0, TAU)
      c.fillStyle = gOut
      c.fill()
      c.strokeStyle = '#3f5260'
      c.lineWidth = 1.6
      c.stroke()

      // 내부 진공실 음영
      const gIn = c.createRadialGradient(cx, cy, ry * 0.2, cx, cy, rx * 0.9)
      gIn.addColorStop(0, '#f5f8fb')
      gIn.addColorStop(1, '#dde6ee')
      c.beginPath()
      c.ellipse(cx, cy, rx * 0.88, ry * 0.82, 0, 0, TAU)
      c.fillStyle = gIn
      c.fill()
      c.strokeStyle = '#7e93a2'
      c.lineWidth = 1.0
      c.stroke()

      // 뒤쪽 궤도 + 뒤쪽 통과 이온
      if (active > 0.05) {
        c.save()
        c.setLineDash([3, 2.5])
        for (const [rr, hue] of [[0.72, COL.violet], [0.54, COL.teal], [0.38, COL.gold]]) {
          c.beginPath()
          c.ellipse(cx, cy, rx * rr, ry * rr * 0.82, 0, Math.PI, TAU)
          c.strokeStyle = rgb(hue, 0.55 * active)
          c.lineWidth = 1.3
          c.stroke()
        }
        c.restore()
      }
      if (insideBack) insideBack()

      // 중앙 방추(spindle) 전극, 3D 금속 그라데이션
      const pts = [
        [cx - rx * 0.62, cy],
        [cx - rx * 0.26, cy - ry * 0.28],
        [cx + rx * 0.26, cy - ry * 0.28],
        [cx + rx * 0.62, cy],
        [cx + rx * 0.26, cy + ry * 0.28],
        [cx - rx * 0.26, cy + ry * 0.28],
      ]
      const sp = blobPath(pts)
      const gSp = c.createLinearGradient(cx, cy - ry * 0.3, cx, cy + ry * 0.3)
      gSp.addColorStop(0, '#d8e2ec')
      gSp.addColorStop(0.32, '#f8fbfd')
      gSp.addColorStop(1, '#7e92a6')
      c.fillStyle = gSp
      c.fill(sp)
      c.strokeStyle = '#364957'
      c.lineWidth = 1.35
      c.stroke(sp)

      // 앞쪽 궤도 + 앞쪽 회전 이온
      if (active > 0.05) {
        c.save()
        c.setLineDash([3, 2.5])
        for (const [rr, hue] of [[0.72, COL.violet], [0.54, COL.teal], [0.38, COL.gold]]) {
          c.beginPath()
          c.ellipse(cx, cy, rx * rr, ry * rr * 0.82, 0, 0, Math.PI)
          c.strokeStyle = rgb(hue, 0.85 * active)
          c.lineWidth = 1.4
          c.stroke()
        }
        c.restore()
      }
      if (insideFront) insideFront()
    })
  }

  /** 3D 자기 비드 */
  function magBead3D(cx, cy, r, hue = COL.bead, { alpha = 1, label = '', size = 11.5, pores = false } = {}) {
    shown(alpha, () => {
      const g = c.createRadialGradient(cx - 0.32 * r, cy - 0.40 * r, r * 0.08, cx, cy, r)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.78)))
      g.addColorStop(0.50, rgb(tint(hue, WHITE, 0.16)))
      g.addColorStop(1, rgb(tint(hue, INK, 0.18)))
      c.beginPath()
      c.arc(cx, cy, r, 0, TAU)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, 0.56)
      c.lineWidth = 1.5
      c.stroke()
      if (pores) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + 0.4
          const px = cx + Math.cos(a) * r * 0.62, py = cy + Math.sin(a) * r * 0.62
          c.beginPath()
          c.arc(px, py, r * 0.11, 0, TAU)
          c.fillStyle = rgb(tint(hue, INK, 0.28), 0.55)
          c.fill()
        }
      }
      if (label) note(cx, cy, label, 1, { size, weight: 600, color: INK, outline: true })
    })
  }

  /** 3D 말굽 자석 (오른쪽 또는 왼쪽을 향함, rot=0이면 왼쪽으로 당김) */
  function magnet3D(cx, cy, w = 22, h = 28, { alpha = 1, rot = 0 } = {}) {
    shown(alpha, () => {
      c.save()
      c.translate(cx, cy)
      c.rotate(rot)
      const tW = 7
      // 몸체
      const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2)
      g.addColorStop(0, '#c8d4e0')
      g.addColorStop(0.5, '#eef3f8')
      g.addColorStop(1, '#98a9ba')
      c.fillStyle = g
      c.strokeStyle = '#3b4c5a'
      c.lineWidth = 1.35
      c.beginPath()
      c.roundRect(-w / 2, -h / 2, w, tW, 2.5)
      c.roundRect(-w / 2, h / 2 - tW, w, tW, 2.5)
      c.roundRect(w / 2 - tW, -h / 2, tW, h, 2.5)
      c.fill()
      c.stroke()
      // N/S 극 팁
      c.fillStyle = rgb(COL.coral)
      c.beginPath(); c.roundRect(-w / 2, -h / 2, 7.5, tW, 2); c.fill(); c.stroke()
      c.fillStyle = rgb(COL.slate)
      c.beginPath(); c.roundRect(-w / 2, h / 2 - tW, 7.5, tW, 2); c.fill(); c.stroke()
      c.restore()
    })
  }

  /** 2.5D 인지질 이중막 세포외 소포체 (EV) */
  function ev3D(cx, cy, r = 13, { alpha = 1, hue = COL.teal, charge = false } = {}) {
    shown(alpha, () => {
      // 외막
      const g1 = c.createRadialGradient(cx - 0.3 * r, cy - 0.35 * r, r * 0.1, cx, cy, r)
      g1.addColorStop(0, rgb(tint(hue, WHITE, 0.72)))
      g1.addColorStop(0.7, rgb(tint(hue, WHITE, 0.32)))
      g1.addColorStop(1, rgb(hue))
      c.beginPath()
      c.arc(cx, cy, r, 0, TAU)
      c.fillStyle = g1
      c.fill()
      c.strokeStyle = edge(hue, 0.56)
      c.lineWidth = 1.4
      c.stroke()
      // 내막(이중막 표현)
      c.beginPath()
      c.arc(cx, cy, r * 0.72, 0, TAU)
      c.fillStyle = rgb(tint(hue, WHITE, 0.85))
      c.fill()
      c.strokeStyle = edge(hue, 0.42)
      c.lineWidth = 1.0
      c.stroke()
      // 내강 화물 단백질
      orb(cx - r * 0.22, cy - r * 0.12, r * 0.18, COL.violet, { lw: 0.8 })
      orb(cx + r * 0.20, cy + r * 0.16, r * 0.16, COL.gold, { lw: 0.8 })
      // 막 표면 테트라스파닌 돌기
      for (const deg of [25, 145, 260]) {
        const rad = (deg * Math.PI) / 180
        orb(cx + Math.cos(rad) * r, cy + Math.sin(rad) * r, 2.3, hue, { lw: 0.8 })
      }
      if (charge) {
        note(cx + r + 5, cy - r * 0.55, '−', 0.9, { size: 12, weight: 600, color: COL.teal })
      }
    })
  }

  /** 3중 리본 DNA 올리고 꼬리 + 염기 치아 */
  function oligoRibbon(x0, y0, x1, y1, hue, { w = 4.2, ticks = 5, side = 1, alpha = 1, tickHue = null } = {}) {
    shown(alpha, () => {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1
      const nx = (-dy / L) * side, ny = (dx / L) * side
      c.lineCap = 'round'
      // 염기 치아
      for (let i = 1; i <= ticks; i++) {
        const u = i / (ticks + 1)
        const px = x0 + dx * u, py = y0 + dy * u
        c.beginPath()
        c.moveTo(px, py)
        c.lineTo(px + nx * 5.2, py + ny * 5.2)
        c.strokeStyle = rgb(tickHue || tint(hue, INK, 0.22))
        c.lineWidth = 1.8
        c.stroke()
      }
      // 3중 리본: 1) 외곽선 2) 본체 3) 광택 하이라이트
      const drawSeg = (col, lw, oy = 0) => {
        c.beginPath()
        c.moveTo(x0, y0 + oy)
        c.lineTo(x1, y1 + oy)
        c.strokeStyle = col
        c.lineWidth = lw
        c.stroke()
      }
      drawSeg(edge(hue, 0.58), w * 1.48)
      drawSeg(rgb(hue), w)
      drawSeg(rgb(tint(hue, WHITE, 0.55), 0.74), Math.max(1, w * 0.26), -0.22 * w)
    })
  }

  /** 비오틴 3D 육각형 표지 */
  function biotin3D(cx, cy, r = 5.5, { alpha = 1, hue = COL.gold } = {}) {
    shown(alpha, () => {
      c.beginPath()
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r
        i ? c.lineTo(px, py) : c.moveTo(px, py)
      }
      c.closePath()
      const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0.5, cx, cy, r)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.65)))
      g.addColorStop(1, rgb(hue))
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, 0.58)
      c.lineWidth = 1.25
      c.stroke()
    })
  }

  /** 입체 Y형 항체 + 올리고 꼬리 + 말단 표지 (poly-A 또는 biotin) */
  function abOligo(x, y, s = 1, rot = 0, hue = COL.teal, { oligoLen = 24, oligoHue = null, tag = '', alpha = 1, tickSide = 1 } = {}) {
    shown(alpha, () => {
      c.save()
      c.translate(x, y)
      c.rotate(rot)
      c.scale(s, s)
      const oh = oligoHue || hue
      if (oligoLen > 0) {
        oligoRibbon(0, 14, 0, 14 + oligoLen, oh, { w: 3.6, ticks: 4, side: tickSide })
        if (tag === 'biotin') biotin3D(0, 14 + oligoLen + 5, 5.2, { hue: COL.gold })
        else if (tag === 'polyA') {
          oligoRibbon(0, 14 + oligoLen, 0, 14 + oligoLen + 11, COL.gold, { w: 3.6, ticks: 3, side: tickSide })
        }
      }
      // Y형 항체 본체 (외곽선 + 파스텔 본체 + 광택)
      const segs = [[[0, 0], [0, 15]], [[0, 0], [-10, -11]], [[0, 0], [10, -11]]]
      c.lineCap = 'round'
      for (const [lw, col] of [[6.8, edge(hue, 0.58)], [4.4, rgb(hue)], [1.4, rgb(tint(hue, WHITE, 0.55), 0.72)]]) {
        c.strokeStyle = col
        c.lineWidth = lw
        for (const [[x0, y0], [x1, y1]] of segs) {
          c.beginPath()
          c.moveTo(x0, y0)
          c.lineTo(x1, y1)
          c.stroke()
        }
      }
      c.restore()
    })
  }

  /** 원리 3 & 4: 3층 깊이 분리 T4 DNA 리가아제 집게 효소 로브 (layer: 'back' | 'front' | 'full') */
  function ligase3D(cx, cy, rx = 22, ry = 16, hue = COL.gold, { layer = 'full', alpha = 1 } = {}) {
    shown(alpha, () => {
      if (layer === 'back' || layer === 'full') {
        const ptsBack = [
          [cx - rx, cy - ry * 0.2],
          [cx - rx * 0.6, cy - ry],
          [cx + rx * 0.6, cy - ry],
          [cx + rx, cy - ry * 0.2],
          [cx + rx * 0.5, cy + ry * 0.45],
          [cx - rx * 0.5, cy + ry * 0.45],
        ]
        fillLobe(blobPath(ptsBack), tint(hue, INK, 0.14), cx, cy - ry * 0.3, Math.max(rx, ry), 1.35)
      }
      if (layer === 'front' || layer === 'full') {
        const ptsFront = [
          [cx - rx * 0.85, cy + ry * 0.12],
          [cx - rx * 0.25, cy + ry * 0.30],
          [cx + rx * 0.25, cy + ry * 0.30],
          [cx + rx * 0.85, cy + ry * 0.12],
          [cx + rx * 0.55, cy + ry * 0.95],
          [cx - rx * 0.55, cy + ry * 0.95],
        ]
        fillLobe(blobPath(ptsFront), hue, cx, cy + ry * 0.5, Math.max(rx, ry) * 0.9, 1.35)
      }
    })
  }

  /** 그라데이션 채움 크로마토그램 피크 */
  function peak3D(fn, x0, x1, y0, h, hue, { to = 1, alpha = 1, lw = 2.0, fillAlpha = 0.42, n = 80 } = {}) {
    if (to <= 0 || alpha <= 0.004) return
    const pts = []
    const steps = Math.max(2, Math.floor(n * clamp(to)))
    for (let i = 0; i <= steps; i++) {
      const u = i / n
      pts.push([mix(x0, x1, u), y0 - h * fn(u)])
    }
    shown(alpha, () => {
      c.beginPath()
      c.moveTo(pts[0][0], y0)
      pts.forEach(([px, py]) => c.lineTo(px, py))
      c.lineTo(pts[pts.length - 1][0], y0)
      c.closePath()
      const g = c.createLinearGradient(0, y0 - h, 0, y0)
      g.addColorStop(0, rgb(hue, Math.min(0.88, fillAlpha + 0.26)))
      g.addColorStop(1, rgb(tint(hue, WHITE, 0.35), fillAlpha * 0.35))
      c.fillStyle = g
      c.fill()
      c.beginPath()
      pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)))
      c.strokeStyle = edge(hue, 0.45)
      c.lineWidth = lw
      c.stroke()
    })
  }

  /** 라운드 2톤 입체 스펙트럼 막대 또는 차트 막대 */
  function bar3D(x, y, w, h, hue, { alpha = 1, r = 3, horiz = false, lw = 1.2 } = {}) {
    if (alpha <= 0.004 || w <= 0.5 || h <= 0.5) return
    shown(alpha, () => {
      c.beginPath()
      c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
      const g = horiz
        ? c.createLinearGradient(x, y, x + w, y)
        : c.createLinearGradient(x, y, x, y + h)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.22)))
      g.addColorStop(1, rgb(hue))
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, 0.55)
      c.lineWidth = lw
      c.stroke()
    })
  }

  return {
    WHITE, INK, COL, FONT, TAU,
    rgb, tint, edge, shown, ground, card, blobPath, fillLobe,
    halo, note, badge, ghostCore, arrow,
    orb, pepChain, quad3D, cidCell, orb3D,
    magBead3D, magnet3D, ev3D, oligoRibbon, biotin3D, abOligo, ligase3D,
    peak3D, bar3D,
  }
}

window.protCaption = (cues) => (t, { L }) => {
  let cur = cues[0]
  for (const q of cues) if (t >= q[0] - 1e-6) cur = q
  return L(cur[1], cur[2])
}
