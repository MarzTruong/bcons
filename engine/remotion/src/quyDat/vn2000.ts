// Chuyển tọa độ VN-2000 (múi 3°, TP.HCM: KTT 105°45', k0 0,9999) sang WGS84 và hệ mét cục bộ.
// Thuần toán, không import: test node chạy thẳng file này.
// X = hướng Bắc (northing), Y = hướng Đông (easting, đã cộng 500 km) theo quy ước VN-2000.

export type Vn2000Point = { x: number; y: number };
export type LngLat = [number, number];

const A = 6378137;
const F = 1 / 298.257223563;
const E2 = F * (2 - F);
const EP2 = E2 / (1 - E2);
const DEG = Math.PI / 180;

/** Tham số múi chiếu; mặc định TP.HCM. Tỉnh khác chỉ cần đổi kinh tuyến trục. */
export type Vn2000Zone = { lon0: number; k0: number; falseEasting: number };
export const ZONE_HCM: Vn2000Zone = { lon0: 105.75, k0: 0.9999, falseEasting: 500000 };

// VN-2000 → WGS84 (Helmert 7 tham số, quy ước position vector, theo QĐ 05/2007/QĐ-BTNMT).
const TOWGS84 = { dx: -191.90441429, dy: -39.30318279, dz: -111.45032835, rx: -0.00928836, ry: 0.01975479, rz: -0.00427372, ppm: 0.252906278 };

/** Ngược phép chiếu Transverse Mercator (Snyder) trên ellipsoid WGS84: VN-2000 phẳng → kinh/vĩ độ VN-2000. */
const inverseTM = (x: number, y: number, z: Vn2000Zone): [number, number] => {
  const M = x / z.k0;
  const mu = M / (A * (1 - E2 / 4 - (3 * E2 ** 2) / 64 - (5 * E2 ** 3) / 256));
  const e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
  const phi1 =
    mu +
    ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) +
    ((21 * e1 ** 2) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu) +
    ((151 * e1 ** 3) / 96) * Math.sin(6 * mu) +
    ((1097 * e1 ** 4) / 512) * Math.sin(8 * mu);
  const s = Math.sin(phi1);
  const c = Math.cos(phi1);
  const t = Math.tan(phi1);
  const C1 = EP2 * c * c;
  const T1 = t * t;
  const N1 = A / Math.sqrt(1 - E2 * s * s);
  const R1 = (A * (1 - E2)) / (1 - E2 * s * s) ** 1.5;
  const D = (y - z.falseEasting) / (N1 * z.k0);
  const lat =
    phi1 -
    ((N1 * t) / R1) *
      (D ** 2 / 2 -
        ((5 + 3 * T1 + 10 * C1 - 4 * C1 ** 2 - 9 * EP2) * D ** 4) / 24 +
        ((61 + 90 * T1 + 298 * C1 + 45 * T1 ** 2 - 252 * EP2 - 3 * C1 ** 2) * D ** 6) / 720);
  const lon =
    z.lon0 * DEG +
    (D - ((1 + 2 * T1 + C1) * D ** 3) / 6 + ((5 - 2 * C1 + 28 * T1 - 3 * C1 ** 2 + 8 * EP2 + 24 * T1 ** 2) * D ** 5) / 120) / c;
  return [lon, lat];
};

const toEcef = (lon: number, lat: number): [number, number, number] => {
  const N = A / Math.sqrt(1 - E2 * Math.sin(lat) ** 2);
  return [N * Math.cos(lat) * Math.cos(lon), N * Math.cos(lat) * Math.sin(lon), N * (1 - E2) * Math.sin(lat)];
};

const fromEcef = (X: number, Y: number, Z: number): [number, number] => {
  const p = Math.hypot(X, Y);
  let lat = Math.atan2(Z, p * (1 - E2));
  for (let i = 0; i < 6; i++) {
    const N = A / Math.sqrt(1 - E2 * Math.sin(lat) ** 2);
    lat = Math.atan2(Z + E2 * N * Math.sin(lat), p);
  }
  return [Math.atan2(Y, X), lat];
};

/** Một điểm VN-2000 (X bắc, Y đông) → [kinh độ, vĩ độ] WGS84. */
export const vn2000ToWgs84 = (x: number, y: number, zone: Vn2000Zone = ZONE_HCM): LngLat => {
  const [lon, lat] = inverseTM(x, y, zone);
  const [X, Y, Z] = toEcef(lon, lat);
  const r = (s: number) => (s / 3600) * DEG;
  const { dx, dy, dz, rx, ry, rz, ppm } = TOWGS84;
  const k = 1 + ppm * 1e-6;
  const X2 = dx + k * (X - r(rz) * Y + r(ry) * Z);
  const Y2 = dy + k * (r(rz) * X + Y - r(rx) * Z);
  const Z2 = dz + k * (-r(ry) * X + r(rx) * Y + Z);
  const [lon2, lat2] = fromEcef(X2, Y2, Z2);
  return [lon2 / DEG, lat2 / DEG];
};

/** Kinh/vĩ độ → mét [đông, bắc] so với gốc `origin` (đủ chính xác trong bán kính vài chục km). */
export const toLocal = ([lng, lat]: LngLat, [lng0, lat0]: LngLat): [number, number] => {
  const sinLat = Math.sin(lat0 * DEG);
  const N = A / Math.sqrt(1 - E2 * sinLat ** 2);
  const M = (A * (1 - E2)) / (1 - E2 * sinLat ** 2) ** 1.5;
  return [(lng - lng0) * DEG * N * Math.cos(lat0 * DEG), (lat - lat0) * DEG * M];
};

/** Chiều dài cạnh tính trên mặt phẳng VN-2000 (đúng như sổ đo). */
export const edgeLength = (a: Vn2000Point, b: Vn2000Point) => Math.hypot(b.x - a.x, b.y - a.y);

/** Diện tích polygon (m²) theo công thức Gauss trên mặt phẳng VN-2000. */
export const polygonArea = (pts: Vn2000Point[]) => {
  let s = 0;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    s += p.x * q.y - q.x * p.y;
  });
  return Math.abs(s / 2);
};

/** Polygon VN-2000 → GeoJSON Feature (WGS84, vòng khép kín) để mở trên Mapbox/QGIS/geojson.io. */
export const vn2000PolygonToGeoJSON = <P extends Record<string, unknown>>(pts: Vn2000Point[], properties: P, zone: Vn2000Zone = ZONE_HCM) => {
  const ring = pts.map((p) => vn2000ToWgs84(p.x, p.y, zone));
  ring.push(ring[0]);
  return { type: "Feature" as const, properties, geometry: { type: "Polygon" as const, coordinates: [ring] } };
};

/** Ngược của toLocal: mét [đông, bắc] quanh `origin` → [kinh độ, vĩ độ]. */
export const fromLocal = ([e, n]: [number, number], [lng0, lat0]: LngLat): LngLat => {
  const sinLat = Math.sin(lat0 * DEG);
  const N = A / Math.sqrt(1 - E2 * sinLat ** 2);
  const M = (A * (1 - E2)) / (1 - E2 * sinLat ** 2) ** 1.5;
  return [lng0 + e / (N * Math.cos(lat0 * DEG)) / DEG, lat0 + n / M / DEG];
};

/** Zoom Mapbox (ô 512 px) để 1 m mặt đất tại vĩ độ `lat` rộng đúng `pxPerM` pixel. */
export const mapboxZoomFor = (pxPerM: number, lat: number) =>
  Math.log2((2 * Math.PI * A * Math.cos(lat * DEG) * pxPerM) / 512);
