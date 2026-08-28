/**
 * Copy for the six service pages. PRD 8.5, SV-01 through SV-06.
 *
 * Numbers live in the dataset, words live here. Anything the admin can
 * change from the panel (rates, zone fares, drivers) is read from
 * `lib/data/repo` at render time and never duplicated into this file,
 * so a price rise never leaves a stale figure behind in the prose.
 *
 * Written in full bilingual pairs rather than through a key lookup, so
 * a translator can read the English and the Indonesian side by side and
 * see immediately where one has drifted from the other.
 */

import type { Copy, ServiceSlug } from "@/lib/i18n";
import type { InquiryInput } from "@/lib/validators";

/** Icon keys, resolved to Lucide components in components/services. */
export type ServiceIcon =
  | "calendar"
  | "car"
  | "clock"
  | "fuel"
  | "languages"
  | "map"
  | "plane"
  | "receipt"
  | "route"
  | "shield"
  | "users"
  | "wallet"
  | "wrench";

export interface ServicePoint {
  icon: ServiceIcon;
  title: Copy;
  body: Copy;
}

export interface ServiceStep {
  title: Copy;
  body: Copy;
}

/** One cell of the numbers strip under the page header. */
export interface ServiceFact {
  label: Copy;
  value: Copy;
}

export interface TourPackage {
  id: string;
  name: Copy;
  duration: Copy;
  /** Per vehicle, in rupiah. Never per person. */
  price: number;
  vehicleNote: Copy;
  stops: Copy[];
}

export interface ServiceRequirements {
  title: Copy;
  note: Copy;
  items: Copy[];
}

export interface ServiceCta {
  title: Copy;
  body: Copy;
  label: Copy;
  /** Locale-less path, passed through href() at render time. */
  path: string;
}

export interface ServiceContent {
  slug: ServiceSlug;
  eyebrow: Copy;
  title: Copy;
  lede: Copy;
  meta: { title: Copy; description: Copy };
  intro: Copy[];
  facts: ServiceFact[];
  points: ServicePoint[];
  included: Copy[];
  excluded: Copy[];
  steps: ServiceStep[];
  requirements?: ServiceRequirements;
  packages?: TourPackage[];
  /** Ids from lib/content/faq, rendered as the page level FAQPage schema. */
  faqIds: string[];
  /** Absent on the two quote-only services, which end in the RFQ form. */
  cta?: ServiceCta;
}

/**
 * The two services that go through a quote instead of a checkout.
 * PRD 1.1: the transaction value is large and the terms are negotiated,
 * so an instant booking button would be lying about the process.
 */
export const RFQ_SERVICES: Partial<
  Record<ServiceSlug, InquiryInput["inquiryType"]>
> = {
  "corporate-travel": "corporate",
  "long-term-rental": "long_term",
};

/* ============================== car rental ============================== */

