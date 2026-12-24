/**
 * Seed dataset for development.
 *
 * Everything here is placeholder content standing in for the real
 * numbers listed as blocking in PRD section 23: rates, plate numbers,
 * and fleet photography. Shapes match the Postgres schema exactly, so
 * swapping `lib/data/repo.ts` over to Supabase needs no changes here.
 */

import type {
  Addon,
  AvailabilityBlock,
  Booking,
  Customer,
  DeliveryZone,
  Driver,
  DurationUnit,
  Inquiry,
  PricingRule,
  Testimonial,
  Vehicle,
  VehicleCategory,
  VehicleImage,
  VehicleUnit,
} from "@/lib/types";

/* Day zero for all generated dates, so the calendar always has traffic. */
const ANCHOR = (() => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
})();

/** ISO string at `days` from today, at hour `h` Bali time. */
function at(days: number, h = 10): string {
  const d = new Date(ANCHOR);
  d.setDate(d.getDate() + days);
  d.setHours(h, 0, 0, 0);
  return d.toISOString();
}



/* ============================ categories ============================ */

export const categories: VehicleCategory[] = [
  { id: "cat-ev", slug: "electric-premium", name_en: "Electric Premium", name_id: "Listrik Premium", sort_order: 1 },
  { id: "cat-mpv-premium", slug: "premium-mpv", name_en: "Premium MPV", name_id: "MPV Premium", sort_order: 2 },
  { id: "cat-suv", slug: "suv", name_en: "SUV", name_id: "SUV", sort_order: 3 },
  { id: "cat-mpv", slug: "mpv", name_en: "MPV", name_id: "MPV", sort_order: 4 },
  { id: "cat-group", slug: "group-transport", name_en: "Group Transport", name_id: "Rombongan", sort_order: 5 },
];

/* ============================= vehicles ============================= */

