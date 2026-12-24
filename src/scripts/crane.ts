/**
 * Draws one demoiselle crane (kurja) in flight. The bird is a small 3D model: wings are built from
 * individual feathers that spread on the downstroke and fold on the upstroke, then projected to 2D.
 */
type Vec = [number, number, number];
type Rgb = readonly [number, number, number];

export interface CraneView {
  yaw: number;
  pitch: number;
  roll: number;
  /** Strength of the wingbeat, 0 (gliding) to 1 */
  amp: number;
  /** How far the bird fades into the sky colour, 0 to 1 */
  haze: number;
  sky: Rgb;
}

/** @param S size: a bird is about 1.5 × S pixels long. @param ph phase of the wingbeat, in radians. */
export function drawCrane(g: CanvasRenderingContext2D, cx: number, cy: number, S: number, ph: number, o: CraneView): void {
  const cY = Math.cos(o.yaw), sY = Math.sin(o.yaw), cP = Math.cos(o.pitch), sP = Math.sin(o.pitch), cR = Math.cos(o.roll), sR = Math.sin(o.roll);
  const pr = (p: Vec): Vec => { const y0 = p[1] * cR - p[2] * sR, z0 = p[1] * sR + p[2] * cR, x = p[0] * cY + z0 * sY, z = -p[0] * sY + z0 * cY; return [cx + x * S, cy - (y0 * cP - z * sP) * S, y0 * sP + z * cP]; };
  const add = (a: Vec, b: Vec, k: number): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mx = (a: number, b: number, t: number): number => a + (b - a) * t, m3 = (a: Vec, b: Vec, t: number): Vec => [mx(a[0], b[0], t), mx(a[1], b[1], t), mx(a[2], b[2], t)];
  const col = (c: Rgb, l: number): string => { const q = (i: 0 | 1 | 2): number => mx(Math.min(255, c[i] * l), o.sky[i], o.haze) | 0; return `rgb(${q(0)},${q(1)},${q(2)})`; };
  const PALE: Rgb = [214, 211, 200], MID: Rgb = [150, 151, 146], DARK: Rgb = [44, 47, 46], INK: Rgb = [22, 25, 25];
  const A = o.amp, sn = Math.sin(ph), cs = Math.cos(ph), up = Math.max(0, cs) * A, dn = Math.max(0, -cs) * A, bob = -0.035 * Math.sin(ph - 0.5) * A;
  const th1 = 0.13 + 0.62 * sn * A, th2 = th1 * 0.55 + 0.34 * Math.sin(ph - 0.95) * A - 0.1 * up + 0.05, sweep = 0.16 + 0.62 * up;
  const feather = (b: Vec, d: Vec, n: Vec, L: number, w: number, bend: number, c: Rgb, l: number): void => { // tapered vane with a soft rounded tip, bending along the wing normal
    const sd: Vec = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], P = (t: number, s: number): Vec => { const q = add(add(b, d, L * t), n, bend * t * t); return pr(add(q, sd, s * w)); };
    const a = P(0, -0.5), e = P(0, 0.5), a1 = P(0.55, -0.62), e1 = P(0.55, 0.58), a2 = P(0.93, -0.42), e2 = P(0.9, 0.34), t = P(1, -0.06);
    g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a1[0], a1[1], a2[0], a2[1]); g.quadraticCurveTo(t[0], t[1], e2[0], e2[1]); g.quadraticCurveTo(e1[0], e1[1], e[0], e[1]); g.closePath(); g.fillStyle = col(c, l); g.fill();
  };
  const wing = (sd: number): void => {
    const near = sd * sY < 0, u = (t: number): Vec => [0, Math.sin(t), Math.cos(t) * sd], nn = (t: number): Vec => [0, Math.cos(t), -Math.sin(t) * sd];
    const Sh: Vec = [0.17, 0.045 + bob, 0.045 * sd], W = add(add(Sh, u(th1), 0.43), [1, 0, 0], 0.085 - 0.05 * up), hd = add([-Math.sin(sweep), 0, 0], u(th2), Math.cos(sweep)), H = add(W, hd, 0.3);
    const lit = (n: Vec): number => { const q = Math.abs(n[1]) * 0.55 + (n[2] * sd > 0 ? 0.12 : 0) + 0.42; return near ? q : q * 0.82; }, n1 = nn(th1), n2 = nn(th2), l1 = lit(n1), l2 = lit(n2);
    // primaries, outermost first so inner feathers overlap them
    for (let j = 9; j >= 0; j--) { const t = j / 9, b = m3(W, H, t), al = mx(0.12, 1.22 - 0.34 * up, Math.pow(t, 1.25)) + sweep * 0.12 * t, d = add([-Math.cos(al), 0, 0], u(th2), Math.sin(al)), L = mx(0.29, 0.43, Math.sin(Math.min(1, t * 1.18) * 1.57)) - 0.035 * Math.max(0, t - 0.8) * 5; feather(b, d, n2, L, mx(0.075, 0.05, t), (0.03 + 0.17 * dn - 0.06 * up) * mx(0.4, 1, t), DARK, l2 * mx(1.12, 0.86, t)); }
    for (let i = 11; i >= 0; i--) { const t = i / 11, b = m3(add(Sh, [1, 0, 0], -0.05), W, t), d = add([-1, 0, 0], u(th1), 0.05 + 0.07 * t); feather(b, d, n1, mx(0.37, 0.31, t) + 0.012 * Math.sin(i * 2.4), 0.078, 0.03 * dn - 0.03, i < 2 ? MID : DARK, l1 * mx(1.3, 1.08, t)); }
    // feathers fanned at the wrist close the gap between hand and arm
    for (let k = 4; k >= 0; k--) { const t = k / 4, b = m3(add(m3(Sh, W, 0.95), [1, 0, 0], -0.03), m3(W, H, 0.16), t), al = mx(0.12, 0.2 + sweep * 0.1, t), un = u(mx(th1, th2, t)), d = add([-Math.cos(al), 0, 0], un, Math.sin(al)); feather(b, d, nn(mx(th1, th2, t)), mx(0.3, 0.3, t), 0.082, 0.02 * dn - 0.02 * (1 - t), DARK, mx(l1, l2, t) * 1.1); }
    // greater coverts, then the pale lesser coverts
    for (let i = 15; i >= 0; i--) { const t = i / 15, f = t < 0.62, q = f ? t / 0.62 : (t - 0.62) / 0.38, b = f ? m3(Sh, W, q) : m3(W, H, q), n = f ? n1 : n2, al = f ? 0.06 : mx(0.1, 0.75, q), d = add([-Math.cos(al), 0, 0], u(f ? th1 : th2), Math.sin(al)); feather(add(b, n, 0.006), d, n, mx(0.215, 0.17, q * (f ? 0.6 : 1)) * (f ? 1 : 1 - 0.62 * q * q), f ? 0.07 : 0.07 - 0.03 * q, 0.01, MID, (f ? l1 : l2) * 1.08); }
    for (let i = 15; i >= 0; i--) { const t = i / 15, f = t < 0.62, q = f ? t / 0.62 : (t - 0.62) / 0.38, b = f ? m3(Sh, W, q) : m3(W, H, q), n = f ? n1 : n2, al = f ? 0.05 : mx(0.1, 0.8, q), d = add([-Math.cos(al), 0, 0], u(f ? th1 : th2), Math.sin(al)); feather(add(b, n, 0.01), d, n, (f ? mx(0.125, 0.105, q) : 0.105 * (1 - 0.8 * q)), f ? 0.072 : 0.07 - 0.045 * q, 0.004, PALE, f ? l1 : l2); }
    // leading edge
    const a = pr(add(Sh, [1, 0, 0], 0.03)), w = pr(add(W, [1, 0, 0], 0.012)), h = pr(H), mL = pr(add(m3(Sh, W, 0.5), [1, 0, 0], 0.012)); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mL[0], mL[1], w[0], w[1]); g.quadraticCurveTo(mx(w[0], h[0], 0.5), mx(w[1], h[1], 0.5), h[0], h[1]); g.lineWidth = 0.02 * S; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col(PALE, l1 * 1.06); g.stroke();
  };
  const hull = (pts: Vec[], c: Rgb | CanvasGradient, l: number): void => { // smooth tapered tube through [x, y, r]
    const N: Vec[] = [], q = (a: number, b: number, c2: number, d: number, t: number): number => 0.5 * (2 * b + (c2 - a) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (3 * b - a - 3 * c2 + d) * t * t * t);
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 7; k++) { const a = pts[Math.max(0, i - 1)]!, b = pts[i]!, c2 = pts[i + 1]!, d = pts[Math.min(pts.length - 1, i + 2)]!, t = k / 7; N.push([q(a[0], b[0], c2[0], d[0], t), q(a[1], b[1], c2[1], d[1], t), q(a[2], b[2], c2[2], d[2], t)]); }
    N.push(pts[pts.length - 1]!); const Q = N.map((p): Vec => { const s = pr([p[0], p[1] + bob, 0]); return [s[0], s[1], Math.max(0.0012, p[2]) * S]; }), L: [number, number][] = [], R: [number, number][] = [];
    Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)]!, b = Q[Math.min(Q.length - 1, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; L.push([p[0] - dy / m * p[2], p[1] + dx / m * p[2]]); R.push([p[0] + dy / m * p[2], p[1] - dx / m * p[2]]); });
    g.beginPath(); L.concat(R.reverse()).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = c instanceof CanvasGradient ? c : col(c, l); g.fill();
  };
  const far = sY > 0 ? 1 : -1, nod = 0.012 * Math.sin(ph + 0.6) * A;
  wing(far);
  // legs
  ([[0.012, 0], [-0.012, 0.012]] as const).forEach(([y, k]) => hull([[-0.12, -0.03 + y, 0.013], [-0.34, -0.018 + y, 0.0072], [-0.37, -0.017 + y, 0.0095], [-0.42, -0.016 + y, 0.006], [-0.62 + k, -0.022 + y, 0.0055], [-0.69 + k, -0.03 + y, 0.002]], INK, 1));
  hull([[-0.1, 0.0, 0.05], [-0.2, 0.006, 0.046], [-0.31, 0.004, 0.034], [-0.37, 0.0, 0.006]], MID, 0.86);
  const a = pr([0, 0.1 + bob, 0]), b = pr([0, -0.11 + bob, 0]), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, col(PALE, 1.04)); gr.addColorStop(0.55, col(PALE, 0.84)); gr.addColorStop(1, col(MID, 0.72));
  hull([[-0.26, 0.008, 0.008], [-0.16, 0.004, 0.05], [-0.02, -0.004, 0.077], [0.12, -0.012, 0.08], [0.23, -0.012, 0.058], [0.31, -0.004, 0.034], [0.42, 0.004 + nod * 0.4, 0.023]], gr, 1);
  // neck, head, bill and the drooping breast plume
  hull([[0.29, -0.012, 0.026], [0.36, -0.004, 0.0255], [0.47, 0.006 + nod * 0.5, 0.0185], [0.58, 0.016 + nod, 0.0165], [0.655, 0.024 + nod, 0.021], [0.695, 0.026 + nod, 0.0225], [0.725, 0.021 + nod, 0.013]], INK, 1.05);
  hull([[0.33, -0.018, 0.02], [0.25, -0.052, 0.017], [0.16, -0.088, 0.01], [0.09, -0.112, 0.002]], INK, 1.1);
  hull([[0.7, 0.036 + nod, 0.011], [0.67, 0.042 + nod, 0.008], [0.6, 0.034 + nod, 0.0055], [0.54, 0.018 + nod, 0.0015]], [246, 243, 232], 1);
  hull([[0.72, 0.022 + nod, 0.0105], [0.76, 0.017 + nod, 0.007], [0.815, 0.01 + nod, 0.0015]], [178, 150, 96], 0.95);
  if (S > 90) { const e = pr([0.7, 0.03 + bob + nod, 0]); g.beginPath(); g.arc(e[0], e[1], 0.0048 * S, 0, 7); g.fillStyle = col([190, 52, 34], 1); g.fill(); }
  wing(-far);
}
