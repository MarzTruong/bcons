// Phép chiếu phối cảnh của camera drone ảo (thuần toán, test được, không import).
// Thế giới: mét [đông, bắc, cao] quanh tâm thửa đất. Camera nhìn vào `target`, lùi `distance` mét,
// `tilt` = góc nghiêng so với phương thẳng đứng (0 = nhìn thẳng xuống), `bearing` = hướng quay (độ, chiều kim đồng hồ).

export type Camera = {
  target: [number, number];
  distance: number;
  tilt: number;
  bearing: number;
  fov: number;
};

const DEG = Math.PI / 180;

/** Fov dọc mặc định của Mapbox GL (0,6435 rad). */
export const MAPBOX_FOV = 36.8698976;

/** Tiêu cự (px) theo chiều cao khung. */
export const focalPx = (cam: Camera, hgt: number) => hgt / 2 / Math.tan((cam.fov * DEG) / 2);
const NEAR = 1;

/**
 * Chiếu điểm thế giới ra màn hình. Trả [x, y, tỉ lệ px/m tại điểm đó], hoặc null nếu điểm ở sau camera.
 * Tiêu cự theo chiều cao khung, giống Mapbox (fov dọc), để lớp vẽ trùng khít bản đồ nền.
 * Khung dọc 9:16: CinematicCamera lùi xa thêm h/w lần để thấy cùng vùng như khung ngang.
 */
export const project = (cam: Camera, e: number, n: number, h: number, w: number, hgt: number): [number, number, number] | null => {
  const dx = e - cam.target[0];
  const dy = n - cam.target[1];
  const b = cam.bearing * DEG;
  const xr = dx * Math.cos(b) - dy * Math.sin(b);
  const yr = dx * Math.sin(b) + dy * Math.cos(b);
  const t = cam.tilt * DEG;
  const depth = yr * Math.sin(t) + cam.distance - h * Math.cos(t);
  if (depth < NEAR) return null;
  const up = yr * Math.cos(t) + h * Math.sin(t);
  const f = focalPx(cam, hgt);
  return [w / 2 + (f * xr) / depth, hgt / 2 - (f * up) / depth, f / depth];
};

/** Chiếu cả dãy điểm mặt đất thành chuỗi lệnh SVG path (bỏ đoạn ra sau camera). */
export const pathOf = (cam: Camera, pts: [number, number][], w: number, h: number, close = false, height = 0) => {
  let d = "";
  let pen = false;
  for (const [e, n] of pts) {
    const p = project(cam, e, n, height, w, h);
    if (!p) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    pen = true;
  }
  return close && d ? d + "Z" : d;
};

/** Vòng tròn bán kính r (m) quanh tâm, thành dãy điểm. */
export const circlePts = (r: number, cx = 0, cy = 0, seg = 120): [number, number][] =>
  Array.from({ length: seg + 1 }, (_, i) => {
    const a = (i / seg) * Math.PI * 2;
    return [cx + r * Math.sin(a), cy + r * Math.cos(a)];
  });

/** Độ dài đường gấp khúc (m) và vị trí điểm ở tỉ lệ `t` (0..1) dọc theo nó. */
export const polylineLength = (pts: [number, number][]) =>
  pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

export const slicePolyline = (pts: [number, number][], t: number): [number, number][] => {
  if (t >= 1) return pts;
  const total = polylineLength(pts) * Math.max(0, t);
  const out: [number, number][] = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + seg >= total) {
      const k = seg ? (total - acc) / seg : 0;
      out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]);
      return out;
    }
    acc += seg;
    out.push(pts[i]);
  }
  return out;
};
