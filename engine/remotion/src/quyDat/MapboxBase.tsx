// Nền bản đồ thật (Mapbox vệ tinh) đồng bộ từng khung với camera drone; phủ lớp tối Obsidian để giữ tông phim.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { useCamera } from "./CameraRig";
import { focalPx, type Camera } from "./projection";
import { fromLocal, mapboxZoomFor } from "./vn2000";
import { ORIGIN } from "./world";

export const MAPBOX_STYLE_MAC_DINH = "mapbox://styles/mapbox/satellite-streets-v12";

/** Camera drone → tham số Mapbox (center/zoom/pitch/bearing). Cùng quy ước bearing và pitch. */
export const toMapboxCamera = (cam: Camera, hgt: number) => {
  const center = fromLocal(cam.target, ORIGIN);
  return {
    center: center as [number, number],
    zoom: mapboxZoomFor(focalPx(cam, hgt) / cam.distance, center[1]),
    pitch: cam.tilt,
    bearing: cam.bearing,
  };
};

export const MapboxBase: React.FC<{ mapStyle: string; tint: number }> = ({ mapStyle, tint }) => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const cam = useCamera();
  const ref = useRef<HTMLDivElement>(null);
  const { delayRender, continueRender } = useDelayRender();
  const [map, setMap] = useState<mapboxgl.Map | null>(null);
  const [loading] = useState(() => delayRender("Tải bản đồ Mapbox"));
  const mb = toMapboxCamera(cam, height);

  useEffect(() => {
    const token = process.env.REMOTION_MAPBOX_TOKEN;
    if (!token) {
      cancelRender(new Error("Thiếu REMOTION_MAPBOX_TOKEN (chạy qua npm run dev / still, hoặc đặt biến môi trường)."));
      return;
    }
    if (!ref.current) return;
    mapboxgl.accessToken = token;
    const m = new mapboxgl.Map({
      container: ref.current,
      style: mapStyle,
      ...mb,
      maxPitch: 85,
      interactive: false,
      attributionControl: false,
      fadeDuration: 0,
      preserveDrawingBuffer: true,
    });
    m.on("error", (e) => {
      const status = (e.error as { status?: number } | undefined)?.status;
      if (status === 401 || status === 403) cancelRender(new Error(`Mapbox từ chối token (HTTP ${status}).`));
    });
    m.on("load", () => {
      m.resize();
      // Bỏ nhãn POI/giao thông công cộng của Mapbox: tiện ích do video tự vẽ, tránh chữ chồng chữ.
      for (const l of m.getStyle()?.layers ?? []) {
        if (l.type === "symbol" && /poi|transit|airport/.test(l.id)) m.setLayoutProperty(l.id, "visibility", "none");
      }
      m.once("idle", () => {
        setMap(m);
        continueRender(loading);
      });
    });
    return () => m.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!map) return;
    const handle = delayRender(`Vẽ Mapbox khung ${frame}`);
    map.jumpTo(mb);
    // Chờ đủ ô ảnh vệ tinh: "idle" đôi khi đến trước khi ô raster xa nạp xong.
    const retry = setInterval(() => map.triggerRepaint(), 1000);
    const done = () => {
      if (!map.areTilesLoaded()) {
        map.once("idle", done);
        map.triggerRepaint();
        return;
      }
      clearInterval(retry);
      continueRender(handle);
    };
    map.once("idle", done);
    map.triggerRepaint();
    return () => clearInterval(retry);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, map]);

  return (
    <AbsoluteFill>
      <div ref={ref} style={{ position: "absolute", inset: 0 }} />
      <AbsoluteFill style={{ background: `rgba(11,15,20,${tint})` }} />
    </AbsoluteFill>
  );
};
