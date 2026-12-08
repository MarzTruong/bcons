// Dữ liệu thế giới của video quỹ đất: mọi thứ đổi sẵn sang mét [đông, bắc] quanh tâm thửa.
import { PARCEL_VN2000_VERTICES, PARCEL_INFO } from "../../../../du-an/quy-dat-hiep-binh/du-lieu/parcel";
import { POIS, LOAI_POI, type Poi } from "../../../../du-an/quy-dat-hiep-binh/du-lieu/pois";
import { TUYEN, type Tuyen } from "../../../../du-an/quy-dat-hiep-binh/du-lieu/infrastructure";
import { toLocal, vn2000ToWgs84, type LngLat } from "./vn2000";

export { PARCEL_INFO, LOAI_POI, PARCEL_VN2000_VERTICES };

export const ORIGIN: LngLat = vn2000ToWgs84(PARCEL_INFO.tamVn2000.x, PARCEL_INFO.tamVn2000.y);

const local = (p: LngLat) => toLocal(p, ORIGIN);

export type ParcelVertex = { id: number; edgeNext: number; p: [number, number] };
export const PARCEL: ParcelVertex[] = PARCEL_VN2000_VERTICES.map((v) => ({
  id: v.id,
  edgeNext: v.edgeNext,
  p: local(vn2000ToWgs84(v.x, v.y)),
}));
export const PARCEL_RING: [number, number][] = [...PARCEL.map((v) => v.p), PARCEL[0].p];

/** Tỉ lệ dọc chu vi (0..1) tại từng mốc: dùng để mốc/nhãn cạnh hiện đúng lúc nét vẽ đi qua. */
export const PARCEL_FRACTIONS: number[] = (() => {
  const seg = PARCEL.map((v, i) => {
    const q = PARCEL[(i + 1) % PARCEL.length].p;
    return Math.hypot(q[0] - v.p[0], q[1] - v.p[1]);
  });
  const total = seg.reduce((a, b) => a + b, 0);
  let acc = 0;
  return seg.map((s) => {
    const f = acc / total;
    acc += s;
    return f;
  });
})();

/** Chiều quay polygon (để đẩy nhãn cạnh ra phía ngoài). >0 = ngược chiều kim đồng hồ. */
export const PARCEL_ORIENT = Math.sign(
  PARCEL.reduce((s, v, i) => {
    const q = PARCEL[(i + 1) % PARCEL.length].p;
    return s + v.p[0] * q[1] - q[0] * v.p[1];
  }, 0),
);

export type PoiWorld = Poi & { p: [number, number]; distM: number; bearing: number };
export const POI_WORLD: PoiWorld[] = POIS.map((poi) => {
  const p = local([poi.lng, poi.lat]);
  const bearing = ((Math.atan2(p[0], p[1]) * 180) / Math.PI + 360) % 360;
  return { ...poi, p, distM: Math.hypot(p[0], p[1]), bearing };
}).filter((p) => p.distM <= 5200);

export type TuyenWorld = Tuyen & { pts: [number, number][]; gaPts: { ten: string; p: [number, number] }[] };
export const TUYEN_WORLD: TuyenWorld[] = TUYEN.map((t) => ({
  ...t,
  pts: t.toaDo.map((c) => local(c)),
  gaPts: (t.ga ?? []).map((g) => ({ ten: g.ten, p: local([g.lng, g.lat]) })),
}));

export const SO_CHUA_KIEM = {
  poi: POIS.filter((p) => !p.daKiem).length,
  tuyen: TUYEN.filter((t) => !t.daKiem).length,
};

export const C = {
  obsidian: "#0B0F14",
  slate: "#111820",
  slate2: "#1A232E",
  line: "#2A3542",
  text: "#E8EDF2",
  muted: "#8B97A6",
  gold: "#F5B942",
  amber: "#FFCF70",
  cyan: "#22D3EE",
  emerald: "#34D399",
};