const carRental: ServiceContent = {
  slug: "car-rental",
  eyebrow: { en: "Car rental", id: "Sewa mobil" },
  title: {
    en: "Two ways to take a car: with our driver, or on your own licence.",
    id: "Dua cara membawa mobil: bersama sopir kami, atau dengan SIM Anda sendiri.",
  },
  lede: {
    en: "Five models with the rates printed on this page. Three travel with a driver only, two can go self-drive, and every unit is held by number plate the moment you book it.",
    id: "Lima model dengan tarif tercetak di halaman ini. Tiga hanya jalan dengan sopir, dua bisa lepas kunci, dan setiap unit ditahan per plat nomor begitu Anda memesan.",
  },
  meta: {
    title: {
      en: "Car Rental in Bali, With Driver or Self-Drive",
      id: "Sewa Mobil di Bali, dengan Sopir atau Lepas Kunci",
    },
    description: {
      en: "Daily and twelve-hour car hire in Bali from Rp 700.000 self-drive and Rp 1.150.000 with a driver. Fuel, tolls and parking are inside every chauffeured rate.",
      id: "Sewa mobil harian dan dua belas jam di Bali mulai Rp 700.000 lepas kunci dan Rp 1.150.000 dengan sopir. BBM, tol, dan parkir sudah termasuk di setiap tarif bersopir.",
    },
  },
  intro: [
    {
      en: "A chauffeured day runs twelve hours from the moment you are picked up, and the rate already carries the driver, the fuel, the tolls, the parking and the driver's meals. Nothing on that list comes back later as a line item. Past twelve hours the clock costs Rp 125.000 an hour, and that figure sits on your quote before you confirm anything.",
      id: "Satu hari dengan sopir dihitung dua belas jam sejak Anda dijemput, dan tarifnya sudah memuat sopir, BBM, tol, parkir, serta makan sopir. Tidak ada satu pun dari daftar itu yang muncul kembali sebagai biaya tambahan. Lewat dua belas jam, hitungannya Rp 125.000 per jam, dan angka itu tertera di penawaran Anda sebelum Anda mengonfirmasi apa pun.",
    },
    {
      en: "Self-drive is open on the Innova Zenix and the Fortuner only. The premium units stay with our drivers, because a Denza D9 handed to a visitor who has never driven on the left through Ubud traffic is a bad evening for everybody involved. Minimum hire is one day, two on the Fortuner.",
      id: "Lepas kunci hanya tersedia untuk Innova Zenix dan Fortuner. Unit premium tetap bersama sopir kami, karena Denza D9 yang diserahkan kepada tamu yang belum pernah menyetir di lajur kiri di tengah lalu lintas Ubud adalah malam yang buruk bagi semua pihak. Minimal sewa satu hari, dua hari untuk Fortuner.",
    },
  ],
  facts: [
    {
      label: { en: "Self-drive from", id: "Lepas kunci mulai" },
      value: { en: "Rp 700.000 a day", id: "Rp 700.000 per hari" },
    },
    {
      label: { en: "With driver from", id: "Dengan sopir mulai" },
      value: { en: "Rp 1.150.000 a day", id: "Rp 1.150.000 per hari" },
    },
    {
      label: { en: "Driver day", id: "Hari kerja sopir" },
      value: { en: "12 hours", id: "12 jam" },
    },
    {
      label: { en: "Free cancellation", id: "Batal gratis" },
      value: { en: "48 hours before", id: "48 jam sebelumnya" },
    },
  ],
  points: [
    {
      icon: "wallet",
      title: { en: "The rate is the rate", id: "Tarif ya tarif" },
      body: {
        en: "Only two things can move your total: delivery outside Kuta, Seminyak and the airport, and the add-ons you tick yourself. There is no counter, so there is no counter upsell.",
        id: "Hanya dua hal yang bisa mengubah total Anda: biaya antar di luar Kuta, Seminyak, dan bandara, serta add-on yang Anda centang sendiri. Tidak ada konter, jadi tidak ada bujukan di konter.",
      },
    },
    {
      icon: "car",
      title: { en: "One plate, held for you", id: "Satu plat, ditahan untuk Anda" },
      body: {
        en: "Availability runs per number plate, not per model. Booking a Denza D9 reserves one specific car for your dates, and if that unit ever has to change you hear it from us first.",
        id: "Ketersediaan berjalan per plat nomor, bukan per model. Memesan Denza D9 berarti menahan satu mobil tertentu untuk tanggal Anda, dan bila unit itu harus berganti, Anda mendengarnya lebih dulu dari kami.",
      },
    },
    {
      icon: "shield",
      title: {
        en: "Insured for commercial use",
        id: "Diasuransikan untuk penggunaan komersial",
      },
      body: {
        en: "Every unit carries cover written for hire and reward, not a private policy that quietly excludes rentals. Self-drive adds an excess, listed with the deposit below.",
        id: "Setiap unit memakai polis untuk penyewaan komersial, bukan polis pribadi yang diam-diam mengecualikan penyewaan. Lepas kunci menambahkan risiko sendiri, tercantum bersama deposit di bawah.",
      },
    },
    {
      icon: "route",
      title: { en: "Unlimited kilometres in Bali", id: "Kilometer tanpa batas di Bali" },
      body: {
        en: "Canggu to Amed and back with nothing to count. Leaving the island by ferry needs written approval three days ahead and is closed to self-drive entirely.",
        id: "Dari Canggu ke Amed dan kembali tanpa perlu menghitung apa pun. Keluar pulau lewat feri butuh persetujuan tertulis tiga hari sebelumnya dan tertutup sama sekali untuk lepas kunci.",
      },
    },
  ],
  included: [
    {
      en: "The vehicle, with insurance rated for commercial use",
      id: "Kendaraan, dengan asuransi untuk penggunaan komersial",
    },
    {
      en: "A driver for a twelve hour day on chauffeured hire",
      id: "Sopir untuk dua belas jam pada sewa bersopir",
    },
    {
      en: "Fuel, tolls and parking on chauffeured hire",
      id: "BBM, tol, dan parkir pada sewa bersopir",
    },
    {
      en: "Driver meals, and his room on overnight trips",
      id: "Makan sopir, dan penginapannya pada perjalanan menginap",
    },
    {
      en: "Delivery and collection in Kuta, Seminyak and Ngurah Rai",
      id: "Antar dan jemput di Kuta, Seminyak, dan Ngurah Rai",
    },
    { en: "Unlimited kilometres inside Bali", id: "Kilometer tanpa batas di dalam Bali" },
    {
      en: "Roadside assistance, and a replacement unit if one breaks down",
      id: "Bantuan di jalan, dan unit pengganti bila ada yang mogok",
    },
  ],
  excluded: [
    {
      en: "Fuel on self-drive hire, handed over full and returned full",
      id: "BBM pada sewa lepas kunci, diserahkan penuh dan dikembalikan penuh",
    },
    {
      en: "Hours past twelve, charged at Rp 125.000 each",
      id: "Jam di atas dua belas, dikenakan Rp 125.000 per jam",
    },
    {
      en: "Delivery outside the free zones, from Rp 75.000",
      id: "Antar di luar zona gratis, mulai Rp 75.000",
    },
    {
      en: "Ferry crossings, site entry tickets and parking on self-drive",
      id: "Penyeberangan feri, tiket masuk lokasi, dan parkir pada lepas kunci",
    },
    {
      en: "Traffic fines and toll violations incurred by the renter",
      id: "Denda lalu lintas dan pelanggaran tol yang dilakukan penyewa",
    },
    {
      en: "Add-ons such as child seats, the stocked cooler and portable wifi",
      id: "Add-on seperti kursi anak, cooler berisi, dan wifi portabel",
    },
  ],
  steps: [
    {
      title: { en: "Pick your dates", id: "Pilih tanggal Anda" },
      body: {
        en: "Pick-up and return down to the hour. The rental clock starts at the hour you choose, not at midnight the way a counter would prefer.",
        id: "Pengambilan dan pengembalian sampai satuan jam. Hitungan sewa dimulai pada jam yang Anda pilih, bukan tengah malam seperti maunya konter.",
      },
    },
    {
      title: { en: "See what is actually free", id: "Lihat yang benar-benar kosong" },
      body: {
        en: "Search returns only units with no booking and no maintenance block across your entire range, so nothing you can click is already gone.",
        id: "Pencarian hanya menampilkan unit tanpa pemesanan dan tanpa blokir perawatan di sepanjang rentang Anda, jadi tidak ada yang bisa diklik padahal sudah terpakai.",
      },
    },
    {
      title: { en: "Confirm and hold", id: "Konfirmasi dan tahan" },
      body: {
        en: "Submitting the form places a sixty minute hold on that exact unit while we reply on WhatsApp. Nobody else can take it inside that hour.",
        id: "Mengirim formulir menahan unit itu selama enam puluh menit sementara kami membalas di WhatsApp. Tidak ada orang lain yang bisa mengambilnya dalam satu jam itu.",
      },
    },
    {
      title: { en: "Meet the car", id: "Temui mobilnya" },
      body: {
        en: "We deliver to your hotel, your villa or the arrivals hall. Handover takes about ten minutes, photographs of the car included.",
        id: "Kami mengantar ke hotel, villa, atau ruang kedatangan Anda. Serah terima sekitar sepuluh menit, lengkap dengan foto kondisi mobil.",
      },
    },
  ],
  requirements: {
    title: { en: "What self-drive needs", id: "Syarat lepas kunci" },
    note: {
      en: "Asked for after your booking is in, never before you are allowed to see a price.",
      id: "Diminta setelah pemesanan masuk, bukan sebelum Anda boleh melihat harga.",
    },
    items: [
      {
        en: "A passport, scanned only. We never hold the physical document.",
        id: "Paspor, hanya dipindai. Kami tidak pernah menahan dokumen fisiknya.",
      },
      {
        en: "Your home country licence together with an International Driving Permit",
        id: "SIM negara asal Anda beserta International Driving Permit",
      },
      {
        en: "Minimum age 23, with at least two years of driving history",
        id: "Usia minimal 23 tahun, dengan pengalaman menyetir minimal dua tahun",
      },
      {
        en: "A deposit of Rp 2.000.000 on the Innova Zenix or Rp 3.000.000 on the Fortuner, refunded in full on return",
        id: "Deposit Rp 2.000.000 untuk Innova Zenix atau Rp 3.000.000 untuk Fortuner, dikembalikan penuh saat unit kembali",
      },
      {
        en: "The car stays in Bali. No ferry crossing is permitted under any arrangement.",
        id: "Mobil tetap di Bali. Penyeberangan feri tidak diizinkan dalam kondisi apa pun.",
      },
      {
        en: "Available on the Innova Zenix and the Fortuner only",
        id: "Hanya tersedia untuk Innova Zenix dan Fortuner",
      },
    ],
  },
  faqIds: ["whats-included", "self-drive-docs", "deposit", "cancellation", "outside-bali"],
  cta: {
    title: { en: "Ready when you are.", id: "Siap kapan pun Anda siap." },
    body: {
      en: "Choose a date range and the site shows only the units that are genuinely open, with the total already calculated.",
      id: "Pilih rentang tanggal dan situs ini hanya menampilkan unit yang benar-benar kosong, dengan total yang sudah terhitung.",
    },
    label: { en: "See the fleet", id: "Lihat armada" },
    path: "/fleet",
  },
};

/* =========================== airport transfer =========================== */

