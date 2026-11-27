/**
 * DỮ LIỆU MẪU cho khu thí điểm Cầu Giấy – Duy Tân.
 * Tên quán, toạ độ, giá đều là giả lập để dựng UI; sẽ thay bằng Supabase
 * (bảng stores / dishes) ở Giai đoạn 1.
 */
import type { Category, Dish, OpeningHours, Store, StoreType, CategorySlug } from "@/lib/types";

export const PILOT_CENTER = { lat: 21.0305, lng: 105.783 };
export const PILOT_NAME = "Cầu Giấy – Duy Tân";

export const CATEGORIES: Category[] = [
  { slug: "bun", name: "Bún" },
  { slug: "pho", name: "Phở" },
  { slug: "com", name: "Cơm" },
  { slug: "banh-mi", name: "Bánh mì" },
  { slug: "do-uong", name: "Đồ uống" },
  { slug: "an-vat", name: "Ăn vặt" },
];

const every = (ranges: [string, string][]): OpeningHours =>
  Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((d) => [d, ranges])) as OpeningHours;
const weekdays = (ranges: [string, string][]): OpeningHours =>
  Object.fromEntries([1, 2, 3, 4, 5].map((d) => [d, ranges])) as OpeningHours;

const H = {
  morning: every([["06:00", "10:30"]]),
  lunch: every([["10:00", "14:00"]]),
  lunchDinner: every([["10:00", "14:00"], ["17:00", "21:00"]]),
  allDay: every([["07:00", "22:00"]]),
  officeLunch: weekdays([["10:30", "13:30"]]),
  evening: every([["15:00", "23:00"]]),
  late: every([["18:00", "02:00"]]),
};

type Seed = {
  name: string;
  address: string;
  /** Độ lệch so với PILOT_CENTER, mét (đông, bắc). */
  offset: [east: number, north: number];
  type: StoreType;
  hours?: OpeningHours;
  dishes: [name: string, price: number | undefined, cat: CategorySlug][];
  updatedAt: string;
};

