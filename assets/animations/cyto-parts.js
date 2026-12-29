/*
 * 유세포분석과 질량세포측정 장(N4, 임시 ch45) 개념 애니메이션 공용 입체 부품.
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리, 저채도 파스텔+INK 58% 균일 윤곽선,
 * blob+fillLobe 좌상단 광원 3D 음영, back/middle/front 3층 깊이 분리, 실제 계측 장비 및 유기적 세포 모양,
 * 절제된 halo와 4px 외곽선 note)를 구현한다.
 * 의존: player.js (motion 제공). PyeojinGothic 400/600만 사용한다.
 */
window.cytoParts = (c, t, view) => {
  const { clamp, mix, phase, seeded } = motion
  const TAU = 2 * Math.PI
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]
  const DARK_TXT = [223, 234, 236]
  const FONT = `PyeojinGothic, ${view.font}`

  // design.md §3.1 저채도 파스텔 RGB 매핑 (인쇄 CVD 6색 1:1 대응)
  const COL = {
    blue: [110, 152, 208],       // OPTICAL_BLUE (광학 FACS, FITC/APC, 단일세포)
    blueGlow: [126, 184, 246],   // 다크 카드 위 광학 청색 광선
    teal: [96, 178, 156],        // SPECTRAL_TEAL (분광 FACS, APD, AF 추출, NNLS)
    tealDeep: [56, 148, 128],    // 강조 청록
    vermilion: [228, 134, 96],   // CYTOF_VERMILION (CyTOF, 정상 란탄족, ICP 외피)
    vermilionDeep: [216, 110, 68],
    plum: [182, 140, 198],       // IMAGING_PLUM (ICS/FIRE, AF647, 이중체/FMO 경보)
    plumDeep: [166, 114, 184],
    amber: [238, 194, 84],       // AMBER_GOLD (여기 광자, Pd 바코드, 자가형광 AF)
    mark: [255, 206, 76],        // 활성 광채
    grey: [198, 208, 212],       // NEUTRAL_GREY (미염색, <75 Da 제거 원소)
    slate: [150, 166, 174],      // 장비 구조 중립 슬레이트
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
    c.fillRect(0, 0, 800, 960)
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

  /** 원리 6: 외곽선 이름표 (PyeojinGothic 400/600, >=11px) */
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

  /** 둥근 알약 배지 (밝은/어두운 카드 모두 대응) */
  function badge(x, y, str, hue, { size = 11.5, alpha = 1, padX = 8, h = 21, align = 'center', dark = false } = {}) {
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
      c.fillStyle = dark ? rgb(tint(hue, [16, 29, 35], 0.62), 0.92) : rgb(tint(hue, WHITE, 0.78))
      c.fill()
      c.strokeStyle = dark ? rgb(tint(hue, WHITE, 0.35), 0.8) : edge(hue, 0.45)
      c.lineWidth = 1.15
      c.stroke()
      c.fillStyle = dark ? rgb(DARK_TXT) : rgb(tint(hue, INK, 0.68))
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(str, bx + w / 2, y + 0.5)
    })
  }

  /** 입체 구슬 (광자, 금속 이온, 보정 비드) */
  function bead3D(x, y, r, hue, { alpha = 1, dark = false, label = '', size = 11 } = {}) {
    shown(alpha, () => {
      const g = c.createRadialGradient(x - 0.34 * r, y - 0.40 * r, r * 0.08, x, y, r)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.72)))
      g.addColorStop(0.52, rgb(hue))
      g.addColorStop(1, rgb(tint(hue, INK, 0.28)))
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = dark ? rgb(tint(hue, WHITE, 0.52)) : edge(hue, 0.58)
      c.lineWidth = Math.max(1.0, r * 0.14)
      c.stroke()
      if (label) {
        note(x, y, label, 1, { size: Math.max(11, size), weight: 600, color: INK, outline: true })
      }
    })
  }

  /** 유기적 3차 베지어 세포 + 핵 + 표면 태그 */
  function cell3D(x, y, r, { bodyCol = COL.grey, nucCol = COL.blue, tags = [], alpha = 1, dark = false, seed = 1, nuclearGlow = 0 } = {}) {
    shown(alpha, () => {
      const n = 10
      const pts = []
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU
        const wob = 1 + 0.07 * Math.sin(a * 3 + seed * 1.7) + 0.04 * Math.cos(a * 2 - seed)
        pts.push([x + Math.cos(a) * r * wob, y + Math.sin(a) * r * wob])
      }
      const outer = blobPath(pts)
      fillLobe(outer, bodyCol, x, y, r * 1.08, 1.4, dark)

      // 핵 로브
      const nr = r * 0.48
      const npts = []
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU
        const wob = 1 + 0.05 * Math.cos(a * 2 + seed)
        npts.push([x + r * 0.06 + Math.cos(a) * nr * wob, y + r * 0.03 + Math.sin(a) * nr * wob])
      }
      const nuc = blobPath(npts)
      fillLobe(nuc, nucCol, x + r * 0.06, y + r * 0.03, nr * 1.15, 1.25, dark)
      if (nuclearGlow > 0.01) {
        halo(x + r * 0.06, y + r * 0.03, nr * 1.8, nucCol, 0.55 * nuclearGlow)
      }

      // 표면 표지 태그 (항체/형광체/금속 구슬)
      tags.forEach((tg, idx) => {
        const ang = tg.angle !== undefined ? tg.angle : (idx / Math.max(tags.length, 1)) * TAU - 0.6
        const sx = x + Math.cos(ang) * (r * 0.96)
        const sy = y + Math.sin(ang) * (r * 0.96)
        const ex = x + Math.cos(ang) * (r * 1.32)
        const ey = y + Math.sin(ang) * (r * 1.32)
        c.beginPath()
        c.moveTo(sx, sy)
        c.lineTo(ex, ey)
        c.strokeStyle = dark ? rgb(DARK_TXT, 0.78) : edge(tg.col || COL.blue, 0.6)
        c.lineWidth = 1.4
        c.stroke()
        bead3D(ex, ey, Math.max(3.2, r * 0.22), tg.col || COL.blue, { dark })
      })
    })
  }

  /** 라운드 2톤 그라데이션 막대 (유형 B 표준) */
  function bar3D(x, y, w, h, hue, { alpha = 1, r = 4, dark = false } = {}) {
    if (h <= 0.5 || w <= 0.5) return
    shown(alpha, () => {
      const g = c.createLinearGradient(x, y, x, y + h)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.34)))
      g.addColorStop(1, rgb(tint(hue, INK, 0.08)))
      c.beginPath()
      c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
      c.fillStyle = g
      c.fill()
      c.strokeStyle = dark ? rgb(tint(hue, WHITE, 0.42)) : edge(hue, 0.56)
      c.lineWidth = 1.2
      c.stroke()
    })
  }

  /** 3층 깊이 분리 사중극자 (back -> passFn -> front) */
  function quadrupole3D(x, cy, w, gap, passFn) {
    const rodH = 8
    // Back upper & lower rods
    const drawRod = (rx, ry, rw, rh, front) => {
      const g = c.createLinearGradient(rx, ry, rx, ry + rh)
      g.addColorStop(0, rgb(tint(COL.slate, WHITE, front ? 0.58 : 0.32)))
      g.addColorStop(0.55, rgb(front ? COL.slate : tint(COL.slate, INK, 0.16)))
      g.addColorStop(1, rgb(tint(COL.slate, INK, front ? 0.35 : 0.48)))
      c.beginPath()
      c.roundRect(rx, ry, rw, rh, rh / 2)
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(COL.slate, 0.60)
      c.lineWidth = 1.2
      c.stroke()
    }
    drawRod(x + 4, cy - gap / 2 - rodH - 3, w - 8, rodH, false)
    drawRod(x + 4, cy + gap / 2 + 3, w - 8, rodH, false)
    if (passFn) passFn()
    drawRod(x, cy - gap / 2 - rodH * 0.5, w, rodH, true)
    drawRod(x, cy + gap / 2 - rodH * 0.5, w, rodH, true)
  }

  /** 아르곤 ICP 플라스마 토치 (~5,500 K 입체 불꽃) */
  function icpTorch3D(x, cy, w, r, pulse = 0) {
    // Quartz glass body
    const qW = w * 0.58
    const gq = c.createLinearGradient(x, cy - r, x, cy + r)
    gq.addColorStop(0, 'rgba(232,242,248,0.92)')
    gq.addColorStop(0.32, 'rgba(255,255,255,0.96)')
    gq.addColorStop(1, 'rgba(188,206,216,0.90)')
    c.beginPath()
    c.roundRect(x, cy - r, qW, r * 2, 4)
    c.fillStyle = gq
    c.fill()
    c.strokeStyle = edge(COL.slate, 0.55)
    c.lineWidth = 1.3
    c.stroke()

    // 3 RF copper-slate coils
    for (let i = 0; i < 3; i++) {
      const cx = x + qW * (0.36 + i * 0.22)
      const gc = c.createLinearGradient(cx - 3, cy - r - 4, cx + 3, cy + r + 4)
      gc.addColorStop(0, rgb(tint(COL.amber, WHITE, 0.45)))
      gc.addColorStop(0.5, rgb(COL.amber))
      gc.addColorStop(1, rgb(tint(COL.amber, INK, 0.35)))
      c.beginPath()
      c.roundRect(cx - 3, cy - r - 4, 6, r * 2 + 8, 2.5)
      c.fillStyle = gc
      c.fill()
      c.strokeStyle = edge(COL.amber, 0.58)
      c.lineWidth = 1.15
      c.stroke()
    }

    // Plasma flame outer + bright gold core
    const px0 = x + qW - 2
    const plLen = w * (0.46 + 0.04 * Math.sin(pulse * 4))
    halo(px0 + plLen * 0.45, cy, r * 1.9, COL.vermilion, 0.32)
    const outerFlame = blobPath([
      [px0, cy - r * 0.72],
      [px0 + plLen * 0.55, cy - r * 0.52],
      [px0 + plLen, cy],
      [px0 + plLen * 0.55, cy + r * 0.52],
      [px0, cy + r * 0.72],
    ])
    fillLobe(outerFlame, COL.vermilion, px0 + plLen * 0.35, cy, r * 1.1, 1.3)
    const innerFlame = blobPath([
      [px0 + 4, cy - r * 0.38],
      [px0 + plLen * 0.45, cy - r * 0.24],
      [px0 + plLen * 0.72, cy],
      [px0 + plLen * 0.45, cy + r * 0.24],
      [px0 + 4, cy + r * 0.38],
    ])
    fillLobe(innerFlame, COL.mark, px0 + plLen * 0.28, cy, r * 0.7, 1.0)
  }

  /** 유리 수집 튜브 (광택과 액면 메니스커스 포함) */
  function tube3D(x, y, w, h, liquidCol, fillFrac = 0.55, { label = '', dark = false } = {}) {
    const r = Math.min(w * 0.42, 10)
    c.save()
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x, y + h - r)
    c.quadraticCurveTo(x, y + h, x + r, y + h)
    c.lineTo(x + w - r, y + h)
    c.quadraticCurveTo(x + w, y + h, x + w, y + h - r)
    c.lineTo(x + w, y)
    c.closePath()
    c.fillStyle = dark ? 'rgba(210, 232, 240, 0.14)' : 'rgba(242, 247, 250, 0.92)'
    c.fill()
    c.save()
    c.clip()
    const lh = h * clamp(fillFrac)
    const g = c.createLinearGradient(x, y + h - lh, x + w, y + h)
    g.addColorStop(0, rgb(tint(liquidCol, WHITE, 0.38), 0.85))
    g.addColorStop(1, rgb(liquidCol, 0.92))
    c.fillStyle = g
    c.fillRect(x, y + h - lh, w, lh)
    // 유리 세로 광택
    c.fillStyle = 'rgba(255,255,255,0.42)'
    c.fillRect(x + 3, y + 3, Math.max(2.5, w * 0.14), h - 8)
    c.restore()
    c.strokeStyle = dark ? rgb(DARK_TXT, 0.75) : edge(COL.slate, 0.58)
    c.lineWidth = 1.35
    c.stroke()
    // 상단 림
    c.beginPath()
    c.roundRect(x - 2, y - 2, w + 4, 4, 2)
    c.fillStyle = dark ? '#385662' : '#d8e3e8'
    c.fill()
    c.stroke()
    c.restore()
    if (label) {
      note(x + w / 2, y + h + 13, label, 1, { size: 11.5, weight: 600, dark })
    }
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
    COL, WHITE, INK, DARK_TXT, FONT, TAU,
    rgb, tint, edge, shown, ground, card,
    blobPath, fillLobe, halo, note, badge,
    bead3D, cell3D, bar3D, quadrupole3D, icpTorch3D, tube3D, arrow,
  }
}

window.cytoCaption = (cues) => (t, { L }) => {
  let out = cues[0]
  for (const row of cues) {
    if (t >= row[0]) out = row
  }
  return L(out[1], out[2])
}