export const vehicles: Vehicle[] = [
  {
    id: "veh-denza-d9",
    category_id: "cat-ev",
    brand: "Denza",
    model: "D9",
    year: 2025,
    slug: "denza-d9",
    transmission: "automatic",
    fuel_type: "electric",
    seats: 7,
    luggage: 4,
    features: [
      "Captain seats row two",
      "Electric sliding doors",
      "Panoramic roof",
      "Rear entertainment screen",
      "Silent electric drivetrain",
      "Refrigerated centre console",
      "USB-C at every row",
      "Adaptive air suspension",
    ],
    description_en:
      "The quietest way to move seven people across Bali. The D9 is a full electric MPV built around its second row: two captain seats with powered recline, ventilation, and a folding table between them. There is no engine noise on the climb to Ubud and no fuel stop on the way back from Uluwatu.",
    description_id:
      "Cara paling senyap memindahkan tujuh orang di Bali. D9 adalah MPV listrik penuh yang dirancang di sekitar baris keduanya: dua captain seat dengan sandaran elektrik, ventilasi kursi, dan meja lipat di tengah. Tidak ada suara mesin saat menanjak ke Ubud, tidak ada mampir SPBU saat pulang dari Uluwatu.",
    highlight_en: "Electric seven-seater with captain seats in the second row",
    highlight_id: "MPV listrik tujuh kursi dengan captain seat di baris kedua",
    min_rental_days: 1,
    self_drive_allowed: false,
    published: true,
    sort_order: 1,
    security_deposit: 5_000_000,
    badge: "signature",
  },
  {
    id: "veh-alphard",
    category_id: "cat-mpv-premium",
    brand: "Toyota",
    model: "Alphard",
    year: 2024,
    slug: "toyota-alphard",
    transmission: "automatic",
    fuel_type: "hybrid",
    seats: 7,
    luggage: 4,
    features: [
      "Executive captain seats",
      "Ottoman leg rest",
      "Dual power doors",
      "Twin sunroof",
      "JBL sound system",
      "Rear climate control",
      "Ambient cabin lighting",
    ],
    description_en:
      "The car that shows up when the arrival matters. Two ottoman-equipped captain seats in the middle row, a hybrid drivetrain that stays smooth in Seminyak traffic, and enough boot space for four large cases without folding the third row.",
    description_id:
      "Mobil yang dipakai saat kedatangan itu penting. Dua captain seat berottoman di baris tengah, penggerak hibrida yang tetap halus di kemacetan Seminyak, dan bagasi cukup untuk empat koper besar tanpa melipat baris ketiga.",
    highlight_en: "Executive seating with ottoman rests, hybrid smooth in traffic",
    highlight_id: "Kursi eksekutif berottoman, hibrida yang halus di kemacetan",
    min_rental_days: 1,
    self_drive_allowed: false,
    published: true,
    sort_order: 2,
    security_deposit: 4_000_000,
  },
  {
    id: "veh-hiace",
    category_id: "cat-group",
    brand: "Toyota",
    model: "Hiace Premio",
    year: 2024,
    slug: "toyota-hiace-premio",
    transmission: "automatic",
    fuel_type: "diesel",
    seats: 14,
    luggage: 10,
    features: [
      "Fourteen reclining seats",
      "High roof, stand-up cabin",
      "Dual air conditioning",
      "Dedicated luggage bay",
      "PA microphone",
      "Wide side step",
    ],
    description_en:
      "Built for the whole group and their luggage at the same time. The high roof means adults can stand while boarding, and the rear bay swallows ten cases without stacking them onto the back seats.",
    description_id:
      "Dibuat untuk satu rombongan beserta bagasinya sekaligus. Atap tinggi membuat orang dewasa bisa berdiri saat naik, dan bagasi belakang menelan sepuluh koper tanpa menumpuknya di kursi belakang.",
    highlight_en: "Fourteen seats and ten cases, no compromise between them",
    highlight_id: "Empat belas kursi dan sepuluh koper, tanpa mengorbankan salah satu",
    min_rental_days: 1,
    self_drive_allowed: false,
    published: true,
    sort_order: 3,
    security_deposit: 3_000_000,
    badge: "group",
  },
  {
    id: "veh-fortuner",
    category_id: "cat-suv",
    brand: "Toyota",
    model: "Fortuner GR Sport",
    year: 2024,
    slug: "toyota-fortuner-gr-sport",
    transmission: "automatic",
    fuel_type: "diesel",
    seats: 7,
    luggage: 3,
    features: [
      "High ground clearance",
      "Four-wheel drive",
      "Seven seats",
      "Roof rails",
      "360 camera",
      "Hill descent control",
    ],
    description_en:
      "The one to take when the villa driveway is steep and the road to it is not paved. Ground clearance handles north Bali and the Kintamani rim roads without drama, and it is one of the few units in the fleet available without a driver.",
    description_id:
      "Pilihan saat jalan masuk villa curam dan jalannya belum beraspal. Jarak tanahnya sanggup melewati Bali utara dan jalur pinggiran Kintamani tanpa drama, dan ini salah satu dari sedikit unit yang bisa disewa lepas kunci.",
    highlight_en: "Clears unpaved villa access, available self-drive",
    highlight_id: "Sanggup jalan villa yang belum beraspal, bisa lepas kunci",
    min_rental_days: 2,
    self_drive_allowed: true,
    published: true,
    sort_order: 4,
    security_deposit: 3_000_000,
  },
  {
    id: "veh-zenix",
    category_id: "cat-mpv",
    brand: "Toyota",
    model: "Innova Zenix",
    year: 2025,
    slug: "toyota-innova-zenix",
    transmission: "automatic",
    fuel_type: "hybrid",
    seats: 7,
    luggage: 3,
    features: [
      "Hybrid drivetrain",
      "Seven seats",
      "Captain seats row two",
      "Wireless charging",
      "Rear air vents",
      "Reverse camera",
    ],
    description_en:
      "The sensible seven-seater. Hybrid running costs, a second row comfortable enough for a two-hour transfer to Amed, and a footprint that still fits down a Canggu lane.",
    description_id:
      "Tujuh kursi yang masuk akal. Biaya jalan hibrida, baris kedua yang cukup nyaman untuk perjalanan dua jam ke Amed, dan dimensi yang masih muat di gang Canggu.",
    highlight_en: "Hybrid economy, still fits down a Canggu lane",
    highlight_id: "Irit hibrida, masih muat di gang Canggu",
    min_rental_days: 1,
    self_drive_allowed: true,
    published: true,
    sort_order: 5,
    security_deposit: 2_000_000,
    badge: "new",
  },
];

/* ============================== images ============================== */

interface Frame {
  src: string;
  view: VehicleImage["view"];
  /** What this frame actually shows, not what slot it happens to fill. */
  en: string;
  id: string;
}

/**
 * Local frames only.
 *
 * Each gallery used to be padded to six with Unsplash ids. Three
 * problems with that, in rising order of seriousness: the optimizer has
 * to reach a third-party host in the middle of the booking funnel and
 * returns 500s and 504s when it cannot; the frames are generic stock; and the alt text was generated from a
 * fixed list of view labels, so a random stock car was announced to a
 * screen reader as "Toyota Alphard luggage bay". Short and true beats
 * six and padded.
 *
 * The descriptions below are written against the frame that is actually
 * there, which is why they are per-image rather than positional.
 *
 * Every vehicle now carries its own exterior and interior, shot to the
 * same brief, so no gallery is padded and none borrows another model's
 * car. The frame that showed a Honda Odyssey under the Zenix is gone.
 */