const airportTransfer: ServiceContent = {
  slug: "airport-transfer",
  eyebrow: { en: "Ngurah Rai transfer", id: "Antar-jemput Ngurah Rai" },
  title: {
    en: "One fixed fare, and a driver already inside the terminal.",
    id: "Satu tarif tetap, dan sopir yang sudah berada di dalam terminal.",
  },
  lede: {
    en: "Flat fares per area from Ngurah Rai, sixty minutes of free waiting on every arrival, and no surcharge because your flight sat on a runway in Jakarta.",
    id: "Tarif tetap per area dari Ngurah Rai, enam puluh menit tunggu gratis di tiap kedatangan, dan tanpa biaya tambahan hanya karena pesawat Anda tertahan di landasan Jakarta.",
  },
  meta: {
    title: {
      en: "Ngurah Rai Airport Transfer, Fixed Fares",
      id: "Antar-Jemput Bandara Ngurah Rai, Tarif Tetap",
    },
    description: {
      en: "Private airport transfer from Bali Ngurah Rai, from Rp 350.000 to Kuta and Seminyak. Fixed fare per zone, meet and greet inside the terminal, 60 minutes of free waiting.",
      id: "Antar-jemput bandara privat dari Ngurah Rai Bali, mulai Rp 350.000 ke Kuta dan Seminyak. Tarif tetap per zona, penjemputan di dalam terminal, 60 menit tunggu gratis.",
    },
  },
  intro: [
    {
      en: "The fare is per vehicle, not per person, and it covers up to seven passengers with their luggage. A family of five landing at 23:40 pays the number they were quoted at breakfast, because the price is attached to the zone and not to the hour.",
      id: "Tarif dihitung per kendaraan, bukan per orang, dan berlaku sampai tujuh penumpang beserta bagasinya. Keluarga berisi lima orang yang mendarat pukul 23.40 membayar angka yang sama seperti yang mereka terima saat sarapan, karena harga menempel pada zona, bukan pada jam.",
    },
    {
      en: "We track your flight number. Land ninety minutes late and the driver is still standing there, and the fare has not moved. Departure transfers work the same way in reverse, with the pick-up time set against your check-in rather than your take-off.",
      id: "Kami memantau nomor penerbangan Anda. Mendarat sembilan puluh menit terlambat pun sopir tetap berdiri di sana, dan tarifnya tidak bergeser. Antar ke bandara berjalan sebaliknya, dengan waktu jemput dihitung dari jam check-in, bukan jam terbang.",
    },
  ],
  facts: [
    {
      label: { en: "Kuta and Seminyak", id: "Kuta dan Seminyak" },
      value: { en: "Rp 350.000", id: "Rp 350.000" },
    },
    {
      label: { en: "Free waiting", id: "Tunggu gratis" },
      value: { en: "60 minutes", id: "60 menit" },
    },
    {
      label: { en: "Per fare", id: "Per tarif" },
      value: { en: "Up to 7 passengers", id: "Sampai 7 penumpang" },
    },
    {
      label: { en: "Late-night arrival", id: "Kedatangan larut malam" },
      value: { en: "Rp 150.000 extra", id: "Tambahan Rp 150.000" },
    },
  ],
  points: [
    {
      icon: "plane",
      title: { en: "Met inside, not outside", id: "Dijemput di dalam, bukan di luar" },
      body: {
        en: "Your driver waits in the arrivals hall with a name board, past customs and before the taxi scrum. No car park to find, no call from a number you do not recognise.",
        id: "Sopir Anda menunggu di ruang kedatangan dengan papan nama, setelah bea cukai dan sebelum kerumunan taksi. Tidak perlu mencari parkiran, tidak ada telepon dari nomor asing.",
      },
    },
    {
      icon: "clock",
      title: { en: "Sixty minutes of grace", id: "Enam puluh menit kelonggaran" },
      body: {
        en: "Immigration at Ngurah Rai can run an hour on a busy evening. Waiting is free for sixty minutes, and a hundred and twenty on a delayed international arrival.",
        id: "Imigrasi Ngurah Rai bisa memakan satu jam pada malam yang padat. Waktu tunggu gratis enam puluh menit, dan seratus dua puluh menit untuk kedatangan internasional yang tertunda.",
      },
    },
    {
      icon: "wallet",
      title: { en: "No meter, no negotiation", id: "Tanpa argo, tanpa tawar-menawar" },
      body: {
        en: "The zone fare in the table below is the whole number. Airport parking and tolls are already inside it, and the driver will not raise the subject at the gate.",
        id: "Tarif zona pada tabel di bawah adalah angka utuhnya. Parkir bandara dan tol sudah termasuk, dan sopir tidak akan menyinggungnya di gerbang.",
      },
    },
    {
      icon: "users",
      title: { en: "Groups keep the same logic", id: "Rombongan memakai logika yang sama" },
      body: {
        en: "Above seven passengers the Hiace carries fourteen and is priced per zone in exactly the same way. Ask and the number comes back in minutes, not tomorrow.",
        id: "Di atas tujuh penumpang, Hiace memuat empat belas orang dan tetap dihargai per zona dengan cara yang persis sama. Tanyakan, angkanya kembali dalam hitungan menit, bukan besok.",
      },
    },
  ],
  included: [
    {
      en: "A private vehicle for your party alone, never a shared ride",
      id: "Kendaraan privat khusus rombongan Anda, bukan kendaraan berbagi",
    },
    {
      en: "Meet and greet inside the arrivals hall with a name board",
      id: "Penjemputan di dalam ruang kedatangan dengan papan nama",
    },
    { en: "Airport parking, tolls and fuel", id: "Parkir bandara, tol, dan BBM" },
    {
      en: "Sixty minutes of free waiting, 120 on a delayed international arrival",
      id: "Enam puluh menit tunggu gratis, 120 menit untuk kedatangan internasional yang tertunda",
    },
    {
      en: "Cold bottled water and charging cables in the car",
      id: "Air minum dingin dan kabel pengisi daya di dalam mobil",
    },
    {
      en: "Flight tracking against the number you give us",
      id: "Pemantauan penerbangan berdasarkan nomor yang Anda berikan",
    },
  ],
  excluded: [
    {
      en: "Arrivals between 22:00 and 06:00, which add Rp 150.000",
      id: "Kedatangan antara pukul 22.00 dan 06.00, tambahan Rp 150.000",
    },
    {
      en: "Waiting past the free window, at Rp 125.000 an hour",
      id: "Menunggu melebihi jendela gratis, Rp 125.000 per jam",
    },
    {
      en: "Extra stops on the way, quoted before you set off",
      id: "Perhentian tambahan di jalan, dihitung sebelum berangkat",
    },
    {
      en: "Child seats at Rp 75.000 each, fitted before we leave the airport",
      id: "Kursi anak Rp 75.000 per unit, dipasang sebelum meninggalkan bandara",
    },
    { en: "Porterage inside the terminal", id: "Jasa porter di dalam terminal" },
  ],
  steps: [
    {
      title: { en: "Send the flight and the address", id: "Kirim penerbangan dan alamat" },
      body: {
        en: "Flight number, landing time and the villa or hotel name. That is genuinely all we need to hold a car for you.",
        id: "Nomor penerbangan, jam mendarat, dan nama villa atau hotel. Itu benar-benar semua yang kami perlukan untuk menahan satu mobil.",
      },
    },
    {
      title: { en: "Get the fare in writing", id: "Terima tarif secara tertulis" },
      body: {
        en: "One number for your zone, confirmed on WhatsApp before the day, so there is nothing left to discuss when you are tired.",
        id: "Satu angka untuk zona Anda, dikonfirmasi lewat WhatsApp sebelum hari H, jadi tidak ada yang perlu dibahas lagi saat Anda lelah.",
      },
    },
    {
      title: { en: "Land and look for your name", id: "Mendarat dan cari nama Anda" },
      body: {
        en: "The driver is inside arrivals holding a board. If your phone has no signal yet, that changes nothing.",
        id: "Sopir berada di dalam ruang kedatangan sambil memegang papan nama. Bila ponsel Anda belum dapat sinyal, itu tidak mengubah apa pun.",
      },
    },
    {
      title: { en: "Arrive and settle", id: "Tiba dan selesaikan" },
      body: {
        en: "Cash, bank transfer or QRIS on arrival. Corporate accounts are invoiced instead.",
        id: "Tunai, transfer bank, atau QRIS saat tiba. Akun korporat ditagih lewat faktur.",
      },
    },
  ],
  faqIds: ["delivery", "payment", "cancellation"],
  cta: {
    title: { en: "Book the car that meets you.", id: "Pesan mobil yang menjemput Anda." },
    body: {
      en: "Airport pick-up is a location option inside the normal booking flow, and the zone fare is applied to your total automatically.",
      id: "Penjemputan bandara adalah pilihan lokasi di dalam alur pemesanan biasa, dan tarif zona otomatis masuk ke total Anda.",
    },
    label: { en: "Start a booking", id: "Mulai pemesanan" },
    path: "/fleet",
  },
};

/* ============================ private driver ============================ */

