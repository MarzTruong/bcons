// Lớp chữ cố định trên màn hình: tiêu đề, chương, bán kính đang quét, chú thích lớp bản đồ, liên hệ cuối video.
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../theme";
import { useCamera } from "./CameraRig";
import { INFRA_TIMING } from "./SceneInfrastructureMetro";
import { Icon, RADAR, RINGS_KM, poiPopSec } from "./SceneRadiusPois";
import { C, LOAI_POI, ORIGIN, PARCEL_INFO, POI_WORLD, SO_CHUA_KIEM, TUYEN_WORLD } from "./world";
import type { LoaiPoi } from "../../../../du-an/quy-dat-hiep-binh/du-lieu/pois";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type QuyDatScenes = { parcel: number; radar: number; infra: number; end: number };
export type LienHe = { ten: string; dong2?: string };

const CHUONG = [
  { t: 0, ten: "Vị trí" },
  { t: 12, ten: "Ranh thửa · 21 mốc VN-2000" },
  { t: 24, ten: "Tiện ích trong bán kính 5 km" },
  { t: 42, ten: "Kết nối vùng" },
];

export const HudOverlay: React.FC<{ scenes: QuyDatScenes; lienHe: LienHe }> = ({ scenes, lienHe }) => {
  const frame = useCurrentFrame();
  const { fps, width: w, height: h } = useVideoConfig();
  const cam = useCamera();
  const u = Math.min(w, h) / 1080;
  const portrait = h > w;
  const sec = frame / fps;
  const pad = (portrait ? 64 : 56) * u;
  const endIn = interpolate(sec, [scenes.end, scenes.end + 0.8], [0, 1], clamp);
  const titleIn = interpolate(sec, [0.4, 1.4], [0, 1], clamp) * (1 - endIn);

  const chuong = [...CHUONG].reverse().find((c) => sec >= c.t) ?? CHUONG[0];
  const chuongStart = chuong.t;
  const chuongIn = interpolate(sec, [chuongStart + 0.2, chuongStart + 0.9], [0, 1], clamp);

  const radarSec = sec - scenes.radar;
  const ringsOn = RINGS_KM.filter((_, k) => radarSec >= RADAR.ringStart(k) + RADAR.ringDraw * 0.6).length;
  const radarBox = interpolate(sec, [scenes.radar + 0.5, scenes.radar + 1.2, scenes.infra - 0.4, scenes.infra + 0.2], [0, 1, 1, 0], clamp);
  const legendPoi = interpolate(sec, [scenes.radar + 1, scenes.radar + 1.8, scenes.end - 0.3, scenes.end + 0.3], [0, 1, 1, 0], clamp);
  const legendInfra = interpolate(sec, [scenes.infra + 0.5, scenes.infra + 1.2, scenes.end - 0.3, scenes.end + 0.3], [0, 1, 1, 0], clamp);
  const telemetry = interpolate(sec, [1, 2, scenes.radar - 1, scenes.radar], [0, 1, 1, 0], clamp);

  const count = (loai: LoaiPoi) => POI_WORLD.filter((p) => p.loai === loai && radarSec >= poiPopSec(p)).length;
  const altitude = Math.round(cam.distance * Math.cos((cam.tilt * Math.PI) / 180));

  return (
    <AbsoluteFill style={{ fontFamily, color: C.text, pointerEvents: "none" }}>
      {/* Mép tối trên/dưới cho chữ đọc rõ */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,15,20,0.85) 0%, rgba(11,15,20,0) 22%, rgba(11,15,20,0) 74%, rgba(11,15,20,0.9) 100%)" }} />

      <div style={{ position: "absolute", left: pad, top: pad, opacity: titleIn }}>
        <div style={{ fontSize: 22 * u, color: C.gold, fontWeight: 600 }}>Quỹ đất M&A · TP. Thủ Đức</div>
        <div style={{ fontSize: (portrait ? 58 : 52) * u, fontWeight: 800, lineHeight: 1.1, marginTop: 6 * u }}>
          Thửa {PARCEL_INFO.thua} · Tờ {PARCEL_INFO.toBanDo}
        </div>
        <div style={{ fontSize: 22 * u, color: C.muted, marginTop: 6 * u }}>{PARCEL_INFO.diaChi}</div>
      </div>

      <div
        style={{
          position: "absolute",
          right: portrait ? undefined : pad,
          left: portrait ? pad : undefined,
          top: portrait ? pad + 170 * u : pad,
          opacity: chuongIn * (1 - endIn),
          transform: `translateY(${(1 - chuongIn) * 10 * u}px)`,
          fontSize: 22 * u,
          fontWeight: 600,
          borderLeft: `${3 * u}px solid ${sec >= 24 ? C.cyan : C.gold}`,
          paddingLeft: 12 * u,
        }}
      >
        {chuong.ten}
      </div>

      {SO_CHUA_KIEM.poi + SO_CHUA_KIEM.tuyen > 0 ? (
        <div style={{ position: "absolute", right: 16 * u, bottom: 12 * u, fontSize: 14 * u, color: "#1A1200", background: C.amber, padding: `${3 * u}px ${8 * u}px`, fontWeight: 700 }}>
          Nháp: {SO_CHUA_KIEM.poi} tiện ích, {SO_CHUA_KIEM.tuyen} tuyến chưa kiểm tọa độ
        </div>
      ) : null}

      <div style={{ position: "absolute", left: pad, bottom: pad, opacity: telemetry, fontSize: 16 * u, color: C.muted, lineHeight: 1.6, fontVariantNumeric: "tabular-nums" }}>
        <div>
          VN-2000 · X {PARCEL_INFO.tamVn2000.x.toFixed(2)} · Y {PARCEL_INFO.tamVn2000.y.toFixed(2)}
        </div>
        <div>
          {ORIGIN[1].toFixed(5)}° B, {ORIGIN[0].toFixed(5)}° Đ · cao {altitude.toLocaleString("vi-VN")} m
        </div>
      </div>

      <div style={{ position: "absolute", left: pad, bottom: pad, opacity: radarBox }}>
        <div style={{ fontSize: 18 * u, color: C.muted }}>Bán kính quét</div>
        <div style={{ fontSize: 84 * u, fontWeight: 800, color: C.cyan, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
          {Math.max(1, ringsOn)} <span style={{ fontSize: 36 * u }}>km</span>
        </div>
        <div style={{ fontSize: 15 * u, color: C.muted, marginTop: 6 * u }}>Khoảng cách đường chim bay từ tâm thửa</div>
      </div>

      <div
        style={{
          position: "absolute",
          right: pad,
          bottom: portrait ? pad + 40 * u : pad,
          opacity: Math.max(legendPoi, legendInfra),
          display: "flex",
          flexDirection: "column",
          gap: 8 * u,
          fontSize: 19 * u,
          background: "rgba(11,15,20,0.72)",
          padding: `${14 * u}px ${18 * u}px`,
        }}
      >
        {(Object.keys(LOAI_POI) as LoaiPoi[]).map((k) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 10 * u, opacity: legendPoi }}>
            <svg width={20 * u} height={20 * u}>
              <Icon hinh={LOAI_POI[k].hinh} x={10 * u} y={10 * u} r={7 * u} mau={LOAI_POI[k].mau} />
            </svg>
            <span style={{ flex: 1 }}>{LOAI_POI[k].nhan}</span>
            <span style={{ color: LOAI_POI[k].mau, fontWeight: 700, minWidth: 24 * u, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{count(k)}</span>
          </div>
        ))}
        {TUYEN_WORLD.map((t) => {
          const on = interpolate(sec - scenes.infra, [INFRA_TIMING[t.id][0], INFRA_TIMING[t.id][0] + 0.5], [0, 1], clamp);
          if (on <= 0) return null;
          return (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10 * u, opacity: on * legendInfra }}>
              <svg width={28 * u} height={10 * u}>
                <line x1={0} y1={5 * u} x2={28 * u} y2={5 * u} stroke={t.mau} strokeWidth={4 * u} strokeDasharray={t.loai === "metro-quy-hoach" ? `${6 * u} ${4 * u}` : undefined} />
              </svg>
              <span>{t.nhan}</span>
            </div>
          );
        })}
      </div>

      {endIn > 0 ? <EndCard sec={sec - scenes.end} u={u} portrait={portrait} lienHe={lienHe} /> : null}
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ sec: number; u: number; portrait: boolean; lienHe: LienHe }> = ({ sec, u, portrait, lienHe }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: sec * fps, fps, config: { damping: 20 } });
  const s2 = spring({ frame: (sec - 0.5) * fps, fps, config: { damping: 20 } });
  return (
    <div
      style={{
        position: "absolute",
        left: portrait ? "50%" : 56 * u,
        top: portrait ? "79%" : "50%",
        transform: `translate(${portrait ? "-50%" : "0"}, -50%) translateY(${(1 - s) * 24 * u}px)`,
        opacity: s,
        background: "rgba(11,15,20,0.97)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
        borderTop: `${3 * u}px solid ${C.gold}`,
        padding: `${30 * u}px ${44 * u}px`,
        textAlign: portrait ? "center" : "left",
        minWidth: 620 * u,
      }}
    >
      <div style={{ fontSize: 22 * u, color: C.gold, fontWeight: 600 }}>Quỹ đất M&A · Hiệp Bình, TP. Thủ Đức</div>
      <div style={{ fontSize: 64 * u, fontWeight: 800, lineHeight: 1.1, marginTop: 8 * u }}>4.632 m²</div>
      <div style={{ fontSize: 24 * u, color: C.muted, marginTop: 4 * u }}>
        Thửa {PARCEL_INFO.thua} · Tờ {PARCEL_INFO.toBanDo} · {PARCEL_INFO.quyHoach.soTang} tầng · Hệ số SDĐ {PARCEL_INFO.quyHoach.heSoSDD.toFixed(1).replace(".", ",")}
      </div>
      <div style={{ height: 1, background: C.line, margin: `${22 * u}px 0` }} />
      <div style={{ opacity: s2 }}>
        <div style={{ fontSize: 30 * u, fontWeight: 700 }}>{lienHe.ten}</div>
        {lienHe.dong2 ? <div style={{ fontSize: 20 * u, color: C.muted, marginTop: 4 * u }}>{lienHe.dong2}</div> : null}
      </div>
    </div>
  );
};