const IMG_SETS: Record<string, Frame[]> = {
  "veh-denza-d9": [
    {
      src: "/fleet/denza-d9-exterior.webp",
      view: "exterior",
      en: "front three-quarter on a wet coastal road",
      id: "tampak depan serong di jalan pesisir yang basah",
    },
    {
      src: "/fleet/denza-d9-interior.webp",
      view: "interior",
      en: "second row captain seats with the leg rests out",
      id: "kursi kapten baris kedua dengan sandaran kaki terbuka",
    },
  ],
  "veh-alphard": [
    {
      src: "/fleet/alphard-exterior.webp",
      view: "exterior",
      en: "front three-quarter on a villa driveway",
      id: "tampak depan serong di halaman vila",
    },
    {
      src: "/fleet/alphard-interior.webp",
      view: "interior",
      en: "second row leather captain seats through the open sliding door",
      id: "kursi kapten kulit baris kedua dari pintu geser yang terbuka",
    },
  ],
  "veh-hiace": [
    {
      src: "/fleet/hiace-exterior.webp",
      view: "exterior",
      en: "side profile at an arrivals kerb with a luggage trolley alongside",
      id: "tampak samping di area kedatangan dengan troli bagasi di sebelahnya",
    },
    {
      src: "/fleet/hiace-interior.webp",
      view: "interior",
      en: "passenger cabin looking down the aisle from the sliding door",
      id: "kabin penumpang dilihat dari pintu geser ke arah lorong",
    },
  ],
  "veh-fortuner": [
    {
      src: "/fleet/fortuner-exterior.webp",
      view: "exterior",
      en: "front three-quarter on a muddy jungle track",
      id: "tampak depan serong di jalur hutan berlumpur",
    },
    {
      src: "/fleet/fortuner-interior.webp",
      view: "interior",
      en: "front cabin, leather seats and the centre touchscreen",
      id: "kabin depan, jok kulit dan layar sentuh di tengah",
    },
  ],
  "veh-zenix": [
    {
      src: "/fleet/zenix-exterior.webp",
      view: "exterior",
      en: "front three-quarter in a village lane beside a temple wall",
      id: "tampak depan serong di gang desa di samping tembok pura",
    },
    {
      src: "/fleet/zenix-interior.webp",
      view: "interior",
      en: "second row captain seats through the open rear door",
      id: "kursi kapten baris kedua dari pintu belakang yang terbuka",
    },
  ],
};

export const vehicleImages: VehicleImage[] = vehicles.flatMap((v) =>
  IMG_SETS[v.id].map((frame, i) => ({
    id: `${v.id}-img-${i}`,
    vehicle_id: v.id,
    url: frame.src,
    alt_en: `${v.brand} ${v.model}, ${frame.en}`,
    alt_id: `${v.brand} ${v.model}, ${frame.id}`,
    sort_order: i,
    is_primary: i === 0,
    view: frame.view,
  })),
);

/* =============================== units =============================== */

const d = (n: number) => at(n).slice(0, 10);

export const vehicleUnits: VehicleUnit[] = [
  { id: "u-d9-1", vehicle_id: "veh-denza-d9", plate_number: "DK 1109 UM", color: "Obsidian Black", odometer_km: 14_820, tax_due_date: d(96), service_due_date: d(21), insurance_due_date: d(210), status: "active" },
  { id: "u-d9-2", vehicle_id: "veh-denza-d9", plate_number: "DK 1207 UM", color: "Pearl White", odometer_km: 9_140, tax_due_date: d(148), service_due_date: d(63), insurance_due_date: d(240), status: "active" },
  { id: "u-alp-1", vehicle_id: "veh-alphard", plate_number: "DK 8802 UM", color: "Black", odometer_km: 41_305, tax_due_date: d(18), service_due_date: d(41), insurance_due_date: d(175), status: "active" },
  { id: "u-alp-2", vehicle_id: "veh-alphard", plate_number: "DK 8814 UM", color: "White Pearl", odometer_km: 28_770, tax_due_date: d(122), service_due_date: d(9), insurance_due_date: d(198), status: "maintenance", notes: "Rear door actuator on order, back in service next week." },
  { id: "u-hia-1", vehicle_id: "veh-hiace", plate_number: "DK 7431 UM", color: "Silver", odometer_km: 88_910, tax_due_date: d(74), service_due_date: d(33), insurance_due_date: d(160), status: "active" },
  { id: "u-hia-2", vehicle_id: "veh-hiace", plate_number: "DK 7455 UM", color: "White", odometer_km: 62_400, tax_due_date: d(191), service_due_date: d(88), insurance_due_date: d(266), status: "active" },
  { id: "u-for-1", vehicle_id: "veh-fortuner", plate_number: "DK 2260 UM", color: "Attitude Black", odometer_km: 52_180, tax_due_date: d(57), service_due_date: d(70), insurance_due_date: d(220), status: "active" },
  { id: "u-zen-1", vehicle_id: "veh-zenix", plate_number: "DK 5518 UM", color: "Silver Metallic", odometer_km: 12_060, tax_due_date: d(133), service_due_date: d(52), insurance_due_date: d(280), status: "active" },
  { id: "u-zen-2", vehicle_id: "veh-zenix", plate_number: "DK 5522 UM", color: "Dark Grey", odometer_km: 7_890, tax_due_date: d(140), service_due_date: d(59), insurance_due_date: d(287), status: "active" },
  { id: "u-zen-3", vehicle_id: "veh-zenix", plate_number: "DK 5540 UM", color: "White", odometer_km: 3_210, tax_due_date: d(165), service_due_date: d(95), insurance_due_date: d(300), status: "active" },
];

