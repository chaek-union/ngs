/*
 * 5장 애니메이션이 함께 쓰는 벡터 부품: X-NTP의 긴 연결부와 표지, 이동 조절 부위, 펼친 엑스팬도머.
 * 장면은 paint 안에서 const k = ch05Parts(pen, time, view)를 부른다. ch02-parts.js와 ch03-parts.js를 먼저 싣는다.
 * 색은 그림 5-4, 5-7, 5-11과 같다. 원은 표지, 보라색 선은 긴 연결부, 진한 보라색 막대는 이동 조절 부위, 주황색 점은 인산이다.
 */
window.ch05Parts = (c, t, view) => {
  const { mix } = motion
  const k = ch03Parts(c, t, view), { HUE, WHITE, INK, rgb, tint } = k
  const LINK = [142, 108, 204], STOP = [84, 62, 140]
  /** 표지. 염기 이름을 적은 원이다. */
  const reporter = (b, x, y, r = 14) => {
    k.disc(x, y, r); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, 0, x, y, r)
    g.addColorStop(0, rgb(tint(HUE[b], WHITE, 0.72))); g.addColorStop(1, rgb(tint(HUE[b], WHITE, 0.16)))
    k.fill(g); k.stroke(rgb(tint(HUE[b], INK, 0.5)), 1.7); k.text(b, x, y + 0.5, Math.max(11.5, r * 1.15), '#1d2b2d', 'center', 700)
  }
  /**
   * 길이가 len으로 늘 같은 연결부의 곡선. a와 b가 양 끝이고 두 끝이 가까우면 side 쪽(1은 아래, -1은 위)으로 크게 휜다.
   * 점들을 돌려주므로 가운데 점에 표지를 놓을 수 있다.
   */
  function strap(a, b, len, side = 1, wide = 0.24, n = 40) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), flare = Math.max(0, len - d) * wide
    const at = (h) => Array.from({ length: n + 1 }, (_, i) => {
      const q = i / n, u = 1 - q, w = [u * u * u, 3 * u * u * q, 3 * u * q * q, q * q * q]
      return [w[0] * a[0] + w[1] * (a[0] - flare) + w[2] * (b[0] + flare) + w[3] * b[0], w[0] * a[1] + w[1] * (a[1] + side * h) + w[2] * (b[1] + side * h) + w[3] * b[1]]
    })
    const long = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0)
    let lo = 0, hi = len; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (long(at(m)) < len) lo = m; else hi = m }
    return at((lo + hi) / 2)
  }
  /** 표지가 달린 연결부 하나. 가운데 점을 돌려준다. */
  function tether(b, p0, p1, len, { side = 1, r = 14, w = 5, wide } = {}) {
    const pts = strap(p0, p1, len, side, wide), m = pts[pts.length / 2 | 0]
    k.ribbon(pts, LINK, false, w); reporter(b, ...m, r); return m
  }
  /** 이동 조절 부위 */
  const stop = (x, y, w = 34, h = 11, turn = 0) => k.placed(x, y, 1, () => { k.round(-w / 2, -h / 2, w, h, Math.min(w, h) / 2); const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, rgb(tint(STOP, WHITE, 0.3))); g.addColorStop(1, rgb(STOP)); k.fill(g); k.stroke(rgb(tint(STOP, INK, 0.5)), 1.3) }, turn)
  /** 펼친 가닥에 남은 염기와 인산. 염기는 (x, y), 인산은 turn 방향으로 옆에 놓인다. */
  const seam = (b, x, y, size = 1, turn = 0) => k.placed(x, y, size, () => { k.round(-7, -7, 14, 14, 2); k.fill(rgb(tint(HUE[b], WHITE, 0.2))); k.stroke(rgb(tint(HUE[b], INK, 0.5)), 1.4); k.phosphate(13, 0, 5) }, turn)
  return { ...k, LINK, STOP, reporter, strap, tether, stop, seam }
}
