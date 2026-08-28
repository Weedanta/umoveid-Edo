import type { Copy } from "@/lib/i18n";

export interface FaqItem {
  id: string;
  question: Copy;
  answer: Copy;
  /** Shown on the homepage summary as well as the full /faq page. */
  featured?: boolean;
}

/**
 * Rental questions, written to answer the doubts listed in PRD 4:
 * what the rate covers, what a deposit is for, whether the unit shown
 * is the unit that arrives.
 */
export const faqItems: FaqItem[] = [
  {
    id: "whats-included",
    featured: true,
    question: {
      en: "What is included in the daily rate?",
      id: "Apa saja yang termasuk dalam tarif harian?",
    },
    answer: {
      en: "For chauffeured bookings the rate covers the vehicle, the driver, fuel, tolls, parking and the driver's meals for up to twelve hours a day. Anything past twelve hours is charged as overtime at Rp 125.000 per hour, and that number is printed on your quote before you confirm. For self-drive the rate covers the vehicle only; fuel is on you and the tank is handed over full.",
      id: "Untuk pemesanan dengan sopir, tarifnya mencakup kendaraan, sopir, BBM, tol, parkir, dan makan sopir sampai dua belas jam per hari. Di atas dua belas jam dihitung lembur Rp 125.000 per jam, dan angka itu sudah tercetak di penawaran Anda sebelum konfirmasi. Untuk lepas kunci, tarif hanya mencakup kendaraan; BBM tanggung jawab Anda dan tangki diserahkan dalam keadaan penuh.",
    },
  },
  {
    id: "same-car",
    featured: true,
    question: {
      en: "Will I get the exact car in the photos?",
      id: "Apakah saya mendapat mobil yang persis seperti di foto?",
    },
    answer: {
      en: "Yes. Availability here is tracked per number plate rather than per model, so when you book a Denza D9 the system assigns a specific unit and holds that plate for your dates. If that unit goes off the road before your trip we tell you and offer an equivalent or better one, we do not quietly substitute.",
      id: "Ya. Ketersediaan di sini dilacak per plat nomor, bukan per model, jadi saat Anda memesan Denza D9 sistem menugaskan satu unit tertentu dan menahan plat itu untuk tanggal Anda. Bila unit itu tidak bisa jalan sebelum perjalanan Anda, kami memberi tahu dan menawarkan yang setara atau lebih baik, bukan menggantinya diam-diam.",
    },
  },
  {
    id: "deposit",
    featured: true,
    question: {
      en: "Is there a security deposit?",
      id: "Apakah ada deposit jaminan?",
    },
    answer: {
      en: "Only for self-drive rentals, and the amount depends on the vehicle class: Rp 2.000.000 for an Innova Zenix up to Rp 5.000.000 for a Denza D9. It is refunded in full on the day the car comes back in the condition it left in. Chauffeured bookings carry no deposit, because the car never leaves our driver.",
      id: "Hanya untuk sewa lepas kunci, dan nominalnya tergantung kelas kendaraan: Rp 2.000.000 untuk Innova Zenix sampai Rp 5.000.000 untuk Denza D9. Dikembalikan penuh pada hari mobil kembali dalam kondisi seperti saat keluar. Pemesanan dengan sopir tidak ada deposit, karena mobilnya tidak pernah lepas dari sopir kami.",
    },
  },
  {
    id: "self-drive-docs",
    featured: true,
    question: {
      en: "What do I need to rent without a driver?",
      id: "Apa syarat menyewa tanpa sopir?",
    },
    answer: {
      en: "A passport, your home country licence and an International Driving Permit, plus a minimum age of 23. We ask for these after your booking is in, not before you can see a price. Only the Fortuner and the Innova Zenix are available self-drive; the premium units travel with our drivers.",
      id: "Paspor, SIM negara asal, dan International Driving Permit, dengan usia minimal 23 tahun. Kami meminta dokumen ini setelah pemesanan masuk, bukan sebelum Anda bisa melihat harga. Hanya Fortuner dan Innova Zenix yang tersedia lepas kunci; unit premium jalan bersama sopir kami.",
    },
  },
  {
    id: "cancellation",
    featured: true,
    question: {
      en: "Can I cancel or change my dates?",
      id: "Bisakah saya membatalkan atau mengubah tanggal?",
    },
    answer: {
      en: "Free cancellation up to 48 hours before pick-up. Inside 48 hours we keep the deposit portion, and a no-show is charged the first day. Date changes are free whenever the same unit is open on your new dates, which you can check yourself on the vehicle page before you message us.",
      id: "Pembatalan gratis sampai 48 jam sebelum pengambilan. Di dalam 48 jam, bagian deposit kami tahan, dan ketidakhadiran dikenakan biaya satu hari pertama. Perubahan tanggal gratis selama unit yang sama kosong di tanggal baru Anda, dan itu bisa Anda cek sendiri di halaman kendaraan sebelum menghubungi kami.",
    },
  },
  {
    id: "outside-bali",
    question: {
      en: "Can I take the car outside Bali?",
      id: "Bolehkah membawa mobil keluar Bali?",
    },
    answer: {
      en: "Ferry crossings to Java or Lombok need written approval at least three days ahead and carry a surcharge that covers the ferry, the driver's accommodation and the extra insurance. Self-drive units may not leave the island under any arrangement.",
      id: "Penyeberangan ke Jawa atau Lombok butuh persetujuan tertulis minimal tiga hari sebelumnya dan dikenakan biaya tambahan yang mencakup feri, akomodasi sopir, dan asuransi tambahan. Unit lepas kunci tidak boleh keluar pulau dalam kondisi apa pun.",
    },
  },
  {
    id: "payment",
    question: {
      en: "How do I pay?",
      id: "Bagaimana cara pembayarannya?",
    },
    answer: {
      en: "Bank transfer or QRIS for the deposit, and the balance in cash or transfer on the day of pick-up. Card payment is coming, and corporate clients are invoiced on terms with a tax invoice.",
      id: "Transfer bank atau QRIS untuk uang muka, sisanya tunai atau transfer di hari pengambilan. Pembayaran kartu sedang disiapkan, dan klien korporat ditagih dengan termin beserta faktur pajak.",
    },
  },
  {
    id: "delivery",
    question: {
      en: "Do you deliver to my hotel or villa?",
      id: "Apakah bisa diantar ke hotel atau villa saya?",
    },
    answer: {
      en: "Yes, anywhere in Bali. Kuta, Seminyak and the airport are free; Nusa Dua and Canggu are Rp 75.000 to Rp 100.000; Ubud is Rp 250.000 and the north coast Rp 500.000. The fee for your area is added to the quote automatically once you pick it.",
      id: "Bisa, ke seluruh Bali. Kuta, Seminyak, dan bandara gratis; Nusa Dua dan Canggu Rp 75.000 sampai Rp 100.000; Ubud Rp 250.000 dan pesisir utara Rp 500.000. Biaya untuk area Anda otomatis ditambahkan ke penawaran begitu Anda memilihnya.",
    },
  },
];

export const featuredFaq = faqItems.filter((item) => item.featured);
