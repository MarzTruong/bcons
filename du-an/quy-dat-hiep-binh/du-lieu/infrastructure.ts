// Trục hạ tầng vùng quanh thửa 602. Mỗi tuyến là dãy [kinh độ, vĩ độ] theo chiều vẽ.
// HƯỚNG TUYẾN DƯỚI ĐÂY LÀ MINH HỌA (08/12/2026), chưa đối chiếu bản đồ quy hoạch:
// chỉnh theo bản đồ chính thức (QĐ quy hoạch GTVT TP.HCM, bản đồ metro 2045) rồi đổi daKiem: true.
// kind "illustrative" = nét đứt + chữ "minh họa" (quy tắc lớp bản đồ chưa có dữ liệu chính thức).

export type Tuyen = {
  id: "vanh-dai-2" | "metro-tdm-tao-dan" | "mrt10" | "mrt15";
  nhan: string;
  loai: "duong" | "metro" | "metro-quy-hoach";
  mau: string;
  kind: "official" | "illustrative";
  daKiem: boolean;
  toaDo: [number, number][];
  ga?: { ten: string; lng: number; lat: number }[];
};

export const TUYEN: Tuyen[] = [
  {
    id: "vanh-dai-2",
    nhan: "Vành đai 2",
    loai: "duong",
    mau: "#22D3EE",
    kind: "illustrative",
    daKiem: false,
    toaDo: [
      [106.7690, 10.8040],
      [106.7650, 10.8200],
      [106.7600, 10.8330],
      [106.7480, 10.8420],
      [106.7360, 10.8520],
      [106.7290, 10.8640],
      [106.7260, 10.8800],
    ],
  },
  {
    id: "metro-tdm-tao-dan",
    nhan: "Metro Thủ Dầu Một – Tao Đàn",
    loai: "metro",
    mau: "#34D399",
    kind: "illustrative",
    daKiem: false,
    toaDo: [
      [106.6925, 10.7745],
      [106.6980, 10.8020],
      [106.7095, 10.8150],
      [106.7160, 10.8360],
      [106.7175, 10.8540],
      [106.7135, 10.8800],
      [106.7080, 10.9100],
      [106.6900, 10.9500],
      [106.6560, 10.9800],
    ],
    ga: [
      { ten: "Ga Bình Triệu", lng: 106.7095, lat: 10.8150 },
      { ten: "Ga Hiệp Bình", lng: 106.7175, lat: 10.8540 },
      { ten: "Ga Vĩnh Phú", lng: 106.7080, lat: 10.9100 },
    ],
  },
  {
    id: "mrt10",
    nhan: "Quy hoạch 2045 - MRT10",
    loai: "metro-quy-hoach",
    mau: "#A78BFA",
    kind: "illustrative",
    daKiem: false,
    toaDo: [
      [106.7000, 10.8300],
      [106.7200, 10.8420],
      [106.7400, 10.8500],
      [106.7600, 10.8560],
      [106.7850, 10.8640],
      [106.8100, 10.8720],
    ],
  },
  {
    id: "mrt15",
    nhan: "Quy hoạch 2045 - MRT15",
    loai: "metro-quy-hoach",
    mau: "#FBBF24",
    kind: "illustrative",
    daKiem: false,
    toaDo: [
      [106.7480, 10.8000],
      [106.7500, 10.8250],
      [106.7470, 10.8480],
      [106.7440, 10.8700],
      [106.7400, 10.8950],
      [106.7350, 10.9200],
    ],
  },
];
