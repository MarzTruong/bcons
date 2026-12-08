// Nền thế giới + cảnh mở (0–12s): mặt đất tối, vầng sáng tại thửa, bóng mờ các trục hạ tầng, ghim vị trí.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../theme";
import { useCamera } from "./CameraRig";
import { circlePts, pathOf, project } from "./projection";
import { C, TUYEN_WORLD } from "./world";

/** Mặt đất + bóng mờ hạ tầng: chạy suốt video, nằm dưới mọi lớp. */
export const WorldGround: React.FC<{ coNen: boolean }> = ({ coNen }) => {
  const cam = useCamera();
  const { width: w, height: h } = useVideoConfig();
  const R = 60000;
  const ground = pathOf(cam, [[-R, -R], [R, -R], [R, R], [-R, R]], w, h, true);
  const c = project(cam, 0, 0, 0, w, h);
  const glowR = c ? Math.min(Math.max(80, 900 * c[2]), 0.32 * Math.min(w, h)) : 0;
  return (
    <AbsoluteFill style={{ background: coNen ? undefined : `radial-gradient(120% 90% at 50% 0%, ${C.slate2} 0%, ${C.obsidian} 70%)` }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="qd-glow">
            <stop offset="0%" stopColor={C.gold} stopOpacity={0.22} />
            <stop offset="100%" stopColor={C.gold} stopOpacity={0} />
          </radialGradient>
        </defs>
        {coNen ? null : <path d={ground} fill={C.slate} />}
        {[1000, 2000, 3000, 4000, 5000].map((r) => (
          <path key={r} d={pathOf(cam, circlePts(r), w, h)} fill="none" stroke={C.line} strokeOpacity={coNen ? 0.5 : 0.35} strokeWidth={1} />
        ))}
        {TUYEN_WORLD.map((t) => (
          <path key={t.id} d={pathOf(cam, t.pts, w, h)} fill="none" stroke={t.mau} strokeOpacity={coNen ? 0.22 : 0.12} strokeWidth={2} />
        ))}
        {c ? <circle cx={c[0]} cy={c[1]} r={glowR} fill="url(#qd-glow)" /> : null}
      </svg>
    </AbsoluteFill>
  );
};

/** Ghim định vị thửa đất trong lúc drone tiến vào (biến mất khi bắt đầu vẽ ranh). */
export const SceneDroneOrbit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: w, height: h } = useVideoConfig();
  const cam = useCamera();
  const p = project(cam, 0, 0, 0, w, h);
  if (!p) return null;
  const u = Math.min(w, h) / 1080;
  const appear = interpolate(frame, [1.2 * fps, 2.2 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fade = interpolate(frame, [10.5 * fps, 12 * fps], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = (frame % (2 * fps)) / (2 * fps);
  const stem = 70 * u * appear;
  return (
    <AbsoluteFill style={{ opacity: fade, fontFamily }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <circle cx={p[0]} cy={p[1]} r={(10 + 46 * pulse) * u} fill="none" stroke={C.gold} strokeOpacity={(1 - pulse) * 0.8 * appear} strokeWidth={2 * u} />
        <circle cx={p[0]} cy={p[1]} r={6 * u * appear} fill={C.gold} />
        <line x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] - stem} stroke={C.gold} strokeWidth={2 * u} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: p[0] + 14 * u,
          top: p[1] - stem - 30 * u,
          opacity: appear,
          color: C.text,
          fontSize: 26 * u,
          fontWeight: 700,
          whiteSpace: "nowrap",
          textShadow: "0 2px 10px rgba(0,0,0,0.8)",
        }}
      >
        Thửa 602
        <span style={{ display: "block", fontSize: 18 * u, fontWeight: 400, color: C.muted }}>Đường Bình Phú, Hiệp Bình</span>
      </div>
    </AbsoluteFill>
  );
};