/* ============================== pricing ============================== */

type ServiceKey = "self_drive" | "with_driver";
type Rate = [ServiceKey, number, number, number];

/**
 * [service, daily, weekly, monthly] per model, in rupiah.
 *
 * The daily rates for the Denza, Fortuner and Zenix are the ones U-Move
 * publishes on Instagram (posts of 9 August 2026, and the reel of
 * 16 September 2026 for the self-drive Zenix). A visitor arrives
 * from that feed, so a different number here reads as a bait price.
 * Weekly and monthly are not published anywhere yet: they keep the
 * discount ratio the placeholder card had. The self-drive Zenix row is
 * confirmed (24 December 2026). The other weekly and monthly rates, and
 * the Alphard and Hiace rows, still need sign-off.
 */
const RATE_TABLE: Record<string, Rate[]> = {
  "veh-denza-d9": [["with_driver", 2_500_000, 15_400_000, 54_400_000]],
  "veh-alphard": [["with_driver", 2_200_000, 13_600_000, 48_000_000]],
  "veh-hiace": [["with_driver", 1_400_000, 8_700_000, 31_000_000]],
  "veh-fortuner": [
    ["self_drive", 1_250_000, 7_750_000, 27_000_000],
    ["with_driver", 1_600_000, 9_900_000, 35_200_000],
  ],
  "veh-zenix": [
    ["self_drive", 450_000, 2_750_000, 9_800_000],
    ["with_driver", 1_000_000, 6_150_000, 22_200_000],
  ],
};

const DURATION_UNITS: DurationUnit[] = ["daily", "weekly", "monthly"];

export const pricingRules: PricingRule[] = Object.entries(RATE_TABLE).flatMap(
  ([vehicleId, rows]) =>
    rows.flatMap(([service, ...prices]) =>
      DURATION_UNITS.map((unit, i) => ({
        id: `${vehicleId}-${service}-${unit}`,
        vehicle_id: vehicleId,
        service_type: service,
        duration_unit: unit,
        price: prices[i],
        currency: "IDR" as const,
        season_multiplier: 1,
      })),
    ),
);

/* ======================= zones, addons, drivers ======================= */

export const deliveryZones: DeliveryZone[] = [
  { id: "z-airport", slug: "ngurah-rai", name_en: "Ngurah Rai Airport", name_id: "Bandara Ngurah Rai", fee: 0, transfer_fare: 350_000, eta_minutes: 0, active: true,
    photo_url: "/zones/ngurah-rai.webp",
    landmark_en: "Arrivals kerb, domestic and international", landmark_id: "Area kedatangan domestik dan internasional" },
  { id: "z-kuta", slug: "kuta-seminyak", name_en: "Kuta / Seminyak", name_id: "Kuta / Seminyak", fee: 0, transfer_fare: 350_000, eta_minutes: 25, active: true,
    photo_url: "/zones/kuta-seminyak.webp",
    landmark_en: "Kuta, Legian, Seminyak, Petitenget", landmark_id: "Kuta, Legian, Seminyak, Petitenget" },
  { id: "z-nusadua", slug: "nusa-dua", name_en: "Nusa Dua / Jimbaran", name_id: "Nusa Dua / Jimbaran", fee: 75_000, transfer_fare: 400_000, eta_minutes: 30, active: true,
    photo_url: "/zones/nusa-dua.webp",
    landmark_en: "ITDC resorts, Jimbaran Bay, Tanjung Benoa", landmark_id: "Kawasan ITDC, Teluk Jimbaran, Tanjung Benoa" },
  { id: "z-canggu", slug: "canggu", name_en: "Canggu / Berawa", name_id: "Canggu / Berawa", fee: 100_000, transfer_fare: 450_000, eta_minutes: 45, active: true,
    photo_url: "/zones/canggu.webp",
    landmark_en: "Berawa, Batu Bolong, Pererenan, Echo Beach", landmark_id: "Berawa, Batu Bolong, Pererenan, Echo Beach" },
  { id: "z-sanur", slug: "sanur", name_en: "Sanur / Denpasar", name_id: "Sanur / Denpasar", fee: 100_000, transfer_fare: 425_000, eta_minutes: 40, active: true,
    photo_url: "/zones/sanur.webp",
    landmark_en: "Sanur beachfront, Renon, central Denpasar", landmark_id: "Pantai Sanur, Renon, pusat kota Denpasar" },
  { id: "z-ubud", slug: "ubud", name_en: "Ubud / Tegallalang", name_id: "Ubud / Tegallalang", fee: 250_000, transfer_fare: 700_000, eta_minutes: 90, active: true,
    photo_url: "/zones/ubud.webp",
    landmark_en: "Ubud centre, Tegallalang, Payangan", landmark_id: "Pusat Ubud, Tegallalang, Payangan" },
  { id: "z-north", slug: "buleleng", name_en: "Buleleng / Lovina", name_id: "Buleleng / Lovina", fee: 500_000, transfer_fare: 1_250_000, eta_minutes: 165, active: true,
    photo_url: "/zones/buleleng.webp",
    landmark_en: "Lovina, Singaraja, the north coast", landmark_id: "Lovina, Singaraja, pesisir utara" },
];

