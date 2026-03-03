export type UserRole = 'traveler' | 'guide' | 'admin' | 'superadmin'

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  bio: string | null
  languages: string[] | null
  interests: string[] | null
  travel_style: string | null
  home_country: string | null
  is_verified: boolean
  is_suspended: boolean
  created_at: string
  updated_at: string
}

export interface Destination {
  id: string
  name: string
  country: string
  region: string | null
  description: string | null
  image_url: string | null
  risk_level: 'LOW' | 'MODERATE' | 'HIGH'
  risk_explanation: string | null
  safety_tips: string[] | null
  latitude: number | null
  longitude: number | null
  is_active: boolean
  created_at: string
}

export interface GuideProfile {
  id: string
  specializations: string[] | null
  experience_years: number
  rating: number
  total_reviews: number
  price_per_day: number | null
  availability_status: 'available' | 'busy' | 'offline'
  approved_at: string | null
  profiles?: Profile
}

export interface Booking {
  id: string
  traveler_id: string
  guide_id: string | null
  destination_id: string
  start_date: string
  end_date: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'refunded'
  total_amount: number
  notes: string | null
  created_at: string
  destinations?: Destination
  guide_profiles?: GuideProfile & { profiles: Profile }
}

export interface TravelGroup {
  id: string
  name: string
  destination_id: string | null
  created_by: string
  start_date: string | null
  end_date: string | null
  max_members: number
  budget_per_person: number | null
  interests: string[] | null
  status: 'open' | 'closed' | 'completed'
  created_at: string
  destinations?: Destination
  group_members?: { id: string; user_id: string; role: string }[]
}

export interface Notification {
  id: string
  user_id: string
  type: string
  title: string
  body: string | null
  is_read: boolean
  data: Record<string, unknown> | null
  created_at: string
}

export interface Review {
  id: string
  booking_id: string
  reviewer_id: string
  reviewee_id: string
  rating: number
  comment: string | null
  created_at: string
  profiles?: Profile
}
