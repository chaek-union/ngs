/*
 * 4장 애니메이션이 함께 쓰는 벡터 부품: 구슬, 한 가지 색의 형광체, 플로마다 흘려보내는 뉴클레오타이드, 구슬 하나를 찍은 영상.
 * 장면은 paint 안에서 const k = ch04Parts(pen, time, view)를 부른다. ngs-parts.js의 부품도 그대로 쓰고, ch02-parts.js를 함께 실으면 원자와 당도 쓴다.
 * 색은 그림 4-1, 4-5와 같다. 구슬은 회청색, 형광체는 보라색, 주형은 남색, 프라이머와 새 가닥은 자주색이다.
 */
window.ch04Parts = (c, t, view) => {
  const { clamp, mix, seeded } = motion
  const k = (window.ch02Parts || ngsParts)(c, t, view), { WHITE, INK, rgb, tint, HUE, PART } = k, TAU = 2 * Math.PI
  const DYE = [142, 84, 200], BEAD = [160, 172, 192]
  /** 보라색 형광체. power는 빛나는 정도다. */
  const spark = (x, y, r = 8, power = 0) => {
    if (power > 0) k.halo(x, y, r * (2 + 2.6 * power), [176, 120, 240], 0.25 + 0.75 * power)
    c.beginPath(); for (let i = 0; i < 16; i++) { const q = i % 2 ? 0.54 * r : r, a = (i * TAU) / 16 + 0.25 * t; c[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)) }
    c.closePath(); k.fill(rgb(tint(DYE, WHITE, 0.3 * power))); k.stroke(rgb(tint(DYE, INK, 0.5)), 1); k.disc(x, y, 0.28 * r); k.fill('#fff')
  }
  /** 물결 모양 연결기 */
  const wavy = (x0, y0, x1, y1, w = 1.8, hue = DYE, amp = 3) => {
    const a = Math.atan2(y1 - y0, x1 - x0), pts = Array.from({ length: 31 }, (_, i) => { const q = i / 30, o = amp * Math.sin(q * 17 + 1.2 * t) * Math.sin(q * Math.PI); return [mix(x0, x1, q) - o * Math.sin(a), mix(y0, y1, q) + o * Math.cos(a)] })
    k.line(pts, rgb(tint(hue, INK, 0.12)), w)
  }
  /** 염기에 달린 형광체. (x, y)는 연결기가 시작하는 곳이다. */
  const flag = (x, y, dx = 14, dy = 26, power = 0, r = 7.5) => { wavy(x, y, x + dx, y + dy); spark(x + dx, y + dy, r, power) }
  /** 구슬. 빛을 받은 둥근 표면이다. */
  function bead(x, y, r, hue = BEAD) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r)
    g.addColorStop(0, rgb(tint(hue, WHITE, 0.75))); g.addColorStop(0.55, rgb(tint(hue, WHITE, 0.18))); g.addColorStop(1, rgb(tint(hue, INK, 0.22)))
    k.disc(x, y, r); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.55)), Math.max(1.4, r * 0.02))
  }
  /** 용액 속 뉴클레오타이드. 인산 3개가 달리고 일부는 형광체를 단다. */
  const free = (b, x, y, size = 1, star = false, turn = 0, power = 0) => k.placed(x, y, size, () => { for (let i = 0; i < 3; i++) k.phosphate(-16 - 8 * i, 0, 4); if (star) flag(6, 8, 14, 18, power, 7); k.tile(b, 0, 0, 21) }, turn)
  /** 구슬 하나를 찍은 영상. power가 0이면 어둡다. */
  function shot(x, y, s, power, develop = 1) {
    k.round(x - s / 2, y - s / 2, s, s, 5); k.fill('#dfe6e8')
    k.shown(develop, () => { c.save(); k.round(x - s / 2, y - s / 2, s, s, 5); c.clip(); c.fillStyle = '#15232c'; c.fillRect(x - s / 2, y - s / 2, s, s); k.disc(x, y, s * 0.2); k.fill('#2c3d49'); if (power > 0) { k.halo(x, y, s * (0.3 + 0.34 * power), [170, 100, 236], 0.35 + 0.65 * power); k.disc(x, y, s * 0.13); k.fill(rgb([246, 236, 255], 0.35 + 0.65 * power)) } c.restore() })
    k.round(x - s / 2, y - s / 2, s, s, 5); k.stroke('#51656a', 1.3)
  }
  const random = seeded(44), DRIFT = Array.from({ length: 60 }, () => [random(), random(), random(), random()])
  return { ...k, DYE, BEAD, DRIFT, spark, wavy, flag, bead, free, shot }
}
