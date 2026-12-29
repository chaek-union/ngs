/*
 * 여러 사람의 유전형을 다루는 장(변이 검출, 집단 변이, haplotype)의 애니메이션이 함께 쓰는 벡터 부품: 사람, 상동 염색체 한 쌍, 난자와 정자, 수정란.
 * 장면은 paint 안에서 const k = peopleParts(pen, time, view)를 부른다. align-parts.js의 부품도 그대로 쓴다.
 */
window.peopleParts = (c, t, view) => {
  const k = alignParts(c, t, view), { HUE, WHITE, INK, rgb, tint } = k
  const SKIN = [132, 156, 170]

  /** 서 있는 사람. (x, y)는 두 발 사이의 바닥이고 h는 키다. */
  function person(x, y, h, { hue = SKIN, alpha = 1 } = {}) {
    const u = (v) => v * h, dark = rgb(tint(hue, INK, 0.4)), edge = Math.max(0.7, h * 0.018)
    c.save(); c.translate(x, y); c.globalAlpha *= alpha; c.lineCap = 'round'; c.lineJoin = 'round'
    const body = (grow, paint) => {
      c.strokeStyle = paint; c.fillStyle = paint
      c.lineWidth = u(0.085) + grow * 2; c.beginPath(); c.moveTo(u(-0.155), u(-0.66)); c.lineTo(u(-0.195), u(-0.4)); c.moveTo(u(0.155), u(-0.66)); c.lineTo(u(0.195), u(-0.4)); c.stroke()
      c.lineWidth = u(0.118) + grow * 2; c.beginPath(); c.moveTo(u(-0.07), u(-0.42)); c.lineTo(u(-0.078), u(-0.06)); c.moveTo(u(0.07), u(-0.42)); c.lineTo(u(0.078), u(-0.06)); c.stroke()
      c.beginPath(); c.roundRect(u(-0.14) - grow, u(-0.715) - grow, u(0.28) + 2 * grow, u(0.36) + 2 * grow, u(0.075) + grow); c.fill()
      c.beginPath(); c.arc(0, u(-0.865), u(0.118) + grow, 0, 7); c.fill()
    }
    body(edge, dark)
    const g = c.createLinearGradient(u(-0.2), 0, u(0.2), 0); g.addColorStop(0, rgb(tint(hue, WHITE, 0.42))); g.addColorStop(1, rgb(tint(hue, WHITE, 0.04))); body(0, h > 34 ? g : rgb(tint(hue, WHITE, 0.2)))
    c.restore()
  }
  /** 세워 놓은 염색체. (x, y)는 염기를 적은 자리이고 cen은 잘록한 곳의 높이(0~1), at은 염기의 높이다. b가 ''이면 염기를 적지 않는다. */
  function homolog(x, y, h, w, b, { hue = [150, 170, 184], s = w * 1.7, cen = 0.36, at = 0.62, unknown } = {}) {
    c.save(); c.translate(x, y - h * at); c.rotate(Math.PI / 2); k.chrom(0, h, 0, w, { hue, cen }); c.restore()
    if (unknown) { k.round(x - s / 2, y - s / 2, s, s, s * 0.2); k.fill('#fff'); k.stroke('#8c97a6', 1.5); k.text('?', x, y, s * 0.62, '#5a7072', 'center', 800) } else if (b) k.tile(b, x, y, s)
  }
  /** 상동 염색체 한 쌍 */
  function pair(x, y, h, w, bases, { gap = w * 2.1, hues = [[128, 158, 206], [226, 160, 118]], s, unknown } = {}) { [0, 1].forEach((i) => homolog(x + (i - 0.5) * gap, y, h, w, bases[i], { hue: hues[i], s, unknown })) }

  /** 난자. 투명대와 핵이 보인다. */
  function egg(x, y, r, b, { s = r * 1.05 } = {}) {
    k.disc(x, y, r * 1.18); k.fill('rgba(244,226,196,.55)'); k.stroke('rgba(190,150,100,.55)', 1)
    k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#fff6e6'); g.addColorStop(1, '#f0cf9f'); k.fill(g); k.stroke('#b98a4e', 1.1)
    if (b) k.tile(b, x, y, s)
  }
  /** 정자. 머리가 angle 방향을 향한다. */
  function sperm(x, y, r, b, { angle = Math.PI / 2, s = r * 1.3, wave = t } = {}) {
    c.save(); c.translate(x, y); c.rotate(angle)
    c.beginPath(); c.moveTo(-r * 0.9, 0); for (let i = 1; i <= 16; i++) c.lineTo(-r * 0.9 - i * r * 0.17, Math.sin(i * 0.7 - wave * 6) * r * 0.05 * Math.sqrt(i)); k.stroke('#6f86a6', Math.max(1, r * 0.16))
    c.beginPath(); c.ellipse(0, 0, r * 1.15, r * 0.82, 0, 0, 7); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#e9f0f8'); g.addColorStop(1, '#a9bdd6'); k.fill(g); k.stroke('#6f86a6', 1.1); c.restore()
    if (b) k.tile(b, x, y, s)
  }
  /** 수정란. 왼쪽 절반은 난자가, 오른쪽 절반은 정자가 전한 염기의 색이다. */
  function zygote(x, y, r, a, b, { letters = 0, alpha = 1 } = {}) {
    c.save(); c.globalAlpha *= alpha
    ;[[a, Math.PI / 2], [b, -Math.PI / 2]].forEach(([q, th]) => { c.beginPath(); c.arc(x, y, r, th, th + Math.PI); c.closePath(); k.fill(rgb(tint(HUE[q], WHITE, 0.25))) })
    k.disc(x, y, r); k.stroke('rgba(60,80,84,.55)', 1)
    if (letters) { k.text(a, x - r * 0.45, y, letters, '#1d2b2d', 'center', 800); k.text(b, x + r * 0.45, y, letters, '#1d2b2d', 'center', 800) }
    c.restore()
  }
  /** haplotype의 한 위치. 0은 옅은 칸, 1은 짙은 칸이다. */
  const bit = (b, x, y, s) => { k.round(x - s / 2, y - s / 2, s, s, s * 0.2); k.fill(+b ? '#43617f' : '#eef3f6'); k.stroke(+b ? '#2b435c' : '#8fa3b0', 1.2); k.text(String(b), x, y + 0.5, s * 0.62, +b ? '#fff' : '#33474f', 'center', 800) }
  /** haplotype 한 줄. 염색체 위에 위치마다 0이나 1을 놓는다. */
  const hap = (seq, x, y, dx, s, { hue = [150, 170, 184], w = 7, over = 0.55, dim } = {}) => { k.ribbon([[x - dx * over, y], [x + dx * (seq.length - 1 + over), y]], hue, false, w); [...seq].forEach((b, i) => k.shown(dim && dim(i) ? 0.35 : 1, () => bit(b, x + dx * i, y, s))) }
  return { ...k, bit, hap, SKIN, person, homolog, pair, egg, sperm, zygote }
}
