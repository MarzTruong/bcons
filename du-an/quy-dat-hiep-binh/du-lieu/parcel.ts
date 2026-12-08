// Ranh thửa 602, tờ bản đồ 312, đường Bình Phú, P. Hiệp Bình, TP. Thủ Đức.
// Nguồn: bảng "TỌA ĐỘ - VN 2000" anh gửi 08/12/2026 (ảnh chụp sơ đồ thửa). X = bắc, Y = đông.
// edgeNext = cạnh S (m) từ mốc này sang mốc kế tiếp, chép nguyên theo sổ.
// Lưu ý: cạnh 11→12 sổ ghi 32,67 m, tọa độ tính ra 32,87 m (lệch 0,2 m). Video hiện số trong sổ; cần anh hỏi lại bên bán.

export const PARCEL_VN2000_VERTICES = [
  { id: 1, x: 1200810.49, y: 608298.81, edgeNext: 13.22 },
  { id: 2, x: 1200803.44, y: 608309.99, edgeNext: 28.27 },
  { id: 3, x: 1200788.36, y: 608333.91, edgeNext: 16.61 },
  { id: 4, x: 1200802.33, y: 608342.89, edgeNext: 30.63 },
  { id: 5, x: 1200785.87, y: 608368.72, edgeNext: 17.93 },
  { id: 6, x: 1200770.2, y: 608360.01, edgeNext: 12.41 },
  { id: 7, x: 1200759.46, y: 608353.8, edgeNext: 38.56 },
  { id: 8, x: 1200726.05, y: 608334.55, edgeNext: 20.0 },
  { id: 9, x: 1200738.05, y: 608318.55, edgeNext: 1.62 },
  { id: 10, x: 1200737.26, y: 608317.13, edgeNext: 20.67 },
  { id: 11, x: 1200724.52, y: 608333.41, edgeNext: 32.67 },
  { id: 12, x: 1200696.7, y: 608315.9, edgeNext: 26.52 },
  { id: 13, x: 1200720.19, y: 608303.59, edgeNext: 2.02 },
  { id: 14, x: 1200721.73, y: 608304.9, edgeNext: 14.3 },
  { id: 15, x: 1200734.87, y: 608310.53, edgeNext: 1.35 },
  { id: 16, x: 1200735.25, y: 608309.23, edgeNext: 12.76 },
  { id: 17, x: 1200723.68, y: 608303.85, edgeNext: 2.3 },
  { id: 18, x: 1200722.04, y: 608302.24, edgeNext: 11.62 },
  { id: 19, x: 1200729.81, y: 608293.59, edgeNext: 6.03 },
  { id: 20, x: 1200735.84, y: 608293.56, edgeNext: 49.82 },
  { id: 21, x: 1200785.55, y: 608296.81, edgeNext: 25.02 },
];

export const PARCEL_INFO = {
  thua: 602,
  toBanDo: 312,
  /** m², theo sổ; tọa độ tính ra 4.632,11 m² (test kiểm). */
  dienTich: 4632,
  diaChi: "Đường Bình Phú, P. Hiệp Bình, TP. Thủ Đức",
  /** Tâm camera anh chọn (= trung bình 21 mốc). Trọng tâm hình học thật: X 1200760.42, Y 608323.62. */
  tamVn2000: { x: 1200750.08, y: 608319.33 },
  /** Theo đề bài anh gửi 08/12/2026; chưa có văn bản quy hoạch đi kèm trong repo. */
  quyHoach: { soTang: 15, heSoSDD: 5.0, caoTangM: 3.4 },
};
