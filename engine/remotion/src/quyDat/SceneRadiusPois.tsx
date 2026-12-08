// 24–42s: vòng bán kính 1→5 km từ tâm thửa, tia radar quét, tiện ích bật lên khi tia quét qua.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../theme";
import { useCamera } from "./CameraRig";
import { circlePts, pathOf, project } from "./projection";
import { C, LOAI_POI, POI_WORLD, type PoiWorld } from "./world";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const RINGS_KM = [1, 2, 3, 4, 5];

/** Lịch của cảnh (giây tính từ đầu cảnh), dùng chung với HUD. */
export const RADAR = {
  ringStart: (k: number) => 0.6 + k * 1.2,
  ringDraw: 1.0,
  sweepFrom: 1.2,
  sweepTo: 15.5,
  sweepTurns: 2,
};

export const sweepDeg = (sec: number) =>
  interpolate(sec, [RADAR.sweepFrom, RADAR.sweepTo], [0, 360 * RADAR.sweepTurns], clamp);

/** Giây (trong cảnh) tiện ích bật lên: khi tia quét qua hướng của nó và vòng bán kính chứa nó đã hiện. */
export const poiPopSec = (p: PoiWorld) => {
  const sweep = RADAR.sweepFrom + (p.bearing / (360 * RADAR.sweepTurns)) * (RADAR.sweepTo - RADAR.sweepFrom);
  const ring = RADAR.ringStart(Math.min(4, Math.floor(p.distM / 1000))) + RADAR.ringDraw;
  return Math.max(sweep, ring);
};

export const Icon: React.FC<{ hinh: string; x: number; y: number; r: number; mau: string }> = ({ hinh, x, y, r, mau }) => {
  const common = { fill: mau, stroke: C.obsidian, strokeWidth: 1.5 };
  if (hinh === "vuong") return <rect x={x - r} y={y - r} width={2 * r} height={2 * r} {...common} />;
  if (hinh === "tam-giac") return <path d={`M${x},${y - r * 1.2}L${x + r * 1.1},${y + r * 0.8}L${x - r * 1.1},${y + r * 0.8}Z`} {...common} />;
  if (hinh === "thoi") return <path d={`M${x},${y - r * 1.3}L${x + r * 1.1},${y}L${x},${y + r * 1.3}L${x - r * 1.1},${y}Z`} {...common} />;
  const t = r * 0.42;
  return <path d={`M${x - t},${y - r}h${2 * t}v${r - t}h${r - t}v${2 * t}h${t - r}v${r - t}h${-2 * t}v${t - r}h${t - r}v${-2 * t}h${r - t}Z`} {...common} />;
};

export const SceneRadiusPois: React.FC<{ dimAfterSec?: number }> = ({ dimAfterSec = 18 }) => {
  const frame = useCurrentFrame();
  const { fps, width: w, height: h } = useVideoConfig();
  const cam = useCamera();
  const u = Math.min(w, h) / 1080;
  const sec = frame / fps;
  const dim = interpolate(sec, [dimAfterSec, dimAfterSec + 1.5], [1, 0.35], clamp);
  const sweep = sweepDeg(sec);
  const sweepOn = interpolate(sec, [RADAR.sweepFrom, RADAR.sweepFrom + 0.5, RADAR.sweepTo, RADAR.sweepTo + 0.8], [0, 1, 1, 0], clamp);

  const wedge = (from: number, to: number) => {
    const pts: [number, number][] = [[0, 0]];
    for (let a = from; a <= to; a += 2) pts.push([5000 * Math.sin((a * Math.PI) / 180), 5000 * Math.cos((a * Math.PI) / 180)]);
    return pathOf(cam, pts, w, h, true);
  };

  return (
    <AbsoluteFill style={{ fontFamily, opacity: dim }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {sweepOn > 0
          ? [0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={wedge(sweep - (i + 1) * 6, sweep - i * 6)} fill={C.cyan} fillOpacity={(0.16 - i * 0.025) * sweepOn} />
            ))
          : null}
        {sweepOn > 0 ? <path d={pathOf(cam, [[0, 0], [5000 * Math.sin((sweep * Math.PI) / 180), 5000 * Math.cos((sweep * Math.PI) / 180)]], w, h)} stroke={C.cyan} strokeOpacity={0.9 * sweepOn} strokeWidth={2 * u} /> : null}

        {RINGS_KM.map((km, k) => {
          const t = interpolate(sec, [RADAR.ringStart(k), RADAR.ringStart(k) + RADAR.ringDraw], [0, 1], clamp);
          if (t <= 0) return null;
          const lab = project(cam, 0, -km * 1000, 0, w, h);
          return (
            <g key={km}>
              <path
                d={pathOf(cam, circlePts(km * 1000), w, h)}
                fill="none"
                stroke={C.cyan}
                strokeOpacity={0.55}
                strokeWidth={(km === 5 ? 2 : 1.3) * u}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - t}
              />
              {lab ? (
                <text x={lab[0]} y={lab[1] + 6 * u} textAnchor="middle" fontSize={18 * u} fontWeight={700} fill={C.cyan} opacity={t} stroke={C.obsidian} strokeWidth={5 * u} paintOrder="stroke" fontFamily={fontFamily}>
                  {km} km
                </text>
              ) : null}
            </g>
          );
        })}

        {POI_WORLD.map((p) => {
          const pop = poiPopSec(p);
          const s = spring({ frame: frame - pop * fps, fps, config: { damping: 11, stiffness: 160 } });
          if (s <= 0.001) return null;
          const q = project(cam, p.p[0], p.p[1], 0, w, h);
          if (!q) return null;
          const loai = LOAI_POI[p.loai];
          const ripple = interpolate(sec, [pop, pop + 0.9], [0, 1], clamp);
          return (
            <g key={p.id}>
              {ripple < 1 ? <circle cx={q[0]} cy={q[1]} r={(8 + 30 * ripple) * u} fill="none" stroke={loai.mau} strokeOpacity={1 - ripple} strokeWidth={2 * u} /> : null}
              <Icon hinh={loai.hinh} x={q[0]} y={q[1]} r={7 * u * s} mau={loai.mau} />
            </g>
          );
        })}
      </svg>

      {/* Tên tiện ích: hiện 3 giây quanh lúc bật lên rồi lui, để bản đồ không rối chữ */}
      {POI_WORLD.map((p) => {
        const pop = poiPopSec(p);
        const o = interpolate(sec, [pop, pop + 0.3, pop + 3, pop + 3.6], [0, 1, 1, 0], clamp);
        if (o <= 0) return null;
        const q = project(cam, p.p[0], p.p[1], 0, w, h);
        if (!q) return null;
        const left = q[0] < w / 2;
        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: q[0],
              top: q[1],
              transform: `translate(${left ? "calc(-100% - 14px)" : "14px"}, -50%)`,
              opacity: o,
              color: C.text,
              fontSize: 19 * u,
              fontWeight: 600,
              whiteSpace: "nowrap",
              textShadow: "0 1px 8px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,1)",
            }}
          >
            {p.ten}
            <span style={{ color: LOAI_POI[p.loai].mau, fontWeight: 700 }}> · {(p.distM / 1000).toFixed(1).replace(".", ",")} km</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
