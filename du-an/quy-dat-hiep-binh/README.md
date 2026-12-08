# Quỹ đất M&A thửa 602, tờ 312 (Đường Bình Phú, P. Hiệp Bình, TP. Thủ Đức)

Video Remotion 60 s, 60 fps, phong cách "Cinematic Architectural & Urban Intelligence", nền vệ tinh Mapbox thật.
Không phải dự án Bcons nên không có `project.json`; chỉ có dữ liệu video.

## Dữ liệu (sửa ở đây, video tự cập nhật)
- `du-lieu/parcel.ts`: 21 mốc VN-2000 theo bảng tọa độ anh gửi 08/12/2026. Test kiểm diện tích (4.632,11 m²) và chiều dài từng cạnh.
  Cạnh 11→12: sổ ghi 32,67 m, tọa độ tính ra 32,87 m. Video hiện số trong sổ; cần hỏi lại bên bán.
- `du-lieu/pois.ts`: tiện ích. **Tọa độ đang là ước lượng** (`daKiem: false`).
- `du-lieu/infrastructure.ts`: Vành đai 2, Metro Thủ Dầu Một – Tao Đàn, MRT10, MRT15 (quy hoạch 2045). **Hướng tuyến đang là minh họa.**
- Còn điểm `daKiem: false` thì góc phải dưới video có tem "Nháp". Kiểm trên bản đồ, sửa tọa độ, đổi `daKiem: true` thì tem tự mất.

## Code
`engine/remotion/src/quyDat/`: `vn2000.ts` (VN-2000 → WGS84/GeoJSON/mét cục bộ), `projection.ts` (camera phối cảnh),
`CameraRig.tsx` (`CinematicCamera`, quỹ đạo camera), `MapboxBase.tsx` (nền vệ tinh đồng bộ camera), `SceneDroneOrbit.tsx`,
`SceneParcelDraw.tsx`, `SceneRadiusPois.tsx`, `SceneInfrastructureMetro.tsx`, `HudOverlay.tsx`, `QuyDatVideo.tsx`.
Composition: `QuyDatHiepBinh` (1920x1080) và `QuyDatHiepBinhDoc` (1080x1920). Prop `mapStyle: null` = nền tối trơn, không cần token.

## Lệnh (trong `engine/remotion/`)
- Xem thử: `npm run dev` rồi chọn `QuyDatHiepBinh`.
- Chụp 1 khung trên cloud: `REMOTION_GL=swangle npm run still -- src/index.ts QuyDatHiepBinh out/tam/khung.png --frame=1300 --gl=swangle --browser-executable=/opt/pw-browsers/chromium`
- Render (máy anh, có card đồ họa): `npm run still` / `npx remotion render src/index.ts QuyDatHiepBinh out/video/quy-dat-hiep-binh.mp4` qua `node scripts/with-env.mjs`.
