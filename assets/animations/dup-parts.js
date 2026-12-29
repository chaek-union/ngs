/*
 * 타겟 캡처와 듀플렉스 시퀀싱 장(N2, 임시 ch43) 개념 애니메이션 공용 입체 벡터 부품.
 * ANIMATION-RULES.md 6대 원리(라운드 카드+수직 그라데이션+clip+1px 테두리,
 * 저채도 파스텔+INK 55~62% 균일 윤곽선, blob+fillLobe 3D 명암, back/middle/front 3층 깊이,
 * 3중 리본 DNA, ghostCore 점선 유령 실루엣, halo와 note)를 구현한다.
 * 의존: player.js (motion 제공). 이 파일이 dupParts와 dupCaption을 제공한다.
 */
window.dupParts = (c, t, view) => {
  const { clamp, mix, phase } = motion
  const TAU = 2 * Math.PI
  const WHITE = [255, 255, 255]
  const INK = [34, 50, 54]

  // ANIMATION-RULES.md §2 표준 색감 + design.md 7색 토큰의 애니메이션 파스텔 매핑
  const COL = {
    dna1: [76, 102, 134],      // 윗가닥 (Watson, αβ 방향)
    dna2: [132, 156, 182],     // 아랫가닥 (Crick, βα 방향)
    duplex: [148, 112, 186],   // 듀플렉스 합의(DCS), NanoSeq, CODEC (라벤더 플럼)
    safe: [46, 138, 120],      // 베이트, 정상/보호 신호 (청록)
    damage: [217, 95, 67],     // 8-oxoG 손상, 복사 오류, 이탈 경고 (코랄 테라코타)
    gold: [242, 186, 56],      // 비오틴, 12 bp 무작위 UMI, ddBTP, 효소 활성 (웜 골드)
    bead: [198, 214, 228],     // 스트렙타비딘 자기 비드
    neutral: [226, 232, 238],  // 중립 배경 타일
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

  /** 원리 3 & 4: 3층 깊이 분리 입체 효소 로브 (layer: 'full' | 'back' | 'front', labelOffsetY 기본 지원) */
  function enzyme(x, y, rx, ry, hue, { seed = 1.2, layer = 'full', label = '', size = 11.5, alpha = 1, rot = 0, labelOffsetY = null } = {}) {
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
        const clampPts = [
          [-rx * 0.66, ry * 0.20], [-rx * 0.30, ry * 0.05], [rx * 0.30, ry * 0.07],
          [rx * 0.66, ry * 0.26], [rx * 0.50, ry * 0.86], [0, ry * 0.96], [-rx * 0.52, ry * 0.84],
        ]
        fillLobe(blobPath(clampPts), tint(hue, WHITE, 0.12), 0, ry * 0.5, rx * 0.8, 1.35)
      }
      c.restore()
      if (label && layer !== 'back') {
        const ly = labelOffsetY !== null ? y + labelOffsetY : (layer === 'front' ? y + ry * 0.54 : y)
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
        c.strokeStyle = 'rgba(255,255,255,0.9)'
        c.strokeText(str, x, y + 0.5)
      }
      c.fillStyle = typeof color === 'string' ? color : rgb(color)
      c.fillText(str, x, y + 0.5)
    })
  }

  /** 원리 5: 3중 리본 DNA 한 가닥 (외곽선 + 본체 + 앞쪽 1/4 광택 하이라이트) */
  function ribbon3(pts, hue, { back = false, w = 5.2, alpha = 1 } = {}) {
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

  /** 원리 5: sin(phase) 위상 기준 3차원 꼬임 이중나선 (sep=0 꼬임 ~ sep=1 평행 분리) */
  function duplex(x0, x1, cy, { amp = 11, turn = 68, w = 4.6, hues = [COL.dna1, COL.dna2], sep = 0, shift = 0, rungs = true, alpha = 1 } = {}) {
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
      for (const [sign, idx] of [[-1, 0], [1, 1]]) {
        strandPts(sign, false).forEach((seg) => ribbon3(seg, hues[idx], { back: true, w }))
      }
      if (rungs && sep < 0.85) {
        shown(1 - sep / 0.85, () => {
          for (let x = x0 + 6; x < x1 - 4; x += turn / 7) {
            const h = amp * Math.cos(phi(x))
            c.lineWidth = Math.max(1.3, w * 0.44)
            c.strokeStyle = rgb(tint(hues[0], WHITE, 0.35))
            c.beginPath(); c.moveTo(x, cy - h); c.lineTo(x, cy); c.stroke()
            c.strokeStyle = rgb(tint(hues[1], WHITE, 0.35))
            c.beginPath(); c.moveTo(x, cy); c.lineTo(x, cy + h); c.stroke()
          }
        })
      }
      for (const [sign, idx] of [[-1, 0], [1, 1]]) {
        strandPts(sign, true).forEach((seg) => ribbon3(seg, hues[idx], { back: false, w }))
      }
    })
  }

  /** 원리 5: 이동 전 원래 자리에 남기는 3D 점선 유령 실루엣(ghostCore) */
  function ghostCore(x, y, w, h, { r = 6, alpha = 0.65, hue = COL.dna2 } = {}) {
    shown(alpha, () => {
      c.save()
      c.setLineDash([4, 3])
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      c.fillStyle = rgb(tint(hue, WHITE, 0.72), 0.32)
      c.fill()
      c.strokeStyle = edge(hue, 0.5)
      c.lineWidth = 1.3
      c.stroke()
      c.restore()
    })
  }

  /** 3D 파스텔 염기 타일 (고정 염기 색 + 글자 병기) */
  function baseTile(b, x, y, s = 20, { to = null, f = 0, neutral = false, alpha = 1, customHue = null, text = null } = {}) {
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
      c.font = `600 ${Math.max(11, s * 0.56)}px ${view.font}`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = rgb(INK)
      c.fillText(text || b, x, y + 0.5)
    })
  }

  /** 3D 입체 자기 비드 (좌상단 광원 + 유리 광택) */
  function magBead(x, y, r, label = '', alpha = 1) {
    shown(alpha, () => {
      const circ = new Path2D()
      circ.arc(x, y, r, 0, TAU)
      fillLobe(circ, COL.bead, x, y, r * 1.1, 1.45)
      c.save()
      c.beginPath()
      c.arc(x - r * 0.32, y - r * 0.34, r * 0.24, 0, TAU)
      c.fillStyle = 'rgba(255,255,255,0.72)'
      c.fill()
      c.restore()
      if (label) note(label, x, y, Math.max(11, r * 0.46), { color: INK, weight: 600 })
    })
  }

  /** 3D 비오틴 육각형 태그 */
  function biotinHex(x, y, r = 6.5, alpha = 1) {
    shown(alpha, () => {
      const p = new Path2D()
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6
        const px = x + r * Math.cos(a), py = y + r * Math.sin(a)
        if (i === 0) p.moveTo(px, py); else p.lineTo(px, py)
      }
      p.closePath()
      fillLobe(p, COL.gold, x, y, r * 1.15, 1.3)
    })
  }

  /** 3D 8-oxoG 손상 마커 (발광 + G* 배지) */
  function oxogBadge(x, y, r = 11, { glow = 0.5, label = 'G*', alpha = 1 } = {}) {
    shown(alpha, () => {
      if (glow > 0.01) halo(x, y, r * 2.4, COL.damage, glow)
      const p = new Path2D()
      p.arc(x, y, r, 0, TAU)
      fillLobe(p, COL.damage, x, y, r * 1.15, 1.4)
      note(label, x, y, Math.max(11, r * 0.95), { color: WHITE, weight: 600, dark: true })
    })
  }

  /** 3D 사슬 종결 ddBTP 팔각형 차단 캡 */
  function ddBtpCap(x, y, r = 9.5, { glow = 0, label = 'dd', alpha = 1 } = {}) {
    shown(alpha, () => {
      if (glow > 0.01) halo(x, y, r * 2.6, COL.gold, glow)
      const p = new Path2D()
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + Math.PI / 8
        const px = x + r * Math.cos(a), py = y + r * Math.sin(a)
        if (i === 0) p.moveTo(px, py); else p.lineTo(px, py)
      }
      p.closePath()
      fillLobe(p, COL.gold, x, y, r * 1.15, 1.4)
      if (label) note(label, x, y, 11, { color: INK, weight: 600 })
    })
  }

  /** 2톤 입체 리드 막대 (라운드 캡 + 미세 수직 그라데이션 + 균일 윤곽선) */
  function readBar(x, y, w, h, hue, { alpha = 1, r = 3.5 } = {}) {
    shown(alpha, () => {
      c.beginPath()
      c.roundRect(x, y - h / 2, w, h, r)
      const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.38)))
      g.addColorStop(1, rgb(tint(hue, WHITE, 0.08)))
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, 0.56)
      c.lineWidth = 1.25
      c.stroke()
    })
  }

  /** 둥근 배지 (판정/태그/상태 강조) */
  function pill(x, y, w, h, hue, text, { size = 11.5, alpha = 1, textColor = INK } = {}) {
    shown(alpha, () => {
      c.beginPath()
      c.roundRect(x - w / 2, y - h / 2, w, h, h / 2)
      const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2)
      g.addColorStop(0, rgb(tint(hue, WHITE, 0.62)))
      g.addColorStop(1, rgb(tint(hue, WHITE, 0.32)))
      c.fillStyle = g
      c.fill()
      c.strokeStyle = edge(hue, 0.56)
      c.lineWidth = 1.25
      c.stroke()
      if (text) note(text, x, y, size, { color: textColor, weight: 600, dark: true })
    })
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

  /** 원리 2 & 3: 균일 진한 윤곽선과 좌상단 광택이 있는 3D 입체 구슬 점 (옵션 흰 림 고대비) */
  function dot3d(x, y, r, hue, { rim = false, glow = 0, label = '', labelColor = WHITE, alpha = 1 } = {}) {
    shown(alpha, () => {
      if (glow > 0.01) halo(x, y, r * 2.8, hue, glow)
      if (rim) {
        c.beginPath()
        c.arc(x, y, r + 1.8, 0, TAU)
        c.fillStyle = '#ffffff'
        c.fill()
      }
      const p = new Path2D()
      p.arc(x, y, r, 0, TAU)
      fillLobe(p, hue, x, y, r * 1.15, 1.3)
      if (label) note(label, x, y, Math.max(11, r * 1.1), { color: labelColor, weight: 600, dark: true })
    })
  }

  function crossX(x, y, r = 6.5, color = COL.damage, alpha = 1) {
    shown(alpha, () => {
      c.strokeStyle = typeof color === 'string' ? color : rgb(color)
      c.lineWidth = 2.4
      c.beginPath()
      c.moveTo(x - r, y - r); c.lineTo(x + r, y + r)
      c.moveTo(x + r, y - r); c.lineTo(x - r, y + r)
      c.stroke()
    })
  }

  function checkMark(x, y, r = 7.0, color = COL.safe, alpha = 1) {
    shown(alpha, () => {
      c.strokeStyle = typeof color === 'string' ? color : rgb(color)
      c.lineWidth = 2.4
      c.beginPath()
      c.moveTo(x - r * 0.75, y)
      c.lineTo(x - r * 0.15, y + r * 0.65)
      c.lineTo(x + r * 0.85, y - r * 0.65)
      c.stroke()
    })
  }

  return {
    WHITE, INK, COL, BASE_HUE, rgb, tint, edge, shown, ground, card,
    blobPath, fillLobe, enzyme, halo, note, ribbon3, duplex, ghostCore,
    baseTile, magBead, biotinHex, oxogBadge, ddBtpCap, readBar, pill, dot3d,
    arrow, crossX, checkMark, phase, clamp, mix,
  }
}

window.dupCaption = (cues) => (t, { L }) => {
  const [, ko, en] = cues.filter(([from]) => from <= t).pop()
  return L(ko, en)
}
