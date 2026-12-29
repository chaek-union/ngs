/*
 * 질량분석 장들(31~38장)의 애니메이션이 함께 쓰는 벡터 부품: 펩타이드 사슬, 양성자, 컬럼, 분무 바늘, 사중극자, 충돌 칸, 피크, 스펙트럼 막대.
 * 장면은 paint 안에서 const k = massParts(pen, time, view)를 부른다. omics-parts.js의 부품도 그대로 쓴다.
 * 색은 31장의 정적 그림과 같다. 아미노산 A는 하늘색, G는 연보라색, S는 연두색, K는 산호색이다.
 */
window.massParts = (c, t, view) => {
  const { clamp, mix, seeded } = motion
  const k = omicsParts(c, t, view), { WHITE, INK, rgb, tint } = k, TAU = 2 * Math.PI
  const BLU = [122, 174, 224], ORG = [243, 170, 62], GRN = [104, 194, 154], VIO = [178, 150, 222], RED = [232, 104, 80], GRY = [188, 197, 210], BRN = [204, 134, 92]
  const RES = { A: [176, 208, 240], G: [204, 186, 236], S: [148, 214, 180], T: [214, 226, 160], K: [240, 146, 124], R: [246, 178, 92], L: [200, 206, 216], E: [240, 160, 180], P: [170, 220, 226], V: [226, 206, 150] }

  /** 입체감이 있는 공 */
  function orb(x, y, r, hue, { alpha = 1, word = '', size = r * 1.15, color, line = 1.4 } = {}) { if (alpha <= 0 || r <= 0) return; k.shown(alpha, () => { k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.32, y - r * 0.4, r * 0.05, x, y, r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.8))); g.addColorStop(0.55, rgb(tint(hue, WHITE, 0.12))); g.addColorStop(1, rgb(hue)); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.5)), Math.min(line, r * 0.3)); if (word !== '') k.text(word, x, y + 0.5, size, color || rgb(tint(hue, INK, 0.78)), 'center', 800) }) }
  /** 양성자. 노란 공에 +를 적는다. */
  const plus = (x, y, r = 7, alpha = 1) => k.shown(alpha, () => { k.disc(x, y, r); k.fill('#fff3b8'); k.stroke('#a07c10', Math.max(1, r * 0.18)); const q = r * 0.52; k.line([[x - q, y], [x + q, y]], '#6b4f00', Math.max(1.2, r * 0.26)); k.line([[x, y - q], [x, y + q]], '#6b4f00', Math.max(1.2, r * 0.26)) })
  /**
   * 펩타이드 사슬. (x, y)는 가운데다. seq는 글자열('AGSK')이거나 색 목록이다. charge는 붙은 양성자 수이고 wave는 물결의 높이다.
   * bare가 1이면 글자를 적지 않는다. 아미노산마다의 자리를 돌려준다.
   */
  function pep(x, y, seq, r = 7, { turn = 0, wave = 0.35, charge = 0, alpha = 1, hue, bare = 0, seed = 0, gap = 1.72, dim = 0, pr = r * 0.72 } = {}) {
    const S = typeof seq === 'string' ? [...seq] : seq, n = S.length, u = Math.cos(turn), v = Math.sin(turn), at = (i) => { const a = (i - (n - 1) / 2) * r * gap, b = wave * r * Math.sin(i * 1.5 + seed + t * 1.3); return [x + a * u - b * v, y + a * v + b * u] }, P = S.map((_, i) => at(i))
    k.shown(alpha, () => { k.line(P, '#5b6b73', r * 0.34); S.forEach((s, i) => { const h = hue || (typeof s === 'string' ? RES[s] || GRY : s); orb(...P[i], r, dim ? tint(h, [232, 236, 240], dim) : h, { word: typeof s === 'string' && !bare ? s : '', size: r * 1.2 }) }); for (let j = 0; j < charge; j++) { const i = charge === 1 ? n - 1 : Math.round((j * (n - 1)) / (charge - 1)), [a, b] = P[i]; plus(a + v * r * 1.5, b - u * r * 1.5, pr) } })
    return P
  }
  /** 입자를 채운 컬럼. 안쪽 칸 [x, y, w, h]를 돌려준다. */
  function column(x, y, w, h, { rows = 3, hue = [240, 222, 184], alpha = 1 } = {}) { const r = h / (rows * 1.78 + 0.25); k.shown(alpha, () => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#e3eff6'); g.addColorStop(0.5, '#f6fbfe'); g.addColorStop(1, '#d3e4ee'); c.fillStyle = g; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let j = 0; j < rows; j++) for (let i = -1; i < w / (r * 2) + 1; i++) orb(x + (i + (j % 2 ? 1 : 0.5)) * r * 2, y + r * 1.02 + j * r * 1.78, r, hue, { line: 1 }); c.restore(); k.line([[x, y], [x + w, y]], '#4c626c', 2.6); k.line([[x, y + h], [x + w, y + h]], '#4c626c', 2.6); for (const q of [x - 14, x + w]) { k.round(q, y - 9, 14, h + 18, 3); const m = c.createLinearGradient(q, 0, q + 14, 0); m.addColorStop(0, '#d8dfe8'); m.addColorStop(1, '#9fadbf'); k.fill(m); k.stroke('#4c626c', 1.6) } for (const q of [x - 32, x + w + 14]) { k.round(q, y + h / 2 - 7, 18, 14, 2); k.fill('#cdd6e0'); k.stroke('#4c626c', 1.4) } }); return [x, y, w, h] }
  /** 전기분무 바늘. (x, y)는 뾰족한 끝이고 오른쪽을 향한다. */
  const needle = (x, y, l = 70, h = 20, { alpha = 1 } = {}) => k.shown(alpha, () => { const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#8f9db2'); g.addColorStop(0.35, '#eef2f7'); g.addColorStop(1, '#8896ab'); c.beginPath(); c.moveTo(x - l, y - h / 2); c.lineTo(x - l * 0.36, y - h / 2); c.lineTo(x, y - 1.2); c.lineTo(x, y + 1.2); c.lineTo(x - l * 0.36, y + h / 2); c.lineTo(x - l, y + h / 2); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = '#3f4f5c'; c.lineWidth = 1.6; c.stroke() })
  /** 눕힌 원기둥 막대. (x, y)는 왼쪽 끝의 가운데다. */
  const pole = (x, y, w, h, { alpha = 1, dark = 0 } = {}) => k.shown(alpha, () => { const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2), d = dark; g.addColorStop(0, rgb(tint([150, 163, 182], INK, d))); g.addColorStop(0.32, rgb(tint([238, 243, 248], INK, d))); g.addColorStop(1, rgb(tint([126, 140, 162], INK, d))); c.beginPath(); c.ellipse(x, y, h * 0.24, h / 2, 0, Math.PI / 2, Math.PI * 1.5); c.lineTo(x + w, y - h / 2); c.ellipse(x + w, y, h * 0.24, h / 2, 0, -Math.PI / 2, Math.PI / 2); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = '#3f4f5c'; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.ellipse(x + w, y, h * 0.24, h / 2, 0, 0, TAU); c.fillStyle = rgb(tint([176, 188, 206], INK, d)); c.fill(); c.stroke() })
  /** 사중극자. 이온은 (x, y)를 지나는 가운데 길로 간다. inside는 앞쪽 막대보다 먼저 그릴 것이다. */
  function quad(x, y, w, gap = 44, { rod = 17, inside, alpha = 1 } = {}) { k.shown(alpha, () => { pole(x + 9, y - gap / 2 + 3, w, rod * 0.86, { dark: 0.2 }); pole(x + 9, y + gap / 2 - 9, w, rod * 0.86, { dark: 0.2 }); if (inside) inside(); pole(x, y - gap / 2 - 5, w, rod); pole(x, y + gap / 2 + 5, w, rod) }) }
  /** 기체가 든 충돌 칸. (x, y)는 왼쪽 위다. */
  function gas(x, y, w, h, { n = 16, alpha = 1, seed = 5, mouth = h * 0.36 } = {}) { k.shown(alpha, () => { k.round(x, y, w, h, 7); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f7fafc'); g.addColorStop(1, '#e2e9f0'); k.fill(g); const m = y + h / 2; k.line([[x, m - mouth / 2], [x, y + 3], [x + 3, y], [x + w - 3, y], [x + w, y + 3], [x + w, m - mouth / 2]], '#4c626c', 2.2); k.line([[x, m + mouth / 2], [x, y + h - 3], [x + 3, y + h], [x + w - 3, y + h], [x + w, y + h - 3], [x + w, m + mouth / 2]], '#4c626c', 2.2); const R = seeded(seed); for (let i = 0; i < n; i++) { const a = R(), b = R(), s = R(); orb(x + 10 + (w - 20) * (0.5 + 0.5 * Math.sin(t * (0.5 + s * 0.7) + a * 6.3)), y + 10 + (h - 20) * (0.5 + 0.5 * Math.cos(t * (0.6 + a * 0.6) + b * 6.3)), 3.6, [172, 184, 198], { alpha: 0.85, line: 0.9 }) } }) }
  const bell = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s))
  /** 넓이를 칠한 피크. f(u)는 u(0~1)에서의 높이(0~1)이고 to까지만 그린다. */
  function area(f, x0, x1, y0, h, hue, { to = 1, alpha = 1, line = 2.6, n = 90, fill = 0.5 } = {}) { if (to <= 0) return; const P = []; for (let i = 0; i <= n * to + 1e-6; i++) P.push([mix(x0, x1, i / n), y0 - h * f(i / n)]); if (P.length < 2) return; k.shown(alpha, () => { c.beginPath(); c.moveTo(P[0][0], y0); P.forEach((q) => c.lineTo(...q)); c.lineTo(P.at(-1)[0], y0); c.closePath(); const g = c.createLinearGradient(0, y0 - h, 0, y0); g.addColorStop(0, rgb(hue, Math.min(1, fill + 0.3))); g.addColorStop(1, rgb(tint(hue, WHITE, 0.3), fill)); c.fillStyle = g; c.fill(); if (line) k.line(P, rgb(tint(hue, INK, 0.3)), line) }) }
  /** 스펙트럼의 막대 하나. (x, y0)는 바닥이다. */
  const stick = (x, y0, h, hue, { w = 7, alpha = 1 } = {}) => { if (h > 0.5) k.bar(x - w / 2, y0, w, h, hue, { alpha, r: 2 }) }
  const PNK = [214, 160, 200]
  /** 표지의 리포터. 육각형이고 색이 채널이다. ring이 있으면 그 색의 테두리를 덧댄다. */
  const hex = (x, y, r, hue, { alpha = 1, charge = 0, ring } = {}) => k.shown(alpha, () => { const path = (q) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } c.closePath() }; if (ring) { path(r * 1.34); c.fillStyle = rgb(ring); c.fill() } path(r); const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, rgb(tint(hue, WHITE, 0.45))); g.addColorStop(1, rgb(hue)); k.fill(g); k.stroke(rgb(tint(hue, INK, 0.45)), Math.max(1.1, r * 0.13)); if (charge) plus(x + r * 0.9, y - r * 0.9, r * 0.5) })
  /** 표지를 단 펩타이드. (x, y)는 리포터의 가운데다. 이어서 질량 조절부와 펩타이드가 오른쪽으로 놓인다. off가 1이면 리포터가 떨어져 나간 뒤다. 펩타이드의 가운데 x를 돌려준다. */
  function tmt(x, y, hue, body, r = 6, { n = 5, alpha = 1, off = 0, seed = 0 } = {}) { const R = r * 1.3, w = r * 3.2, h = r * 1.7, x1 = x + R + r * 0.7, x2 = x1 + w + r * 0.7, X = x2 + r + ((n - 1) / 2) * r * 1.72; k.shown(alpha, () => { k.line([[off > 0 ? x1 - r * 0.3 : x, y], [x2 + r, y]], '#4b5b64', r * 0.3); if (!off) hex(x, y, R, hue); k.round(x1, y - h / 2, w, h, 2); k.fill('#dfe4ec'); k.stroke('#6b7b88', Math.max(1, r * 0.18)); pep(X, y, Array(n).fill(body), r, { wave: 0.2, seed }) }); return X }
  /** 결합이 끊어지는 순간의 번쩍임. f는 밝기(0~1)다. */
  const burst = (x, y, r, f) => { if (f <= 0) return; c.beginPath(); for (let j = 0; j < 16; j++) { const a = (j / 16) * TAU, q = (j % 2 ? 0.42 : 1) * r * (0.6 + 0.5 * f); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } c.closePath(); c.fillStyle = `rgba(255,205,72,${f})`; c.fill(); c.strokeStyle = `rgba(150,100,0,${f})`; c.lineWidth = 1.2; c.stroke() }
  /** 이온 거울의 전극 세 줄. (x0, y0)에서 (x1, y1)까지가 안쪽 면이고 side가 -1이면 위로, 1이면 아래로 쌓인다. */
  const rails = (x0, y0, x1, y1, side = -1, { h = 9, gap = 3, alpha = 1, n = 3 } = {}) => k.shown(alpha, () => { for (let i = 0; i < n; i++) { const a = side * i * (h + gap), b = a + side * h; c.beginPath(); c.moveTo(x0, y0 + a); c.lineTo(x1, y1 + a); c.lineTo(x1, y1 + b); c.lineTo(x0, y0 + b); c.closePath(); const g = c.createLinearGradient(0, Math.min(y0 + a, y0 + b), 0, Math.max(y0 + a, y0 + b)), m = [[214, 222, 234], [190, 202, 220], [164, 180, 204]][i % 3]; g.addColorStop(0, rgb(tint(m, WHITE, 0.5))); g.addColorStop(1, rgb(m)); k.fill(g); k.stroke('#5f7186', 1.2) } })
  /** 거울 사이를 오가는 물결. 직선으로 날다가 끝에서 부드럽게 돌아선다. a는 라디안, 값은 -1~1이다. */
  const zig = (a) => Math.asin(0.97 * Math.sin(a)) / Math.asin(0.97)
  /** 이온을 모으는 그릇. (x, y)는 안쪽의 왼쪽 위다. */
  const trap = (x, y, w, h, { alpha = 1 } = {}) => k.shown(alpha, () => { const P = new Path2D(); P.moveTo(x, y); P.lineTo(x, y + h - 12); P.quadraticCurveTo(x + w / 2, y + h + 8, x + w, y + h - 12); P.lineTo(x + w, y); const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#dfe8f0'); g.addColorStop(0.5, '#f7fafc'); g.addColorStop(1, '#dbe5ee'); c.fillStyle = g; c.fill(P); c.strokeStyle = '#4c626c'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(P) })
  return { ...k, BLU, ORG, GRN, VIO, RED, GRY, BRN, RES, orb, plus, pep, column, needle, pole, quad, gas, bell, area, stick, PNK, hex, tmt, burst, rails, zig, trap }
}
