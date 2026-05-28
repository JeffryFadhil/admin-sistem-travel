export type Role = "customer" | "pegawai";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  role: Role;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  phone: string | null;
  address: string | null;
  date_of_birth: string | null;
  total_bookings: number;
  created_at: string;
}

export interface Pegawai {
  id: string;
  employee_code: string | null;
  department: string | null;
  position: string | null;
  phone: string | null;
  joined_at: string | null;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string | null;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  city: string | null;
  description: string | null;
  price_per_night: number;
  rating: number;
  review_count: number;
  cover_image_url: string | null;
  beds: number;
  baths: number;
  has_pool: boolean;
  has_wifi: boolean;
  is_featured: boolean;
  category_id: number | null;
  created_at: string;
  categories?: Category;
}

export interface DestinationImage {
  id: number;
  destination_id: string;
  image_url: string;
  sort_order: number;
}

export interface Booking {
  id: string;
  user_id: string;
  destination_id: string;
  check_in: string;
  check_out: string;
  guests: number;
  total_price: number;
  status: BookingStatus;
  notes: string | null;
  created_at: string;
  profiles?: Profile;
  destinations?: Destination;
}

export interface Review {
  id: string;
  user_id: string;
  destination_id: string;
  booking_id: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
  profiles?: Profile;
  destinations?: Destination;
}

export interface DashboardStats {
  totalDestinations: number;
  totalBookings: number;
  totalRevenue: number;
  totalUsers: number;
  pendingBookings: number;
  avgRating: number;
}
