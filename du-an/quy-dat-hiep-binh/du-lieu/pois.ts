// Tiện ích quanh thửa 602 (bán kính 1–5 km). Sửa tên/tọa độ ở đây, video tự cập nhật.
// TẤT CẢ tọa độ dưới đây là ƯỚC LƯỢNG (08/12/2026, cloud không vào được OpenStreetMap/Overpass).
// Kiểm trên Google Maps (chuột phải → chép "vĩ độ, kinh độ") rồi đổi daKiem: true.
// Còn điểm daKiem: false thì video hiện tem "Nháp" ở góc, không đăng bản đó.

export type LoaiPoi = "dan-cu" | "y-te" | "giao-duc" | "thuong-mai";

export type Poi = {
  id: string;
  ten: string;
  loai: LoaiPoi;
  lng: number;
  lat: number;
  daKiem: boolean;
};

export const LOAI_POI: Record<LoaiPoi, { nhan: string; mau: string; hinh: "vuong" | "chu-thap" | "tam-giac" | "thoi" }> = {
  "dan-cu": { nhan: "Khu dân cư, chung cư", mau: "#67E8F9", hinh: "vuong" },
  "y-te": { nhan: "Bệnh viện, y tế", mau: "#34D399", hinh: "chu-thap" },
  "giao-duc": { nhan: "Trường học, đại học", mau: "#A7F3D0", hinh: "tam-giac" },
  "thuong-mai": { nhan: "Thương mại, dịch vụ", mau: "#22D3EE", hinh: "thoi" },
};

export const POIS: Poi[] = [
  { id: "dc-tam-binh", ten: "Cụm dân cư Tam Bình", loai: "dan-cu", lng: 106.7335, lat: 10.8655, daKiem: false },
  { id: "dc-tam-phu", ten: "Khu dân cư Tam Phú", loai: "dan-cu", lng: 106.7455, lat: 10.8625, daKiem: false },
  { id: "dc-hiep-binh", ten: "Khu dân cư Hiệp Bình", loai: "dan-cu", lng: 106.7285, lat: 10.8475, daKiem: false },
  { id: "dc-ly-te-xuyen", ten: "Khu dân cư Lý Tế Xuyên", loai: "dan-cu", lng: 106.7530, lat: 10.8490, daKiem: false },
  { id: "dc-pham-van-dong", ten: "Chung cư trục Phạm Văn Đồng", loai: "dan-cu", lng: 106.7240, lat: 10.8350, daKiem: false },
  { id: "dc-linh-dong", ten: "Khu dân cư Linh Đông", loai: "dan-cu", lng: 106.7560, lat: 10.8580, daKiem: false },

  { id: "yt-bv-thu-duc", ten: "Bệnh viện TP. Thủ Đức", loai: "y-te", lng: 106.7700, lat: 10.8480, daKiem: false },
  { id: "yt-hoan-my", ten: "Bệnh viện Hoàn Mỹ Thủ Đức", loai: "y-te", lng: 106.7190, lat: 10.8450, daKiem: false },
  { id: "yt-qdy-mien-dong", ten: "BV Quân dân y miền Đông", loai: "y-te", lng: 106.7790, lat: 10.8470, daKiem: false },

  { id: "gd-spkt", ten: "ĐH Sư phạm Kỹ thuật", loai: "giao-duc", lng: 106.7718, lat: 10.8505, daKiem: false },
  { id: "gd-ngan-hang", ten: "ĐH Ngân hàng (Thủ Đức)", loai: "giao-duc", lng: 106.7620, lat: 10.8570, daKiem: false },
  { id: "gd-luat", ten: "ĐH Luật (Thủ Đức)", loai: "giao-duc", lng: 106.7175, lat: 10.8380, daKiem: false },
  { id: "gd-thpt-hiep-binh", ten: "THPT Hiệp Bình", loai: "giao-duc", lng: 106.7320, lat: 10.8520, daKiem: false },

  { id: "tm-gigamall", ten: "Gigamall Thủ Đức", loai: "thuong-mai", lng: 106.7210, lat: 10.8275, daKiem: false },
  { id: "tm-van-phuc", ten: "Vạn Phúc City", loai: "thuong-mai", lng: 106.7150, lat: 10.8420, daKiem: false },
  { id: "tm-vincom", ten: "Vincom Thủ Đức", loai: "thuong-mai", lng: 106.7640, lat: 10.8505, daKiem: false },
  { id: "tm-cho-thu-duc", ten: "Chợ Thủ Đức", loai: "thuong-mai", lng: 106.7575, lat: 10.8500, daKiem: false },
];
