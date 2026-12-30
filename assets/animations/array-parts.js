/*
 * SNP 마이크로어레이 장(N5, 임시 ch46) 개념 애니메이션 공용 입체 부품.
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 저채도 파스텔+INK 58% 균일 윤곽선,
 * blob+fillLobe 좌상단 광원 3D 음영, back/middle/front 3층 깊이 분리, 3중 리본 DNA와 실제 비드/플레이트 모양,
 * 절제된 halo와 4px 외곽선 note)를 구현한다.
 * 의존: player.js (motion 제공, view.font = Pretendard 그대로 사용).
 */
window.arrayParts = (c, t, view) => {
  const { clamp, mix, phase, seeded } = motion
  const clampR = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  const TAU = 2 * Math.PI
  const MINUS = '\u2212'
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]
  const DARK_TXT = [223, 234, 236]
  const FONT = view.font

  // design.md §3.1 저채도 파스텔 RGB 매핑 (인쇄 CVD 6색 1:1 대응)
  const COL = {
    blue: [110, 152, 208],       // INFINIUM_BLUE (Infinium 비드, allele A, H1, AA)
    blueDeep: [54, 102, 168],    // 강조 파랑 텍스트
    teal: [96, 178, 156],        // AXIOM_TEAL (Axiom, allele B, 초록 C/G, H2, AB, 보정/phasing 후)
    tealDeep: [40, 128, 106],    // 강조 청록 텍스트
    vermilion: [228, 134, 96],   // GAIN_VERMILION (CN=3, BB, 빨강 A/T 채널)
    vermilionDeep: [186, 78, 38],
    plum: [182, 140, 198],       // LOSS_PLUM (CN=1, HWE 붕괴, 배치 오류, 모자이크 소실)
    plumDeep: [132, 74, 150],
    amber: [238, 194, 84],       // LOH_AMBER (CN-LOH, GC 파동, A/T-C/G 모호성 본체)
    amberText: [116, 96, 48],    // #746030 (#F1F5F7 바탕 WCAG 대비 5.54:1)
    mark: [255, 206, 76],        // 활성 광채
    grey: [198, 208, 212],       // NEUTRAL_GREY (정상 CN=2 배경, 미호출 점, 잡음)
    slate: [132, 156, 182],      // 중립 DNA 골격
  }

  // ANIMATION-RULES.md §2 전 책 공통 염기 고정 색 (항상 글자 병기)
  const BASE = {
    A: [58, 142, 128],
    C: [92, 126, 178],
    G: [214, 150, 20],
    T: [214, 106, 84],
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

  /** 둥근 알약 배지 (밝은/어두운 카드 대응, 황갈색은 amberText 대비 5.54:1 자동 보장) */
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
      c.fillStyle = dark ? rgb(tint(hue, [16, 29, 35], 0.62), 0.92) : rgb(tint(hue, WHITE, 0.80))
      c.fill()
      c.strokeStyle = dark ? rgb(tint(hue, WHITE, 0.35), 0.8) : edge(hue, 0.48)
      c.lineWidth = 1.15
      c.stroke()
      c.fillStyle = dark ? rgb(DARK_TXT) : (isAmber ? rgb(COL.amberText) : rgb(tint(hue, INK, 0.68)))
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(str, bx + w / 2, y + 0.5)
    })
  }

  /** 원리 5: 3중 리본 DNA 단일 가닥 */
  function dnaRibbon(pts, hue, w = 5.2, { back = false, alpha = 1 } = {}) {
    if (pts.length < 2) return
    shown(alpha, () => {
      const trace = (dy = 0) => {
        c.beginPath()
        c.moveTo(pts[0][0], pts[0][1] + dy)
        for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1] + dy)
      }
      c.lineCap = 'round'
      c.lineJoin = 'round'
      // 1) 외곽선
      trace(0)
      c.strokeStyle = edge(hue, 0.60)
      c.lineWidth = w * 1.48
      c.stroke()
      // 2) 본체 색
      trace(0)
      c.strokeStyle = rgb(back ? tint(hue, INK, 0.22) : hue)
      c.lineWidth = w
      c.stroke()
      // 3) 앞쪽 가닥 광택 하이라이트
      if (!back) {
        trace(-0.22 * w)
        c.strokeStyle = rgb(tint(hue, WHITE, 0.55), 0.74)
        c.lineWidth = w * 0.26
        c.stroke()
      }
    })
  }

  /** 원리 5: 염기 타일 (전 책 고정 염기 색 + 글자 항상 병기) */
  function baseTile(x, y, w, h, letter, { alpha = 1, size = 11 } = {}) {
    const hue = BASE[letter] || COL.slate
    shown(alpha, () => {
      const g = c.createLinearGradient(x - w / 2, y - h / 2, x - w / 2, y + h / 2)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.36)))
      g.addColorStop(1, rgb(tint(hue, INK, 0.08)))
      c.beginPath()
      c.roundRect(x - w / 2, y - h / 2, w, h, 3.5)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, 0.58)
      c.lineWidth = 1.1
      c.stroke()
      c.font = `600 ${Math.max(11, size)}px ${FONT}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = '#ffffff'
      c.fillText(letter, x, y + 0.5)
    })
  }

  /** 원리 4: 유기적 3층 깊이 분리 효소 (back -> middle passFn -> front 집게 로브) */
  function enzyme3D(cx, cy, rx, ry, hue, passFn, { alpha = 1 } = {}) {
    shown(alpha, () => {
      // 뒤쪽 본체 (결합 홈 포함)
      const backPts = [
        [cx - rx, cy - ry * 0.2],
        [cx - rx * 0.65, cy - ry],
        [cx + rx * 0.2, cy - ry * 0.95],
        [cx + rx, cy - ry * 0.3],
        [cx + rx * 0.85, cy + ry * 0.72],
        [cx - rx * 0.15, cy + ry],
        [cx - rx * 0.92, cy + ry * 0.62],
      ]
      const backP = blobPath(backPts)
      fillLobe(backP, tint(hue, INK, 0.10), cx, cy, Math.max(rx, ry) * 1.15, 1.45)

      // 내부 결합 홈 음영
      c.save()
      c.clip(backP)
      c.fillStyle = rgb(tint(hue, INK, 0.38), 0.26)
      c.beginPath()
      c.roundRect(cx - rx * 1.05, cy - ry * 0.28, rx * 2.1, ry * 0.56, 8)
      c.fill()
      c.restore()

      // 가운데 통과 분자 (DNA / 프로브 / ddNTP)
      if (passFn) passFn()

      // 앞쪽 집게 로브 (DNA 위를 감싸는 입체 돌출부)
      const frontPts = [
        [cx - rx * 0.55, cy + ry * 0.14],
        [cx - rx * 0.15, cy - ry * 0.04],
        [cx + rx * 0.52, cy + ry * 0.08],
        [cx + rx * 0.64, cy + ry * 0.62],
        [cx - rx * 0.08, cy + ry * 0.84],
        [cx - rx * 0.62, cy + ry * 0.56],
      ]
      const frontP = blobPath(frontPts)
      fillLobe(frontP, tint(hue, WHITE, 0.12), cx, cy + ry * 0.35, rx * 0.85, 1.35)
    })
  }

  /** 입체 구슬 (실리카 비드, 형광체, 클러스터 점) */
  function bead3D(x, y, r, hue, { alpha = 1, dark = false, label = '', size = 11 } = {}) {
    shown(alpha, () => {
      const g = c.createRadialGradient(x - 0.34 * r, y - 0.40 * r, r * 0.08, x, y, r)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.72)))
      g.addColorStop(0.52, rgb(hue))
      g.addColorStop(1, rgb(tint(hue, INK, 0.26)))
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = dark ? rgb(tint(hue, WHITE, 0.52)) : edge(hue, 0.58)
      c.lineWidth = Math.max(1.0, r * 0.13)
      c.stroke()
      if (label) {
        note(x, y, label, 1, { size: Math.max(11, size), weight: 600, color: INK, outline: true })
      }
    })
  }

  /** 화살표 */
  function arrow(x1, y1, x2, y2, hue = INK, { lw = 1.6, head = 7, alpha = 1, dash = null } = {}) {
    shown(alpha, () => {
      const ang = Math.atan2(y2 - y1, x2 - x1)
      c.save()
      if (dash) c.setLineDash(dash)
      c.beginPath()
      c.moveTo(x1, y1)
      c.lineTo(x2 - Math.cos(ang) * head * 0.5, y2 - Math.sin(ang) * head * 0.5)
      c.strokeStyle = Array.isArray(hue) ? rgb(hue) : hue
      c.lineWidth = lw
      c.stroke()
      c.setLineDash([])
      c.beginPath()
      c.moveTo(x2, y2)
      c.lineTo(x2 - Math.cos(ang - 0.45) * head, y2 - Math.sin(ang - 0.45) * head)
      c.lineTo(x2 - Math.cos(ang + 0.45) * head, y2 - Math.sin(ang + 0.45) * head)
      c.closePath()
      c.fillStyle = Array.isArray(hue) ? rgb(hue) : hue
      c.fill()
      c.restore()
    })
  }

  return {
    COL, BASE, WHITE, INK, DARK_TXT, FONT, TAU, MINUS, clampR,
    rgb, tint, edge, shown, ground, card,
    blobPath, fillLobe, halo, note, badge,
    dnaRibbon, baseTile, enzyme3D, bead3D, arrow,
  }
}

window.arrayCaption = (cues) => (t, { L }) => {
  let out = cues[0]
  for (const row of cues) {
    if (t >= row[0]) out = row
  }
  return L(out[1], out[2])
}
