import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/page-header";
import { JsonLd } from "@/components/site/json-ld";
import { LegalDoc, type LegalSection } from "@/components/site/legal-doc";
import { alternates, breadcrumbSchema } from "@/lib/seo";
import { href, isLocale, t, type Locale } from "@/lib/i18n";

export const revalidate = 86_400;

/** The wording only changes when the business rules do. */
const UPDATED = "2026-08-01";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  const id = locale === "id";

  return {
    title: id ? "Ketentuan Sewa" : "Terms of Rental",
    description: id
      ? "Ketentuan sewa U-Move: tanggung jawab kerusakan, cakupan asuransi, BBM, batas wilayah, pembatalan dan refund, denda keterlambatan, lembur sopir, dan larangan mengalihkan sewa."
      : "U-Move rental terms: damage liability, insurance scope, fuel, area limits, cancellation and refunds, late fees, driver overtime and the ban on subletting.",
    alternates: alternates("/terms"),
    robots: { index: true, follow: true },
  };
}

const SECTIONS: LegalSection[] = [
  {
    id: "scope",
    title: { en: "Who these terms bind", id: "Siapa yang terikat ketentuan ini" },
    body: [
      {
        en: "These terms form the rental agreement between U-Move, the operator of the vehicles listed on this website, and you, the person named on the booking. They apply to every booking made through this site, on WhatsApp, on Instagram or in person, and they take effect the moment a booking is confirmed.",
        id: "Ketentuan ini membentuk perjanjian sewa antara U-Move, operator kendaraan yang tercantum di situs ini, dan Anda, orang yang namanya tertera pada pemesanan. Ketentuan berlaku untuk setiap pemesanan lewat situs ini, WhatsApp, Instagram, atau secara langsung, dan berlaku sejak pemesanan dikonfirmasi.",
      },
      {
        en: "Where a corporate contract or a long-term rental agreement has been signed, that document takes precedence on any point where the two differ. Everything it does not cover is still governed by the terms below.",
        id: "Bila ada kontrak korporat atau perjanjian sewa jangka panjang yang ditandatangani, dokumen itu berlaku lebih dulu pada hal-hal yang berbeda. Segala hal yang tidak diaturnya tetap tunduk pada ketentuan di bawah ini.",
      },
    ],
  },
  {
    id: "eligibility",
    title: { en: "Eligibility and documents", id: "Kelayakan dan dokumen" },
    body: [
      {
        en: "Chauffeured bookings require only the name, email and WhatsApp number of the person making them. Self-drive rentals carry additional requirements, because the vehicle leaves our control.",
        id: "Pemesanan dengan sopir hanya memerlukan nama, email, dan nomor WhatsApp pemesan. Sewa lepas kunci memiliki syarat tambahan, karena kendaraan lepas dari kendali kami.",
      },
    ],
    list: [
      {
        en: "Self-drive renters must be at least 23 years old and hold at least two years of driving history.",
        id: "Penyewa lepas kunci minimal berusia 23 tahun dan memiliki pengalaman menyetir minimal dua tahun.",
      },
      {
        en: "A passport, a home country driving licence and a valid International Driving Permit must be presented at handover. Scans are taken; the physical documents are never retained by us.",
        id: "Paspor, SIM negara asal, dan International Driving Permit yang berlaku wajib ditunjukkan saat serah terima. Kami hanya memindai; dokumen fisik tidak pernah kami tahan.",
      },
      {
        en: "Only the person named on the agreement may drive the vehicle. Additional drivers must be declared and approved in writing before the rental starts.",
        id: "Hanya orang yang namanya tercantum di perjanjian yang boleh mengemudikan kendaraan. Pengemudi tambahan wajib dilaporkan dan disetujui tertulis sebelum sewa dimulai.",
      },
      {
        en: "Self-drive is available on the Toyota Innova Zenix and the Toyota Fortuner only. All other models travel with one of our drivers.",
        id: "Lepas kunci hanya tersedia untuk Toyota Innova Zenix dan Toyota Fortuner. Model lain berjalan bersama sopir kami.",
      },
      {
        en: "We may refuse or end a rental where documents are missing, expired or do not match the person present, and where a driver appears to be under the influence of alcohol or drugs.",
        id: "Kami dapat menolak atau menghentikan sewa bila dokumen tidak ada, kedaluwarsa, atau tidak sesuai dengan orang yang hadir, serta bila pengemudi tampak berada di bawah pengaruh alkohol atau obat-obatan.",
      },
    ],
  },
  {
    id: "booking",
    title: { en: "Booking, hold and confirmation", id: "Pemesanan, penahanan, dan konfirmasi" },
    body: [
      {
        en: "Submitting the booking form places a hold on one specific vehicle, identified by its number plate, for sixty minutes. The hold is not a confirmed rental. It expires automatically if it is not confirmed inside that window, and the vehicle returns to sale.",
        id: "Mengirim formulir pemesanan menahan satu kendaraan tertentu, yang diidentifikasi dari plat nomornya, selama enam puluh menit. Penahanan bukan sewa terkonfirmasi. Penahanan otomatis berakhir bila tidak dikonfirmasi dalam jangka waktu itu, dan kendaraan kembali dijual.",
      },
      {
        en: "A booking becomes confirmed when the booking deposit is received and we have sent a confirmation carrying the booking code. Until that point no vehicle is committed to you, whatever the site displayed while you were filling the form in.",
        id: "Pemesanan menjadi terkonfirmasi saat uang muka diterima dan kami mengirim konfirmasi berisi kode pemesanan. Sebelum itu tidak ada kendaraan yang terikat pada Anda, apa pun yang ditampilkan situs saat Anda mengisi formulir.",
      },
      {
        en: "The vehicle assigned to you is a specific unit, not a category. If that unit becomes unusable before your rental starts, we will tell you and supply an equivalent or better vehicle at no extra charge, or refund you in full if you would rather not accept it.",
        id: "Kendaraan yang ditugaskan kepada Anda adalah unit tertentu, bukan kategori. Bila unit itu tidak dapat digunakan sebelum sewa dimulai, kami memberi tahu Anda dan menyediakan kendaraan setara atau lebih baik tanpa biaya tambahan, atau mengembalikan pembayaran penuh bila Anda memilih tidak menerimanya.",
      },
    ],
  },
  {
    id: "payment",
    title: { en: "Rates, payment and tax", id: "Tarif, pembayaran, dan pajak" },
    body: [
      {
        en: "Rates are published on this website in Indonesian rupiah and are the rates that apply. A booking deposit of 30% of the total confirms the reservation; the balance is due at handover. Corporate accounts are invoiced on agreed terms instead.",
        id: "Tarif dipublikasikan di situs ini dalam rupiah dan itulah tarif yang berlaku. Uang muka sebesar 30% dari total mengonfirmasi pemesanan; sisanya jatuh tempo saat serah terima. Akun korporat ditagih dengan termin yang disepakati.",
      },
      {
        en: "Accepted methods are bank transfer, QRIS and cash. Card payment is not yet available. Rates shown exclude PPN unless stated; where a tax invoice is issued, PPN 11% is added and shown as its own line.",
        id: "Metode yang diterima adalah transfer bank, QRIS, dan tunai. Pembayaran kartu belum tersedia. Tarif yang ditampilkan belum termasuk PPN kecuali dinyatakan lain; bila faktur pajak diterbitkan, PPN 11% ditambahkan dan ditampilkan sebagai baris tersendiri.",
      },
      {
        en: "Delivery fees are set per zone and are added to the quote automatically once the zone is chosen. Add-ons are charged at the rate shown next to each one at the time of booking.",
        id: "Biaya antar ditetapkan per zona dan otomatis ditambahkan ke penawaran begitu zona dipilih. Add-on dikenakan sesuai tarif yang tertera di sebelahnya pada saat pemesanan.",
      },
    ],
  },
  {
    id: "deposit",
    title: { en: "Security deposit", id: "Deposit jaminan" },
    body: [
      {
        en: "A refundable security deposit applies to self-drive rentals only. Chauffeured bookings carry no security deposit, because the vehicle stays with our driver throughout.",
        id: "Deposit jaminan yang dapat dikembalikan hanya berlaku untuk sewa lepas kunci. Pemesanan dengan sopir tidak dikenakan deposit jaminan, karena kendaraan selalu bersama sopir kami.",
      },
      {
        en: "The deposit is returned in full within three working days of the vehicle being returned in the condition it left in, with no outstanding fines, damage or fuel shortfall. Where a deduction is made, we send photographs and a written breakdown of what was deducted and why.",
        id: "Deposit dikembalikan penuh dalam tiga hari kerja setelah kendaraan kembali dalam kondisi seperti saat keluar, tanpa denda, kerusakan, atau kekurangan BBM. Bila ada pemotongan, kami mengirim foto dan rincian tertulis mengenai apa yang dipotong dan alasannya.",
      },
    ],
    rows: [
      {
        term: { en: "Toyota Innova Zenix", id: "Toyota Innova Zenix" },
        detail: { en: "Rp 2.000.000", id: "Rp 2.000.000" },
      },
      {
        term: { en: "Toyota Fortuner", id: "Toyota Fortuner" },
        detail: { en: "Rp 3.000.000", id: "Rp 3.000.000" },
      },
      {
        term: {
          en: "Alphard, Hiace and Denza D9",
          id: "Alphard, Hiace, dan Denza D9",
        },
        detail: {
          en: "Chauffeured only, no security deposit",
          id: "Hanya dengan sopir, tanpa deposit jaminan",
        },
      },
    ],
  },
  {
    id: "handover",
    title: { en: "Delivery, collection and handover", id: "Pengantaran, penjemputan, dan serah terima" },
    body: [
      {
        en: "Handover takes about ten minutes. Both sides walk around the vehicle, photographs are taken of every panel, the fuel level and the odometer are recorded, and both sides sign the condition report. That report is the reference for any damage claim afterwards, so please do not skip it.",
        id: "Serah terima memakan waktu sekitar sepuluh menit. Kedua pihak berkeliling memeriksa kendaraan, setiap panel difoto, tingkat BBM dan odometer dicatat, lalu kedua pihak menandatangani berita acara kondisi. Berita acara itu menjadi acuan untuk klaim kerusakan setelahnya, jadi mohon jangan dilewati.",
      },
      {
        en: "Rental time runs from the pick-up hour agreed at booking, not from midnight. If you are not at the agreed location within sixty minutes of that time and have not told us, the vehicle may be released and the first day charged.",
        id: "Waktu sewa dihitung dari jam pengambilan yang disepakati saat pemesanan, bukan dari tengah malam. Bila Anda tidak berada di lokasi yang disepakati dalam enam puluh menit setelah waktu itu dan tidak memberi kabar, kendaraan dapat dilepas dan hari pertama tetap ditagih.",
      },
    ],
  },
  {
    id: "fuel",
    title: { en: "Fuel", id: "Bahan bakar" },
    body: [
      {
        en: "On chauffeured rentals, fuel is included in the rate and you are never asked to pay for it, including on full-day tours and airport transfers.",
        id: "Pada sewa dengan sopir, BBM sudah termasuk dalam tarif dan Anda tidak pernah diminta membayarnya, termasuk pada tur sehari penuh dan antar-jemput bandara.",
      },
      {
        en: "On self-drive rentals the vehicle is handed over with a full tank and must be returned with a full tank. A shortfall is charged at the pump price for the fuel used plus a Rp 100.000 refuelling fee, deducted from the security deposit.",
        id: "Pada sewa lepas kunci, kendaraan diserahkan dengan tangki penuh dan wajib dikembalikan dengan tangki penuh. Kekurangan dikenakan harga pom untuk BBM yang terpakai ditambah biaya pengisian Rp 100.000, dipotong dari deposit jaminan.",
      },
      {
        en: "The Denza D9 is fully electric. On chauffeured hire, charging is arranged and paid for by us and never becomes your responsibility.",
        id: "Denza D9 sepenuhnya bertenaga listrik. Pada sewa dengan sopir, pengisian daya kami atur dan kami bayar, dan tidak pernah menjadi tanggung jawab Anda.",
      },
    ],
  },
  {
    id: "hours",
    title: { en: "Driver hours and overtime", id: "Jam kerja sopir dan lembur" },
    body: [
      {
        en: "A standard chauffeured day is twelve hours, counted from the agreed pick-up time. This limit exists for safety: a driver at hour fifteen is a worse driver, and no saving is worth that.",
        id: "Hari standar dengan sopir adalah dua belas jam, dihitung dari waktu penjemputan yang disepakati. Batas ini ada demi keselamatan: sopir di jam kelima belas adalah sopir yang lebih buruk, dan tidak ada penghematan yang sepadan dengan itu.",
      },
      {
        en: "Overtime is Rp 125.000 for each hour started beyond twelve, agreed with the driver before the extra hours begin rather than presented at the end of the night. Overtime is settled in cash on the day or added to a corporate invoice.",
        id: "Lembur dikenakan Rp 125.000 untuk tiap jam yang dimulai setelah jam kedua belas, disepakati dengan sopir sebelum jam tambahan dimulai, bukan disodorkan di akhir malam. Lembur diselesaikan tunai pada hari itu atau ditambahkan ke faktur korporat.",
      },
      {
        en: "On overnight trips outside Badung and Denpasar, the driver's accommodation is charged at Rp 300.000 per night. His meals are always included in the rate and are never billed to you.",
        id: "Pada perjalanan menginap di luar Badung dan Denpasar, akomodasi sopir dikenakan Rp 300.000 per malam. Makan sopir selalu termasuk dalam tarif dan tidak pernah ditagihkan kepada Anda.",
      },
    ],
  },
  {
    id: "area",
    title: { en: "Where the vehicle may go", id: "Wilayah penggunaan kendaraan" },
    body: [
      {
        en: "Kilometres are unlimited anywhere within the island of Bali, on both chauffeured and self-drive rentals. There is nothing to count and no distance charge.",
        id: "Kilometer tidak dibatasi di mana pun dalam wilayah Pulau Bali, baik pada sewa dengan sopir maupun lepas kunci. Tidak ada yang perlu dihitung dan tidak ada biaya jarak.",
      },
    ],
    list: [
      {
        en: "Self-drive vehicles may not leave Bali under any arrangement. This includes ferry crossings to Java, Lombok, Nusa Penida and Nusa Lembongan.",
        id: "Kendaraan lepas kunci tidak boleh keluar dari Bali dalam kondisi apa pun. Termasuk penyeberangan feri ke Jawa, Lombok, Nusa Penida, dan Nusa Lembongan.",
      },
      {
        en: "Chauffeured vehicles may cross to Java or Lombok with our written approval, requested at least three days in advance. A surcharge applies covering the ferry, the driver's accommodation and the additional insurance.",
        id: "Kendaraan dengan sopir dapat menyeberang ke Jawa atau Lombok dengan persetujuan tertulis kami, diajukan minimal tiga hari sebelumnya. Berlaku biaya tambahan yang mencakup feri, akomodasi sopir, dan asuransi tambahan.",
      },
      {
        en: "Unsealed roads, beach sand, river crossings and any track a road car is not built for are excluded on every vehicle, including the Fortuner.",
        id: "Jalan tanah, pasir pantai, penyeberangan sungai, dan jalur apa pun yang bukan untuk mobil jalan raya dikecualikan pada semua kendaraan, termasuk Fortuner.",
      },
      {
        en: "Taking a vehicle outside the permitted area voids the insurance for the whole of that trip, and the full replacement cost then sits with the renter.",
        id: "Membawa kendaraan ke luar wilayah yang diizinkan membatalkan asuransi untuk seluruh perjalanan itu, dan seluruh biaya penggantian menjadi tanggungan penyewa.",
      },
    ],
  },
  {
    id: "use",
    title: { en: "How the vehicle may be used", id: "Cara penggunaan kendaraan" },
    body: [
      {
        en: "The vehicle is rented for the personal transport of you and your party. It may not be put to any commercial or hazardous use, and it may not be handed on to anybody else.",
        id: "Kendaraan disewakan untuk transportasi pribadi Anda dan rombongan Anda. Kendaraan tidak boleh dipakai untuk kegiatan komersial atau berbahaya, dan tidak boleh diserahkan kepada pihak lain.",
      },
    ],
    list: [
      {
        en: "Subletting, re-renting, lending or transferring the vehicle to any third party is prohibited without exception. Doing so ends the rental immediately, forfeits the deposit and voids all insurance cover.",
        id: "Mengalihkan sewa, menyewakan ulang, meminjamkan, atau mengalihkan kendaraan kepada pihak ketiga dilarang tanpa pengecualian. Pelanggaran mengakhiri sewa seketika, menghanguskan deposit, dan membatalkan seluruh perlindungan asuransi.",
      },
      {
        en: "The vehicle may not be used to carry passengers for payment, to tow, to transport goods for hire, in any race, rally or test, or for driving instruction.",
        id: "Kendaraan tidak boleh dipakai mengangkut penumpang berbayar, menderek, mengangkut barang untuk disewakan, mengikuti balapan, reli, atau uji coba, maupun untuk kursus mengemudi.",
      },
      {
        en: "It may not be used to carry anything illegal, and it may not be driven by anyone under the influence of alcohol or drugs.",
        id: "Kendaraan tidak boleh dipakai mengangkut barang ilegal, dan tidak boleh dikemudikan oleh siapa pun yang berada di bawah pengaruh alkohol atau obat-obatan.",
      },
      {
        en: "Smoking and vaping are not permitted in any vehicle. A deep clean is charged at Rp 500.000 where either has taken place.",
        id: "Merokok dan vaping tidak diizinkan di semua kendaraan. Pembersihan menyeluruh dikenakan Rp 500.000 bila terjadi.",
      },
      {
        en: "Pets travel only where agreed in advance and in a carrier. Sand, seawater and surfboards are fine, but tell us so the right vehicle is sent.",
        id: "Hewan peliharaan hanya boleh ikut bila disepakati sebelumnya dan berada dalam kandang. Pasir, air laut, dan papan selancar tidak masalah, tetapi beri tahu kami agar kendaraan yang tepat dikirim.",
      },
      {
        en: "Traffic fines, toll violations and parking penalties incurred during the rental are the renter's responsibility, along with a Rp 150.000 administration fee where we have to process one on your behalf.",
        id: "Denda lalu lintas, pelanggaran tol, dan denda parkir selama masa sewa menjadi tanggung jawab penyewa, ditambah biaya administrasi Rp 150.000 bila kami harus mengurusnya atas nama Anda.",
      },
    ],
  },
  {
    id: "damage",
    title: { en: "Damage, loss and your liability", id: "Kerusakan, kehilangan, dan tanggung jawab Anda" },
    body: [
      {
        en: "On chauffeured rentals you carry no liability for damage to the vehicle, other than for damage caused deliberately or by a passenger's serious misuse. The driver is responsible for the vehicle and we are responsible for the driver.",
        id: "Pada sewa dengan sopir, Anda tidak menanggung kerusakan kendaraan, kecuali kerusakan yang disengaja atau akibat penyalahgunaan berat oleh penumpang. Sopir bertanggung jawab atas kendaraan dan kami bertanggung jawab atas sopir.",
      },
      {
        en: "On self-drive rentals, and where a claim is covered by insurance, your liability is capped at the insurance excess of Rp 1.500.000 per incident. Everything above that is met by the policy.",
        id: "Pada sewa lepas kunci, dan bila klaim ditanggung asuransi, tanggung jawab Anda dibatasi pada risiko sendiri sebesar Rp 1.500.000 per kejadian. Selebihnya ditanggung polis.",
      },
      {
        en: "Where a claim is not covered by the policy, for example because of the exclusions in the next section, the renter is liable for the full cost of repair, and for a loss of use charge equal to the daily rate for each day the vehicle cannot be rented, capped at fourteen days.",
        id: "Bila klaim tidak ditanggung polis, misalnya karena pengecualian pada bagian berikutnya, penyewa bertanggung jawab atas seluruh biaya perbaikan, dan atas biaya kehilangan pemakaian sebesar tarif harian untuk tiap hari kendaraan tidak dapat disewakan, maksimal empat belas hari.",
      },
      {
        en: "Lost keys are charged at cost, currently between Rp 1.500.000 and Rp 4.500.000 depending on the model. Interior damage, upholstery burns and missing accessories are charged at replacement cost with photographs supplied.",
        id: "Kunci yang hilang dikenakan biaya sebesar harga sebenarnya, saat ini antara Rp 1.500.000 dan Rp 4.500.000 tergantung model. Kerusakan interior, jok yang terbakar, dan aksesori yang hilang dikenakan biaya penggantian disertai foto.",
      },
    ],
  },
  {
    id: "insurance",
    title: { en: "Insurance and what it does not cover", id: "Asuransi dan yang tidak ditanggungnya" },
    body: [
      {
        en: "Every vehicle carries comprehensive insurance written for commercial hire, including third party liability and passenger cover. A standard private motor policy excludes rental use, and ours is not one of those.",
        id: "Setiap kendaraan memiliki asuransi all risk untuk penyewaan komersial, termasuk tanggung jawab pihak ketiga dan perlindungan penumpang. Polis kendaraan pribadi standar mengecualikan penggunaan sewa, dan polis kami bukan jenis itu.",
      },
      {
        en: "The policy does not respond in the following situations, and in each of them the renter carries the full cost.",
        id: "Polis tidak berlaku pada situasi berikut, dan pada masing-masing situasi penyewa menanggung seluruh biaya.",
      },
    ],
    list: [
      {
        en: "The driver was not named on the agreement, or did not hold a valid licence and International Driving Permit at the time.",
        id: "Pengemudi tidak tercantum dalam perjanjian, atau tidak memiliki SIM dan International Driving Permit yang berlaku saat itu.",
      },
      {
        en: "The driver was under the influence of alcohol or drugs, or left the scene of an accident.",
        id: "Pengemudi berada di bawah pengaruh alkohol atau obat-obatan, atau meninggalkan lokasi kecelakaan.",
      },
      {
        en: "The vehicle was outside the permitted area, or was being used for any of the prohibited purposes above.",
        id: "Kendaraan berada di luar wilayah yang diizinkan, atau dipakai untuk salah satu tujuan terlarang di atas.",
      },
      {
        en: "Damage from flood water, sea water, sand, deliberate acts, or driving on ground the vehicle was not built for.",
        id: "Kerusakan akibat banjir, air laut, pasir, tindakan yang disengaja, atau berkendara di medan yang bukan peruntukan kendaraan.",
      },
      {
        en: "Tyres, wheels, glass and undercarriage damage where there is no accompanying body damage, which are charged at cost.",
        id: "Kerusakan ban, pelek, kaca, dan kolong kendaraan tanpa disertai kerusakan bodi, yang dikenakan biaya sebenarnya.",
      },
    ],
  },
  {
    id: "late",
    title: { en: "Late return", id: "Keterlambatan pengembalian" },
    body: [
      {
        en: "A grace period of sixty minutes applies to every return. Beyond that, late return is charged at Rp 125.000 for each hour started. After four hours the full daily rate for that model is charged instead.",
        id: "Masa tenggang enam puluh menit berlaku untuk setiap pengembalian. Setelahnya, keterlambatan dikenakan Rp 125.000 untuk tiap jam yang dimulai. Setelah empat jam, yang dikenakan adalah tarif harian penuh model tersebut.",
      },
      {
        en: "If the vehicle is already booked to somebody else on the following day, you also carry any cost of moving that customer to another vehicle. Tell us as soon as you know you will be late and we will usually be able to avoid this entirely.",
        id: "Bila kendaraan sudah dipesan orang lain untuk hari berikutnya, Anda juga menanggung biaya memindahkan pelanggan tersebut ke kendaraan lain. Beri tahu kami segera setelah Anda tahu akan terlambat dan biasanya hal ini bisa dihindari sepenuhnya.",
      },
      {
        en: "A vehicle that is more than twenty-four hours overdue with no contact is reported to the police as unlawfully retained, and the full replacement value becomes payable.",
        id: "Kendaraan yang terlambat lebih dari dua puluh empat jam tanpa kabar dilaporkan ke kepolisian sebagai penguasaan tanpa hak, dan seluruh nilai penggantian menjadi wajib dibayar.",
      },
    ],
  },
  {
    id: "cancellation",
    title: { en: "Cancellation, changes and refunds", id: "Pembatalan, perubahan, dan pengembalian dana" },
    body: [
      {
        en: "Cancel more than 48 hours before the agreed pick-up time and you pay nothing. Everything already paid is returned in full within seven working days, to the account it came from.",
        id: "Batalkan lebih dari 48 jam sebelum waktu pengambilan yang disepakati dan Anda tidak membayar apa pun. Semua yang sudah dibayarkan dikembalikan penuh dalam tujuh hari kerja, ke rekening asalnya.",
      },
    ],
    list: [
      {
        en: "More than 48 hours before pick-up: cancelled at no cost, refunded in full.",
        id: "Lebih dari 48 jam sebelum pengambilan: dibatalkan tanpa biaya, dikembalikan penuh.",
      },
      {
        en: "Inside 48 hours: the 30% booking deposit is retained and the balance refunded.",
        id: "Dalam 48 jam: uang muka 30% ditahan dan sisanya dikembalikan.",
      },
      {
        en: "No-show without contact: the first rental day is charged and the remainder refunded.",
        id: "Tidak hadir tanpa kabar: hari sewa pertama ditagih dan sisanya dikembalikan.",
      },
      {
        en: "Ending a rental early: unused whole days are refunded at the daily rate, less any discount that applied to the longer booking.",
        id: "Mengakhiri sewa lebih awal: hari penuh yang tidak terpakai dikembalikan sesuai tarif harian, dikurangi diskon yang berlaku untuk pemesanan yang lebih panjang.",
      },
      {
        en: "Date changes are free whenever the same unit is open on the new dates. Where it is not, we will offer an equivalent vehicle or a full refund.",
        id: "Perubahan tanggal gratis selama unit yang sama kosong di tanggal baru. Bila tidak, kami menawarkan kendaraan setara atau pengembalian penuh.",
      },
      {
        en: "If we cancel for any reason, you receive a full refund and, where we caused you a cost, reasonable compensation for it.",
        id: "Bila kami yang membatalkan dengan alasan apa pun, Anda menerima pengembalian penuh dan, bila kami menimbulkan biaya bagi Anda, kompensasi yang wajar untuk itu.",
      },
    ],
  },
  {
    id: "incidents",
    title: { en: "Breakdown and accident", id: "Mogok dan kecelakaan" },
    body: [
      {
        en: "Call the number on your booking confirmation first, at any hour. Roadside assistance covers the whole island and a replacement vehicle is dispatched where the fault is mechanical and not caused by misuse.",
        id: "Hubungi nomor pada konfirmasi pemesanan Anda lebih dulu, kapan pun. Bantuan di jalan mencakup seluruh pulau dan kendaraan pengganti dikirim bila kerusakannya mekanis dan bukan akibat penyalahgunaan.",
      },
      {
        en: "After an accident, do not move the vehicle unless it is unsafe to leave it, do not admit liability, photograph everything including the other vehicle and its plate, obtain a police report, and call us before arranging any repair. An insurance claim without a police report is usually refused.",
        id: "Setelah kecelakaan, jangan memindahkan kendaraan kecuali berbahaya bila dibiarkan, jangan mengakui tanggung jawab, foto semuanya termasuk kendaraan lain dan platnya, buat laporan polisi, dan hubungi kami sebelum mengatur perbaikan apa pun. Klaim asuransi tanpa laporan polisi biasanya ditolak.",
      },
      {
        en: "No repair, replacement part or bodywork may be arranged by the renter. Any cost incurred without our written agreement is not reimbursed.",
        id: "Penyewa tidak boleh mengatur perbaikan, penggantian suku cadang, atau pengerjaan bodi. Biaya apa pun yang timbul tanpa persetujuan tertulis kami tidak diganti.",
      },
    ],
  },
  {
    id: "general",
    title: { en: "Data, liability and governing law", id: "Data, tanggung jawab, dan hukum yang berlaku" },
    body: [
      {
        en: "Personal data collected for a rental is handled under our privacy policy, in line with Undang-Undang No. 27 of 2022 on Personal Data Protection. Consent to these terms and to that policy is recorded with a timestamp at the moment you confirm a booking.",
        id: "Data pribadi yang dikumpulkan untuk sewa dikelola sesuai kebijakan privasi kami, selaras dengan Undang-Undang No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Persetujuan atas ketentuan ini dan kebijakan tersebut dicatat beserta waktunya pada saat Anda mengonfirmasi pemesanan.",
      },
      {
        en: "We are not liable for indirect losses such as missed flights, missed events or lost bookings arising from traffic, weather, road closures, ceremonies or any other circumstance outside our control. Our liability in any event is limited to the amount you paid for the rental concerned.",
        id: "Kami tidak bertanggung jawab atas kerugian tidak langsung seperti pesawat yang tertinggal, acara yang terlewat, atau pemesanan yang batal akibat lalu lintas, cuaca, penutupan jalan, upacara, atau keadaan lain di luar kendali kami. Tanggung jawab kami dalam keadaan apa pun terbatas pada jumlah yang Anda bayarkan untuk sewa tersebut.",
      },
      {
        en: "Nyepi and other days on which movement is restricted by law are treated as force majeure. Rentals spanning those days are paused and extended rather than charged or cancelled.",
        id: "Nyepi dan hari lain yang pergerakannya dibatasi oleh hukum diperlakukan sebagai keadaan kahar. Sewa yang melintasi hari-hari tersebut dihentikan sementara dan diperpanjang, bukan ditagih atau dibatalkan.",
      },
      {
        en: "These terms are governed by Indonesian law. Any dispute is dealt with first by direct discussion, and failing that in the courts of Denpasar, Bali. The Indonesian text prevails if the two language versions ever differ.",
        id: "Ketentuan ini tunduk pada hukum Indonesia. Setiap perselisihan diselesaikan terlebih dahulu melalui musyawarah, dan bila tidak tercapai, di Pengadilan Negeri Denpasar, Bali. Teks bahasa Indonesia yang berlaku bila kedua versi bahasa berbeda.",
      },
      {
        en: "We may update these terms. The version that applies to your rental is the one published on the date your booking was confirmed, and a copy is sent with your confirmation. Questions go to hello@umove.id or the WhatsApp number on the contact page.",
        id: "Kami dapat memperbarui ketentuan ini. Versi yang berlaku untuk sewa Anda adalah versi yang dipublikasikan pada tanggal pemesanan Anda dikonfirmasi, dan salinannya dikirim bersama konfirmasi. Pertanyaan dapat dikirim ke hello@umove.id atau nomor WhatsApp di halaman kontak.",
      },
    ],
  },
];

export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const lang = locale as Locale;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: `/${locale}` },
          { name: "Terms of rental", path: `/${locale}/terms` },
        ])}
      />

      <PageHeader
        crumbs={[
          { label: t(lang, { en: "Home", id: "Beranda" }), path: href(lang, "/") },
          { label: t(lang, { en: "Terms of rental", id: "Ketentuan sewa" }) },
        ]}
        eyebrow={t(lang, { en: "Legal", id: "Legal" })}
        title={t(lang, {
          en: "Terms of rental, written to be read.",
          id: "Ketentuan sewa, ditulis untuk dibaca.",
        })}
        lede={t(lang, {
          en: "Sixteen sections covering what the rate includes, who pays for what when something goes wrong, and the rules that decide it. Every number in here also appears on the page where it costs you something.",
          id: "Enam belas bagian yang mencakup apa yang termasuk dalam tarif, siapa membayar apa saat ada yang salah, dan aturan yang menentukannya. Setiap angka di sini juga muncul di halaman tempat angka itu membebani Anda.",
        })}
      />

      <LegalDoc locale={lang} sections={SECTIONS} updated={UPDATED} />
    </>
  );
}