export const addons: Addon[] = [
  { id: "ad-babyseat", name_en: "Child seat", name_id: "Kursi anak", note_en: "Group 0+ through Group 2, fitted before pickup", note_id: "Group 0+ sampai Group 2, dipasang sebelum penjemputan", price_type: "per_day", price: 75_000, active: true, sort_order: 1, icon: "baby" },
  { id: "ad-overtime", name_en: "Extra hour", name_id: "Jam tambahan", note_en: "Beyond the standard 12-hour driver day", note_id: "Di luar 12 jam kerja sopir", price_type: "per_hour", price: 125_000, active: true, sort_order: 2, icon: "clock" },
  { id: "ad-latenight", name_en: "Late-night pickup", name_id: "Penjemputan larut malam", note_en: "Arrivals between 22:00 and 06:00", note_id: "Kedatangan antara pukul 22.00 dan 06.00", price_type: "flat", price: 150_000, active: true, sort_order: 3, icon: "moon" },
  { id: "ad-cooler", name_en: "Ice cooler, stocked", name_id: "Cooler berisi es", note_en: "Water and soft drinks, topped up daily", note_id: "Air dan minuman ringan, diisi ulang tiap hari", price_type: "per_day", price: 100_000, active: true, sort_order: 4, icon: "snowflake" },
  { id: "ad-decor", name_en: "Occasion decoration", name_id: "Dekorasi acara", note_en: "Flowers and ribbon for weddings or proposals", note_id: "Bunga dan pita untuk pernikahan atau lamaran", price_type: "flat", price: 850_000, active: true, sort_order: 5, icon: "flower" },
  { id: "ad-wifi", name_en: "Portable wifi", name_id: "Wifi portabel", note_en: "Unlimited 4G, up to eight devices", note_id: "4G tanpa batas, sampai delapan perangkat", price_type: "per_day", price: 60_000, active: true, sort_order: 6, icon: "wifi" },
];

export const drivers: Driver[] = [
  { id: "drv-wayan", full_name: "I Wayan Sudarma", languages: ["id", "en"], years_experience: 12, daily_rate: 450_000, active: true, photo_url: "/drivers/wayan.webp",
    bio_en: "Twelve years driving guests around Bali, most of them families. Knows which Ubud road floods in February and which one does not.",
    bio_id: "Dua belas tahun mengantar tamu keliling Bali, sebagian besar keluarga. Hafal jalan Ubud mana yang banjir di bulan Februari dan mana yang tidak." },
  { id: "drv-komang", full_name: "Komang Aditya", languages: ["id", "en", "ja"], years_experience: 8, daily_rate: 500_000, active: true, photo_url: "/drivers/komang.webp",
    bio_en: "Speaks conversational Japanese after six years with a Tokyo tour operator. Handles airport runs at any hour without complaint.",
    bio_id: "Bisa berbahasa Jepang percakapan setelah enam tahun bersama operator tur Tokyo. Menangani antar-jemput bandara jam berapa pun tanpa mengeluh." },
  { id: "drv-putu", full_name: "Putu Ariawan", languages: ["id", "en"], years_experience: 15, daily_rate: 475_000, active: true, photo_url: "/drivers/putu.webp",
    bio_en: "Fifteen years, mostly corporate groups and Hiace convoys. The one dispatched when a MICE schedule cannot slip.",
    bio_id: "Lima belas tahun, kebanyakan rombongan korporat dan konvoi Hiace. Orang yang dikirim saat jadwal MICE tidak boleh meleset." },
  { id: "drv-gede", full_name: "Gede Mahendra", languages: ["id", "en"], years_experience: 6, daily_rate: 425_000, active: true, photo_url: "/drivers/gede.webp",
    bio_en: "A photographer before he was a driver, so he knows where the light is good at six in the morning and will stop for it.",
    bio_id: "Dulu fotografer sebelum jadi sopir, jadi dia tahu di mana cahaya bagus pukul enam pagi dan mau berhenti untuk itu." },
];