const privateDriver: ServiceContent = {
  slug: "private-driver",
  eyebrow: { en: "Private driver", id: "Sopir pribadi" },
  title: {
    en: "A driver for the day, who has already done the road.",
    id: "Sopir untuk sehari, yang sudah pernah melewati jalannya.",
  },
  lede: {
    en: "Ten or twelve hours with an English-speaking driver, fuel and tolls and parking inside the rate, and a route that bends when you change your mind over lunch.",
    id: "Sepuluh atau dua belas jam bersama sopir berbahasa Inggris, BBM, tol, dan parkir sudah di dalam tarif, serta rute yang bisa berubah saat Anda ganti rencana di tengah hari.",
  },
  meta: {
    title: {
      en: "Private Driver in Bali, English Speaking",
      id: "Sopir Pribadi di Bali, Berbahasa Inggris",
    },
    description: {
      en: "Hire a private driver in Bali for a ten or twelve hour day from Rp 1.150.000, with fuel, tolls and parking included. Four drivers, six to fifteen years on Bali roads.",
      id: "Sewa sopir pribadi di Bali untuk sepuluh atau dua belas jam mulai Rp 1.150.000, sudah termasuk BBM, tol, dan parkir. Empat sopir, enam sampai lima belas tahun di jalanan Bali.",
    },
  },
  intro: [
    {
      en: "The day is yours to shape. Most guests arrive with a rough list of three or four places and then let the driver reorder it, because he knows that Tegallalang before nine is quiet and Tegallalang at eleven is a car park. Nothing is fixed except the hours.",
      id: "Hari itu milik Anda untuk diatur. Kebanyakan tamu datang dengan daftar kasar berisi tiga atau empat tempat lalu membiarkan sopir menyusun ulang urutannya, karena dia tahu Tegallalang sebelum pukul sembilan itu lengang dan Tegallalang pukul sebelas itu lahan parkir. Tidak ada yang baku selain jamnya.",
    },
    {
      en: "A standard day is twelve hours from pick-up. A ten hour day is available on request. Beyond twelve, overtime is Rp 125.000 an hour, counted in whole hours and agreed before it starts rather than presented at the end.",
      id: "Hari standar adalah dua belas jam sejak penjemputan. Hari sepuluh jam tersedia atas permintaan. Di atas dua belas jam, lembur Rp 125.000 per jam, dihitung per jam penuh dan disepakati sebelum dimulai, bukan disodorkan di akhir.",
    },
  ],
  facts: [
    {
      label: { en: "Standard day", id: "Hari standar" },
      value: { en: "12 hours from pick-up", id: "12 jam sejak penjemputan" },
    },
    {
      label: { en: "From", id: "Mulai" },
      value: { en: "Rp 1.150.000 a day", id: "Rp 1.150.000 per hari" },
    },
    {
      label: { en: "Overtime", id: "Lembur" },
      value: { en: "Rp 125.000 an hour", id: "Rp 125.000 per jam" },
    },
    {
      label: { en: "Languages", id: "Bahasa" },
      value: { en: "Indonesian, English, Japanese", id: "Indonesia, Inggris, Jepang" },
    },
  ],
  points: [
    {
      icon: "fuel",
      title: { en: "Fuel, tolls and parking inside", id: "BBM, tol, dan parkir termasuk" },
      body: {
        en: "You will not be asked for money at a temple car park or a toll gate. The only cash you need on the day is for the things you actually choose to buy.",
        id: "Anda tidak akan dimintai uang di parkiran pura atau gerbang tol. Uang tunai yang Anda perlukan hanya untuk hal-hal yang memang Anda putuskan untuk beli.",
      },
    },
    {
      icon: "languages",
      title: { en: "English on every shift", id: "Bahasa Inggris di setiap giliran" },
      body: {
        en: "Every driver on the roster holds a working conversation in English. One of them also speaks Japanese after six years with a Tokyo tour operator.",
        id: "Setiap sopir dalam daftar mampu berbincang dalam bahasa Inggris. Salah satunya juga berbahasa Jepang setelah enam tahun bersama operator tur Tokyo.",
      },
    },
    {
      icon: "clock",
      title: { en: "The hours are the contract", id: "Jam adalah kontraknya" },
      body: {
        en: "Twelve hours, starting when you get in. Where you go inside those hours is your decision, and we do not restrict the kilometres inside Bali.",
        id: "Dua belas jam, dimulai saat Anda naik. Ke mana Anda pergi di dalam jam itu adalah keputusan Anda, dan kami tidak membatasi kilometer di dalam Bali.",
      },
    },
    {
      icon: "shield",
      title: { en: "Vetted, licensed, insured", id: "Terseleksi, berizin, terasuransi" },
      body: {
        en: "A SIM A Umum licence, a background check, and cover that names passengers. This is a professional roster, not a friend of a friend with a car.",
        id: "SIM A Umum, pemeriksaan latar belakang, dan asuransi yang mencakup penumpang. Ini daftar sopir profesional, bukan kenalan yang kebetulan punya mobil.",
      },
    },
  ],
  included: [
    {
      en: "A driver for a twelve hour day, ten hours by arrangement",
      id: "Sopir untuk dua belas jam, sepuluh jam bila diatur sebelumnya",
    },
    {
      en: "Fuel, tolls, parking and the driver's meals",
      id: "BBM, tol, parkir, dan makan sopir",
    },
    {
      en: "Route planning, and reordering it on the day at no cost",
      id: "Penyusunan rute, dan pengubahan urutannya di hari H tanpa biaya",
    },
    {
      en: "Cold bottled water and charging cables",
      id: "Air minum dingin dan kabel pengisi daya",
    },
    {
      en: "Pick-up and drop-off inside your rental zone",
      id: "Penjemputan dan pengantaran di dalam zona sewa Anda",
    },
    { en: "English throughout, Japanese on request", id: "Bahasa Inggris sepanjang hari, Jepang bila diminta" },
  ],
  excluded: [
    {
      en: "Entry tickets, activity fees and your own meals",
      id: "Tiket masuk, biaya aktivitas, dan makan Anda sendiri",
    },
    {
      en: "Hours past twelve, at Rp 125.000 each",
      id: "Jam di atas dua belas, Rp 125.000 per jam",
    },
    {
      en: "Overnight trips, which add Rp 300.000 for the driver's room",
      id: "Perjalanan menginap, tambahan Rp 300.000 untuk kamar sopir",
    },
    {
      en: "Ferry crossings to Java or Lombok, quoted separately",
      id: "Penyeberangan ke Jawa atau Lombok, dihitung terpisah",
    },
    {
      en: "Tips, which are welcome and never expected",
      id: "Tip, yang diterima dengan senang hati dan tidak pernah diharapkan",
    },
  ],
  steps: [
    {
      title: { en: "Say roughly where", id: "Sebutkan tujuan secara garis besar" },
      body: {
        en: "Three or four places is enough to start. We will tell you honestly if the list does not fit inside one day.",
        id: "Tiga atau empat tempat sudah cukup untuk memulai. Kami akan berterus terang bila daftar itu tidak muat dalam satu hari.",
      },
    },
    {
      title: { en: "Pick the car", id: "Pilih mobilnya" },
      body: {
        en: "Two to six people fit the Zenix or the Fortuner, six or seven the Alphard and the Denza, and up to fourteen the Hiace.",
        id: "Dua sampai enam orang muat di Zenix atau Fortuner, enam atau tujuh di Alphard dan Denza, dan sampai empat belas di Hiace.",
      },
    },
    {
      title: { en: "Agree the hours", id: "Sepakati jamnya" },
      body: {
        en: "Twelve is standard. Start at six for a sunrise at Lempuyang, or at noon if you would rather sleep in.",
        id: "Dua belas jam adalah standar. Mulai pukul enam untuk matahari terbit di Lempuyang, atau tengah hari bila Anda ingin tidur lebih lama.",
      },
    },
    {
      title: { en: "Meet your driver", id: "Temui sopir Anda" },
      body: {
        en: "You get his name and his photograph the day before, not a plate number and a shrug on the morning itself.",
        id: "Anda menerima nama dan fotonya sehari sebelumnya, bukan sekadar nomor plat di pagi harinya.",
      },
    },
  ],
  faqIds: ["whats-included", "outside-bali", "delivery"],
  cta: {
    title: { en: "Twelve hours, one rate.", id: "Dua belas jam, satu tarif." },
    body: {
      en: "Choose the chauffeured option on any model and the driver comes with the car, at the rate printed on the vehicle page.",
      id: "Pilih opsi bersopir pada model mana pun dan sopirnya ikut bersama mobil, dengan tarif yang tercetak di halaman kendaraan.",
    },
    label: { en: "Choose a car", id: "Pilih mobil" },
    path: "/fleet",
  },
};

