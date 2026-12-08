// Video quỹ đất M&A thửa 602 (Hiệp Bình, TP. Thủ Đức): 60 s, 60 fps, 16:9 hoặc 9:16 (đổi width/height của composition).
import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { CinematicCamera } from "./CameraRig";
import { MapboxBase, MAPBOX_STYLE_MAC_DINH } from "./MapboxBase";
import { HudOverlay, type LienHe, type QuyDatScenes } from "./HudOverlay";
import { SceneDroneOrbit, WorldGround } from "./SceneDroneOrbit";
import { SceneInfrastructureMetro } from "./SceneInfrastructureMetro";
import { SceneParcelDraw } from "./SceneParcelDraw";
import { SceneRadiusPois } from "./SceneRadiusPois";

export const QUY_DAT_FPS = 60;
export const QUY_DAT_SECONDS = 60;

/** Mốc bắt đầu từng cảnh (giây). Đổi ở đây thì nhớ đổi CAMERA_TRACK trong CameraRig.tsx cho khớp. */
export const SCENES: QuyDatScenes = { parcel: 12, radar: 24, infra: 42, end: 55 };

export type QuyDatProps = {
  lienHe: LienHe;
  /** Nền bản đồ thật: style Mapbox (mặc định vệ tinh có tên đường). null = nền tối trơn, không cần token. */
  mapStyle?: string | null;
  /** Độ phủ tối trên bản đồ (0..1) để lớp vàng/cyan nổi. */
  tint?: number;
};

export const QuyDatVideo: React.FC<QuyDatProps> = ({ lienHe, mapStyle = MAPBOX_STYLE_MAC_DINH, tint = 0.5 }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const f = (sec: number) => Math.round(sec * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0F14" }}>
      <CinematicCamera>
        {mapStyle ? <MapboxBase mapStyle={mapStyle} tint={tint} /> : null}
        <WorldGround coNen={Boolean(mapStyle)} />
        <Sequence durationInFrames={f(SCENES.parcel)} name="Drone establishing orbit">
          <SceneDroneOrbit />
        </Sequence>
        <Sequence from={f(SCENES.radar)} name="Radius radar & POI sweep">
          <SceneRadiusPois dimAfterSec={SCENES.infra - SCENES.radar} />
        </Sequence>
        <Sequence from={f(SCENES.infra)} name="Infrastructure & metro">
          <SceneInfrastructureMetro labelsOutSec={SCENES.end - SCENES.infra} />
        </Sequence>
        <Sequence from={f(SCENES.parcel)} durationInFrames={durationInFrames - f(SCENES.parcel)} name="Parcel boundary & extrusion">
          <SceneParcelDraw />
        </Sequence>
        <HudOverlay scenes={SCENES} lienHe={lienHe} />
      </CinematicCamera>
    </AbsoluteFill>
  );
};
