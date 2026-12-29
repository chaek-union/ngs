/*
 * 2부(정렬, 조립, 변이 검출)의 애니메이션이 함께 쓰는 벡터 부품: 염색체 막대, 참조 서열과 read, 좌표, 괄호, 기록 한 줄, 확률을 나타내는 점 밭.
 * 장면은 paint 안에서 const k = alignParts(pen, time, view)를 부른다. ngs-parts.js의 부품도 그대로 쓴다.
 * 색: 참조 서열은 회청색, 첫 번째 read는 파랑, 두 번째 read는 초록, 다른 allele이나 다른 구간에서 온 read는 주황이다.
 */
window.alignParts = (c, t, view) => {
  const { clamp, mix, phase, seeded } = motion
  const k = ngsParts(c, t, view), { HUE, PART, WHITE, INK, rgb, tint } = k
  const REF = [92, 108, 122], READ = [104, 138, 206], MATE = [84, 152, 126], ALT = [232, 138, 84]

  /** 염색체 막대. [x0, x1]에 길게 눕히고 cen(0~1)에 잘록한 곳을 둔다. bands는 [시작, 끝, 진하기] 목록이다. */
  function chrom(x0, x1, y, h, { cen = 0.42, hue = [150, 170, 184], bands = [[0.07, 0.13, 0.5], [0.2, 0.25, 0.3], [0.31, 0.36, 0.6], [0.5, 0.57, 0.45], [0.66, 0.7, 0.3], [0.77, 0.86, 0.55], [0.92, 0.95, 0.3]] } = {}) {
    const m = mix(x0, x1, cen), r = h / 2, q = Math.min(h * 0.7, 12), path = new Path2D()
    path.moveTo(x0 + r, y - r); path.lineTo(m - q, y - r); path.quadraticCurveTo(m, y - r * 0.05, m + q, y - r); path.lineTo(x1 - r, y - r); path.arc(x1 - r, y, r, -Math.PI / 2, Math.PI / 2)
    path.lineTo(m + q, y + r); path.quadraticCurveTo(m, y + r * 0.05, m - q, y + r); path.lineTo(x0 + r, y + r); path.arc(x0 + r, y, r, Math.PI / 2, 1.5 * Math.PI); path.closePath()
    const g = c.createLinearGradient(0, y - r, 0, y + r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.55))); g.addColorStop(0.45, rgb(tint(hue, WHITE, 0.75))); g.addColorStop(1, rgb(tint(hue, WHITE, 0.2)))
    k.fill(g, path); c.save(); c.clip(path)
    for (const [a, b, d] of bands) { c.fillStyle = rgb(tint(hue, INK, 0.45), d); c.fillRect(mix(x0, x1, a), y - r, (b - a) * (x1 - x0), h) }
    c.restore(); k.stroke(rgb(tint(hue, INK, 0.5)), 1.3, path)
  }
  /** 좌표. at(i)가 x를 돌려주고 labels의 빈 문자열은 건너뛴다. hot에 든 번호만 진하게 쓴다. */
  const nums = (labels, at, y, { size = 12, color = '#5a7072', hot = [], hotColor = '#1d3b3a' } = {}) => labels.forEach((s, i) => s !== '' && k.text(String(s), at(i), y, size, hot.includes(i) ? hotColor : color, 'center', hot.includes(i) ? 800 : 600))
  /** 가닥 한 줄. dir이 1이나 -1이면 읽은 방향의 끝에 화살촉을 단다. tiles는 [x, 염기] 목록이다. */
  function read(x0, x1, y, { hue = READ, w = 6, dir = 0, tiles = [], s = 16 } = {}) {
    if (x1 - x0 < 1) return
    k.ribbon([[x0, y], [x1, y]], hue, false, w)
    if (dir) k.head(dir > 0 ? x1 : x0, y, dir, hue, w * 1.25)
    for (const [x, b] of tiles) k.tile(b, x, y, s)
  }
  /** 구간을 묶는 괄호. dir 1은 아래로, -1은 위로 열린다. */
  function brace(x0, x1, y, label, { dir = 1, color = '#4b6164', size = 13, gap = 13, weight = 700 } = {}) {
    k.line([[x0, y - 6 * dir], [x0, y], [x1, y], [x1, y - 6 * dir]], color, 1.5)
    if (label) k.text(label, (x0 + x1) / 2, y + gap * dir, size, color, 'center', weight)
  }
  /** 파일의 기록 한 줄을 적은 종이 띠. cells는 [글, 폭, 색, 강조] 목록이다. */
  function record(x, y, cells, { h = 26, size = 13 } = {}) {
    const w = cells.reduce((a, q) => a + q[1], 0)
    c.save(); c.shadowColor = '#243a3922'; c.shadowBlur = 5; c.shadowOffsetY = 2; k.round(x, y - h / 2, w, h, 4); k.fill('#fffdf6'); c.restore(); k.stroke('#c9c1a4', 1.1)
    let q = x
    cells.forEach(([s, wide, color = '#2b3f41', hot], i) => {
      if (hot) { c.save(); k.shown(hot, () => { k.round(q + 2, y - h / 2 + 2.5, wide - 4, h - 5, 4); k.fill('#ffe9ab') }); c.restore() }
      if (i) k.line([[q, y - h / 2 + 4], [q, y + h / 2 - 4]], '#ddd6bd', 1)
      k.text(s, q + wide / 2, y, size, color, 'center', 700); q += wide
    })
    return w
  }
  /** nx×ny개의 점 가운데 하나만 붉다. 확률의 크기를 넓이로 보인다. */
  function field(x, y, w, h, nx, ny, hit = [0.62, 0.38], hue = [150, 178, 190]) {
    const dx = w / nx, dy = h / ny, gap = Math.min(1, dx * 0.24)
    c.fillStyle = rgb(tint(hue, WHITE, 0.25)); c.fillRect(x, y, w, h)
    c.beginPath()
    for (let i = 0; i <= nx; i++) { c.moveTo(x + i * dx, y); c.lineTo(x + i * dx, y + h) }
    for (let j = 0; j <= ny; j++) { c.moveTo(x, y + j * dy); c.lineTo(x + w, y + j * dy) }
    c.save(); c.lineCap = 'butt'; k.stroke('#ffffff', gap); c.restore()
    const px = x + (Math.floor(hit[0] * nx) + 0.5) * dx, py = y + (Math.floor(hit[1] * ny) + 0.5) * dy, r = Math.max(dx * 0.5, 2.2)
    c.fillStyle = '#c22f2a'; c.fillRect(px - r, py - r, 2 * r, 2 * r); k.disc(px, py, r + 4.5); k.stroke('#c22f2a', 1.6)
    return [px, py]
  }
  /** 염기 순서를 색띠로 줄여 그린 가닥. 같은 seq는 같은 무늬가 된다. */
  function bars(seq, x, y, w, h, { hue = REF, up = false, faint = 0.12 } = {}) {
    const dx = w / seq.length, s = up ? -1 : 1
    k.ribbon([[x - 3, y + s * (h / 2 + 2)], [x + w + 3, y + s * (h / 2 + 2)]], hue, false, 4)
    ;[...seq].forEach((b, i) => { c.fillStyle = rgb(tint(HUE[b], WHITE, faint)); c.fillRect(x + i * dx + 0.4, y - h / 2, dx - 0.8, h) })
  }
  /** n개의 read 더미에 쓸 양쪽 길이(0~1). 같은 seed는 같은 모양이다. */
  const spread = (n, seed) => { const r = seeded(seed); return Array.from({ length: n }, () => [r(), r(), r()]) }
  /** 두 구간을 잇는 띠 */
  const band = (a0, a1, ya, b0, b1, yb, hue, alpha = 0.3) => { const m = (ya + yb) / 2; c.beginPath(); c.moveTo(a0, ya); c.lineTo(a1, ya); c.bezierCurveTo(a1, m, b1, m, b1, yb); c.lineTo(b0, yb); c.bezierCurveTo(b0, m, a0, m, a0, ya); c.closePath(); k.fill(rgb(hue, alpha)) }
  return { ...k, REF, READ, MATE, ALT, chrom, nums, read, brace, record, field, bars, spread, band }
}
