import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/page-header";
import { JsonLd } from "@/components/site/json-ld";
import { LegalDoc, type LegalSection } from "@/components/site/legal-doc";
import { alternates, breadcrumbSchema } from "@/lib/seo";
import { href, isLocale, t, type Locale } from "@/lib/i18n";

export const revalidate = 86_400;

const UPDATED = "2026-08-01";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  const id = locale === "id";

  return {
    title: id ? "Kebijakan Privasi" : "Privacy Policy",
    description: id
      ? "Bagaimana U-Move mengumpulkan, memakai, menyimpan, dan menghapus data pribadi, sesuai UU No. 27 Tahun 2022 dan GDPR bagi pengunjung dari Uni Eropa."
      : "How U-Move collects, uses, stores and deletes personal data, under Indonesia's Law 27 of 2022 and, for visitors from the EU, the GDPR.",
    alternates: alternates("/privacy"),
    robots: { index: true, follow: true },
  };
}

const SECTIONS: LegalSection[] = [
  {
    id: "controller",
    title: { en: "Who we are", id: "Siapa kami" },
    body: [
      {
        en: "U-Move is a vehicle rental and passenger transport operator based in Kuta, Badung, Bali. When you book a car, request a quote or message us, U-Move is the data controller for the personal data involved, which means we decide what is collected and why, and we are answerable for it.",
        id: "U-Move adalah operator persewaan kendaraan dan angkutan penumpang yang berkedudukan di Kuta, Badung, Bali. Saat Anda memesan mobil, meminta penawaran, atau menghubungi kami, U-Move adalah pengendali data pribadi yang bersangkutan, artinya kami yang menentukan apa yang dikumpulkan dan untuk apa, dan kami yang bertanggung jawab atasnya.",
      },
      {
        en: "This policy is written under Undang-Undang No. 27 of 2022 on Personal Data Protection. Because most of our guests arrive from abroad, it also addresses the General Data Protection Regulation for anyone whose data is protected by it, and both language versions of this page carry the same commitments.",
        id: "Kebijakan ini disusun berdasarkan Undang-Undang No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Karena sebagian besar tamu kami datang dari luar negeri, kebijakan ini juga memuat ketentuan General Data Protection Regulation bagi siapa pun yang datanya dilindungi peraturan tersebut, dan kedua versi bahasa halaman ini memuat komitmen yang sama.",
      },
      {
        en: "Written questions about anything here go to hello@umove.id, which is monitored by the person responsible for data at U-Move.",
        id: "Pertanyaan tertulis mengenai hal apa pun di sini dapat dikirim ke hello@umove.id, yang dipantau oleh penanggung jawab data di U-Move.",
      },
    ],
  },
  {
    id: "collected",
    title: { en: "What we collect", id: "Data yang kami kumpulkan" },
    body: [
      {
        en: "We collect the least we can get away with, and we ask for the sensitive parts as late as possible. Nothing on this website requires an account, and the booking form never asks for a passport before it will show you a price.",
        id: "Kami mengumpulkan sesedikit mungkin, dan meminta bagian yang sensitif selambat mungkin. Tidak ada bagian dari situs ini yang mengharuskan akun, dan formulir pemesanan tidak pernah meminta paspor sebelum menampilkan harga.",
      },
    ],
    rows: [
      {
        term: { en: "Contact details", id: "Data kontak" },
        detail: {
          en: "Name, email address, WhatsApp number and country of residence, given when you book or send an enquiry.",
          id: "Nama, alamat email, nomor WhatsApp, dan negara tempat tinggal, yang Anda berikan saat memesan atau mengirim pertanyaan.",
        },
      },
      {
        term: { en: "Booking details", id: "Data pemesanan" },
        detail: {
          en: "Dates, vehicle, pick-up and return locations, flight number where you give one, add-ons, price and any note you wrote for us.",
          id: "Tanggal, kendaraan, lokasi pengambilan dan pengembalian, nomor penerbangan bila Anda memberikannya, add-on, harga, dan catatan yang Anda tulis untuk kami.",
        },
      },
      {
        term: { en: "Identity documents", id: "Dokumen identitas" },
        detail: {
          en: "Scans of a passport, a driving licence and an International Driving Permit. Collected only for self-drive and long-term rentals, only after a booking is confirmed, and never for chauffeured trips.",
          id: "Pindaian paspor, SIM, dan International Driving Permit. Hanya dikumpulkan untuk sewa lepas kunci dan jangka panjang, hanya setelah pemesanan dikonfirmasi, dan tidak pernah untuk perjalanan dengan sopir.",
        },
      },
      {
        term: { en: "Payment records", id: "Catatan pembayaran" },
        detail: {
          en: "The amount, the date and the reference of a transfer or QRIS payment. We never see or store card numbers.",
          id: "Jumlah, tanggal, dan nomor referensi transfer atau pembayaran QRIS. Kami tidak pernah melihat atau menyimpan nomor kartu.",
        },
      },
      {
        term: { en: "Correspondence", id: "Korespondensi" },
        detail: {
          en: "WhatsApp, email and Instagram messages between us, kept so that what was agreed can be checked later.",
          id: "Pesan WhatsApp, email, dan Instagram antara kita, disimpan agar kesepakatan dapat diperiksa kembali.",
        },
      },
      {
        term: { en: "Technical data", id: "Data teknis" },
        detail: {
          en: "Aggregate page views, approximate region and device type. We do not build a profile of you and we do not sell any of it.",
          id: "Jumlah tampilan halaman secara agregat, perkiraan wilayah, dan jenis perangkat. Kami tidak menyusun profil tentang Anda dan tidak menjual data apa pun.",
        },
      },
    ],
  },
  {
    id: "purpose",
    title: { en: "Why we collect it", id: "Alasan kami mengumpulkannya" },
    body: [
      {
        en: "Every item above exists for a stated purpose, and each purpose has a legal basis behind it. If a purpose ends, the data supporting it is deleted rather than retained in case it becomes useful.",
        id: "Setiap butir di atas ada untuk tujuan yang dinyatakan, dan tiap tujuan memiliki dasar hukum di belakangnya. Bila tujuannya berakhir, data pendukungnya dihapus, bukan disimpan kalau-kalau berguna.",
      },
    ],
    rows: [
      {
        term: { en: "Performing the rental", id: "Melaksanakan sewa" },
        detail: {
          en: "Confirming a booking, assigning a vehicle and a driver, reaching you on the day, and issuing an invoice. Basis: performance of the contract you entered into.",
          id: "Mengonfirmasi pemesanan, menugaskan kendaraan dan sopir, menghubungi Anda di hari H, dan menerbitkan faktur. Dasar: pelaksanaan perjanjian yang Anda buat.",
        },
      },
      {
        term: { en: "Meeting legal duties", id: "Memenuhi kewajiban hukum" },
        detail: {
          en: "Verifying a licence before releasing a self-drive vehicle, keeping tax records, and responding to a lawful request from the authorities. Basis: legal obligation.",
          id: "Memverifikasi SIM sebelum melepas kendaraan lepas kunci, menyimpan catatan pajak, dan menanggapi permintaan sah dari otoritas. Dasar: kewajiban hukum.",
        },
      },
      {
        term: { en: "Protecting the fleet", id: "Melindungi armada" },
        detail: {
          en: "Checking documents against a booking, handling an insurance claim, and recovering a vehicle that has not come back. Basis: our legitimate interest in property we own.",
          id: "Mencocokkan dokumen dengan pemesanan, menangani klaim asuransi, dan menarik kembali kendaraan yang tidak dikembalikan. Dasar: kepentingan sah kami atas properti milik kami.",
        },
      },
      {
        term: { en: "Answering enquiries", id: "Menjawab pertanyaan" },
        detail: {
          en: "Replying to the quote form, WhatsApp and email. Basis: your request, and steps taken before entering a contract.",
          id: "Membalas formulir penawaran, WhatsApp, dan email. Dasar: permintaan Anda, dan langkah sebelum perjanjian dibuat.",
        },
      },
      {
        term: { en: "Marketing", id: "Pemasaran" },
        detail: {
          en: "We do not send marketing email and we do not add booking customers to any list. If that ever changes it will be opt-in, and only with your explicit consent.",
          id: "Kami tidak mengirim email pemasaran dan tidak memasukkan pelanggan ke daftar mana pun. Bila hal itu berubah, sifatnya opt-in, dan hanya dengan persetujuan eksplisit Anda.",
        },
      },
    ],
  },
  {
    id: "retention",
    title: { en: "How long we keep it", id: "Berapa lama kami menyimpannya" },
    body: [
      {
        en: "Retention periods are enforced by a scheduled job rather than by somebody remembering. Once a period expires the record is deleted or irreversibly anonymised, and a deleted identity scan cannot be recovered by us afterwards.",
        id: "Masa penyimpanan dijalankan oleh tugas terjadwal, bukan mengandalkan ingatan seseorang. Begitu masanya habis, catatan dihapus atau dianonimkan secara permanen, dan pindaian identitas yang sudah dihapus tidak dapat kami pulihkan.",
      },
    ],
    rows: [
      {
        term: { en: "Identity document scans", id: "Pindaian dokumen identitas" },
        detail: {
          en: "Ninety days after the rental ends, then permanently deleted.",
          id: "Sembilan puluh hari setelah sewa berakhir, lalu dihapus permanen.",
        },
      },
      {
        term: { en: "Booking and invoice records", id: "Catatan pemesanan dan faktur" },
        detail: {
          en: "Five years, which is the retention Indonesian tax law requires.",
          id: "Lima tahun, sesuai masa penyimpanan yang diwajibkan hukum pajak Indonesia.",
        },
      },
      {
        term: { en: "Quote enquiries", id: "Permintaan penawaran" },
        detail: {
          en: "Twenty-four months from the last contact, unless a booking follows.",
          id: "Dua puluh empat bulan sejak kontak terakhir, kecuali diikuti pemesanan.",
        },
      },
      {
        term: { en: "Messages", id: "Pesan" },
        detail: {
          en: "Twelve months from the end of the conversation.",
          id: "Dua belas bulan sejak percakapan berakhir.",
        },
      },
      {
        term: { en: "Website analytics", id: "Analitik situs" },
        detail: {
          en: "Fourteen months, held in aggregate with no identifier attached.",
          id: "Empat belas bulan, disimpan secara agregat tanpa pengenal apa pun.",
        },
      },
    ],
  },
  {
    id: "sharing",
    title: { en: "Who else sees it", id: "Siapa lagi yang melihatnya" },
    body: [
      {
        en: "We do not sell personal data, we do not trade it, and we do not pass it to advertising networks. It is shared only where a service cannot be delivered without doing so, and then only the part that is needed.",
        id: "Kami tidak menjual data pribadi, tidak memperdagangkannya, dan tidak menyerahkannya ke jaringan periklanan. Data hanya dibagikan bila layanan tidak dapat diberikan tanpa itu, dan hanya bagian yang diperlukan.",
      },
    ],
    list: [
      {
        en: "The assigned driver receives your name, your pick-up point and your phone number, and nothing else.",
        id: "Sopir yang ditugaskan menerima nama Anda, titik penjemputan, dan nomor telepon Anda, tidak lebih.",
      },
      {
        en: "Our insurer receives the details of a specific incident when a claim is made, and only then.",
        id: "Perusahaan asuransi kami menerima rincian kejadian tertentu saat klaim diajukan, dan hanya pada saat itu.",
      },
      {
        en: "Our hosting and database providers process data on our instructions under a written processing agreement.",
        id: "Penyedia hosting dan basis data kami memproses data atas instruksi kami berdasarkan perjanjian pemrosesan tertulis.",
      },
      {
        en: "Meta, as the operator of WhatsApp and Instagram, processes any conversation you choose to have with us there under its own terms.",
        id: "Meta, sebagai pengelola WhatsApp dan Instagram, memproses percakapan yang Anda pilih lakukan di sana berdasarkan ketentuannya sendiri.",
      },
      {
        en: "Police, tax authorities and courts receive data where a lawful request requires it, and we tell you when we are permitted to.",
        id: "Kepolisian, otoritas pajak, dan pengadilan menerima data bila permintaan yang sah mewajibkannya, dan kami memberi tahu Anda sejauh diperbolehkan.",
      },
    ],
  },
  {
    id: "security",
    title: { en: "Where it is kept and how it is protected", id: "Tempat penyimpanan dan perlindungannya" },
    body: [
      {
        en: "Booking data sits in a managed Postgres database with row level security, so a request that is not authenticated as an administrator cannot read customer records, bookings or vehicle unit details even if it reaches the database directly.",
        id: "Data pemesanan berada di basis data Postgres terkelola dengan row level security, sehingga permintaan yang tidak terautentikasi sebagai administrator tidak dapat membaca catatan pelanggan, pemesanan, atau rincian unit kendaraan meski mencapai basis data secara langsung.",
      },
      {
        en: "Identity scans are held in a private storage bucket that is never publicly addressable and is reachable only through short-lived signed links issued to an authenticated administrator. They are not stored in anybody's phone gallery, in a WhatsApp chat archive or in an email inbox.",
        id: "Pindaian identitas disimpan di bucket penyimpanan privat yang tidak pernah dapat diakses publik dan hanya dapat dijangkau melalui tautan bertanda tangan berumur pendek yang diberikan kepada administrator terautentikasi. Pindaian tidak disimpan di galeri ponsel siapa pun, arsip obrolan WhatsApp, atau kotak masuk email.",
      },
      {
        en: "Access is limited to the U-Move staff who need it to do their work, and every administrative action is logged. If a breach ever affects your data we will notify you and the authority within seventy-two hours of becoming aware of it.",
        id: "Akses dibatasi hanya untuk staf U-Move yang membutuhkannya untuk bekerja, dan setiap tindakan administratif dicatat. Bila terjadi kebocoran yang memengaruhi data Anda, kami memberi tahu Anda dan otoritas dalam tujuh puluh dua jam sejak kami mengetahuinya.",
      },
    ],
  },
  {
    id: "transfers",
    title: { en: "Data leaving Indonesia", id: "Data yang keluar dari Indonesia" },
    body: [
      {
        en: "Our infrastructure is hosted in Singapore, which means data about a rental in Bali is processed outside Indonesia. Transfers are covered by contractual safeguards with each provider that hold them to a standard equivalent to the protection this policy describes.",
        id: "Infrastruktur kami di-hosting di Singapura, artinya data mengenai sewa di Bali diproses di luar Indonesia. Transfer dilindungi jaminan kontraktual dengan tiap penyedia yang mengikat mereka pada standar setara dengan perlindungan yang diuraikan kebijakan ini.",
      },
      {
        en: "For guests protected by the GDPR, transfers out of the European Economic Area rely on standard contractual clauses. A copy of the relevant clauses is available on request.",
        id: "Bagi tamu yang dilindungi GDPR, transfer keluar dari Kawasan Ekonomi Eropa bersandar pada standard contractual clauses. Salinan klausul terkait tersedia bila diminta.",
      },
    ],
  },
  {
    id: "rights",
    title: { en: "Your rights", id: "Hak Anda" },
    body: [
      {
        en: "Under Indonesian law and, where it applies, the GDPR, you hold the following rights over your own data. Exercising any of them is free, and we will never make a rental conditional on you not exercising one.",
        id: "Berdasarkan hukum Indonesia dan, bila berlaku, GDPR, Anda memiliki hak berikut atas data Anda sendiri. Menggunakan hak-hak ini tidak dipungut biaya, dan kami tidak akan pernah menjadikan sewa bersyarat pada Anda tidak menggunakannya.",
      },
    ],
    list: [
      {
        en: "Ask what we hold about you and receive a copy of it.",
        id: "Menanyakan data apa yang kami simpan tentang Anda dan menerima salinannya.",
      },
      {
        en: "Have anything inaccurate corrected, and anything incomplete completed.",
        id: "Meminta perbaikan atas data yang tidak akurat, dan pelengkapan atas data yang tidak lengkap.",
      },
      {
        en: "Have your data deleted, except records we are legally required to keep, such as tax invoices.",
        id: "Meminta penghapusan data Anda, kecuali catatan yang wajib kami simpan secara hukum, seperti faktur pajak.",
      },
      {
        en: "Ask us to stop or restrict a particular use, and object to processing based on legitimate interest.",
        id: "Meminta kami menghentikan atau membatasi penggunaan tertentu, dan mengajukan keberatan atas pemrosesan yang berdasar kepentingan sah.",
      },
      {
        en: "Receive your data in a portable, machine-readable form.",
        id: "Menerima data Anda dalam bentuk yang portabel dan terbaca mesin.",
      },
      {
        en: "Withdraw a consent you gave, at any time, without affecting anything done before you withdrew it.",
        id: "Menarik persetujuan yang pernah Anda berikan, kapan saja, tanpa memengaruhi hal yang sudah dilakukan sebelum penarikan.",
      },
      {
        en: "Complain to the supervisory authority in Indonesia, or to your own data protection authority if you are in the EEA or the UK.",
        id: "Mengajukan pengaduan kepada otoritas pengawas di Indonesia, atau kepada otoritas pelindungan data di negara Anda bila Anda berada di EEA atau Inggris.",
      },
    ],
  },
  {
    id: "requests",
    title: { en: "How to make a request", id: "Cara mengajukan permintaan" },
    body: [
      {
        en: "Email hello@umove.id with the words data request in the subject line, from the address you used to book. We reply within thirty days and usually inside a week. We may ask one question to confirm you are who you say you are, and we will not ask for more identification than that.",
        id: "Kirim email ke hello@umove.id dengan kata data request pada subjek, dari alamat yang Anda pakai saat memesan. Kami membalas dalam tiga puluh hari dan biasanya kurang dari sepekan. Kami mungkin mengajukan satu pertanyaan untuk memastikan Anda adalah orang yang dimaksud, dan kami tidak akan meminta identifikasi lebih dari itu.",
      },
      {
        en: "A deletion request is carried out in full, other than records that tax or transport law obliges us to retain. Where a record has to stay, we tell you which one, why, and the date it will be deleted.",
        id: "Permintaan penghapusan dijalankan sepenuhnya, kecuali catatan yang wajib kami simpan menurut hukum pajak atau hukum angkutan. Bila ada catatan yang harus tetap disimpan, kami memberi tahu Anda catatan mana, alasannya, dan tanggal penghapusannya.",
      },
    ],
  },
  {
    id: "cookies",
    title: { en: "Cookies and analytics", id: "Cookie dan analitik" },
    body: [
      {
        en: "This site sets no advertising cookies and runs no third party tracking pixels. The only browser storage used is what the site needs to work: your language choice and the search parameters you last entered, both stored locally on your own device.",
        id: "Situs ini tidak memasang cookie iklan dan tidak menjalankan piksel pelacak pihak ketiga. Satu-satunya penyimpanan peramban yang dipakai adalah yang dibutuhkan situs agar berfungsi: pilihan bahasa Anda dan parameter pencarian terakhir, keduanya disimpan lokal di perangkat Anda sendiri.",
      },
      {
        en: "Traffic measurement is aggregate and carries no identifier that can be traced back to an individual, which is why this site does not need to interrupt you with a consent banner.",
        id: "Pengukuran trafik bersifat agregat dan tidak membawa pengenal yang dapat ditelusuri ke individu, itulah sebabnya situs ini tidak perlu mengganggu Anda dengan spanduk persetujuan.",
      },
    ],
  },
  {
    id: "children",
    title: { en: "Children", id: "Anak-anak" },
    body: [
      {
        en: "Our services are not directed at children and we do not knowingly collect data from anyone under eighteen. Where a booking mentions the ages of children, for example so that the right child seats are fitted, that detail is used for the trip and then deleted with the booking note.",
        id: "Layanan kami tidak ditujukan kepada anak-anak dan kami tidak dengan sengaja mengumpulkan data dari siapa pun di bawah delapan belas tahun. Bila pemesanan menyebutkan usia anak, misalnya agar kursi anak yang tepat dipasang, rincian itu dipakai untuk perjalanan tersebut lalu dihapus bersama catatan pemesanan.",
      },
    ],
  },
  {
    id: "changes",
    title: { en: "Changes to this policy", id: "Perubahan kebijakan ini" },
    body: [
      {
        en: "When this policy changes we update the date at the top of this page. A change that materially affects how your data is used is also sent to the email address on your most recent booking, rather than left here for you to find.",
        id: "Bila kebijakan ini berubah, kami memperbarui tanggal di bagian atas halaman ini. Perubahan yang secara material memengaruhi penggunaan data Anda juga kami kirim ke alamat email pada pemesanan terakhir Anda, bukan sekadar dibiarkan di sini untuk Anda temukan.",
      },
      {
        en: "The Indonesian text prevails if the two language versions ever differ. Questions, corrections and complaints all go to hello@umove.id.",
        id: "Teks bahasa Indonesia yang berlaku bila kedua versi bahasa berbeda. Pertanyaan, koreksi, dan keluhan seluruhnya dapat dikirim ke hello@umove.id.",
      },
    ],
  },
];

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const lang = locale as Locale;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: `/${locale}` },
          { name: "Privacy policy", path: `/${locale}/privacy` },
        ])}
      />

      <PageHeader
        crumbs={[
          { label: t(lang, { en: "Home", id: "Beranda" }), path: href(lang, "/") },
          { label: t(lang, { en: "Privacy policy", id: "Kebijakan privasi" }) },
        ]}
        eyebrow={t(lang, { en: "Legal", id: "Legal" })}
        title={t(lang, {
          en: "What we collect, why, and when it gets deleted.",
          id: "Apa yang kami kumpulkan, untuk apa, dan kapan dihapus.",
        })}
        lede={t(lang, {
          en: "Renting a car means handing over a passport scan, so this page states plainly where that file goes, who can open it, and the date it stops existing. Written under Law 27 of 2022, and under the GDPR for guests it covers.",
          id: "Menyewa mobil berarti menyerahkan pindaian paspor, jadi halaman ini menyatakan terus terang ke mana berkas itu pergi, siapa yang bisa membukanya, dan tanggal berkas itu berhenti ada. Disusun berdasarkan UU No. 27 Tahun 2022, dan GDPR bagi tamu yang dilindunginya.",
        })}
      />

      <LegalDoc locale={lang} sections={SECTIONS} updated={UPDATED} />
    </>
  );
}
