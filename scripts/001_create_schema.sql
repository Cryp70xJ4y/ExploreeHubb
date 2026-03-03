-- Explore Hub: Full Schema Migration
-- ============================================================

-- USERS / PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  role text not null default 'traveler' check (role in ('traveler','guide','admin','superadmin')),
  bio text,
  languages text[],
  interests text[],
  travel_style text,
  home_country text,
  is_verified boolean not null default false,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.profiles enable row level security;
create policy "profiles_select_all" on public.profiles for select using (true);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- Trigger: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'traveler')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- DESTINATIONS
create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null,
  region text,
  description text,
  image_url text,
  risk_level text default 'LOW' check (risk_level in ('LOW','MODERATE','HIGH')),
  risk_explanation text,
  safety_tips text[],
  emergency_contacts jsonb,
  latitude numeric,
  longitude numeric,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.destinations enable row level security;
create policy "destinations_select_all" on public.destinations for select using (true);
create policy "destinations_admin_all" on public.destinations for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','superadmin'))
);

-- GUIDE PROFILES
create table if not exists public.guide_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  specializations text[],
  experience_years int default 0,
  rating numeric(3,2) default 0,
  total_reviews int default 0,
  price_per_day numeric(10,2),
  availability_status text default 'available' check (availability_status in ('available','busy','offline')),
  approved_at timestamptz,
  approved_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.guide_profiles enable row level security;
create policy "guide_profiles_select_all" on public.guide_profiles for select using (true);
create policy "guide_profiles_update_own" on public.guide_profiles for update using (auth.uid() = id);
create policy "guide_profiles_insert_own" on public.guide_profiles for insert with check (auth.uid() = id);

-- GUIDE DOCUMENTS
create table if not exists public.guide_documents (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references public.guide_profiles(id) on delete cascade,
  doc_type text not null,
  doc_url text not null,
  verified boolean default false,
  uploaded_at timestamptz not null default now()
);

alter table public.guide_documents enable row level security;
create policy "guide_docs_own" on public.guide_documents for all using (auth.uid() = guide_id);
create policy "guide_docs_admin" on public.guide_documents for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','superadmin'))
);

-- GUIDE AVAILABILITY
create table if not exists public.guide_availability (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references public.guide_profiles(id) on delete cascade,
  available_from date not null,
  available_to date not null,
  destination_id uuid references public.destinations(id),
  created_at timestamptz not null default now()
);

alter table public.guide_availability enable row level security;
create policy "guide_avail_select" on public.guide_availability for select using (true);
create policy "guide_avail_own" on public.guide_availability for all using (auth.uid() = guide_id);

-- BOOKINGS
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  traveler_id uuid not null references public.profiles(id),
  guide_id uuid references public.guide_profiles(id),
  destination_id uuid not null references public.destinations(id),
  start_date date not null,
  end_date date not null,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed','refunded')),
  total_amount numeric(12,2) not null default 0,
  group_id uuid,
  notes text,
  cancelled_at timestamptz,
  cancelled_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.bookings enable row level security;
create policy "bookings_own" on public.bookings for all using (
  auth.uid() = traveler_id or auth.uid() = guide_id
);
create policy "bookings_admin" on public.bookings for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','superadmin'))
);

-- TRAVEL GROUPS
create table if not exists public.travel_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  destination_id uuid references public.destinations(id),
  created_by uuid not null references public.profiles(id),
  start_date date,
  end_date date,
  max_members int default 10,
  budget_per_person numeric(12,2),
  interests text[],
  status text default 'open' check (status in ('open','closed','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.travel_groups enable row level security;
create policy "groups_select" on public.travel_groups for select using (true);
create policy "groups_insert" on public.travel_groups for insert with check (auth.uid() = created_by);
create policy "groups_update_own" on public.travel_groups for update using (auth.uid() = created_by);

-- GROUP MEMBERS
create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.travel_groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text default 'member' check (role in ('leader','member')),
  joined_at timestamptz not null default now(),
  unique(group_id, user_id)
);

alter table public.group_members enable row level security;
create policy "group_members_select" on public.group_members for select using (true);
create policy "group_members_own" on public.group_members for all using (auth.uid() = user_id);

-- FRIEND REQUESTS
create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  status text default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  unique(sender_id, receiver_id)
);

alter table public.friend_requests enable row level security;
create policy "fr_select_own" on public.friend_requests for select using (
  auth.uid() = sender_id or auth.uid() = receiver_id
);
create policy "fr_insert_own" on public.friend_requests for insert with check (auth.uid() = sender_id);
create policy "fr_update_receiver" on public.friend_requests for update using (auth.uid() = receiver_id);

-- CHAT ROOMS
create table if not exists public.chat_rooms (
  id uuid primary key default gen_random_uuid(),
  name text,
  type text not null default 'private' check (type in ('private','group','guide_traveler')),
  group_id uuid references public.travel_groups(id),
  created_at timestamptz not null default now()
);

