import type { Locale } from "@/lib/i18n";

/**
 * Indonesian names for the features stored on a vehicle.
 *
 * The column holds one English list. A feature that is not translated
 * yet falls back to the stored text, so a new car never loses a line.
 */
const FEATURES_ID: Record<string, string> = {
  "Captain seats row two": "Captain seat di baris kedua",
  "Electric sliding doors": "Pintu geser elektrik",
  "Panoramic roof": "Atap panorama",
  "Rear entertainment screen": "Layar hiburan belakang",
  "Silent electric drivetrain": "Penggerak listrik yang senyap",
  "Refrigerated centre console": "Konsol tengah berpendingin",
  "USB-C at every row": "USB-C di setiap baris",
  "Adaptive air suspension": "Suspensi udara adaptif",
  "Executive captain seats": "Captain seat eksekutif",
  "Ottoman leg rest": "Sandaran kaki ottoman",
  "Dual power doors": "Dua pintu geser elektrik",
  "Twin sunroof": "Sunroof ganda",
  "JBL sound system": "Sistem audio JBL",
  "Rear climate control": "Pengatur AC belakang",
  "Ambient cabin lighting": "Lampu kabin ambient",
  "Fourteen reclining seats": "Empat belas kursi rebah",
  "High roof, stand-up cabin": "Atap tinggi, bisa berdiri di kabin",
  "Dual air conditioning": "AC ganda",
  "Dedicated luggage bay": "Ruang bagasi tersendiri",
  "PA microphone": "Mikrofon pengumuman",
  "Wide side step": "Pijakan samping lebar",
  "High ground clearance": "Jarak ke tanah tinggi",
  "Four-wheel drive": "Penggerak empat roda",
  "Seven seats": "Tujuh kursi",
  "Roof rails": "Rel atap",
  "360 camera": "Kamera 360",
  "Hill descent control": "Kontrol turunan",
  "Hybrid drivetrain": "Penggerak hibrida",
  "Wireless charging": "Pengisian daya nirkabel",
  "Rear air vents": "AC baris belakang",
  "Reverse camera": "Kamera mundur",
};

export function featureName(feature: string, locale: Locale) {
  return locale === "id" ? (FEATURES_ID[feature] ?? feature) : feature;
}