/* ============================= tour package ============================= */

const tourPackage: ServiceContent = {
  slug: "tour-package",
  eyebrow: { en: "Tour packages", id: "Paket tur" },
  title: {
    en: "Four routes we have run often enough to time properly.",
    id: "Empat rute yang sudah cukup sering kami jalani untuk bisa dihitung waktunya.",
  },
  lede: {
    en: "Set itineraries priced per vehicle rather than per head, with the driving time between stops measured instead of guessed.",
    id: "Itinerary siap pakai dihargai per kendaraan, bukan per kepala, dengan waktu tempuh antar titik yang diukur, bukan dikira-kira.",
  },
  meta: {
    title: {
      en: "Bali Tour Packages, Priced Per Vehicle",
      id: "Paket Tur Bali, Harga Per Kendaraan",
    },
    description: {
      en: "Four full-day Bali itineraries from Rp 1.450.000 per vehicle: Ubud and the rice terraces, the east coast, the northern lakes, and the southern cliffs. Driver, fuel and parking included.",
      id: "Empat itinerary sehari penuh di Bali mulai Rp 1.450.000 per kendaraan: Ubud dan terasering, pesisir timur, danau utara, dan tebing selatan. Sopir, BBM, dan parkir termasuk.",
    },
  },
  intro: [
    {
      en: "A tour price here covers the car, the driver, the fuel, the tolls and the parking for the stated hours. It does not cover entry tickets, because each site sets its own and changes them without notice, and folding a guess into the package is exactly how a transparent price stops being transparent.",
      id: "Harga tur di sini mencakup mobil, sopir, BBM, tol, dan parkir untuk jumlah jam yang disebutkan. Harga itu tidak mencakup tiket masuk, karena tiap lokasi menetapkan sendiri dan mengubahnya tanpa pemberitahuan, dan menyelipkan perkiraan ke dalam paket persis adalah cara harga transparan berhenti transparan.",
    },
    {
      en: "Every route below is a suggestion with a known shape, not a schedule you are locked into. Drop a stop, add a warung, turn back early. The rate does not change because you did.",
      id: "Setiap rute di bawah adalah usulan dengan bentuk yang sudah diketahui, bukan jadwal yang mengikat Anda. Hapus satu titik, tambahkan warung, atau pulang lebih awal. Tarifnya tidak berubah karena itu.",
    },
  ],
  facts: [
    {
      label: { en: "Day length", id: "Panjang hari" },
      value: { en: "10 to 13 hours", id: "10 sampai 13 jam" },
    },
    {
      label: { en: "From", id: "Mulai" },
      value: { en: "Rp 1.450.000", id: "Rp 1.450.000" },
    },
    {
      label: { en: "Group size", id: "Ukuran rombongan" },
      value: { en: "Up to 14 in the Hiace", id: "Sampai 14 orang di Hiace" },
    },
    {
      label: { en: "Priced per", id: "Dihargai per" },
      value: { en: "Vehicle, not per person", id: "Kendaraan, bukan per orang" },
    },
  ],
  points: [
    {
      icon: "map",
      title: { en: "Timed, not guessed", id: "Diukur, bukan dikira" },
      body: {
        en: "Ubud to Lempuyang is two and a half hours each way in the wet season. Routes that do not fit inside a day are not sold here as though they do.",
        id: "Ubud ke Lempuyang memakan dua setengah jam sekali jalan di musim hujan. Rute yang tidak muat dalam sehari tidak dijual di sini seolah-olah muat.",
      },
    },
    {
      icon: "users",
      title: { en: "Per vehicle pricing", id: "Harga per kendaraan" },
      body: {
        en: "Two people or seven, the number is the same. Splitting one car four ways is the cheapest honest way to see the island properly.",
        id: "Dua orang atau tujuh orang, angkanya sama. Berbagi satu mobil berempat adalah cara termurah yang jujur untuk melihat pulau ini dengan layak.",
      },
    },
    {
      icon: "wallet",
      title: { en: "Tickets stay separate", id: "Tiket tetap terpisah" },
      body: {
        en: "You pay entry at each gate at the posted rate. We tell you roughly what to carry, currently around Rp 350.000 for two people on the Ubud route.",
        id: "Anda membayar tiket di tiap gerbang sesuai tarif yang tertera. Kami memberi tahu kira-kira berapa yang perlu dibawa, saat ini sekitar Rp 350.000 untuk dua orang di rute Ubud.",
      },
    },
    {
      icon: "route",
      title: { en: "Change it on the day", id: "Ubah di hari itu juga" },
      body: {
        en: "The itinerary is a starting point. Your driver reshapes it around the weather, the traffic and how long you actually want to sit at a waterfall.",
        id: "Itinerary adalah titik awal. Sopir Anda menyusunnya ulang menyesuaikan cuaca, lalu lintas, dan berapa lama Anda benar-benar ingin duduk di air terjun.",
      },
    },
  ],
  packages: [
    {
      id: "ubud-terraces",
      name: { en: "Ubud and the Rice Terraces", id: "Ubud dan Terasering" },
      duration: { en: "12 hours, pick-up 08:00", id: "12 jam, penjemputan 08.00" },
      price: 1_450_000,
      vehicleNote: {
        en: "Innova Zenix, up to 6 guests",
        id: "Innova Zenix, sampai 6 tamu",
      },
      stops: [
        {
          en: "Tegallalang rice terraces, before the coaches arrive",
          id: "Terasering Tegallalang, sebelum rombongan bus datang",
        },
        { en: "Tirta Empul spring temple", id: "Pura Tirta Empul" },
        {
          en: "A working coffee estate on the Tegallalang road",
          id: "Kebun kopi aktif di jalan Tegallalang",
        },
        { en: "Ubud Palace and the art market", id: "Puri Ubud dan pasar seni" },
        {
          en: "Campuhan ridge walk at the end of the afternoon",
          id: "Jalur bukit Campuhan di penghujung sore",
        },
      ],
    },
    {
      id: "east-coast",
      name: { en: "The East Coast and Lempuyang", id: "Pesisir Timur dan Lempuyang" },
      duration: { en: "13 hours, pick-up 05:00", id: "13 jam, penjemputan 05.00" },
      price: 1_850_000,
      vehicleNote: {
        en: "Innova Zenix or Fortuner, up to 6 guests",
        id: "Innova Zenix atau Fortuner, sampai 6 tamu",
      },
      stops: [
        {
          en: "Lempuyang gates at first light, before the queue forms",
          id: "Gerbang Lempuyang saat fajar, sebelum antrean terbentuk",
        },
        { en: "Tirta Gangga water palace", id: "Taman air Tirta Gangga" },
        { en: "Taman Ujung and the coast road", id: "Taman Ujung dan jalan pesisir" },
        { en: "Lunch on the water at Candidasa", id: "Makan siang di tepi laut Candidasa" },
        { en: "Goa Lawah on the way back", id: "Goa Lawah dalam perjalanan pulang" },
      ],
    },
    {
      id: "northern-lakes",
      name: { en: "Northern Lakes and Waterfalls", id: "Danau Utara dan Air Terjun" },
      duration: { en: "13 hours, pick-up 06:30", id: "13 jam, penjemputan 06.30" },
      price: 1_950_000,
      vehicleNote: {
        en: "Fortuner, up to 6 guests, for the mountain roads",
        id: "Fortuner, sampai 6 tamu, untuk jalan pegunungan",
      },
      stops: [
        { en: "Handara gate at Bedugul", id: "Gerbang Handara di Bedugul" },
        { en: "Ulun Danu Beratan on the lake", id: "Ulun Danu Beratan di tepi danau" },
        { en: "The Twin Lakes viewpoint", id: "Titik pandang Danau Kembar" },
        { en: "Banyumala twin waterfalls", id: "Air terjun kembar Banyumala" },
        {
          en: "Jatiluwih terraces on the descent",
          id: "Terasering Jatiluwih dalam perjalanan turun",
        },
      ],
    },
    {
      id: "south-cliffs",
      name: { en: "South Cliffs and Uluwatu Sunset", id: "Tebing Selatan dan Senja Uluwatu" },
      duration: { en: "10 hours, pick-up 10:00", id: "10 jam, penjemputan 10.00" },
      price: 1_450_000,
      vehicleNote: {
        en: "Any model, up to 14 guests in the Hiace",
        id: "Model apa pun, sampai 14 tamu di Hiace",
      },
      stops: [
        { en: "Melasti beach and the cliff road", id: "Pantai Melasti dan jalan tebing" },
        { en: "Padang Padang and Bingin", id: "Padang Padang dan Bingin" },
        { en: "Suluban cliff cafes for the afternoon", id: "Kafe tebing Suluban di sore hari" },
        {
          en: "Uluwatu temple and the kecak at sunset",
          id: "Pura Uluwatu dan kecak saat matahari terbenam",
        },
        { en: "Grilled seafood at Jimbaran", id: "Seafood bakar di Jimbaran" },
      ],
    },
  ],
  included: [
    {
      en: "The vehicle and driver for the stated hours",
      id: "Kendaraan dan sopir untuk jumlah jam yang disebutkan",
    },
    {
      en: "Fuel, tolls, parking and the driver's meals",
      id: "BBM, tol, parkir, dan makan sopir",
    },
    {
      en: "Bottled water, the stocked cooler and charging cables",
      id: "Air minum, cooler berisi, dan kabel pengisi daya",
    },
    {
      en: "Hotel or villa pick-up inside your rental zone",
      id: "Penjemputan hotel atau villa di dalam zona sewa Anda",
    },
    {
      en: "The route reshaped on the day at no extra cost",
      id: "Rute disusun ulang di hari H tanpa biaya tambahan",
    },
  ],
  excluded: [
    {
      en: "Entry tickets and temple donations at each site",
      id: "Tiket masuk dan punia di tiap lokasi",
    },
    {
      en: "Meals, activities and guide fees inside the temples",
      id: "Makan, aktivitas, dan jasa pemandu di dalam pura",
    },
    {
      en: "Hours past the stated day, at Rp 125.000 each",
      id: "Jam di atas durasi yang disebutkan, Rp 125.000 per jam",
    },
    {
      en: "Pick-up from Buleleng or the far north, which adds Rp 500.000",
      id: "Penjemputan dari Buleleng atau ujung utara, tambahan Rp 500.000",
    },
  ],
  steps: [
    {
      title: { en: "Pick a route", id: "Pilih rute" },
      body: {
        en: "Or describe the day you had in mind and we will build one out of the same parts.",
        id: "Atau ceritakan hari yang Anda bayangkan dan kami susun satu rute dari bahan yang sama.",
      },
    },
    {
      title: { en: "Tell us the group", id: "Sebutkan rombongan" },
      body: {
        en: "The headcount decides the car, and the car decides the rate. Nothing else moves it.",
        id: "Jumlah orang menentukan mobil, dan mobil menentukan tarif. Tidak ada faktor lain yang mengubahnya.",
      },
    },
    {
      title: { en: "Confirm the day before", id: "Konfirmasi sehari sebelumnya" },
      body: {
        en: "Pick-up time, the driver's name and the rough plan land on WhatsApp the evening before.",
        id: "Jam penjemputan, nama sopir, dan rencana kasar dikirim lewat WhatsApp pada malam sebelumnya.",
      },
    },
    {
      title: { en: "Go", id: "Berangkat" },
      body: {
        en: "One number for the day, settled at the end, with no envelope of extras to open.",
        id: "Satu angka untuk sehari, diselesaikan di akhir, tanpa amplop berisi biaya tambahan.",
      },
    },
  ],
  faqIds: ["whats-included", "delivery", "payment"],
  cta: {
    title: { en: "Build the day around a car.", id: "Susun hari Anda di sekitar satu mobil." },
    body: {
      en: "Every route runs on a car from the same fleet. Pick the model that fits your group and the tour is priced from there.",
      id: "Semua rute dijalankan dengan mobil dari armada yang sama. Pilih model yang pas untuk rombongan Anda dan tur dihitung dari situ.",
    },
    label: { en: "See the fleet", id: "Lihat armada" },
    path: "/fleet",
  },
};

