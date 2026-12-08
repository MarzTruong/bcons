// Đường bay camera của cả video (một quỹ đạo liền, cảnh nào cũng đọc chung).
import React, { createContext, useContext } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MAPBOX_FOV, type Camera } from "./projection";

/** Một mốc quỹ đạo: giây, khoảng lùi (m), nghiêng (độ), hướng (độ), điểm nhìn (m đông, bắc). */
export type CamKey = { t: number; distance: number; tilt: number; bearing: number; target: [number, number]; ease?: (x: number) => number };

const SMOOTH = Easing.inOut(Easing.cubic);
const CINE = Easing.bezier(0.45, 0, 0.2, 1);

export const CAMERA_TRACK: CamKey[] = [
  // 0–12s Drone establishing orbit: toàn cảnh Hiệp Bình / Thủ Đức → tâm thửa
  { t: 0, distance: 14000, tilt: 52, bearing: -38, target: [1800, -1500] },
  { t: 5, distance: 7000, tilt: 52, bearing: -20, target: [700, -600], ease: SMOOTH },
  { t: 12, distance: 640, tilt: 48, bearing: 4, target: [0, 0], ease: CINE },
  // 12–24s Hạ thấp, áp sát, dolly chậm khi vẽ ranh; nâng nhẹ để thấy khối
  { t: 15, distance: 175, tilt: 50, bearing: 14, target: [0, 0], ease: SMOOTH },
  { t: 19.5, distance: 165, tilt: 54, bearing: 30, target: [0, 0], ease: SMOOTH },
  { t: 24, distance: 280, tilt: 60, bearing: 44, target: [0, 8], ease: SMOOTH },
  // 24–42s Pull-back / crane-up: mở ra 5 km cho radar
  { t: 30, distance: 9000, tilt: 34, bearing: 22, target: [0, 0], ease: CINE },
  { t: 36, distance: 19500, tilt: 24, bearing: 8, target: [0, -400], ease: SMOOTH },
  { t: 42, distance: 20000, tilt: 22, bearing: 0, target: [0, -400], ease: SMOOTH },
  // 42–60s Tilt-up + wide aerial pan dọc các trục vùng
  { t: 50, distance: 25000, tilt: 46, bearing: -14, target: [-2600, 2600], ease: CINE },
  { t: 56, distance: 27000, tilt: 50, bearing: -24, target: [-3400, 1200], ease: SMOOTH },
  { t: 60, distance: 26500, tilt: 50, bearing: -28, target: [-3300, 900], ease: SMOOTH },
];

/** Camera tại giây `sec`: nội suy từng đoạn; khoảng lùi nội suy theo log để zoom đều mắt. */
export const cameraAt = (sec: number, track: CamKey[] = CAMERA_TRACK, fov = MAPBOX_FOV): Camera => {
  const last = track[track.length - 1];
  if (sec <= track[0].t) return { ...track[0], fov };
  if (sec >= last.t) return { ...last, fov };
  const i = track.findIndex((k) => k.t > sec);
  const a = track[i - 1];
  const b = track[i];
  const k = interpolate(sec, [a.t, b.t], [0, 1], { easing: b.ease ?? SMOOTH });
  const lerp = (x: number, y: number) => x + (y - x) * k;
  return {
    distance: Math.exp(lerp(Math.log(a.distance), Math.log(b.distance))),
    tilt: lerp(a.tilt, b.tilt),
    bearing: lerp(a.bearing, b.bearing),
    target: [lerp(a.target[0], b.target[0]), lerp(a.target[1], b.target[1])],
    fov,
  };
};

const CamCtx = createContext<Camera | null>(null);

/** Bọc toàn bộ cảnh: tính camera theo khung tuyệt đối, cảnh con đọc bằng useCamera(). */
export const CinematicCamera: React.FC<{ children: React.ReactNode; track?: CamKey[] }> = ({ children, track }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const cam = cameraAt(frame / fps, track);
  // Khung dọc: lùi xa thêm để bề ngang thấy cùng vùng như khung ngang.
  const k = height > width ? height / width : 1;
  return <CamCtx.Provider value={{ ...cam, distance: cam.distance * k }}>{children}</CamCtx.Provider>;
};

export const useCamera = (): Camera => {
  const c = useContext(CamCtx);
  if (!c) throw new Error("useCamera phải nằm trong <CinematicCamera>");
  return c;
};
