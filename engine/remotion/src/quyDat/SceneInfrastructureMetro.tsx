// 42–60s: lần lượt vẽ Vành đai 2 (mũi tên dòng xe), Metro Thủ Dầu Một – Tao Đàn (ga), MRT10/MRT15 quy hoạch 2045 (nét đứt).
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../theme";
import { useCamera } from "./CameraRig";
import { pathOf, polylineLength, project, slicePolyline } from "./projection";
import { C, TUYEN_WORLD, type TuyenWorld } from "./world";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Giây (trong cảnh) bắt đầu và kết thúc vẽ từng tuyến; HUD đọc chung. */
export const INFRA_TIMING: Record<TuyenWorld["id"], [number, number]> = {
  "vanh-dai-2": [0.5, 3.5],
  "metro-tdm-tao-dan": [3.8, 7.5],
  mrt10: [8, 11],
  mrt15: [9.5, 12.5],
};

/** Vị trí nhãn tên tuyến (tỉ lệ dọc tuyến), chọn để không đè thửa và ga. */
const NHAN_TAI: Record<TuyenWorld["id"], number> = { "vanh-dai-2": 0.14, "metro-tdm-tao-dan": 0.8, mrt10: 0.86, mrt15: 0.86 };

/** Điểm và hướng trên đường gấp khúc tại tỉ lệ t (để đặt mũi tên/nhãn). */
const pointAt = (pts: [number, number][], t: number) => {
  const a = slicePolyline(pts, Math.max(0.0001, t - 0.002));
  const b = slicePolyline(pts, Math.min(1, t + 0.002));
  const p = a[a.length - 1];
  const q = b[b.length - 1];
  return { p: b[b.length - 1], dir: [q[0] - p[0], q[1] - p[1]] as [number, number] };
};

export const SceneInfrastructureMetro: React.FC<{ labelsOutSec?: number }> = ({ labelsOutSec = 99 }) => {
  const frame = useCurrentFrame();
  const { fps, width: w, height: h } = useVideoConfig();
  const cam = useCamera();
  const u = Math.min(w, h) / 1080;
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="qd-cyan-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={5 * u} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {TUYEN_WORLD.map((t) => {
          const [from, to] = INFRA_TIMING[t.id];
          const k = interpolate(sec, [from, to], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
          if (k <= 0) return null;
          const d = pathOf(cam, t.pts, w, h);
          const dashed = t.loai === "metro-quy-hoach";
          const width = (t.loai === "duong" ? 6 : 4.5) * u;
          return (
            <g key={t.id}>
              {dashed ? (
                // Nét đứt: lộ dần bằng mask, giữ nguyên nhịp đứt.
                <>
                  <mask id={`m-${t.id}`}>
                    <path d={d} stroke="#fff" strokeWidth={width * 4} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
                  </mask>
                  <path d={d} mask={`url(#m-${t.id})`} fill="none" stroke={t.mau} strokeWidth={width} strokeDasharray={`${16 * u} ${11 * u}`} strokeDashoffset={-sec * 30 * u} strokeLinecap="round" />
                </>
              ) : (
                <path d={d} fill="none" stroke={t.mau} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} filter="url(#qd-cyan-glow)" />
              )}
              {t.loai === "duong" && k >= 1 ? <Flow t={t} sec={sec - to} u={u} /> : null}
              {t.gaPts.map((g, i) => {
                const gaOut = interpolate(sec, [labelsOutSec, labelsOutSec + 0.6], [1, 0.25], clamp);
                const q = project(cam, g.p[0], g.p[1], 0, w, h);
                const on = interpolate(sec, [from + 0.6 + i * 0.5, from + 1 + i * 0.5], [0, 1], clamp);
                if (!q || on <= 0) return null;
                return (
                  <g key={g.ten} opacity={on * gaOut}>
                    <circle cx={q[0]} cy={q[1]} r={9 * u} fill={C.obsidian} stroke={t.mau} strokeWidth={3 * u} />
                    <text x={q[0] - 16 * u} y={q[1] + 6 * u} textAnchor="end" fontSize={17 * u} fontWeight={600} fill={C.text} stroke={C.obsidian} strokeWidth={5 * u} paintOrder="stroke" fontFamily={fontFamily}>
                      {g.ten}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>

      {/* Nhãn tuyến: đặt theo NHAN_TAI, màu theo tuyến */}
      {TUYEN_WORLD.map((t) => {
        const [, to] = INFRA_TIMING[t.id];
        const o = interpolate(sec, [to - 0.6, to, labelsOutSec, labelsOutSec + 0.6], [0, 1, 1, 0], clamp);
        if (o <= 0) return null;
        const { p } = pointAt(t.pts, NHAN_TAI[t.id]);
        const q = project(cam, p[0], p[1], 0, w, h);
        if (!q || q[0] < 0 || q[0] > w || q[1] < 0 || q[1] > h) return null;
        return (
          <div
            key={t.id}
            style={{
              position: "absolute",
              left: q[0] + 14 * u,
              top: q[1],
              transform: "translateY(-50%)",
              opacity: o,
              whiteSpace: "nowrap",
              fontSize: 22 * u,
              fontWeight: 700,
              color: t.mau,
              textShadow: "0 1px 10px rgba(0,0,0,0.95), 0 0 2px #000",
            }}
          >
            {t.nhan}
            {t.kind === "illustrative" ? <span style={{ fontSize: 15 * u, fontWeight: 400, color: C.muted }}> · minh họa</span> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Mũi tên dòng xe chạy dọc tuyến đường (vị trí theo khung, không dùng CSS animation). */
const Flow: React.FC<{ t: TuyenWorld; sec: number; u: number }> = ({ t, sec, u }) => {
  const cam = useCamera();
  const { width: w, height: h } = useVideoConfig();
  const L = polylineLength(t.pts);
  const gap = 900;
  const n = Math.floor(L / gap);
  const shift = ((sec * 420) % gap) / L;
  const fadeIn = interpolate(sec, [0, 0.6], [0, 1], clamp);
  return (
    <g opacity={fadeIn}>
      {Array.from({ length: n }, (_, i) => {
        const f = (i * gap) / L + shift;
        if (f >= 1) return null;
        const { p, dir } = pointAt(t.pts, f);
        const a = project(cam, p[0], p[1], 0, w, h);
        const b = project(cam, p[0] + dir[0], p[1] + dir[1], 0, w, h);
        if (!a || !b) return null;
        const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
        const s = 9 * u;
        return <path key={i} d={`M${-s},${-s * 0.8}L${s * 0.6},0L${-s},${s * 0.8}`} transform={`translate(${a[0]},${a[1]}) rotate(${ang})`} fill="none" stroke="#E0FBFF" strokeWidth={2.6 * u} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
};