/* ============================= customers ============================= */

export const customers: Customer[] = [
  { id: "cus-1", full_name: "Sarah Whitfield", email: "sarah.w@example.com", whatsapp: "+61412887340", country: "Australia", customer_type: "individual", is_blacklisted: false, created_at: at(-42) },
  { id: "cus-2", full_name: "Hendra Wijaya", email: "hendra.w@example.co.id", whatsapp: "+6281188220041", country: "Indonesia", customer_type: "individual", is_blacklisted: false, created_at: at(-28) },
  { id: "cus-3", full_name: "Marcus Lindqvist", email: "m.lindqvist@example.se", whatsapp: "+46701223344", country: "Sweden", customer_type: "individual", is_blacklisted: false, created_at: at(-19) },
  { id: "cus-4", full_name: "Priya Raman", email: "priya@nordfield.example", whatsapp: "+6591220033", country: "Singapore", customer_type: "corporate", company_name: "Nordfield Advisory", is_blacklisted: false, created_at: at(-14) },
  { id: "cus-5", full_name: "Thomas Berger", email: "t.berger@example.de", whatsapp: "+4915112233445", country: "Germany", customer_type: "individual", is_blacklisted: false, created_at: at(-7) },
  { id: "cus-6", full_name: "Aiko Tanaka", email: "aiko.t@example.jp", whatsapp: "+819012345678", country: "Japan", customer_type: "individual", is_blacklisted: false, created_at: at(-3) },
  { id: "cus-7", full_name: "Rizky Pratama", email: "rizky.p@example.id", whatsapp: "+6281234567890", country: "Indonesia", customer_type: "individual", is_blacklisted: false, created_at: at(-1) },
];

/* ============================== bookings ============================== */

