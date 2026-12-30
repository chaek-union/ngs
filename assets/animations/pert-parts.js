/*
 * Pooled CRISPR, ORF 스크린과 혈통 바코드 scRNA-seq 장(N7, 임시 ch48) 공용 입체 부품 (v2).
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 저채도 파스텔+INK 58% 균일 윤곽선,
 * blob+fillLobe 좌상단 광원 3D 음영, back/middle/front 3층 깊이 분리, 3중 리본 DNA/RNA와 각진 6각 캡시드/Cas9/중합효소/뉴클레오솜/액적/세포,
 * 절제된 halo와 4px 외곽선 note) 및 전 뷰포트 최소 11 px 비축척 타이포그래피를 구현한다.
 * 의존: player.js (motion 제공, view.font = Pretendard 그대로 사용).
 */
window.pertParts = (c, t, view) => {
  const { clamp, mix, phase } = motion
  const clampR = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  const TAU = 2 * Math.PI
  const MINUS = '\u2212'
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]
  const DARK_TXT = [223, 234, 236]
  const FONT = view.font

  // 인쇄 CVD 6색과 1:1 대응하는 저채도 파스텔 RGB 매핑
  const COL = {
    crispr: [110, 152, 208],     // PERT_CRISPR (CRISPRn/i, CROP-seq, SCEPTRE)
    crisprDeep: [54, 102, 168],
    lineage: [96, 178, 156],     // PERT_LINEAGE (DARLIN, Spatio-DARLIN, MethylTree)
    lineageDeep: [40, 128, 106],
    edit: [228, 134, 96],        // PERT_EDIT (CRISPRa, ABE/CBE, 압축, 다세대 분기)
    editDeep: [186, 78, 38],
    noise: [182, 140, 198],      // PERT_NOISE (스왑, ambient, 탈락, 약물 병목)
    noiseDeep: [132, 74, 150],
    orf: [238, 194, 84],         // PERT_ORF (ORF/TFome 바코드, 게이트키퍼, WPRE)
    orfText: [116, 96, 48],      // #746030 (#F1F5F7 바탕 WCAG 대비 5.54:1)
    mark: [255, 206, 76],
    sand: [226, 204, 160],       // 히스톤 뉴클레오솜
    grey: [194, 204, 210],       // PERT_NEUTRAL (정적 바코드/비표적 대조)
    greyDeep: [96, 110, 118],
    slate: [128, 152, 178],
  }

  // 전 책 공통 염기 고정 색 (항상 글자 병기)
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
    c.fillStyle = rgb(fillCol)
    c.fillText(str, x, y + 0.5)
    c.restore()
  }

  function badge(x, y, str, hue, { alpha = 1, size = 11.5, dark = false } = {}) {
    if (alpha <= 0.004 || !str) return
    const s = Math.max(11, size)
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

  /** 원리 5: 3중 리본 가닥 (외곽선 -> 본체 -> 상단 광택) */
  function ribbon(pts, hue, w = 4.6, { alpha = 1, back = false, dash = null, darkEdge = false } = {}) {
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

  /** 3중 리본 이중나선 DNA (뒤 가닥 -> 염기쌍 가로대 -> 앞 가닥) */
  function dnaHelix(x0, x1, y, { amp = 6.5, period = 48, phaseOff = 0, w = 3.8, colA = COL.slate, colB = COL.crispr, alpha = 1 } = {}) {
    if (alpha <= 0.004) return
    const steps = Math.max(12, Math.round((x1 - x0) / 4))
    const topPts = [], botPts = []
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (i / steps) * (x1 - x0)
      const ph = ((x - x0) / period) * TAU + phaseOff
      const dy = Math.sin(ph) * amp
      topPts.push([x, y + dy])
      botPts.push([x, y - dy])
    }
    shown(alpha, () => {
      ribbon(botPts, colB, w, { back: true })
      c.strokeStyle = 'rgba(70, 92, 104, 0.45)'
      c.lineWidth = 1.4
      for (let i = 2; i < steps; i += 3) {
        c.beginPath()
        c.moveTo(topPts[i][0], topPts[i][1])
        c.lineTo(botPts[i][0], botPts[i][1])
        c.stroke()
      }
      ribbon(topPts, colA, w)
    })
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

  /** 원리 4: 3층 깊이 분리 Cas9/dCas9 복합체 (back 본체+홈 음영 -> middle DNA -> front 앞쪽 로브).
   *  효과기 라벨은 c.scale(sc, sc) 바깥 논리 좌표에서 최소 11.2 px로 그려 전 뷰포트 11 px 규격을 보장한다.
   */
  function cas9Back(cx, cy, sc = 1, hue = COL.crispr, { alpha = 1, effector = null, effHue = COL.edit, effLbl = '' } = {}) {
    shown(alpha, () => {
      c.save()
      c.translate(cx, cy)
      c.scale(sc, sc)
      const body = blobPath([
        [-32, -8], [-26, -28], [0, -34], [26, -26], [34, -6], [24, 14], [0, 18], [-24, 12],
      ])
      fillLobe(body, hue, 0, -10, 38, 1.4 / Math.max(sc, 0.55))
      c.save()
      c.clip(body)
      c.fillStyle = rgb(tint(hue, INK, 0.35), 0.32)
      c.fillRect(-38, -7, 76, 14)
      c.restore()
      c.restore()

      // 효과기 로브 및 비축척 논리 라벨 (최소 11.2 px 보장)
      if (effector) {
        const effSc = Math.max(sc, 0.78)
        const lx0 = cx + 20 * sc
        const ly0 = cy - 22 * sc
        const ex = cx + 44 * effSc
        const ey = cy - 30 * effSc
        const rx = 24 * effSc
        const ry = 13 * effSc
        c.strokeStyle = edge(effHue, 0.62)
        c.lineWidth = 1.9
        c.beginPath()
        c.moveTo(lx0, ly0)
        c.quadraticCurveTo((lx0 + ex) / 2, ey, ex - rx * 0.72, ey)
        c.stroke()
        const eff = blobPath([
          [ex - rx, ey - ry * 0.55],
          [ex, ey - ry],
          [ex + rx, ey - ry * 0.50],
          [ex + rx, ey + ry * 0.55],
          [ex, ey + ry],
          [ex - rx, ey + ry * 0.55],
        ])
        fillLobe(eff, effHue, ex, ey, Math.max(rx, ry) * 1.08, 1.35)
        if (effLbl) {
          note(ex, ey, effLbl, 1, { size: 11.2, weight: 600, color: INK, outline: true })
        }
      }
    })
  }

  function cas9Front(cx, cy, sc = 1, hue = COL.crispr, { alpha = 1 } = {}) {
    shown(alpha, () => {
      c.save()
      c.translate(cx, cy)
      c.scale(sc, sc)
      const jaw = blobPath([
        [-22, 4], [-8, 0], [10, 0], [22, 5], [16, 16], [0, 18], [-16, 15],
      ])
      fillLobe(jaw, tint(hue, WHITE, 0.14), 0, 9, 22, 1.35 / Math.max(sc, 0.55))
      c.restore()
    })
  }

  /** 원리 4: 3층 깊이 분리 RNA 중합효소 복합체 (back -> middle RNA -> front) */
  function rnaPolBack(cx, cy, sc = 1, hue = COL.lineage, { alpha = 1 } = {}) {
    shown(alpha, () => {
      c.save()
      c.translate(cx, cy)
      c.scale(sc, sc)
      const body = blobPath([
        [-24, -4], [-18, -22], [6, -24], [24, -10], [20, 12], [-4, 15], [-22, 8],
      ])
      fillLobe(body, hue, 0, -6, 28, 1.35 / Math.max(sc, 0.55))
      c.save()
      c.clip(body)
      c.fillStyle = rgb(tint(hue, INK, 0.36), 0.30)
      c.fillRect(-28, -5, 56, 10)
      c.restore()
      c.restore()
    })
  }

  function rnaPolFront(cx, cy, sc = 1, hue = COL.lineage, { alpha = 1 } = {}) {
    shown(alpha, () => {
      c.save()
      c.translate(cx, cy)
      c.scale(sc, sc)
      const clampLobe = blobPath([
        [-16, 2], [-4, -1], [12, 1], [16, 10], [2, 14], [-14, 11],
      ])
      fillLobe(clampLobe, tint(hue, WHITE, 0.18), 0, 7, 16, 1.3 / Math.max(sc, 0.55))
      c.restore()
    })
  }

  /** 3D 히스톤 뉴클레오솜 원통 (닫힌 염색질 표현) */
  function nucleosome(cx, cy, r = 13, { alpha = 1 } = {}) {
    shown(alpha, () => {
      orb(cx, cy, r, COL.sand, { lw: 1.3 })
      c.strokeStyle = edge(COL.slate, 0.58)
      c.lineWidth = 3.6
      c.beginPath()
      c.ellipse(cx, cy - 2, r * 1.12, r * 0.42, -0.18, 0.15, Math.PI - 0.15)
      c.stroke()
      c.strokeStyle = rgb(COL.slate)
      c.lineWidth = 2.2
      c.stroke()
    })
  }

  /** 원리 5: 각진 6각 입체 렌티바이러스 캡시드 + 내부 면 분할선 + 외피 당단백질 스파이크 */
  function virion(cx, cy, r = 19, hue = COL.crispr, { alpha = 1 } = {}) {
    shown(alpha, () => {
      const verts = []
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 2
        verts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
      }
      // 외피 스파이크 6개
      c.strokeStyle = edge(hue, 0.62)
      c.lineWidth = 1.4
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 2
        const x1 = cx + r * Math.cos(a)
        const y1 = cy + r * Math.sin(a)
        const x2 = cx + (r + 4.5) * Math.cos(a)
        const y2 = cy + (r + 4.5) * Math.sin(a)
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke()
        c.fillStyle = rgb(tint(hue, WHITE, 0.25))
        c.beginPath(); c.arc(x2, y2, 2.0, 0, TAU); c.fill(); c.stroke()
      }
      // 각진 6각 캡시드 본체
      const hex = new Path2D()
      hex.moveTo(verts[0][0], verts[0][1])
      for (let i = 1; i < 6; i++) hex.lineTo(verts[i][0], verts[i][1])
      hex.closePath()
      fillLobe(hex, tint(hue, WHITE, 0.24), cx, cy, r * 1.15, 1.45)
      // 내부 정이십면체 삼각 면 분할선 (입체 캡시드 정체성)
      c.strokeStyle = edge(hue, 0.42)
      c.lineWidth = 0.9
      c.beginPath()
      c.moveTo(verts[0][0], verts[0][1]); c.lineTo(cx, cy)
      c.moveTo(verts[2][0], verts[2][1]); c.lineTo(cx, cy)
      c.moveTo(verts[4][0], verts[4][1]); c.lineTo(cx, cy)
      c.stroke()
    })
  }

  /** 유리 하이라이트가 있는 3D 미세유체 액적 (배경 층 + 전면 유리 광택 분리 지원) */
  function droplet(cx, cy, r = 28, hue = COL.grey, { alpha = 1, glass = true } = {}) {
    shown(alpha, () => {
      const g = c.createRadialGradient(cx - 0.32 * r, cy - 0.36 * r, r * 0.08, cx, cy, r)
      g.addColorStop(0, 'rgba(255,255,255,0.92)')
      g.addColorStop(0.62, rgb(tint(hue, WHITE, 0.72), 0.75))
      g.addColorStop(1, rgb(tint(hue, INK, 0.12), 0.55))
      c.fillStyle = g
      c.beginPath()
      c.arc(cx, cy, r, 0, TAU)
      c.fill()
      c.strokeStyle = edge(hue, 0.55)
      c.lineWidth = 1.4
      c.stroke()
      if (glass) dropletGlass(cx, cy, r)
    })
  }

  function dropletGlass(cx, cy, r = 28, { alpha = 1 } = {}) {
    shown(alpha, () => {
      c.strokeStyle = 'rgba(255,255,255,0.88)'
      c.lineWidth = 2.4
      c.beginPath()
      c.arc(cx, cy, r * 0.76, -Math.PI * 0.80, -Math.PI * 0.45)
      c.stroke()
    })
  }

  /** 입체 세포 + 핵 + 내부 바코드 띠 (단일 띠도 핵 아래 가늘게 정리) */
  function cell3d(cx, cy, r = 16, hue = COL.lineage, { alpha = 1, bands = [] } = {}) {
    shown(alpha, () => {
      orb(cx, cy, r, tint(hue, WHITE, 0.38), { lw: 1.35 })
      orb(cx, cy - r * 0.10, r * 0.44, hue, { lw: 1.0 })
      if (bands.length) {
        const totalW = bands.length === 1 ? r * 0.84 : r * 1.12
        const bw = totalW / bands.length
        const x0 = cx - totalW / 2
        const by = cy + r * 0.34
        for (let i = 0; i < bands.length; i++) {
          c.fillStyle = rgb(bands[i])
          c.strokeStyle = edge(bands[i], 0.65)
          c.lineWidth = 0.8
          c.fillRect(x0 + i * bw, by, Math.max(3, bw - 1), 3.8)
          c.strokeRect(x0 + i * bw, by, Math.max(3, bw - 1), 3.8)
        }
      }
    })
  }

  return {
    COL, BASE, WHITE, INK, DARK_TXT, FONT, MINUS, TAU,
    clamp, clampR, mix, phase, rgb, tint, edge, shown,
    ground, card, blobPath, fillLobe, halo, note, badge, orb,
    ribbon, dnaHelix, bar,
    cas9Back, cas9Front, rnaPolBack, rnaPolFront, nucleosome, virion, droplet, dropletGlass, cell3d,
  }
}