const SEEDS: Seed[] = [
  { name: "Bún chả Cô Lan", address: "Ngõ 82 Duy Tân, Cầu Giấy", offset: [40, -170], type: "via-he", hours: H.lunch, updatedAt: "2026-11-12",
    dishes: [["Bún chả que tre", 45000, "bun"], ["Bún chả nem", 55000, "bun"], ["Nem cua bể (1 cái)", 15000, "an-vat"], ["Trà đá", 5000, "do-uong"]] },
  { name: "Bún chả ngõ 82", address: "Số 6 ngõ 82 Duy Tân, Cầu Giấy", offset: [-120, 230], type: "quan", hours: H.lunchDinner, updatedAt: "2026-11-02",
    dishes: [["Bún chả nem", 50000, "bun"], ["Bún chả", 40000, "bun"], ["Nem rán", 10000, "an-vat"]] },
  { name: "Bún chả 36", address: "36 Dịch Vọng Hậu, Cầu Giấy", offset: [330, 250], type: "nha-hang", hours: H.lunch, updatedAt: "2026-10-28",
    dishes: [["Bún chả suất đặc biệt", 60000, "bun"], ["Bún chả", 45000, "bun"], ["Nem cua bể", 20000, "an-vat"], ["Sấu đá", 15000, "do-uong"]] },
  { name: "Bún chả que tre Phố Mới", address: "12 Trần Thái Tông, Cầu Giấy", offset: [-300, -330], type: "via-he", hours: H.lunch, updatedAt: "2026-11-20",
    dishes: [["Bún chả que tre", 40000, "bun"], ["Trà đá", 3000, "do-uong"]] },
  { name: "Bún chả xe đẩy đầu ngõ", address: "Đầu ngõ 1 Duy Tân, Cầu Giấy", offset: [-460, 60], type: "xe-day", hours: officeLunchPlus(), updatedAt: "2026-11-18",
    dishes: [["Bún chả", 35000, "bun"]] },
  { name: "Phở bò Gia Truyền 49", address: "49 Duy Tân, Cầu Giấy", offset: [150, 80], type: "quan", hours: H.morning, updatedAt: "2026-11-15",
    dishes: [["Phở bò tái", 50000, "pho"], ["Phở bò chín", 50000, "pho"], ["Phở tái lăn", 60000, "pho"], ["Quẩy", 5000, "an-vat"]] },
  { name: "Phở gà Lâm", address: "Ngõ 41 Thái Hà nhánh Duy Tân", offset: [-210, -60], type: "quan", hours: every([["06:00", "13:00"], ["17:00", "22:00"]]), updatedAt: "2026-10-30",
    dishes: [["Phở gà ta", 45000, "pho"], ["Phở gà trộn", 50000, "pho"], ["Miến gà", 45000, "bun"]] },
  { name: "Phở cuốn Ngũ Xã chi nhánh", address: "18 Duy Tân, Cầu Giấy", offset: [10, 20], type: "nha-hang", hours: H.lunchDinner, updatedAt: "2026-11-01",
    dishes: [["Phở cuốn", 70000, "pho"], ["Phở chiên phồng", 80000, "pho"], ["Phở xào bò", 75000, "pho"]] },
  { name: "Cơm văn phòng Bếp Mẹ", address: "Tầng 1 toà CMC, Duy Tân", offset: [260, -40], type: "quan", hours: H.officeLunch, updatedAt: "2026-11-22",
    dishes: [["Cơm gà xối mỡ", 45000, "com"], ["Cơm sườn rim", 45000, "com"], ["Cơm rang dưa bò", 50000, "com"], ["Canh chua", 10000, "com"]] },
  { name: "Cơm tấm Sài Gòn Duy Tân", address: "86 Duy Tân, Cầu Giấy", offset: [-60, -260], type: "quan", hours: H.lunchDinner, updatedAt: "2026-11-05",
    dishes: [["Cơm tấm sườn bì chả", 55000, "com"], ["Cơm tấm sườn", 45000, "com"], ["Trà đá", 5000, "do-uong"]] },
  { name: "Cơm bình dân vỉa hè ngõ 15", address: "Ngõ 15 Duy Tân, Cầu Giấy", offset: [190, 310], type: "via-he", hours: H.officeLunch, updatedAt: "2026-11-24",
    dishes: [["Cơm bình dân 3 món", 35000, "com"], ["Cơm bình dân 4 món", 40000, "com"]] },
  { name: "Bánh mì Bà Hoa", address: "Cổng sau ĐH Quốc gia, Xuân Thuỷ", offset: [-520, 380], type: "xe-day", hours: every([["06:00", "11:00"], ["16:00", "21:00"]]), updatedAt: "2026-11-19",
    dishes: [["Bánh mì pate trứng", 20000, "banh-mi"], ["Bánh mì thập cẩm", 30000, "banh-mi"], ["Bánh mì xíu mại", 25000, "banh-mi"]] },
  { name: "Bánh mì chảo 25", address: "25 Dịch Vọng Hậu, Cầu Giấy", offset: [420, 140], type: "quan", hours: H.allDay, updatedAt: "2026-11-09",
    dishes: [["Bánh mì chảo đặc biệt", 45000, "banh-mi"], ["Bánh mì chảo trứng pate", 35000, "banh-mi"], ["Nước sấu", 15000, "do-uong"]] },
  { name: "Bánh mì Pháp Duy Tân", address: "Sảnh toà FPT, Duy Tân", offset: [80, -60], type: "quan", hours: weekdays([["06:30", "18:00"]]), updatedAt: "2026-11-11",
    dishes: [["Bánh mì gà xé", 30000, "banh-mi"], ["Bánh mì bò nướng", 35000, "banh-mi"], ["Cà phê sữa đá", 25000, "do-uong"]] },
  { name: "Cà phê Muối Góc Phố", address: "Ngõ 82 Duy Tân, Cầu Giấy", offset: [-40, -120], type: "quan", hours: H.allDay, updatedAt: "2026-11-21",
    dishes: [["Cà phê muối", 30000, "do-uong"], ["Cà phê sữa đá", 25000, "do-uong"], ["Bạc xỉu", 30000, "do-uong"]] },
  { name: "Trà sữa Mây", address: "102 Trần Thái Tông, Cầu Giấy", offset: [-340, -180], type: "quan", hours: every([["09:00", "22:30"]]), updatedAt: "2026-11-14",
    dishes: [["Trà sữa trân châu đường đen", 35000, "do-uong"], ["Trà sữa matcha", 40000, "do-uong"], ["Trà đào cam sả", 35000, "do-uong"]] },
  { name: "Nước mía Sầu riêng xe đẩy", address: "Vỉa hè Công viên Cầu Giấy", offset: [560, 300], type: "xe-day", hours: H.evening, updatedAt: "2026-10-25",
    dishes: [["Nước mía", 15000, "do-uong"], ["Nước mía sầu riêng", 30000, "do-uong"]] },
  { name: "Nem chua rán Hàng Bồ", address: "Ngõ 165 Cầu Giấy", offset: [-150, 480], type: "via-he", hours: H.evening, updatedAt: "2026-11-08",
    dishes: [["Nem chua rán", 40000, "an-vat"], ["Khoai tây chiên", 30000, "an-vat"], ["Trà quất", 15000, "do-uong"]] },
  { name: "Bánh tráng trộn Cô Ba", address: "Cổng trường Cầu Giấy, Trần Thái Tông", offset: [-420, -60], type: "xe-day", hours: every([["14:00", "19:00"]]), updatedAt: "2026-11-16",
    dishes: [["Bánh tráng trộn", 25000, "an-vat"], ["Bánh tráng nướng", 20000, "an-vat"]] },
  { name: "Ốc đêm Duy Tân", address: "Ngõ 12 Duy Tân, Cầu Giấy", offset: [300, -280], type: "via-he", hours: H.late, updatedAt: "2026-11-03",
    dishes: [["Ốc luộc", 60000, "an-vat"], ["Ốc xào me", 70000, "an-vat"], ["Bia hơi", 15000, "do-uong"]] },
  { name: "Bún bò Huế O Xuân", address: "54 Dịch Vọng Hậu, Cầu Giấy", offset: [610, -90], type: "quan", hours: every([["06:30", "14:00"]]), updatedAt: "2026-11-10",
    dishes: [["Bún bò Huế", 50000, "bun"], ["Bún bò giò heo", 60000, "bun"]] },
  { name: "Bún đậu mắm tôm Ngõ Nhỏ", address: "Ngõ 4 Duy Tân, Cầu Giấy", offset: [-90, 120], type: "via-he", hours: every([["10:00", "20:00"]]), updatedAt: "2026-11-23",
    dishes: [["Bún đậu mẹt thập cẩm", 55000, "bun"], ["Bún đậu cơ bản", 35000, "bun"], ["Chả cốm", 20000, "an-vat"]] },
  { name: "Bún riêu cua Bà Tư", address: "Ngõ 99 Trần Thái Tông", offset: [-700, -400], type: "via-he", hours: H.morning, updatedAt: "2026-10-20",
    dishes: [["Bún riêu cua", 35000, "bun"], ["Bún riêu ốc", 40000, "bun"]] },
  { name: "Phở cuốn Hồ Tây (chưa có giá)", address: "Ngõ 23 Xuân Thuỷ", offset: [-880, 650], type: "quan", updatedAt: "2026-09-12",
    dishes: [["Phở cuốn", undefined, "pho"], ["Phở chiên", undefined, "pho"]] },
  { name: "Cơm rang Hoàng Quốc Việt", address: "Hoàng Quốc Việt, Cầu Giấy", offset: [200, 1350], type: "quan", hours: H.late, updatedAt: "2026-11-01",
    dishes: [["Cơm rang dưa bò", 50000, "com"], ["Mì xào bò", 50000, "com"]] },
  { name: "Bánh mì Nguyễn Phong Sắc", address: "Nguyễn Phong Sắc, Cầu Giấy", offset: [1300, 600], type: "xe-day", hours: every([["06:00", "10:00"]]), updatedAt: "2026-11-17",
    dishes: [["Bánh mì trứng", 15000, "banh-mi"], ["Bánh mì pate", 15000, "banh-mi"]] },
];

function officeLunchPlus(): OpeningHours {
  return weekdays([["10:30", "14:00"]]);
}

const M_PER_DEG_LAT = 111_320;
const M_PER_DEG_LNG = 111_320 * Math.cos((PILOT_CENTER.lat * Math.PI) / 180);

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const STORES: Store[] = SEEDS.map((s) => {
  const id = slugify(s.name);
  const dishes: Dish[] = s.dishes.map(([name, price, category], i) => ({ id: `${id}-${i + 1}`, name, price, category }));
  return {
    id,
    name: s.name,
    address: `${s.address}, Hà Nội`,
    location: {
      lat: +(PILOT_CENTER.lat + s.offset[1] / M_PER_DEG_LAT).toFixed(6),
      lng: +(PILOT_CENTER.lng + s.offset[0] / M_PER_DEG_LNG).toFixed(6),
    },
    type: s.type,
    status: "active",
    openingHours: s.hours,
    dishes,
    photos: [],
    updatedAt: s.updatedAt,
  };
});
