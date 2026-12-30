/*
 * eCLIP, RIP-seq와 Ribo-seq 장(N6, 임시 ch47) 개념 애니메이션 공용 입체 부품.
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 저채도 파스텔+INK 58% 균일 윤곽선,
 * blob+fillLobe 좌상단 광원 3D 음영, back/middle/front 3층 깊이 분리, 3중 리본 RNA와 입체 리보솜/효소 모양,
 * 절제된 halo와 4px 외곽선 note)를 구현한다.
 * 의존: player.js (motion 제공, view.font = Pretendard 그대로 사용).
 */
window.rbpParts = (c, t, view) => {
  const { clamp, mix, phase } = motion
  const clampR = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  const TAU = 2 * Math.PI
  const MINUS = '\u2212'
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]
  const DARK_TXT = [223, 234, 236]
  const FONT = view.font

  // design.md 3.1 저채도 파스텔 RGB 매핑 (인쇄 CVD 6색 1:1 대응)
  const COL = {
    clip: [110, 152, 208],       // RBP_CLIP (표적 RBP, eCLIP, 60S 대단위체, LR-Ribo-STAMP)
    clipDeep: [54, 102, 168],
    ribo: [96, 178, 156],        // RBP_RIBO (40S 소단위체, Frame 0 P-site, Ribo-ITP 집속 띠)
    riboDeep: [40, 128, 106],
    cross: [228, 134, 96],       // RBP_CROSSLINK (UV/4SU 가교, 펩타이드 흉터, RT 절단, RIBOmap 나노볼)
    crossDeep: [186, 78, 38],
    bg: [182, 140, 198],         // RBP_BG (PCR 중복, SMInput depletion 배경, 비특이 재결합)
    bgDeep: [132, 74, 150],
    motif: [238, 194, 84],       // RBP_MOTIF (motif, UMI, 18S 스플린트)
    motifText: [116, 96, 48],    // #746030 (#F1F5F7 바탕 WCAG 대비 5.54:1)
    mark: [255, 206, 76],
    grey: [198, 208, 212],       // RBP_NEUTRAL (배경 RNA, 미정렬 잡음, MALAT1)
    slate: [132, 156, 182],
  }

  // ANIMATION-RULES.md 2 전 책 공통 염기 고정 색 (항상 글자 병기)
  const BASE = {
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
    c.fillRect(0, 0, 820, 960)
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

  /** 원리 3: 좌상단 광원 3-stop 입체 로브 채움 + 조화로운 진한 균일 윤곽선 */
  function fillLobe(path, hue, gx, gy, r, lw = 1.4, darkEdge = false) {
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

  /** 원리 6: 외곽선 이름표 (Pretendard 400/600, >=11px) */
  function note(x, y, str, alpha = 1, { size = 12.5, weight = 600, align = 'center', color = null, dark = false, outline = true } = {}) {
    if (alpha <= 0.004 || !str) return
    const w = weight >= 500 ? 600 : 400
    const s = Math.max(11, size)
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
    c.fillStyle = Array.isArray(fillCol) ? rgb(fillCol) : fillCol
    c.fillText(str, x, y + 0.5)
    c.restore()
  }

  /** 둥근 알약 배지 */
  function badge(x, y, str, hue, { size = 11.5, alpha = 1, padX = 8, h = 21, align = 'center', dark = false, isAmber = false } = {}) {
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
      c.fillStyle = dark ? rgb(tint(hue, [16, 29, 35], 0.60), 0.92) : rgb(tint(hue, WHITE, 0.80))
      c.fill()
      c.strokeStyle = dark ? rgb(tint(hue, WHITE, 0.45), 0.85) : edge(hue, 0.55)
      c.lineWidth = 1.15
      c.stroke()
      const txtCol = dark ? DARK_TXT : isAmber ? COL.motifText : tint(hue, INK, 0.48)
      c.fillStyle = rgb(txtCol)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(str, bx + w / 2, y + 0.5)
    })
  }

  /** 입체 구슬 (가교 흉터, 편집 도장, 나노볼 코어) */
  function orb(x, y, r, hue, { alpha = 1, lw = 1.25, darkEdge = false, label = '', labelSize = 11 } = {}) {
    shown(alpha, () => {
      const g = c.createRadialGradient(x - 0.32 * r, y - 0.38 * r, r * 0.08, x, y, r)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.68)))
      g.addColorStop(0.55, rgb(tint(hue, WHITE, 0.14)))
      g.addColorStop(1, rgb(tint(hue, INK, 0.18)))
      c.fillStyle = g
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fill()
      c.strokeStyle = darkEdge ? rgb(tint(hue, WHITE, 0.50)) : edge(hue, 0.58)
      c.lineWidth = lw
      c.stroke()
      if (label) {
        c.font = `600 ${Math.max(11, labelSize)}px ${FONT}`
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillStyle = '#ffffff'
        c.fillText(label, x, y + 0.5)
      }
    })
  }

  /** 원리 5: 3중 리본 단일가닥 RNA/cDNA (외곽선 -> 본체 -> 상단 광택) */
  function ribbon(pts, hue, w = 5.2, { back = false, alpha = 1, darkEdge = false, dash = null } = {}) {
    if (pts.length < 2 || alpha <= 0.004) return
    shown(alpha, () => {
      const strokePts = (dy = 0) => {
        c.beginPath()
        c.moveTo(pts[0][0], pts[0][1] + dy)
        for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] + dy)
        c.stroke()
      }
      if (dash) c.setLineDash(dash)
      c.lineCap = 'round'
      c.lineJoin = 'round'
      // 1) 조화로운 진한 외곽선
      c.strokeStyle = darkEdge ? rgb(tint(hue, WHITE, 0.36)) : edge(hue, 0.60)
      c.lineWidth = w * 1.48
      strokePts(0)
      // 2) 본체 색
      c.strokeStyle = rgb(back ? tint(hue, INK, 0.22) : hue)
      c.lineWidth = w
      strokePts(0)
      // 3) 앞쪽 가닥 광택 하이라이트
      if (!back && !dash) {
        c.strokeStyle = rgb(tint(hue, WHITE, 0.56), 0.74)
        c.lineWidth = Math.max(1.1, w * 0.26)
        strokePts(-0.22 * w)
      }
      c.setLineDash([])
    })
  }

  /** 염기 타일 (ANIMATION-RULES.md 2 고정 색 + 항상 글자 병기) */
  function baseTile(x, y, letter, { w = 18, h = 20, alpha = 1, glow = 0 } = {}) {
    const col = BASE[letter] || COL.grey
    shown(alpha, () => {
      if (glow > 0.01) halo(x, y, Math.max(w, h) * 0.95, COL.mark, glow * 0.8)
      const bx = x - w / 2
      const by = y - h / 2
      const g = c.createLinearGradient(0, by, 0, by + h)
      g.addColorStop(0, rgb(tint(col, WHITE, 0.36)))
      g.addColorStop(1, rgb(tint(col, INK, 0.08)))
      c.beginPath()
      c.roundRect(bx, by, w, h, 4.5)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(col, 0.56)
      c.lineWidth = 1.25
      c.stroke()
      c.font = `600 ${Math.max(11, Math.min(13, h * 0.64))}px ${FONT}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#ffffff'
      c.fillText(letter, x, y + 0.5)
    })
  }

  /** 원리 3 & 4: 3층 유기적 RBP 단백질 (back 뒤쪽 결합 홈 -> RNA -> front 앞쪽 로브) */
  function rbpBack(cx, cy, rx, ry, hue, { alpha = 1, sc = 1 } = {}) {
    shown(alpha, () => {
      const pts = [
        [cx - rx * 0.95, cy - ry * 0.15],
        [cx - rx * 0.68, cy - ry * 0.92],
        [cx + rx * 0.10, cy - ry * 1.02],
        [cx + rx * 0.82, cy - ry * 0.72],
        [cx + rx * 1.00, cy + ry * 0.06],
        [cx + rx * 0.64, cy + ry * 0.84],
        [cx - rx * 0.14, cy + ry * 0.94],
        [cx - rx * 0.84, cy + ry * 0.64],
      ]
      const p = blobPath(pts)
      const lw = 1.4 / Math.max(sc, 0.55)
      fillLobe(p, hue, cx, cy, Math.max(rx, ry) * 1.12, lw)
      // 내부 결합 홈 clip 음영
      c.save()
      c.clip(p)
      c.fillStyle = rgb(tint(hue, INK, 0.36), 0.32)
      c.beginPath()
      c.ellipse(cx, cy + ry * 0.44, rx * 0.76, ry * 0.34, 0, 0, TAU)
      c.fill()
      c.restore()
    })
  }

  function rbpFront(cx, cy, rx, ry, hue, { alpha = 1, sc = 1 } = {}) {
    shown(alpha, () => {
      const pts = [
        [cx - rx * 0.56, cy + ry * 0.18],
        [cx - rx * 0.22, cy - ry * 0.06],
        [cx + rx * 0.30, cy - ry * 0.04],
        [cx + rx * 0.58, cy + ry * 0.22],
        [cx + rx * 0.34, cy + ry * 0.68],
        [cx - rx * 0.30, cy + ry * 0.66],
      ]
      const p = blobPath(pts)
      const lw = 1.35 / Math.max(sc, 0.55)
      fillLobe(p, tint(hue, WHITE, 0.14), cx, cy + ry * 0.28, rx * 0.72, lw)
    })
  }

  /** 입체 Y자 항체 */
  function antibody(cx, cy, hue, { sc = 1, alpha = 1 } = {}) {
    shown(alpha, () => {
      const lw = 1.4 / Math.max(sc, 0.55)
      const drawArm = (x1, y1, x2, y2, w) => {
        c.lineCap = 'round'
        c.strokeStyle = edge(hue, 0.60)
        c.lineWidth = w * 1.45 + lw * 0.5
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke()
        c.strokeStyle = rgb(tint(hue, WHITE, 0.18))
        c.lineWidth = w
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke()
      }
      drawArm(cx, cy - 22 * sc, cx, cy - 4 * sc, 5.2 * sc)
      drawArm(cx, cy - 4 * sc, cx - 14 * sc, cy + 12 * sc, 4.6 * sc)
      drawArm(cx, cy - 4 * sc, cx + 14 * sc, cy + 12 * sc, 4.6 * sc)
    })
  }

  /** 3층 역전사효소 (RT) */
  function rtBack(cx, cy, sc, hue, alpha = 1) {
    shown(alpha, () => {
      const rx = 20 * sc, ry = 18 * sc
      const p = blobPath([
        [cx - rx * 0.95, cy - ry * 0.15],
        [cx - rx * 0.55, cy - ry * 0.95],
        [cx + rx * 0.45, cy - ry * 0.92],
        [cx + rx * 0.98, cy - ry * 0.20],
        [cx + rx * 0.80, cy + ry * 0.85],
        [cx - rx * 0.10, cy + ry * 0.96],
        [cx - rx * 0.85, cy + ry * 0.72],
      ])
      fillLobe(p, hue, cx, cy, rx * 1.15, 1.4 / Math.max(sc, 0.55))
      c.save(); c.clip(p)
      c.fillStyle = rgb(tint(hue, INK, 0.42), 0.30)
      c.fillRect(cx - rx, cy - 5 * sc, rx * 2, 12 * sc)
      c.restore()
    })
  }

  function rtFront(cx, cy, sc, hue, alpha = 1) {
    shown(alpha, () => {
      const rx = 14 * sc, ry = 10 * sc
      const p = blobPath([
        [cx - rx * 0.85, cy + 2 * sc],
        [cx - rx * 0.25, cy - ry * 0.35],
        [cx + rx * 0.55, cy - ry * 0.20],
        [cx + rx * 0.90, cy + ry * 0.55],
        [cx + rx * 0.20, cy + ry * 1.15],
        [cx - rx * 0.65, cy + ry * 0.95],
      ])
      fillLobe(p, tint(hue, WHITE, 0.16), cx, cy + 4 * sc, rx * 1.1, 1.35 / Math.max(sc, 0.55))
    })
  }

  /** 원리 3 & 4: 3층 80S 리보솜 (back 60S+40S 본체 및 mRNA 통로 음영 -> mRNA -> front 앞쪽 40S/60S 집게) */
  function ribo80sBack(cx, cy, sc = 1, { col60 = COL.clip, col40 = COL.ribo, alpha = 1, darkEdge = false, showEPA = true } = {}) {
    shown(alpha, () => {
      const lw = 1.45 / Math.max(sc, 0.55)
      // 60S 대단위체 (상단 돔)
      const p60 = blobPath([
        [cx - 38 * sc, cy - 4 * sc],
        [cx - 34 * sc, cy - 28 * sc],
        [cx - 6 * sc, cy - 38 * sc],
        [cx + 26 * sc, cy - 32 * sc],
        [cx + 40 * sc, cy - 10 * sc],
        [cx + 30 * sc, cy + 4 * sc],
        [cx - 28 * sc, cy + 4 * sc],
      ])
      fillLobe(p60, col60, cx, cy - 18 * sc, 42 * sc, lw, darkEdge)
      // 60S 내부 E, P, A 포켓 음영
      if (showEPA) {
        c.save(); c.clip(p60)
        for (const [dx, lbl] of [[-16, 'E'], [0, 'P'], [16, 'A']]) {
          const px = cx + dx * sc
          const py = cy - 14 * sc
          c.beginPath()
          c.roundRect(px - 6.2 * sc, py - 9 * sc, 12.4 * sc, 17 * sc, 4 * sc)
          c.fillStyle = rgb(tint(col60, INK, 0.34), 0.28)
          c.fill()
          c.strokeStyle = rgb(tint(col60, INK, 0.52), 0.50)
          c.lineWidth = 0.9
          c.stroke()
          c.font = `600 ${Math.max(11, 11.5 * sc)}px ${FONT}`
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.fillStyle = rgb(INK)
          c.fillText(lbl, px, py)
        }
        c.restore()
      }
      // 40S 소단위체 뒤쪽 받침
      const p40 = blobPath([
        [cx - 30 * sc, cy + 4 * sc],
        [cx + 30 * sc, cy + 4 * sc],
        [cx + 32 * sc, cy + 16 * sc],
        [cx + 12 * sc, cy + 23 * sc],
        [cx - 16 * sc, cy + 22 * sc],
        [cx - 32 * sc, cy + 14 * sc],
      ])
      fillLobe(p40, col40, cx, cy + 12 * sc, 30 * sc, lw, darkEdge)
    })
  }

  function ribo80sFront(cx, cy, sc = 1, { col40 = COL.ribo, alpha = 1, darkEdge = false } = {}) {
    shown(alpha, () => {
      const lw = 1.35 / Math.max(sc, 0.55)
      const pLip = blobPath([
        [cx - 22 * sc, cy + 9 * sc],
        [cx + 22 * sc, cy + 9 * sc],
        [cx + 24 * sc, cy + 16 * sc],
        [cx + 4 * sc, cy + 20 * sc],
        [cx - 20 * sc, cy + 17 * sc],
      ])
      fillLobe(pLip, tint(col40, WHITE, 0.16), cx, cy + 14 * sc, 24 * sc, lw, darkEdge)
    })
  }

  /** UV 광자 지그재그 화살표 */
  function uvBolt(x, y0, y1, hue, alpha = 1) {
    shown(alpha, () => {
      const ym = (y0 + y1) / 2
      const pts = [[x, y0], [x - 5, ym - 3], [x + 4, ym + 2], [x - 1, y1]]
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.strokeStyle = edge(hue, 0.50)
      c.lineWidth = 3.2
      c.beginPath(); c.moveTo(...pts[0])
      for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i])
      c.stroke()
      c.strokeStyle = rgb(hue)
      c.lineWidth = 1.9
      c.stroke()
      // 화살촉
      const [ax, ay] = pts[pts.length - 1]
      c.fillStyle = rgb(hue)
      c.beginPath()
      c.moveTo(ax, ay + 4)
      c.lineTo(ax - 4.5, ay - 3)
      c.lineTo(ax + 4.5, ay - 3)
      c.closePath()
      c.fill()
    })
  }

  /** 곡선 트랙 (수직 그라데이션 채움 + 1.5px 테두리 또는 점선 잔상) */
  function trackCurve(pts, baseY, hue, { alpha = 1, ghost = false } = {}) {
    if (pts.length < 2 || alpha <= 0.004) return
    shown(alpha, () => {
      if (ghost) {
        c.save()
        c.setLineDash([4, 3.5])
        c.strokeStyle = rgb(tint(hue, INK, 0.35), 0.72)
        c.lineWidth = 1.35
        c.beginPath()
        c.moveTo(pts[0][0], pts[0][1])
        for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1])
        c.stroke()
        c.restore()
        return
      }
      const minY = Math.min(...pts.map((p) => p[1]))
      const g = c.createLinearGradient(0, minY, 0, baseY)
      g.addColorStop(0, rgb(hue, 0.52))
      g.addColorStop(1, rgb(hue, 0.08))
      c.beginPath()
      c.moveTo(pts[0][0], baseY)
      for (const [px, py] of pts) c.lineTo(px, py)
      c.lineTo(pts[pts.length - 1][0], baseY)
      c.closePath()
      c.fillStyle = g
      c.fill()

      c.beginPath()
      c.moveTo(pts[0][0], pts[0][1])
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1])
      c.strokeStyle = edge(hue, 0.56)
      c.lineWidth = 1.65
      c.stroke()
    })
  }

  /** 둥근 그라데이션 막대 (유형 B) */
  function bar(x, y, w, h, hue, { alpha = 1, ghost = false, r = 4 } = {}) {
    if (alpha <= 0.004 || h <= 0.5) return
    shown(alpha, () => {
      c.beginPath()
      c.roundRect(x, y, w, h, [r, r, 1, 1])
      if (ghost) {
        c.setLineDash([3.5, 3])
        c.strokeStyle = rgb(tint(hue, INK, 0.32), 0.72)
        c.lineWidth = 1.25
        c.stroke()
        c.setLineDash([])
        return
      }
      const g = c.createLinearGradient(0, y, 0, y + h)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.32)))
      g.addColorStop(1, rgb(hue))
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, 0.58)
      c.lineWidth = 1.2
      c.stroke()
    })
  }

  return {
    clamp, mix, phase, clampR, TAU, MINUS, WHITE, INK, DARK_TXT, FONT, COL, BASE,
    rgb, tint, edge, shown, ground, card, blobPath, fillLobe, halo, note, badge,
    orb, ribbon, baseTile, rbpBack, rbpFront, antibody, rtBack, rtFront,
    ribo80sBack, ribo80sFront, uvBolt, trackCurve, bar,
  }
}