/* =========================== corporate travel =========================== */

const corporateTravel: ServiceContent = {
  slug: "corporate-travel",
  eyebrow: { en: "Corporate travel", id: "Perjalanan korporat" },
  title: {
    en: "Transport that is in position before the delegates land.",
    id: "Transportasi yang sudah siap sebelum delegasinya mendarat.",
  },
  lede: {
    en: "Multi-vehicle movements for conferences, incentives and site visits, on invoice terms, with a tax invoice and one coordinator who actually answers.",
    id: "Pergerakan banyak kendaraan untuk konferensi, insentif, dan kunjungan lokasi, dengan termin tagihan, faktur pajak, dan satu koordinator yang benar-benar menjawab.",
  },
  meta: {
    title: {
      en: "Corporate and MICE Transport in Bali",
      id: "Transportasi Korporat dan MICE di Bali",
    },
    description: {
      en: "Fleet transport for conferences, incentives and corporate visits in Bali. Ten vehicles and 84 seats per movement, invoice terms, faktur pajak, one coordinator on the ground.",
      id: "Transportasi armada untuk konferensi, insentif, dan kunjungan korporat di Bali. Sepuluh kendaraan dan 84 kursi per pergerakan, termin tagihan, faktur pajak, satu koordinator di lapangan.",
    },
  },
  intro: [
    {
      en: "Corporate work is not a larger version of a holiday booking. It is a manifest, a schedule with no slack in it, and a finance department that needs a faktur pajak in a particular format. All three are handled here rather than improvised on the morning.",
      id: "Pekerjaan korporat bukan versi besar dari pemesanan liburan. Yang dibutuhkan adalah manifes, jadwal tanpa jeda, dan bagian keuangan yang memerlukan faktur pajak dengan format tertentu. Ketiganya diurus di sini, bukan diimprovisasi di pagi hari.",
    },
    {
      en: "The fleet moves up to ten vehicles at once, which is eighty-four seats across two Hiace, two Alphard, two Denza D9, one Fortuner and three Innova Zenix. Anything larger runs with vetted partner operators on the same rate card, and we tell you plainly which vehicles are ours and which are not.",
      id: "Armada ini bisa menggerakkan sampai sepuluh kendaraan sekaligus, setara delapan puluh empat kursi dari dua Hiace, dua Alphard, dua Denza D9, satu Fortuner, dan tiga Innova Zenix. Kebutuhan yang lebih besar dijalankan bersama operator mitra terpilih dengan daftar tarif yang sama, dan kami menyebutkan terus terang kendaraan mana milik kami dan mana yang bukan.",
    },
  ],
  facts: [
    {
      label: { en: "Fleet on call", id: "Armada siap" },
      value: { en: "10 vehicles, 84 seats", id: "10 kendaraan, 84 kursi" },
    },
    {
      label: { en: "Payment", id: "Pembayaran" },
      value: { en: "Invoice, 14 day terms", id: "Faktur, termin 14 hari" },
    },
    {
      label: { en: "Documents", id: "Dokumen" },
      value: { en: "Faktur pajak and NPWP", id: "Faktur pajak dan NPWP" },
    },
    {
      label: { en: "Quote returned", id: "Penawaran kembali" },
      value: { en: "Within one business day", id: "Dalam satu hari kerja" },
    },
  ],
  points: [
    {
      icon: "receipt",
      title: { en: "Invoiced, not collected in cash", id: "Ditagih, bukan dikumpulkan tunai" },
      body: {
        en: "Fourteen day terms after a first completed movement, a tax invoice with every run, and a consolidated monthly statement if you would rather reconcile once.",
        id: "Termin empat belas hari setelah pergerakan pertama selesai, faktur pajak di tiap perjalanan, dan rekap bulanan bila Anda lebih suka merekonsiliasi sekali.",
      },
    },
    {
      icon: "users",
      title: { en: "One coordinator, one number", id: "Satu koordinator, satu nomor" },
      body: {
        en: "A named coordinator holds the manifest, the driver numbers and the schedule. Your team messages one person, not five drivers in five separate chats.",
        id: "Satu koordinator bernama memegang manifes, nomor para sopir, dan jadwalnya. Tim Anda menghubungi satu orang, bukan lima sopir di lima obrolan terpisah.",
      },
    },
    {
      icon: "calendar",
      title: { en: "Held while procurement works", id: "Ditahan selama proses pengadaan" },
      body: {
        en: "Dates can be blocked on the fleet calendar before the contract lands. We will also tell you honestly when a hold is about to cost us another booking.",
        id: "Tanggal bisa diblokir di kalender armada sebelum kontrak turun. Kami juga akan berterus terang bila penahanan itu mulai membuat kami kehilangan pemesanan lain.",
      },
    },
    {
      icon: "shield",
      title: { en: "Compliant, and insured for it", id: "Patuh, dan diasuransikan untuk itu" },
      body: {
        en: "NIB, NPWP and passenger transport permits, with cover that names hire and reward. Copies go into your tender pack on request.",
        id: "NIB, NPWP, dan izin angkutan penumpang, dengan asuransi yang menyebut penggunaan komersial. Salinannya masuk ke berkas tender Anda bila diminta.",
      },
    },
  ],
  included: [
    {
      en: "Vehicles, drivers, fuel, tolls and parking",
      id: "Kendaraan, sopir, BBM, tol, dan parkir",
    },
    {
      en: "A named coordinator for the length of the event",
      id: "Koordinator bernama selama acara berlangsung",
    },
    {
      en: "A driver briefing pack with the manifest and the schedule",
      id: "Berkas pengarahan sopir berisi manifes dan jadwal",
    },
    {
      en: "Airport meet and greet with printed name boards",
      id: "Penjemputan bandara dengan papan nama tercetak",
    },
    {
      en: "Faktur pajak, and a consolidated monthly invoice",
      id: "Faktur pajak, dan tagihan bulanan terkonsolidasi",
    },
    {
      en: "A standby vehicle on any movement above four cars",
      id: "Kendaraan cadangan pada pergerakan di atas empat mobil",
    },
  ],
  excluded: [
    {
      en: "PPN 11%, shown as its own line on the invoice",
      id: "PPN 11%, ditampilkan sebagai baris tersendiri di faktur",
    },
    {
      en: "Hours past twelve per driver, at Rp 125.000 each",
      id: "Jam di atas dua belas per sopir, Rp 125.000 per jam",
    },
    {
      en: "Driver accommodation on overnight movements outside Badung and Denpasar",
      id: "Penginapan sopir pada pergerakan menginap di luar Badung dan Denpasar",
    },
    {
      en: "Partner vehicles beyond our own fleet, quoted at cost plus coordination",
      id: "Kendaraan mitra di luar armada kami, dihitung sebesar biaya ditambah koordinasi",
    },
  ],
  steps: [
    {
      title: { en: "Send the shape of the event", id: "Kirim gambaran acaranya" },
      body: {
        en: "Dates, headcount, arrival waves and the venues. A rough version is enough for us to start pricing.",
        id: "Tanggal, jumlah orang, gelombang kedatangan, dan lokasinya. Versi kasar sudah cukup untuk kami mulai menghitung.",
      },
    },
    {
      title: { en: "Get a quote inside a day", id: "Terima penawaran dalam sehari" },
      body: {
        en: "Vehicle mix, day rates, driver hours and the tax position, in one document you can forward to finance.",
        id: "Komposisi kendaraan, tarif harian, jam sopir, dan posisi pajak, dalam satu dokumen yang bisa Anda teruskan ke keuangan.",
      },
    },
    {
      title: { en: "Sign and hold", id: "Tanda tangan dan tahan" },
      body: {
        en: "A purchase order or a signed quote locks the units on the calendar for your dates.",
        id: "Purchase order atau penawaran bertanda tangan mengunci unit di kalender untuk tanggal Anda.",
      },
    },
    {
      title: { en: "Run it", id: "Jalankan" },
      body: {
        en: "The coordinator sends the manifest the night before and stays reachable for the whole event.",
        id: "Koordinator mengirim manifes pada malam sebelumnya dan tetap bisa dihubungi selama acara.",
      },
    },
  ],
  faqIds: ["payment", "whats-included", "cancellation"],
};