export const bookings: Booking[] = [
  {
    id: "bk-1", booking_code: "UM-2608-K4M1", customer_id: "cus-1", vehicle_unit_id: "u-d9-1",
    driver_id: "drv-wayan", service_type: "with_driver", start_at: at(-2, 9), end_at: at(3, 9),
    pickup_zone_id: "z-airport", return_zone_id: "z-airport", flight_number: "JQ35",
    addons: [{ addon_id: "ad-babyseat", qty: 2, price_at_booking: 75_000 }],
    subtotal: 14_250_000, addons_total: 750_000, delivery_fee: 0, discount: 0,
    total: 15_000_000, security_deposit: 5_000_000, status: "ongoing", source: "web",
    customer_note: "Two children, ages 2 and 5. Both need seats.",
    terms_accepted_at: at(-9), created_at: at(-9),
  },
  {
    id: "bk-2", booking_code: "UM-2608-P7X2", customer_id: "cus-2", vehicle_unit_id: "u-alp-1",
    driver_id: "drv-putu", service_type: "with_driver", start_at: at(1, 8), end_at: at(5, 8),
    pickup_zone_id: "z-nusadua", return_zone_id: "z-airport",
    addons: [], subtotal: 8_800_000, addons_total: 0, delivery_fee: 75_000, discount: 0,
    total: 8_875_000, security_deposit: 4_000_000, status: "confirmed", source: "whatsapp",
    internal_note: "Regular customer. Prefers Pak Putu.",
    terms_accepted_at: at(-5), created_at: at(-5),
  },
  {
    id: "bk-3", booking_code: "UM-2608-R2N8", customer_id: "cus-4", vehicle_unit_id: "u-hia-1",
    driver_id: "drv-putu", service_type: "with_driver", start_at: at(4, 7), end_at: at(8, 19),
    pickup_zone_id: "z-airport", return_zone_id: "z-airport",
    addons: [{ addon_id: "ad-wifi", qty: 1, price_at_booking: 60_000 }],
    subtotal: 5_600_000, addons_total: 240_000, delivery_fee: 0, discount: 300_000,
    total: 5_540_000, security_deposit: 3_000_000, status: "confirmed", source: "web",
    customer_note: "Corporate offsite, twelve people. Invoice to Nordfield Advisory.",
    terms_accepted_at: at(-4), created_at: at(-4),
  },
  {
    id: "bk-4", booking_code: "UM-2608-T9L5", customer_id: "cus-3", vehicle_unit_id: "u-for-1",
    service_type: "self_drive", start_at: at(2, 11), end_at: at(9, 11),
    pickup_zone_id: "z-canggu", return_zone_id: "z-canggu",
    addons: [], subtotal: 5_900_000, addons_total: 0, delivery_fee: 200_000, discount: 0,
    total: 6_100_000, security_deposit: 3_000_000, status: "confirmed", source: "web",
    terms_accepted_at: at(-6), created_at: at(-6),
  },
  {
    id: "bk-5", booking_code: "UM-2608-W3F7", customer_id: "cus-5", vehicle_unit_id: "u-zen-1",
    driver_id: "drv-gede", service_type: "with_driver", start_at: at(0, 6), end_at: at(0, 18),
    pickup_zone_id: "z-ubud", return_zone_id: "z-ubud",
    addons: [{ addon_id: "ad-cooler", qty: 1, price_at_booking: 100_000 }],
    subtotal: 1_150_000, addons_total: 100_000, delivery_fee: 500_000, discount: 0,
    total: 1_750_000, security_deposit: 2_000_000, status: "ongoing", source: "instagram",
    terms_accepted_at: at(-2), created_at: at(-2),
  },
  {
    id: "bk-6", booking_code: "UM-2608-Y6D3", customer_id: "cus-6", vehicle_unit_id: "u-d9-2",
    service_type: "airport_transfer", start_at: at(1, 22), end_at: at(2, 1),
    pickup_zone_id: "z-airport", return_zone_id: "z-ubud", flight_number: "GA879",
    addons: [{ addon_id: "ad-latenight", qty: 1, price_at_booking: 150_000 }],
    subtotal: 700_000, addons_total: 150_000, delivery_fee: 0, discount: 0,
    total: 850_000, security_deposit: 0, status: "pending",
    hold_expires_at: new Date(Date.now() + 41 * 60 * 1000).toISOString(),
    source: "web", customer_note: "Arriving 22:40, three large cases.",
    terms_accepted_at: at(0, 8), created_at: at(0, 8),
  },
  {
    id: "bk-7", booking_code: "UM-2608-Z1B9", customer_id: "cus-7", vehicle_unit_id: "u-zen-2",
    service_type: "self_drive", start_at: at(6, 10), end_at: at(11, 10),
    pickup_zone_id: "z-sanur", return_zone_id: "z-sanur",
    addons: [], subtotal: 4_300_000, addons_total: 0, delivery_fee: 200_000, discount: 0,
    total: 4_500_000, security_deposit: 2_000_000, status: "pending",
    hold_expires_at: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    source: "web", terms_accepted_at: at(0, 7), created_at: at(0, 7),
  },
  {
    id: "bk-8", booking_code: "UM-2607-H8K4", customer_id: "cus-1", vehicle_unit_id: "u-alp-1",
    driver_id: "drv-komang", service_type: "with_driver", start_at: at(-35, 9), end_at: at(-31, 9),
    pickup_zone_id: "z-airport", return_zone_id: "z-airport",
    addons: [], subtotal: 8_800_000, addons_total: 0, delivery_fee: 0, discount: 0,
    total: 8_800_000, security_deposit: 4_000_000, status: "completed", source: "web",
    terms_accepted_at: at(-42), created_at: at(-42),
  },
  {
    id: "bk-9", booking_code: "UM-2607-M5C2", customer_id: "cus-3", vehicle_unit_id: "u-hia-2",
    driver_id: "drv-putu", service_type: "with_driver", start_at: at(-22, 8), end_at: at(-18, 20),
    pickup_zone_id: "z-kuta", return_zone_id: "z-kuta",
    addons: [], subtotal: 5_600_000, addons_total: 0, delivery_fee: 0, discount: 0,
    total: 5_600_000, security_deposit: 3_000_000, status: "completed", source: "whatsapp",
    terms_accepted_at: at(-30), created_at: at(-30),
  },
  {
    id: "bk-10", booking_code: "UM-2608-Q4V6", customer_id: "cus-2", vehicle_unit_id: "u-zen-3",
    driver_id: "drv-gede", service_type: "with_driver", start_at: at(12, 9), end_at: at(15, 9),
    pickup_zone_id: "z-canggu", return_zone_id: "z-airport",
    addons: [], subtotal: 3_450_000, addons_total: 0, delivery_fee: 100_000, discount: 0,
    total: 3_550_000, security_deposit: 2_000_000, status: "confirmed", source: "web",
    terms_accepted_at: at(-1), created_at: at(-1),
  },
];

/* =========================== manual blocks =========================== */

