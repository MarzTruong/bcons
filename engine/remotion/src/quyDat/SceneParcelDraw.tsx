// 12–24s: vẽ ranh 21 mốc VN-2000, hiện chiều dài cạnh, rồi nâng khối quy hoạch + badge thông tin.
// Chạy tiếp tới hết video (ranh vàng giữ nguyên làm điểm neo khi camera kéo ra).
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../theme";
import { useCamera } from "./CameraRig";
import { pathOf, project, slicePolyline } from "./projection";
import { C, PARCEL, PARCEL_FRACTIONS, PARCEL_INFO, PARCEL_ORIENT, PARCEL_RING } from "./world";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fmt = (n: number) => n.toFixed(2);

export const SceneParcelDraw: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width: w, height: h } = useVideoConfig();
  const cam = useCamera();
  const u = Math.min(w, h) / 1080;
  const s = (sec: number) => sec * fps;

  const draw = interpolate(frame, [s(0.4), s(7)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const { quyHoach } = PARCEL_INFO;
  const fullH = quyHoach.soTang * quyHoach.caoTangM;
  const lift = interpolate(frame, [s(7.4), s(10.4)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const height = fullH * lift;

  const center = project(cam, 0, 0, 0, w, h);
  const pxPerM = center ? center[2] : 0;
  // Nhãn chi tiết chỉ đọc được khi camera đủ gần.
  const detail = interpolate(pxPerM, [1.2, 3.2], [0, 1], clamp);
  const fill = interpolate(frame, [s(6.6), s(7.6)], [0, 1], clamp);

  const drawn = slicePolyline(PARCEL_RING, draw);
  const outline = pathOf(cam, drawn, w, h, draw >= 1);
  const tip = project(cam, drawn[drawn.length - 1][0], drawn[drawn.length - 1][1], 0, w, h);

  // Khối nâng: tường sắp xếp xa → gần để vẽ đè đúng thứ tự.
  const walls = PARCEL.map((v, i) => {
    const q = PARCEL[(i + 1) % PARCEL.length].p;
    const mid = project(cam, (v.p[0] + q[0]) / 2, (v.p[1] + q[1]) / 2, height / 2, w, h);
    return { d: pathOf(cam, [v.p, q], w, h) + pathOf(cam, [q, v.p], w, h, true, height).replace("M", "L"), k: mid ? mid[2] : 0 };
  }).sort((a, b) => a.k - b.k);
  const floors = Array.from({ length: Math.floor(height / quyHoach.caoTangM) }, (_, i) => (i + 1) * quyHoach.caoTangM);

  const badgeIn = spring({ frame: frame - s(9.4), fps, config: { damping: 18, mass: 0.8 } });
  const top = project(cam, 0, 0, fullH * 1.05, w, h);

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="qd-gold-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={6 * u} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d={pathOf(cam, PARCEL_RING, w, h, true)} fill={C.gold} fillOpacity={0.14 * fill} stroke="none" />
        <path d={outline} fill="none" stroke={C.amber} strokeWidth={Math.max(2, 3.2 * u)} strokeLinejoin="round" filter="url(#qd-gold-glow)" />
        {tip && draw > 0 && draw < 1 ? <circle cx={tip[0]} cy={tip[1]} r={7 * u} fill="#fff" filter="url(#qd-gold-glow)" /> : null}

        {height > 0.5 ? (
          <g>
            {walls.map((wl, i) => (
              <path key={i} d={wl.d} fill={C.gold} fillOpacity={0.07} stroke={C.gold} strokeOpacity={0.35} strokeWidth={1} />
            ))}
            {floors.map((fh) => (
              <path key={fh} d={pathOf(cam, PARCEL_RING, w, h, true, fh)} fill="none" stroke={C.amber} strokeOpacity={0.28} strokeWidth={1} />
            ))}
            <path d={pathOf(cam, PARCEL_RING, w, h, true, height)} fill={C.gold} fillOpacity={0.16} stroke={C.amber} strokeWidth={2 * u} />
          </g>
        ) : null}

        {/* Mốc 1–21: hiện khi nét vẽ đi qua */}
        {PARCEL.map((v, i) => {
          const p = project(cam, v.p[0], v.p[1], 0, w, h);
          const on = interpolate(draw, [PARCEL_FRACTIONS[i], PARCEL_FRACTIONS[i] + 0.02], [0, 1], clamp);
          if (!p || on <= 0) return null;
          // Đẩy số mốc ra ngoài theo phân giác.
          const prev = PARCEL[(i + PARCEL.length - 1) % PARCEL.length].p;
          const next = PARCEL[(i + 1) % PARCEL.length].p;
          const out = outward(cam, prev, v.p, next, w, h);
          const r = 9 * u;
          const lx = p[0] + out[0] * 18 * u;
          const ly = p[1] + out[1] * 18 * u;
          return (
            <g key={v.id} opacity={on * Math.max(detail, 0)}>
              <circle cx={p[0]} cy={p[1]} r={3 * u} fill="#fff" />
              <circle cx={lx} cy={ly} r={r} fill={C.obsidian} stroke={C.amber} strokeWidth={1.2} />
              <text x={lx} y={ly + 4 * u} textAnchor="middle" fontSize={11 * u} fontWeight={700} fill={C.amber} fontFamily={fontFamily}>
                {v.id}
              </text>
            </g>
          );
        })}

        {/* Chiều dài cạnh S (m) theo sổ: hiện khi cạnh vẽ xong. Cạnh < 5 m có đường dẫn ra ngoài. */}
        {PARCEL.map((v, i) => {
          const q = PARCEL[(i + 1) % PARCEL.length].p;
          const endF = i + 1 < PARCEL.length ? PARCEL_FRACTIONS[i + 1] : 1;
          const on = interpolate(draw, [endF - 0.005, endF + 0.02], [0, 1], clamp);
          const a = project(cam, (v.p[0] + q[0]) / 2, (v.p[1] + q[1]) / 2, 0, w, h);
          if (!a || on <= 0) return null;
          const n = edgeNormal(cam, v.p, q, w, h);
          const short = v.edgeNext < 5;
          const dist = (short ? 56 + (i % 2) * 34 : 22) * u;
          const lx = a[0] + n[0] * dist;
          const ly = a[1] + n[1] * dist;
          return (
            <g key={`e${v.id}`} opacity={on * detail}>
              {short ? <line x1={a[0]} y1={a[1]} x2={lx} y2={ly} stroke={C.amber} strokeOpacity={0.5} strokeWidth={1} /> : null}
              <text
                x={lx}
                y={ly + 5 * u}
                textAnchor="middle"
                fontSize={(short ? 13 : 15) * u}
                fontWeight={600}
                fill={C.text}
                stroke={C.obsidian}
                strokeWidth={4 * u}
                paintOrder="stroke"
                fontFamily={fontFamily}
              >
                {fmt(v.edgeNext)}m
              </text>
            </g>
          );
        })}
      </svg>

      {top && badgeIn > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: top[0],
            top: top[1],
            transform: `translate(-50%, -100%) translateY(${(1 - badgeIn) * 20 * u}px)`,
            opacity: badgeIn * Math.max(0.0001, detail),
            background: "rgba(11,15,20,0.86)",
            borderLeft: `${3 * u}px solid ${C.gold}`,
            padding: `${12 * u}px ${18 * u}px`,
            color: C.text,
            whiteSpace: "nowrap",
          }}
        >
          <div style={{ fontSize: 40 * u, fontWeight: 800, color: C.amber, lineHeight: 1.05 }}>4.632 m²</div>
          <div style={{ fontSize: 20 * u, fontWeight: 600, marginTop: 4 * u }}>
            Thửa {PARCEL_INFO.thua} · Tờ {PARCEL_INFO.toBanDo}
          </div>
          <div style={{ fontSize: 17 * u, color: C.muted, marginTop: 2 * u }}>
            Quy hoạch cao tầng {quyHoach.soTang} tầng · Hệ số SDĐ {quyHoach.heSoSDD.toFixed(1).replace(".", ",")}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Pháp tuyến hướng ra ngoài của cạnh a→b, tính trên màn hình (đơn vị). */
const edgeNormal = (cam: ReturnType<typeof useCamera>, a: [number, number], b: [number, number], w: number, h: number): [number, number] => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  // Polygon ngược chiều kim đồng hồ → ngoài là bên phải (dy, -dx).
  const nx = (PARCEL_ORIENT * dy) / len;
  const ny = (PARCEL_ORIENT * -dx) / len;
  return screenDir(cam, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [nx, ny], w, h);
};

const outward = (cam: ReturnType<typeof useCamera>, prev: [number, number], p: [number, number], next: [number, number], w: number, h: number) => {
  const n1 = edgeNormal(cam, prev, p, w, h);
  const n2 = edgeNormal(cam, p, next, w, h);
  const x = n1[0] + n2[0];
  const y = n1[1] + n2[1];
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l] as [number, number];
};

const screenDir = (cam: ReturnType<typeof useCamera>, at: [number, number], dir: [number, number], w: number, h: number): [number, number] => {
  const a = project(cam, at[0], at[1], 0, w, h);
  const b = project(cam, at[0] + dir[0], at[1] + dir[1], 0, w, h);
  if (!a || !b) return [0, -1];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
