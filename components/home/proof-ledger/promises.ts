import type { Copy } from "@/lib/i18n";

/**
 * The six brand promises from PRD 1.3, restated as ledger entries.
 *
 * `metric` is the shortest true form of each claim rather than an
 * invented statistic. Where a figure appears it is one the operation
 * already commits to elsewhere in the product: the two hour prep gap
 * and the one unit to one plate rule are both enforced by the booking
 * engine, so the ledger is quoting the system, not marketing.
 */
export interface ProofPoint {
  /** Stable key. Also the anchor id, so a service page can link here. */
  id: string;
  title: Copy;
  body: Copy;
  /** Short mono label pinned to the right of the row. */
  metric: Copy;
  /** Path under /public. */
  photo: string;
  alt: Copy;
}

export const proofPoints: ProofPoint[] = [
  {
    id: "pricing",
    title: { en: "Transparent pricing", id: "Harga transparan" },
    body: {
      en: "The full bill before you commit. Driver, fuel, tolls and parking sit inside the rate, and anything extra is a line you can see and remove.",
      id: "Tagihan penuh sebelum Anda memutuskan. Sopir, BBM, tol, dan parkir sudah di dalam tarif, dan tiap tambahan muncul sebagai baris yang bisa dilihat dan dihapus.",
    },
    metric: { en: "0 hidden fees", id: "0 biaya tersembunyi" },
    photo: "/fleet/alphard-exterior.webp",
    alt: {
      en: "An MPV waiting on a villa driveway in late afternoon light",
      id: "MPV menunggu di jalur masuk vila pada cahaya sore",
    },
  },
  {
    id: "response",
    title: { en: "Fast response", id: "Balasan cepat" },
    body: {
      en: "One person holds the WhatsApp line during operating hours, and every booking arrives already filled in, so the reply is an answer rather than a questionnaire.",
      id: "Satu orang memegang jalur WhatsApp selama jam operasional, dan tiap pemesanan datang sudah terisi lengkap, jadi balasannya berupa jawaban, bukan daftar pertanyaan.",
    },
    metric: { en: "1 line, 1 person", id: "1 jalur, 1 orang" },
    photo: "/fleet/hiace-exterior.webp",
    alt: {
      en: "A van at the airport arrivals kerb",
      id: "Van di jalur kedatangan bandara",
    },
  },
  {
    id: "booking",
    title: { en: "Flexible booking", id: "Pemesanan fleksibel" },
    body: {
      en: "Availability is tracked per number plate, not per model, so what you are shown for a date is what actually sits in the yard on that date.",
      id: "Ketersediaan dilacak per plat nomor, bukan per model, jadi yang ditampilkan untuk sebuah tanggal adalah yang benar-benar ada di pool pada tanggal itu.",
    },
    metric: { en: "1 plate = 1 unit", id: "1 plat = 1 unit" },
    photo: "/fleet/hero-coastal.webp",
    alt: {
      en: "A chauffeured car on a coastal road",
      id: "Mobil dengan sopir di jalan pesisir",
    },
  },
  {
    id: "condition",
    title: { en: "Clean and maintained", id: "Bersih dan terawat" },
    body: {
      en: "Washed, refuelled and inspected between every rental. The gap the calendar leaves after each booking exists for exactly this.",
      id: "Dicuci, diisi BBM, dan diperiksa di antara tiap sewa. Jeda yang disisakan kalender setelah tiap pemesanan ada persis untuk ini.",
    },
    metric: { en: "2 h between rentals", id: "jeda 2 jam" },
    photo: "/fleet/cabin-detail.webp",
    alt: {
      en: "Interior detail of a clean cabin",
      id: "Detail interior kabin yang bersih",
    },
  },
  {
    id: "people",
    title: { en: "Friendly support", id: "Dukungan ramah" },
    body: {
      en: "Drivers are listed by name with the languages they speak and the years they have been driving, so you know who is meeting you at arrivals.",
      id: "Sopir terdaftar dengan nama, bahasa yang dikuasai, dan lama pengalaman, jadi Anda tahu siapa yang menjemput di kedatangan.",
    },
    metric: { en: "every driver named", id: "tiap sopir bernama" },
    photo: "/fleet/chauffeur-door.webp",
    alt: {
      en: "A chauffeur holding the rear door open",
      id: "Sopir membukakan pintu belakang",
    },
  },
  {
    id: "comfort",
    title: { en: "Comfortable experience", id: "Pengalaman nyaman" },
    body: {
      en: "Captain seats, cold cabins and quiet drivetrains. On a two hour run to Amed that stops being a luxury and starts being the reason you arrive able to work.",
      id: "Captain seat, kabin dingin, dan penggerak yang senyap. Dalam perjalanan dua jam ke Amed, itu berhenti jadi kemewahan dan mulai jadi alasan Anda tiba siap bekerja.",
    },
    metric: { en: "captain seats", id: "captain seat" },
    photo: "/fleet/rice-terrace.webp",
    alt: {
      en: "A car parked beside a rice terrace",
      id: "Mobil terparkir di sisi terasering sawah",
    },
  },
];
