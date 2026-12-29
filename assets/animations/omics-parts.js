/*
 * 단일세포와 다중오믹스 장들의 애니메이션이 함께 쓰는 벡터 부품: 염기가 달린 한 가닥, 바코드, 홈 96개 판, 핵, 스트렙타비딘 구슬.
 * 장면은 paint 안에서 const k = omicsParts(pen, time, view)를 부른다. chem-parts.js의 부품도 그대로 쓴다.
 * 색은 26장의 정적 그림과 같다. 어댑터는 붉은색, 유전체 DNA는 파란색, RNA는 옅은 초록색, cDNA는 짙은 초록색, UMI는 노란색이다.
 */
window.omicsParts = (c, t, view) => {
  const { clamp, mix, seeded } = motion
  const k = chemParts(c, t, view), { WHITE, INK, rgb, tint } = k, TAU = 2 * Math.PI
  const Q = { AD: [226, 104, 84], AD2: [240, 176, 160], DNA: [84, 126, 190], DNA2: [158, 194, 232], RNA: [112, 200, 170], CD: [40, 146, 112], ATAC: [236, 150, 52], GEX: [142, 100, 186], UMI: [238, 196, 70], UMI2: [112, 172, 230], DT: [158, 194, 232], SP: [170, 182, 192], TRU: [104, 118, 206], W: [[240, 154, 82], [112, 170, 226], [172, 138, 216]], BIO: [246, 200, 60] }

  /**
   * 염기가 한쪽으로 달린 한 가닥. segs는 [길이, 색, 글?] 목록이다. side는 염기가 뻗는 쪽(1은 아래, -1은 위)이다.
   * wave는 물결의 높이, to는 왼쪽부터(dir이 -1이면 오른쪽부터) 그려진 길이다. 각 구간의 경계 x를 돌려준다.
   */
  function strand(x, y, segs, { h = 9, side = 1, teeth = 7, wave = 0, alpha = 1, to = 1e9, dir = 1, size = 13, seed = 0, pitch = 6 } = {}) {
    const T = segs.reduce((s, a) => s + a[0], 0), X = [x], at = (u) => [x + u, y + (wave ? wave * Math.sin(u * 0.075 + seed + t * 1.1) : 0)]; let s = 0; const lo = dir > 0 ? 0 : Math.max(0, T - to), hi = dir > 0 ? Math.min(T, to) : T
    k.shown(alpha, () => { c.save(); c.lineCap = 'butt'; for (const [len, hue, word] of segs) { const a = Math.max(s, lo), b = Math.min(s + len, hi); if (b - a > 0.6) { if (teeth) { const n = Math.max(1, Math.round(len / pitch)); for (let i = 0; i < n; i++) { const u = s + ((i + 0.5) * len) / n; if (u < a || u > b) continue; const q = at(u); k.line([q, [q[0], q[1] + side * (h * 0.5 + teeth)]], rgb(tint(hue, INK, 0.12)), 2.3) } }
          const m = wave ? Math.max(2, Math.ceil((b - a) / 5)) : 1, pt = Array.from({ length: m + 1 }, (_, i) => at(mix(a, b, i / m))); k.line(pt, rgb(tint(hue, INK, 0.42)), h); k.line(pt, rgb(hue), h - 2.6); k.line(pt.map(([u, v]) => [u, v - h * 0.17]), rgb(tint(hue, WHITE, 0.45), 0.8), Math.max(1, h * 0.17)) }
        s += len; X.push(x + s) } c.restore()
      s = 0; for (const [len, hue, word] of segs) { if (word && hi >= s + len * 0.8 && lo <= s + len * 0.2) k.text(word, x + s + len / 2, y - side * (h * 0.5 + size * 0.82), size, rgb(tint(hue, INK, 0.52)), 'center', 800); s += len } })
    return X
  }
  /** 상보적인 두 가닥. up과 dn은 strand의 segs이고 gap은 두 골격 사이의 거리다. */
  function duo(x, y, up, dn, { gap = 24, h = 9, dx = 0, alpha = 1, size = 13, pitch = 6 } = {}) { const z = gap / 2 - h / 2; strand(x, y - gap / 2, up, { h, side: 1, teeth: z, alpha, size, pitch }); strand(x + dx, y + gap / 2, dn, { h, side: -1, teeth: z, alpha, size, pitch }) }
  /** 홈 96개 판. (x, y)는 왼쪽 위다. wells는 {번호: 색}이고 번호는 왼쪽 위에서 오른쪽으로 센다. 홈의 자리를 돌려준다. */
  function plate(x, y, w, { wells = {}, alpha = 1 } = {}) { const g = w / 12.6, h = g * 8.6, at = (n) => [x + g * (0.8 + ((n - 1) % 12)), y + g * (0.8 + Math.floor((n - 1) / 12))]; k.shown(alpha, () => { k.round(x, y, w, h, g * 0.7); const G = c.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, '#ffffff'); G.addColorStop(1, '#dfe7ec'); k.fill(G); k.stroke('#7a8f9b', 1.5); for (let n = 1; n <= 96; n++) { const q = at(n), hue = wells[n]; k.disc(...q, g * 0.38); k.fill(hue ? rgb(hue) : '#f7fafb'); k.stroke(hue ? rgb(tint(hue, INK, 0.45)) : '#a9b8c0', hue ? 1.6 : 0.9) } }); return { at, h, g } }
  /** 염색질이 든 핵 */
  function nuke(x, y, r, { hue = [206, 192, 224], thread = k.DA, seed = 1, alpha = 1, n = 3 } = {}) { k.shown(alpha, () => { k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.75))); g.addColorStop(1, rgb(hue)); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.4)), Math.max(1.3, r * 0.05)); if (thread) for (let j = 0; j < n; j++) { const pts = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, q = 0.42 + 0.22 * Math.sin(3 * a + seed + j * 2.1) + 0.1 * Math.sin(5 * a + seed * 2 + j); pts.push([x + Math.cos(a + j * 1.4) * r * q, y + Math.sin(a * 2 + j + seed) * r * q]) } k.line(pts, rgb(tint(thread, WHITE, 0.15 + j * 0.15), 0.85), Math.max(1.2, r * 0.06)) } }) }
  /** 비오틴. 노란 마름모다. */
  const biotin = (x, y, r = 7, { alpha = 1 } = {}) => k.shown(alpha, () => { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); const g = c.createLinearGradient(x, y - r, x, y + r); g.addColorStop(0, rgb(tint(Q.BIO, WHITE, 0.5))); g.addColorStop(1, rgb(Q.BIO)); c.fillStyle = g; c.fill(); c.strokeStyle = '#8a6200'; c.lineWidth = 1.4; c.stroke() })
  /** 스트렙타비딘 사량체. 네 덩어리마다 움푹한 결합 부위가 하나씩 있다. */
  function strep(x, y, r, { turn = 0, alpha = 1, hue = [128, 160, 176], pocket = false } = {}) { k.shown(alpha, () => { for (let i = 0; i < 4; i++) { const a = turn + Math.PI / 4 + (i * Math.PI) / 2, q = [x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62]; k.blob(q[0], q[1], r * 0.56, r * 0.56, { hue: tint(hue, WHITE, (i % 2) * 0.22), seed: i + 1, amp: 0.06 }); if (pocket) { const e = [x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95]; k.disc(...e, r * 0.17); k.fill(rgb(tint(hue, INK, 0.35))) } } }) }
  /** 접촉 지도의 색. 접촉이 많을수록 짙은 남색이다. */
  const heat = (v, top = 54) => tint([241, 243, 246], [44, 54, 76], Math.pow(clamp(v / top), 0.85))
  /** 뉴클레오솜이 지그재그로 겹친 염색질 섬유. hue는 색 하나이거나 자리 u(0~1)를 색으로 바꾸는 함수다. */
  function chroma(pts, { w = 12, hue = [150, 160, 180], alpha = 1, zig = 0.24 } = {}) {
    const probe = k.even(pts, 2), n = Math.max(4, Math.round(probe.len / (w * 0.5))), q = k.even(pts, n), f = typeof hue === 'function' ? hue : () => hue
    const B = q.map((a, i) => { const b = q[Math.max(0, i - 1)], d = q[Math.min(n, i + 1)], l = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1, s = (i % 2 ? 1 : -1) * w * zig; return [a[0] - ((d[1] - b[1]) / l) * s, a[1] + ((d[0] - b[0]) / l) * s] })
    k.shown(alpha, () => { c.save(); c.lineCap = 'round'; B.forEach((b, i) => { const h = f(i / n); k.disc(b[0], b[1], w * 0.38); k.fill(rgb(h)); k.stroke(rgb(tint(h, INK, 0.5)), Math.max(0.9, w * 0.08)); k.disc(b[0] - w * 0.1, b[1] - w * 0.12, w * 0.13); k.fill(rgb(tint(h, WHITE, 0.65))) }); c.restore() })
    return q
  }
  /** 대각선을 눕힌 접촉 지도. 구간 하나의 너비가 g이고 i번 구간은 x0 + (i - 1) * g에서 시작한다. show(i, j)는 칸이 보이는 정도다. 칸의 가운데를 돌려주는 함수를 돌려준다. */
  function lying(x0, y, g, n, val, { deep = n, show = () => 1, top } = {}) {
    const at = (i, j) => [x0 + ((i + j - 1) / 2) * g, y - ((j - i) / 2) * g], dia = (i, j, m = 0) => { const [a, b] = at(i, j), r = g / 2 - m; c.beginPath(); c.moveTo(a, b - r); c.lineTo(a + r, b); c.lineTo(a, b + r); c.lineTo(a - r, b); c.closePath() }
    c.save(); c.beginPath(); c.rect(x0 - 2, y - n * g, n * g + 4, n * g); c.clip()
    for (let i = 1; i <= n; i++) for (let j = i; j <= Math.min(n, i + deep); j++) { const a = show(i, j); if (a > 0) k.shown(a, () => { dia(i, j); c.fillStyle = rgb(heat(val(i, j), top)); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 0.9; c.stroke() }) }
    c.restore(); return { at, dia }
  }
  /** 여러 점을 부드럽게 지나는 곡선 */
  function curve(P, m = 8) { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < m; j++) { const u = j / m, f = (q) => 0.5 * (2 * b[q] + (d[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * u * u + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * u * u * u); o.push([f(0), f(1)]) } } o.push(P.at(-1)); return o }
  const D1 = [150, 110, 192], D2 = [238, 158, 66], EH = [226, 104, 84], XH = [112, 170, 226]
  /** 1~6번과 7~12번 구간이 따로 뭉친 염색질. s가 1이면 너비가 약 280이다. lit는 {구간 번호: 강조 정도}다. 구간의 자리를 돌려주는 함수를 돌려준다. */
  function twofold(x, y, s, { lit = {}, w = 9 * s, nums = 1, halo = 1, alpha = 1 } = {}) {
    const R = [[-58, 40], [-50, -26], [4, -50], [42, -10], [-10, 0], [26, 42]], A = [...R.map(([a, b]) => [a - 72, b]), ...[...R].reverse().map(([a, b]) => [-a + 72, b])], at = (i) => { const [a, b] = A[i - 1]; return [x + s * (a + 2.6 * Math.sin(t * 1.1 + i * 1.7)), y + s * (b + 2.6 * Math.cos(t * 0.9 + i * 2.3))] }
    const pts = [[x - s * 158, y + s * 62]]; for (let i = 1; i <= 12; i++) { const a = at(i); pts.push(a); if (i < 12 && i !== 6) { const b = at(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = (i % 2 ? 1 : -1) * (i < 7 ? 1 : -1) * 15 * s; pts.push([(a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * o, (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * o]) } } pts.push([x + s * 158, y + s * 62])
    k.shown(alpha, () => { if (halo) [[-72, D1], [72, D2]].forEach(([a, h]) => { k.disc(x + a * s, y - 4 * s, 76 * s); k.fill(rgb(tint(h, WHITE, 0.72), 0.75 * halo)) }); chroma(curve(pts), { w, hue: (u) => (u < 0.5 ? D1 : D2) })
      if (nums) for (let i = 1; i <= 12; i++) { const [a, b] = at(i), h = i < 7 ? D1 : D2, l = lit[i] || 0, r = (10.5 + l * 2.5) * Math.max(1, s * 0.95); k.disc(a, b, r); k.fill(rgb(tint(WHITE, [255, 205, 72], l))); k.stroke(rgb(tint(h, INK, 0.3)), 1.8 + l); k.text(i, a, b + 0.5, 13, rgb(INK), 'center', 800) } })
    return at
  }
  /** 모의 지도의 접촉 수. ends는 도메인이 끝나는 구간 번호 목록이다. */
  const mock = (ends = [6]) => (i, j) => { const d = Math.abs(i - j), a = Math.min(i, j), b = Math.max(i, j), cut = ends.some((e) => a <= e && b > e); return d === 0 ? 60 : cut ? [12, 8, 4, 3, 2.5][d - 1] ?? 2 : [50, 30, 18, 13, 10][d - 1] ?? 7 }
  /** 작게 그린 항체. (x, y)는 두 팔과 줄기가 만나는 곳이고 turn이 0이면 팔이 위로 벌어진다. s가 1이면 팔의 길이가 14다. */
  const mini = (x, y, s, turn, hue, { alpha = 1 } = {}) => k.shown(alpha, () => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); c.lineCap = 'round'; for (const [w, h] of [[6.4, tint(hue, INK, 0.45)], [4, hue]]) for (const p of [[[0, 0], [0, 13]], [[0, 0], [-9.5, -10]], [[0, 0], [9.5, -10]]]) k.line(p, rgb(h), w); c.restore() })
  /** 표면이 울퉁불퉁한 구형 단백질 */
  function glob(x, y, r, { hue = [178, 158, 222], label = '', size = r * 0.9, seed = 1, alpha = 1 } = {}) { k.shown(alpha, () => { const n = r > 14 ? 16 : 8; k.disc(x, y, r * 0.82); k.fill(rgb(hue)); k.stroke(rgb(tint(hue, INK, 0.4)), Math.max(1, r * 0.09)); for (let i = 0; i < n; i++) { const a = (i / (n - 1)) * TAU + seed, q = i === n - 1 ? 0 : i % 2 && n > 8 ? 0.42 : n > 8 ? 0.68 : 0.5 + 0.075 * ((i * 3 + Math.floor(seed)) % 4), b = n > 8 ? 0.31 : 0.3 + 0.045 * ((i * 5 + Math.floor(seed * 3)) % 4), e = [x + Math.cos(a * (n > 8 ? 2.4 : 1)) * r * q, y + Math.sin(a * (n > 8 ? 2.4 : 1)) * r * q]; k.disc(...e, r * b); const g = c.createRadialGradient(e[0] - r * 0.12, e[1] - r * 0.13, r * 0.02, ...e, r * b); g.addColorStop(0, rgb(tint(hue, WHITE, 0.6))); g.addColorStop(1, rgb(hue)); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.28)), Math.max(0.7, r * 0.04)) } if (label) k.text(label, x, y + 0.5, size, '#2c1c4a', 'center', 800) }) }
  const AP = [66, 112, 184], SO = [240, 160, 50], CORAL = [230, 112, 88]
  /** 접힌 압타머. (x, y)는 단백질과 맞닿는 오목한 곳의 가운데다. turn이 0이면 줄기가 위로 뻗고 아래쪽 단백질을 감싼다. s가 1이면 높이가 약 50이다. 줄기 끝의 자리를 돌려준다. */
  function apt(x, y, s = 1, { turn = 0, hue = AP, dots = 1, alpha = 1 } = {}) {
    k.shown(alpha, () => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; const L = curve([[-6, -44], [-5.5, -32], [-5.5, -20], [-15, -11], [-21, 0], [-18, 11]], 6), R = L.map(([a, b]) => [-a, b])
      for (let i = 0; i < 5; i++) k.line([[-5, -41 + i * 5], [5, -41 + i * 5]], rgb(tint(hue, WHITE, 0.45)), 2); k.line([[-12, -12], [12, -12]], rgb(tint(hue, WHITE, 0.45)), 2); k.line([[-17, -6], [17, -6]], rgb(tint(hue, WHITE, 0.55)), 1.6)
      for (const q of [L, R]) { k.line(q, rgb(tint(hue, INK, 0.5)), 6.4); k.line(q, rgb(hue), 4.2) } if (dots) for (const q of [[-17.5, 1], [17.5, 1], [0, -10], [-14, 11], [14, 11]]) { k.disc(q[0], q[1], 3); k.fill(rgb(SO)); k.stroke('#8a5200', 0.9) } c.restore() })
    return [x + Math.sin(turn) * 45 * s, y - Math.cos(turn) * 45 * s]
  }
  /** 맞붙은 오각형 모양의 비오틴 */
  const bio5 = (x, y, r = 6, { turn = 0, alpha = 1 } = {}) => k.shown(alpha, () => { c.save(); c.translate(x, y); c.rotate(turn); for (const [d, h] of [[-0.85, tint(CORAL, WHITE, 0.35)], [0.85, CORAL]]) { c.beginPath(); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + (d > 0 ? Math.PI : 0); c.lineTo(d * r * 0.95 + Math.cos(a) * r, Math.sin(a) * r) } c.closePath(); c.fillStyle = rgb(h); c.fill(); c.strokeStyle = rgb(tint(CORAL, INK, 0.45)); c.lineWidth = 1.3; c.stroke() } c.restore() })
  /** 음전하를 띤 고리들이 이어진 경쟁 물질 */
  const anion = (pts, r = 7, { alpha = 1 } = {}) => k.shown(alpha, () => { k.line(pts, '#6b5a34', 2.4); pts.forEach(([a, b]) => { k.disc(a, b, r); const g = c.createRadialGradient(a - r * 0.3, b - r * 0.35, 0.5, a, b, r); g.addColorStop(0, '#fff6df'); g.addColorStop(1, '#f2cf8c'); k.fill(g); k.stroke('#7d6229', 1.2); k.line([[a - r * 0.45, b], [a + r * 0.45, b]], '#3d2f10', 1.7) }) })
  /** 형광 표지. on은 빛나는 정도다. */
  const star = (x, y, r = 8, { on = 1, alpha = 1 } = {}) => k.shown(alpha, () => { if (on > 0) { const g = c.createRadialGradient(x, y, 1, x, y, r * 2.1); g.addColorStop(0, `rgba(120,220,90,${0.6 * on})`); g.addColorStop(1, 'rgba(120,220,90,0)'); k.disc(x, y, r * 2.1); k.fill(g) } c.beginPath(); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, q = i % 2 ? r * 0.62 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } c.closePath(); c.fillStyle = '#b4ee7c'; c.fill(); c.strokeStyle = '#4c8a28'; c.lineWidth = 1.2; c.stroke() })
  /** 공 모양 구슬 */
  function bead(x, y, r, { hue = [160, 172, 190], label = '', size = 16, alpha = 1 } = {}) { k.shown(alpha, () => { k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.05, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.35, rgb(tint(hue, WHITE, 0.35))); g.addColorStop(1, rgb(tint(hue, INK, 0.08))); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.5)), 1.8); if (label) k.text(label, x, y + 1, size, '#26343c', 'center', 800) }) }
  /** 이어지는 바코드의 이름표 */
  const badge = (word, x, y, hue, { size = 15, alpha = 1, w = 30, h = 22 } = {}) => k.shown(alpha, () => { k.round(x - w / 2, y - h / 2, w, h, 6); k.fill(rgb(hue)); k.stroke(rgb(tint(hue, INK, 0.4)), 1.3); k.text(word, x, y + 0.5, size, rgb(tint(hue, INK, 0.75)), 'center', 800) })
  const CT = { M: [88, 188, 150], N: [240, 150, 140], V: [172, 140, 216], UM: [232, 208, 150], A: [242, 172, 66], ID: [140, 98, 196], ID2: [204, 112, 164], R: [72, 116, 186], RC: [158, 190, 232], TC: [200, 178, 232], T: [222, 228, 234], G: [142, 156, 176], AB: [112, 170, 226], AB2: [240, 168, 72] }
  /** 색이 다른 구간이 이어진 곧은 막대. (x, y)에서 turn 방향으로 뻗는다. segs는 [길이, 색] 목록이다. */
  function rod(x, y, turn, segs, { w = 5, alpha = 1, to = 1e9 } = {}) { const T = Math.min(to, segs.reduce((a, b) => a + b[0], 0)), at = (u) => [x + Math.cos(turn) * u, y + Math.sin(turn) * u]; if (T < 0.5) return at(0); k.shown(alpha, () => { c.save(); c.lineCap = 'round'; k.line([at(0), at(T)], rgb(tint(segs[0][1], INK, 0.5)), w + 1.8); let s = 0; segs.forEach(([l, h], i) => { const b = Math.min(T, s + l); if (b > s) { c.lineCap = i === 0 || b >= T ? 'round' : 'butt'; k.line([at(s), at(b)], rgb(h), w); if (i) { c.lineCap = 'butt'; k.line([at(s), at(Math.min(b, s + w * 0.6))], rgb(h), w) } } s += l }); c.restore() }); return at(T) }
  /** mRNA 1분자. (x, y)는 A가 이어진 3′ 끝이고 turn 방향으로 5′ 끝까지 물결친다. */
  function wig(x, y, turn, len = 40, { w = 3.4, hue = CT.R, tail = 0.3, alpha = 1, seed = 0, amp = len * 0.09 } = {}) { const u = Math.cos(turn), v = Math.sin(turn), at = (q) => { const z = q < tail ? 0 : amp * Math.sin((q - tail) * 13 + 0.25 * Math.sin(t * 1.6 + seed)) * Math.min(1, (q - tail) * 6); return [x + q * len * u - z * v, y + q * len * v + z * u] }, run = (a, b) => Array.from({ length: 19 }, (_, i) => at(mix(a, b, i / 18))); k.shown(alpha, () => { c.save(); c.lineCap = c.lineJoin = 'round'; k.line(run(0, 1), rgb(tint(hue, INK, 0.5)), w + 1.7); k.line(run(tail, 1), rgb(hue), w); if (tail) k.line(run(0, tail), rgb(CT.A), w); c.restore() }) }
  /** 프라이머가 달린 비드. 바깥으로 갈수록 회색, 세포 바코드(hue), 옅은 회색의 T다. 가닥 i의 끝 [x, y, 각도]를 돌려주는 함수를 돌려준다. */
  function comb(x, y, r, { hue = CT.M, n = 12, len = r * 0.75, label = '', size = 15, turn = 0, alpha = 1 } = {}) { const w = Math.max(2.4, r * 0.15), at = (i) => { const a = turn + (i / n) * TAU; return [x + Math.cos(a) * (r + len), y + Math.sin(a) * (r + len), a] }; k.shown(alpha, () => { for (let i = 0; i < n; i++) { const a = turn + (i / n) * TAU; rod(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, a, [[len * 0.22, CT.G], [len * 0.42, hue], [len * 0.41, CT.T]], { w }) } bead(x, y, r, { hue: [168, 176, 192], label, size }) }); return at }
  /** 항체의 DNA 표지. (x, y)는 항체에 달린 5′ 끝이고 식별 서열과 A가 이어진다. flip이 1이면 (x, y)가 A 쪽 끝이다. */
  const adt = (x, y, turn, len = 22, { id = CT.ID, w = 3.8, alpha = 1, flip = 0 } = {}) => rod(x, y, turn, flip ? [[len * 0.45, CT.A], [len * 0.55, id]] : [[len * 0.55, id], [len * 0.45, CT.A]], { w, alpha })
  /** DNA 표지가 달린 항체. (x, y)는 두 팔 끝이 닿는 곳이고 turn 방향으로 줄기와 표지가 뻗는다. */
  function cite(x, y, turn, s = 1, { hue = CT.AB, id = CT.ID, tag = 1, alpha = 1 } = {}) { const u = Math.cos(turn), v = Math.sin(turn); k.shown(alpha, () => { if (tag > 0) adt(x + u * 23 * s, y + v * 23 * s, turn, 17 * s, { id, w: 3.4 * s, alpha: tag }); mini(x + u * 11 * s, y + v * 11 * s, s, turn - Math.PI / 2, hue) }); return [x + u * 23 * s, y + v * 23 * s] }
  /** 항체의 DNA 표지가 세포 쪽 자리 a에서 비드의 가닥 끝 tip으로 옮겨 가는 모습. a와 tip은 [x, y, 각도]이고 e는 옮겨 간 정도(0~1)다. */
  function moved(a, tip, e, { len = 18, id = CT.ID, w = 3.6, off = 0, alpha = 1 } = {}) { const [x, y, q] = tip, u = Math.cos(q), v = Math.sin(q), X = x + u * len * 0.55 - v * off, Y = y + v * len * 0.55 + u * off; let d = q + Math.PI - a[2]; d = Math.atan2(Math.sin(d), Math.cos(d)); const z = Math.sin(e * Math.PI) * 10; adt(mix(a[0], X, e), mix(a[1], Y, e) - z, a[2] + d * e, len, { id, w, alpha }) }
  return { ...k, Q, strand, duo, plate, nuke, biotin, strep, badge, heat, chroma, lying, curve, twofold, mock, mini, glob, apt, bio5, anion, star, bead, AP, SO, CORAL, D1, D2, EH, XH, CT, rod, wig, comb, adt, cite, moved }
}