export const availabilityBlocks: AvailabilityBlock[] = [
  { id: "blk-1", vehicle_unit_id: "u-alp-2", start_at: at(-1, 0), end_at: at(6, 23), reason: "maintenance", note: "Rear door actuator replacement, parts arriving Thursday." },
  { id: "blk-2", vehicle_unit_id: "u-hia-2", start_at: at(9, 0), end_at: at(12, 23), reason: "external_rental", note: "Booked over WhatsApp before the system went live." },
  { id: "blk-3", vehicle_unit_id: "u-d9-1", start_at: at(20, 0), end_at: at(21, 23), reason: "owner_use", note: "Owner family trip to Lovina." },
  { id: "blk-4", vehicle_unit_id: "u-for-1", start_at: at(16, 0), end_at: at(17, 23), reason: "maintenance", note: "Forty thousand kilometre service." },
];

/* ============================ testimonials ============================ */

export const testimonials: Testimonial[] = [
  { id: "t-1", author_name: "Sarah W.", country: "Australia", rating: 5, vehicle_label: "Denza D9, 5 days", approved: true, sort_order: 1,
    body_en: "We had my parents and two small kids along, so silence in the car mattered more than I expected. The D9 was genuinely quiet on the climb to Ubud and both children slept the whole way. Wayan arrived with the child seats already fitted.",
    body_id: "Kami membawa orang tua dan dua anak kecil, jadi kesenyapan di dalam mobil ternyata lebih penting dari yang saya kira. D9 benar-benar senyap saat menanjak ke Ubud dan kedua anak tidur sepanjang jalan. Pak Wayan datang dengan kursi anak yang sudah terpasang." },
  { id: "t-2", author_name: "Hendra W.", country: "Indonesia", rating: 5, vehicle_label: "Alphard, 4 days", approved: true, sort_order: 2,
    body_en: "I have rented in Bali maybe fifteen times. This is the first operator that told me the overtime rate before I asked instead of after the trip ended.",
    body_id: "Saya sudah sewa di Bali mungkin lima belas kali. Ini operator pertama yang menyebutkan tarif lembur sebelum saya tanya, bukan setelah perjalanan selesai." },
  { id: "t-3", author_name: "Priya R.", country: "Singapore", rating: 5, vehicle_label: "Hiace Premio, 5 days", approved: true, sort_order: 3,
    body_en: "Twelve people, four hotels, a conference venue and a dinner in Jimbaran, all in one day. Putu ran the whole schedule without a single call from me.",
    body_id: "Dua belas orang, empat hotel, satu venue konferensi, dan makan malam di Jimbaran, semuanya dalam satu hari. Pak Putu menjalankan seluruh jadwal tanpa satu pun telepon dari saya." },
  { id: "t-4", author_name: "Marcus L.", country: "Sweden", rating: 5, vehicle_label: "Fortuner, self-drive 7 days", approved: true, sort_order: 4,
    body_en: "Self-drive with a clear deposit amount stated up front, and I got all of it back the same afternoon I returned the car. That should be normal and somehow it is not.",
    body_id: "Lepas kunci dengan nominal deposit yang jelas di depan, dan semuanya kembali di sore hari yang sama saat saya mengembalikan mobil. Itu seharusnya normal, tapi entah kenapa tidak." },
  { id: "t-5", author_name: "Aiko T.", country: "Japan", rating: 5, vehicle_label: "Airport transfer", approved: true, sort_order: 5,
    body_en: "My flight landed at 22:40 and the driver was already inside the terminal holding the sign. Komang speaks Japanese, which I did not expect and which made the first hour in Bali much easier.",
    body_id: "Pesawat saya mendarat pukul 22.40 dan sopirnya sudah ada di dalam terminal memegang papan nama. Pak Komang bisa berbahasa Jepang, yang tidak saya sangka dan membuat jam pertama di Bali jauh lebih mudah." },
  { id: "t-6", author_name: "Thomas B.", country: "Germany", rating: 4, vehicle_label: "Innova Zenix, day trip", approved: true, sort_order: 6,
    body_en: "Booked at nine in the morning for a car at eleven. It arrived at ten fifty. The only thing I would change is a longer stop at the rice terrace.",
    body_id: "Pesan jam sembilan pagi untuk mobil jam sebelas. Datang pukul sepuluh lewat lima puluh. Satu-satunya yang ingin saya ubah adalah waktu berhenti yang lebih lama di terasering." },
];

/* ============================== inquiries ============================== */

export const inquiries: Inquiry[] = [
  { id: "inq-1", inquiry_type: "corporate", name: "Daniel Osei", company: "Meridian Events APAC", email: "d.osei@example.com", whatsapp: "+6598881234", status: "new", created_at: at(-1),
    message: "We are bringing forty delegates to Nusa Dua in November. We need three Hiace and two Alphard for four days, invoiced to our Singapore entity." },
  { id: "inq-2", inquiry_type: "long_term", name: "Elena Petrova", email: "elena.p@example.com", whatsapp: "+6281338887766", status: "contacted", created_at: at(-4),
    message: "Relocating to Canggu for eight months. Looking for one Zenix on a monthly contract, self-drive, with servicing included." },
];