/* ========================== long-term rental ========================== */

const longTermRental: ServiceContent = {
  slug: "long-term-rental",
  eyebrow: { en: "Long-term rental", id: "Sewa jangka panjang" },
  title: {
    en: "A month or a year, at a rate that stops behaving like a daily one.",
    id: "Sebulan atau setahun, dengan tarif yang berhenti berperilaku seperti harian.",
  },
  lede: {
    en: "Monthly contracts from Rp 15.200.000, with servicing, insurance and road tax on us, and a replacement car on the same morning yours goes into the workshop.",
    id: "Kontrak bulanan mulai Rp 15.200.000, dengan servis, asuransi, dan pajak kendaraan menjadi tanggungan kami, serta mobil pengganti di pagi yang sama saat unit Anda masuk bengkel.",
  },
  meta: {
    title: {
      en: "Monthly and Long-Term Car Rental in Bali",
      id: "Sewa Mobil Bulanan dan Jangka Panjang di Bali",
    },
    description: {
      en: "Monthly car rental in Bali from Rp 15.200.000, including servicing, insurance and road tax. Contracts from one to twelve months, with or without a driver.",
      id: "Sewa mobil bulanan di Bali mulai Rp 15.200.000, termasuk servis, asuransi, dan pajak kendaraan. Kontrak satu sampai dua belas bulan, dengan atau tanpa sopir.",
    },
  },
  intro: [
    {
      en: "A monthly contract is priced well under thirty daily rates. A self-drive Innova Zenix at Rp 700.000 a day would run to Rp 21.000.000 across a month; the monthly rate is Rp 15.200.000, about a quarter less. That gap is the entire reason to sign for a month.",
      id: "Kontrak bulanan dihargai jauh di bawah tiga puluh kali tarif harian. Innova Zenix lepas kunci Rp 700.000 per hari berarti Rp 21.000.000 dalam sebulan; tarif bulanannya Rp 15.200.000, sekitar seperempat lebih murah. Selisih itulah seluruh alasan menandatangani kontrak bulanan.",
    },
    {
      en: "Servicing, insurance, road tax and the annual inspection stay with us. When a car goes in for its ten thousand kilometre service you get another one the same morning, because a long-term contract that leaves you without transport for a day has failed at the only thing it promised.",
      id: "Servis, asuransi, pajak kendaraan, dan uji berkala tetap menjadi urusan kami. Saat mobil masuk servis sepuluh ribu kilometer, Anda mendapat unit lain di pagi yang sama, karena kontrak jangka panjang yang membuat Anda tanpa kendaraan sehari saja sudah gagal pada satu-satunya hal yang dijanjikannya.",
    },
  ],
  facts: [
    {
      label: { en: "From", id: "Mulai" },
      value: { en: "Rp 15.200.000 a month", id: "Rp 15.200.000 per bulan" },
    },
    {
      label: { en: "Contract length", id: "Masa kontrak" },
      value: { en: "1 to 12 months", id: "1 sampai 12 bulan" },
    },
    {
      label: { en: "Replacement car", id: "Mobil pengganti" },
      value: { en: "Same day, during servicing", id: "Hari yang sama, saat servis" },
    },
    {
      label: { en: "Deposit", id: "Deposit" },
      value: { en: "One month, refundable", id: "Satu bulan, dapat dikembalikan" },
    },
  ],
  points: [
    {
      icon: "wrench",
      title: { en: "Servicing is ours", id: "Servis urusan kami" },
      body: {
        en: "Every scheduled service, the oil, the filters, the tyres and the annual inspection. You put fuel in it and drive it.",
        id: "Setiap servis berkala, oli, filter, ban, dan uji berkala tahunan. Anda tinggal mengisi BBM dan menjalankannya.",
      },
    },
    {
      icon: "shield",
      title: {
        en: "Insurance and road tax included",
        id: "Asuransi dan pajak kendaraan termasuk",
      },
      body: {
        en: "Comprehensive cover with commercial use named on the policy, plus the annual tax and the plate renewal. No paperwork lands on your desk.",
        id: "Asuransi all risk dengan penggunaan komersial tercantum di polis, ditambah pajak tahunan dan perpanjangan plat. Tidak ada berkas yang mendarat di meja Anda.",
      },
    },
    {
      icon: "car",
      title: { en: "Swap the car mid-contract", id: "Tukar mobil di tengah kontrak" },
      body: {
        en: "Six months into an Innova and the family grows. Move up to a Fortuner or an Alphard and the rate adjusts from the next cycle, not retroactively.",
        id: "Enam bulan memakai Innova lalu keluarga bertambah. Naik ke Fortuner atau Alphard dan tarifnya menyesuaikan mulai siklus berikutnya, bukan surut ke belakang.",
      },
    },
    {
      icon: "wallet",
      title: { en: "One invoice, one date", id: "Satu tagihan, satu tanggal" },
      body: {
        en: "The same figure on the same date each month, with a faktur pajak wherever the contract is held in a company name.",
        id: "Angka yang sama pada tanggal yang sama tiap bulan, dengan faktur pajak bila kontrak atas nama perusahaan.",
      },
    },
  ],
  included: [
    {
      en: "Scheduled servicing, oil, filters and tyres",
      id: "Servis berkala, oli, filter, dan ban",
    },
    {
      en: "Comprehensive insurance rated for commercial use",
      id: "Asuransi all risk untuk penggunaan komersial",
    },
    { en: "Annual road tax and inspection", id: "Pajak kendaraan tahunan dan uji berkala" },
    {
      en: "A same day replacement vehicle whenever yours is being serviced",
      id: "Kendaraan pengganti di hari yang sama setiap unit Anda diservis",
    },
    { en: "Roadside assistance across Bali", id: "Bantuan di jalan seluruh Bali" },
    { en: "Unlimited kilometres inside Bali", id: "Kilometer tanpa batas di dalam Bali" },
  ],
  excluded: [
    {
      en: "Fuel, on both self-drive and chauffeured contracts",
      id: "BBM, baik pada kontrak lepas kunci maupun bersopir",
    },
    {
      en: "An insurance excess of Rp 1.500.000 for each claim",
      id: "Risiko sendiri asuransi Rp 1.500.000 untuk tiap klaim",
    },
    {
      en: "Damage from off-road use, flood water or competition driving",
      id: "Kerusakan akibat penggunaan off-road, banjir, atau balapan",
    },
    { en: "Traffic fines and toll violations", id: "Denda lalu lintas dan pelanggaran tol" },
    {
      en: "A driver, which is a separate monthly line from Rp 9.500.000 for a six day week",
      id: "Sopir, yang menjadi pos bulanan terpisah mulai Rp 9.500.000 untuk enam hari kerja",
    },
  ],
  steps: [
    {
      title: { en: "Tell us the length and the car", id: "Sebutkan durasi dan mobilnya" },
      body: {
        en: "One month or twelve, with or without a driver, and roughly when you need it on the road.",
        id: "Satu bulan atau dua belas, dengan atau tanpa sopir, dan kira-kira kapan Anda membutuhkannya.",
      },
    },
    {
      title: { en: "Get a rate and a contract", id: "Terima tarif dan kontrak" },
      body: {
        en: "A single monthly figure with everything named inside it, and the agreement to read before you sign anything.",
        id: "Satu angka bulanan dengan seluruh isinya disebutkan, dan perjanjian untuk dibaca sebelum Anda menandatangani apa pun.",
      },
    },
    {
      title: { en: "Deposit and documents", id: "Deposit dan dokumen" },
      body: {
        en: "One month as a deposit, a passport or KITAS, and a company NPWP wherever the contract is corporate.",
        id: "Satu bulan sebagai deposit, paspor atau KITAS, dan NPWP perusahaan bila kontraknya korporat.",
      },
    },
    {
      title: { en: "Delivery and handover", id: "Pengantaran dan serah terima" },
      body: {
        en: "Delivered anywhere in Bali, with a condition report photographed and signed by both sides.",
        id: "Diantar ke mana pun di Bali, dengan berita acara kondisi yang difoto dan ditandatangani kedua pihak.",
      },
    },
  ],
  requirements: {
    title: { en: "What a contract needs", id: "Syarat kontrak" },
    note: {
      en: "Corporate contracts substitute the company documents for the personal ones.",
      id: "Kontrak korporat mengganti dokumen pribadi dengan dokumen perusahaan.",
    },
    items: [
      {
        en: "A passport and KITAS, or a company NIB and NPWP",
        id: "Paspor dan KITAS, atau NIB dan NPWP perusahaan",
      },
      {
        en: "One month as a deposit, refunded within fourteen days of return",
        id: "Deposit satu bulan, dikembalikan dalam empat belas hari setelah unit kembali",
      },
      {
        en: "A minimum term of one month, renewable month by month after that",
        id: "Masa minimal satu bulan, dapat diperpanjang bulanan setelahnya",
      },
      {
        en: "Thirty days of notice to end a contract early, or the deposit is retained",
        id: "Pemberitahuan tiga puluh hari untuk mengakhiri kontrak lebih awal, atau deposit ditahan",
      },
      {
        en: "Self-drive contracts need a licence and an International Driving Permit",
        id: "Kontrak lepas kunci memerlukan SIM dan International Driving Permit",
      },
      {
        en: "The vehicle stays in Bali unless we approve a crossing in writing",
        id: "Kendaraan tetap di Bali kecuali kami menyetujui penyeberangan secara tertulis",
      },
    ],
  },
  faqIds: ["deposit", "self-drive-docs", "outside-bali", "payment"],
};

/* ================================ index ================================ */

export const services: Record<ServiceSlug, ServiceContent> = {
  "car-rental": carRental,
  "airport-transfer": airportTransfer,
  "private-driver": privateDriver,
  "tour-package": tourPackage,
  "corporate-travel": corporateTravel,
  "long-term-rental": longTermRental,
};

export function getService(slug: string): ServiceContent | null {
  return services[slug as ServiceSlug] ?? null;
}
