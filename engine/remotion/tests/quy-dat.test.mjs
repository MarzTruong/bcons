import test from "node:test";
import assert from "node:assert/strict";
import { vn2000ToWgs84, toLocal, fromLocal, mapboxZoomFor, edgeLength, polygonArea, vn2000PolygonToGeoJSON } from "../src/quyDat/vn2000.ts";
import { project } from "../src/quyDat/projection.ts";
import { PARCEL_VN2000_VERTICES, PARCEL_INFO } from "../../../du-an/quy-dat-hiep-binh/du-lieu/parcel.ts";
import { POIS } from "../../../du-an/quy-dat-hiep-binh/du-lieu/pois.ts";
import { TUYEN } from "../../../du-an/quy-dat-hiep-binh/du-lieu/infrastructure.ts";

// Đáp án lấy từ pyproj (PROJ), cùng tham số VN-2000 TP.HCM: KTT 105°45', k0 0,9999, towgs84 theo QĐ 05/2007.
const PYPROJ = [
  { x: 1200810.49, y: 608298.81, lng: 106.74231644609628, lat: 10.856937964988319 },
  { x: 1200750.08, y: 608319.33, lng: 106.74250230551026, lat: 10.85639125194232 },
  { x: 1200696.7, y: 608315.9, lng: 106.74246934414808, lat: 10.85590879671103 },
];

test("vn2000ToWgs84 khớp PROJ trong 0,1 m", () => {
  for (const p of PYPROJ) {
    const [lng, lat] = vn2000ToWgs84(p.x, p.y);
    const dE = (lng - p.lng) * 111320 * Math.cos((p.lat * Math.PI) / 180);
    const dN = (lat - p.lat) * 110574;
    assert.ok(Math.hypot(dE, dN) < 0.1, `lệch ${Math.hypot(dE, dN).toFixed(3)} m tại X=${p.x}`);
  }
});

test("toLocal: khoảng cách giữa hai mốc giữ đúng chiều dài cạnh (sai < 5 cm)", () => {
  const o = vn2000ToWgs84(PARCEL_INFO.tamVn2000.x, PARCEL_INFO.tamVn2000.y);
  const a = PARCEL_VN2000_VERTICES[0];
  const b = PARCEL_VN2000_VERTICES[1];
  const [ea, na] = toLocal(vn2000ToWgs84(a.x, a.y), o);
  const [eb, nb] = toLocal(vn2000ToWgs84(b.x, b.y), o);
  assert.ok(Math.abs(Math.hypot(eb - ea, nb - na) - edgeLength(a, b)) < 0.05);
});

test("thửa 602: 21 mốc, diện tích tính từ tọa độ khớp 4.632 m²", () => {
  assert.equal(PARCEL_VN2000_VERTICES.length, 21);
  assert.deepEqual(PARCEL_VN2000_VERTICES.map((v) => v.id), Array.from({ length: 21 }, (_, i) => i + 1));
  assert.ok(Math.abs(polygonArea(PARCEL_VN2000_VERTICES) - PARCEL_INFO.dienTich) < 1);
});

test("thửa 602: chiều dài cạnh trong sổ khớp tọa độ (cạnh 11-12 sổ ghi lệch 0,2 m, đã ghi chú)", () => {
  const n = PARCEL_VN2000_VERTICES.length;
  PARCEL_VN2000_VERTICES.forEach((v, i) => {
    const d = edgeLength(v, PARCEL_VN2000_VERTICES[(i + 1) % n]);
    const tol = v.id === 11 ? 0.25 : 0.02;
    assert.ok(Math.abs(d - v.edgeNext) <= tol, `cạnh ${v.id}: sổ ${v.edgeNext}, tính ${d.toFixed(2)}`);
  });
});

test("vn2000PolygonToGeoJSON: polygon khép kín, 22 điểm", () => {
  const f = vn2000PolygonToGeoJSON(PARCEL_VN2000_VERTICES, { thua: 602 });
  const ring = f.geometry.coordinates[0];
  assert.equal(ring.length, 22);
  assert.deepEqual(ring[0], ring[21]);
  assert.equal(f.properties.thua, 602);
});

test("project: nhìn thẳng xuống, tâm về giữa màn hình, phía bắc lên trên", () => {
  const cam = { target: [0, 0], distance: 1000, tilt: 0, bearing: 0, fov: 40 };
  const [x, y] = project(cam, 0, 0, 0, 1920, 1080);
  assert.ok(Math.abs(x - 960) < 1e-6 && Math.abs(y - 540) < 1e-6);
  const [, yN] = project(cam, 0, 100, 0, 1920, 1080);
  assert.ok(yN < 540);
  const [xE] = project(cam, 100, 0, 0, 1920, 1080);
  assert.ok(xE > 960);
});

test("project: nghiêng camera thì điểm xa nhỏ lại, điểm sau lưng camera bị loại", () => {
  const cam = { target: [0, 0], distance: 1000, tilt: 60, bearing: 0, fov: 40 };
  const near = project(cam, 0, -200, 0, 1920, 1080);
  const far = project(cam, 0, 200, 0, 1920, 1080);
  assert.ok(near[2] > far[2], "tỉ lệ điểm gần phải lớn hơn");
  assert.equal(project(cam, 0, -5000, 0, 1920, 1080), null);
});

test("dữ liệu tiện ích và hạ tầng: đủ trường, nằm trong khu vực Thủ Đức", () => {
  const LOAI = new Set(["dan-cu", "y-te", "giao-duc", "thuong-mai"]);
  for (const p of POIS) {
    assert.ok(LOAI.has(p.loai), p.ten);
    assert.ok(p.lng > 106.6 && p.lng < 106.9 && p.lat > 10.7 && p.lat < 11.05, p.ten);
    assert.equal(typeof p.daKiem, "boolean");
  }
  const ids = TUYEN.map((t) => t.id);
  for (const id of ["vanh-dai-2", "metro-tdm-tao-dan", "mrt10", "mrt15"]) assert.ok(ids.includes(id), id);
  for (const t of TUYEN) assert.ok(t.toaDo.length >= 2, t.id);
});

test("fromLocal là phép ngược của toLocal (sai < 1 mm trong 10 km)", () => {
  const o = [106.7425, 10.8564];
  for (const p of [[106.70, 10.80], [106.80, 10.95]]) {
    const back = fromLocal(toLocal(p, o), o);
    assert.ok(Math.abs(back[0] - p[0]) < 1e-8 && Math.abs(back[1] - p[1]) < 1e-8);
  }
});

test("mapboxZoomFor: 1 px/m ở xích đạo ≈ zoom 16,6 (ô 512 px)", () => {
  const z = mapboxZoomFor(1, 0);
  assert.ok(Math.abs(z - Math.log2(40075016.686 / 512)) < 1e-6);
});
