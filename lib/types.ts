/**
 * Domain types. These mirror the Postgres schema in
 * supabase/migrations/0001_init.sql one-for-one, so the dummy
 * repository and a live Supabase client stay interchangeable.
 */

export type Locale = "en" | "id";

export type ServiceType =
  | "self_drive"
  | "with_driver"
  | "airport_transfer"
  | "tour"
  | "long_term";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "ongoing"
  | "completed"
  | "cancelled"
  | "no_show"
  | "expired";

export type UnitStatus = "active" | "maintenance" | "inactive" | "sold";

export type DurationUnit = "hourly" | "half_day" | "daily" | "weekly" | "monthly";

export type BlockReason =
  | "maintenance"
  | "owner_use"
  | "damaged"
  | "external_rental"
  | "other";

export type BookingSource =
  | "web"
  | "whatsapp"
  | "instagram"
  | "walk_in"
  | "ota"
  | "phone";

export interface VehicleCategory {
  id: string;
  slug: string;
  name_en: string;
  name_id: string;
  sort_order: number;
}

export interface VehicleImage {
  id: string;
  vehicle_id: string;
  url: string;
  alt_en: string;
  alt_id: string;
  sort_order: number;
  is_primary: boolean;
  /** Which part of the car the frame shows. Drives the gallery labels. */
  view: "exterior" | "interior" | "cargo" | "detail";
}

export interface Vehicle {
  id: string;
  category_id: string;
  brand: string;
  model: string;
  year: number;
  slug: string;
  transmission: "automatic" | "manual";
  fuel_type: "petrol" | "diesel" | "hybrid" | "electric";
  seats: number;
  luggage: number;
  features: string[];
  description_en: string;
  description_id: string;
  highlight_en: string;
  highlight_id: string;
  min_rental_days: number;
  self_drive_allowed: boolean;
  published: boolean;
  sort_order: number;
  security_deposit: number;
  /** Editorial flag surfaced on the fleet grid. */
  badge?: "signature" | "new" | "group";
}

export interface VehicleUnit {
  id: string;
  vehicle_id: string;
  plate_number: string;
  color: string;
  odometer_km: number;
  tax_due_date: string;
  service_due_date: string;
  insurance_due_date: string;
  status: UnitStatus;
  notes?: string;
}

export interface PricingRule {
  id: string;
  vehicle_id: string;
  service_type: ServiceType;
  duration_unit: DurationUnit;
  price: number;
  currency: "IDR";
  season_multiplier: number;
}

export interface Addon {
  id: string;
  name_en: string;
  name_id: string;
  note_en: string;
  note_id: string;
  price_type: "flat" | "per_day" | "per_hour";
  price: number;
  active: boolean;
  sort_order: number;
  icon: string;
}

export interface DeliveryZone {
  id: string;
  slug: string;
  name_en: string;
  name_id: string;
  fee: number;
  /** Flat airport-transfer fare from Ngurah Rai to this zone. */
  transfer_fare: number;
  eta_minutes: number;
  active: boolean;
  /**
   * Square thumbnail of the area, shown beside the name in the
   * pick-up pickers. A zone name on its own means nothing to someone
   * who has not been to Bali; the photo gives them a place to picture.
   */
  photo_url: string;
  /** The neighbourhoods this zone actually covers, named. */
  landmark_en: string;
  landmark_id: string;
}

export interface Driver {
  id: string;
  full_name: string;
  languages: string[];
  years_experience: number;
  daily_rate: number;
  active: boolean;
  photo_url: string;
  bio_en: string;
  bio_id: string;
}

export interface Customer {
  id: string;
  full_name: string;
  email: string;
  whatsapp: string;
  country: string;
  customer_type: "individual" | "corporate";
  company_name?: string;
  is_blacklisted: boolean;
  created_at: string;
}

export interface BookingAddon {
  addon_id: string;
  qty: number;
  price_at_booking: number;
}

export interface Booking {
  id: string;
  booking_code: string;
  customer_id: string;
  vehicle_unit_id: string;
  driver_id?: string;
  service_type: ServiceType;
  start_at: string;
  end_at: string;
  pickup_zone_id?: string;
  return_zone_id?: string;
  pickup_address?: string;
  return_address?: string;
  flight_number?: string;
  addons: BookingAddon[];
  subtotal: number;
  addons_total: number;
  delivery_fee: number;
  discount: number;
  total: number;
  security_deposit: number;
  status: BookingStatus;
  hold_expires_at?: string;
  source: BookingSource;
  customer_note?: string;
  internal_note?: string;
  terms_accepted_at?: string;
  created_at: string;
}

export interface AvailabilityBlock {
  id: string;
  vehicle_unit_id: string;
  start_at: string;
  end_at: string;
  reason: BlockReason;
  note?: string;
}

export interface Testimonial {
  id: string;
  author_name: string;
  country: string;
  rating: number;
  body_en: string;
  body_id: string;
  vehicle_label: string;
  approved: boolean;
  sort_order: number;
}

export interface Inquiry {
  id: string;
  inquiry_type: "corporate" | "long_term" | "tour" | "other";
  name: string;
  company?: string;
  email: string;
  whatsapp: string;
  message: string;
  status: "new" | "contacted" | "quoted" | "won" | "lost";
  created_at: string;
}

/* ---------- derived shapes returned by the availability engine ---------- */

/** One row of `search_available_units`, enriched with a computed quote. */
export interface AvailableUnit {
  unit_id: string;
  vehicle: Vehicle;
  category: VehicleCategory;
  plate_number: string;
  primary_image: string;
  daily_rate: number;
  days: number;
  subtotal: number;
  units_left: number;
}

/** A model that exists but is fully committed for the requested range. */
export interface UnavailableVehicle {
  vehicle: Vehicle;
  category: VehicleCategory;
  primary_image: string;
  daily_rate: number;
  /** Earliest ISO datetime the model frees up again, if any. */
  next_free_at: string | null;
}

export type OccupancyKind = "booking" | "block";

/** One bar on the admin calendar matrix. */
export interface OccupancySpan {
  unit_id: string;
  plate: string;
  label: string;
  start_at: string;
  end_at: string;
  kind: OccupancyKind;
  status: string;
  ref_id: string;
}