alter table public.chat_rooms enable row level security;
create policy "rooms_select" on public.chat_rooms for select using (
  exists (select 1 from public.chat_room_members where room_id = id and user_id = auth.uid())
);

-- CHAT ROOM MEMBERS
create table if not exists public.chat_room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique(room_id, user_id)
);

alter table public.chat_room_members enable row level security;
create policy "room_members_own" on public.chat_room_members for all using (auth.uid() = user_id);

-- MESSAGES
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  content text not null,
  is_deleted boolean default false,
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;
create policy "messages_select_member" on public.messages for select using (
  exists (select 1 from public.chat_room_members where room_id = messages.room_id and user_id = auth.uid())
);
create policy "messages_insert_member" on public.messages for insert with check (
  auth.uid() = sender_id and
  exists (select 1 from public.chat_room_members where room_id = messages.room_id and user_id = auth.uid())
);

-- PAYMENTS
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  user_id uuid not null references public.profiles(id),
  amount numeric(12,2) not null,
  currency text default 'USD',
  status text default 'pending' check (status in ('pending','success','failed','refunded')),
  gateway text,
  gateway_ref text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.payments enable row level security;
create policy "payments_own" on public.payments for all using (auth.uid() = user_id);
create policy "payments_admin" on public.payments for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','superadmin'))
);

-- REFUNDS
create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id),
  user_id uuid not null references public.profiles(id),
  amount numeric(12,2) not null,
  reason text,
  status text default 'pending' check (status in ('pending','approved','rejected','processed')),
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.refunds enable row level security;
create policy "refunds_own" on public.refunds for all using (auth.uid() = user_id);
create policy "refunds_admin" on public.refunds for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','superadmin'))
);

-- REVIEWS
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  reviewer_id uuid not null references public.profiles(id),
  reviewee_id uuid not null references public.profiles(id),
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;
create policy "reviews_select" on public.reviews for select using (true);
create policy "reviews_insert_own" on public.reviews for insert with check (auth.uid() = reviewer_id);

-- NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  is_read boolean default false,
  data jsonb,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;
create policy "notifs_own" on public.notifications for all using (auth.uid() = user_id);

-- AI CHAT HISTORY
create table if not exists public.ai_chat_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.ai_chat_history enable row level security;
create policy "ai_history_own" on public.ai_chat_history for all using (auth.uid() = user_id);

-- RISK REPORTS
create table if not exists public.risk_reports (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations(id),
  reporter_id uuid references public.profiles(id),
  risk_type text not null,
  description text,
  severity text default 'LOW' check (severity in ('LOW','MODERATE','HIGH')),
  verified boolean default false,
  created_at timestamptz not null default now()
);

alter table public.risk_reports enable row level security;
create policy "risk_reports_select" on public.risk_reports for select using (true);
create policy "risk_reports_insert" on public.risk_reports for insert with check (auth.uid() = reporter_id);

-- ADMIN LOGS
create table if not exists public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.profiles(id),
  action text not null,
  target_type text,
  target_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_logs enable row level security;
create policy "admin_logs_admin" on public.admin_logs for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','superadmin'))
);

-- FRAUD REPORTS
create table if not exists public.fraud_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  reported_user_id uuid not null references public.profiles(id),
  reason text not null,
  status text default 'open' check (status in ('open','reviewed','dismissed')),
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

alter table public.fraud_reports enable row level security;
create policy "fraud_reports_insert" on public.fraud_reports for insert with check (auth.uid() = reporter_id);
create policy "fraud_reports_admin" on public.fraud_reports for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','superadmin'))
);

-- SEED: Sample Destinations
insert into public.destinations (name, country, region, description, image_url, risk_level, latitude, longitude)
values
  ('Bali', 'Indonesia', 'Southeast Asia', 'Tropical paradise with temples, beaches, and rice terraces.', 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', 'LOW', -8.3405, 115.0920),
  ('Paris', 'France', 'Europe', 'City of light, fashion, cuisine, and iconic landmarks.', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800', 'LOW', 48.8566, 2.3522),
  ('Kyoto', 'Japan', 'East Asia', 'Ancient capital with stunning temples, geishas, and zen gardens.', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800', 'LOW', 35.0116, 135.7681),
  ('Machu Picchu', 'Peru', 'South America', 'Inca citadel set high in the Andes Mountains.', 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800', 'MODERATE', -13.1631, -72.5450),
  ('Santorini', 'Greece', 'Mediterranean', 'Iconic white-washed buildings and breathtaking sunsets.', 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800', 'LOW', 36.3932, 25.4615),
  ('Safari Kenya', 'Kenya', 'Africa', 'World-class wildlife safaris in the Maasai Mara reserve.', 'https://images.unsplash.com/photo-1523805009345-7448845a9e53?w=800', 'MODERATE', -1.2921, 36.8219)
on conflict do nothing;
