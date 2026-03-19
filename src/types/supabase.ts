// AUTO-GENERATED from Supabase — 2026-03-19 | Project: tkaoaxftjubpbqzsgjmg
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]
export type Database = {
  public: {
    Tables: {
      tenants: { Row: { id: string; org_id: string; name: string; slug: string; subscription_tier: "free"|"starter"|"pro"|"enterprise"; stripe_customer_id: string|null; stripe_subscription_id: string|null; whatsapp_number: string|null; is_active: boolean; created_at: string; updated_at: string }; Insert: Omit<Database["public"]["Tables"]["tenants"]["Row"],"id"|"created_at"|"updated_at"> & { id?:string; created_at?:string; updated_at?:string }; Update: Partial<Database["public"]["Tables"]["tenants"]["Row"]> }
      providers: { Row: { id:string; tenant_id:string; user_id:string; full_name:string; display_name:string; bio:string|null; category:Database["public"]["Enums"]["service_category"]; hourly_rate_cents:number; is_available:boolean; is_verified:boolean; suburb:string; city:string; whatsapp_number:string|null; rating_avg:number; total_reviews:number; avatar_url:string|null; deleted_at:string|null; created_at:string; updated_at:string }; Insert: Partial<Database["public"]["Tables"]["providers"]["Row"]> & { tenant_id:string; user_id:string; full_name:string; display_name:string; category:Database["public"]["Enums"]["service_category"]; hourly_rate_cents:number; suburb:string }; Update: Partial<Database["public"]["Tables"]["providers"]["Row"]> }
      clients: { Row: { id:string; tenant_id:string; user_id:string; full_name:string; phone:string|null; suburb:string|null; deleted_at:string|null; created_at:string; updated_at:string }; Insert: Partial<Database["public"]["Tables"]["clients"]["Row"]> & { tenant_id:string; user_id:string; full_name:string }; Update: Partial<Database["public"]["Tables"]["clients"]["Row"]> }
      bookings: { Row: { id:string; device_booking_id:string; tenant_id:string; provider_id:string; client_id:string; service_category:Database["public"]["Enums"]["service_category"]; description:string; scheduled_at:string; duration_minutes:number; amount_cents:number; platform_fee_cents:number; total_cents:number; status:Database["public"]["Enums"]["booking_status"]; stripe_payment_intent_id:string|null; notes:string|null; created_at:string; updated_at:string }; Insert: Omit<Database["public"]["Tables"]["bookings"]["Row"],"id"|"created_at"|"updated_at"> & { id?:string; created_at?:string; updated_at?:string }; Update: Partial<Database["public"]["Tables"]["bookings"]["Row"]> }
      reviews: { Row: { id:string; booking_id:string; tenant_id:string; provider_id:string; client_id:string; rating:number; comment:string|null; is_visible:boolean; created_at:string }; Insert: Partial<Database["public"]["Tables"]["reviews"]["Row"]> & { booking_id:string; tenant_id:string; provider_id:string; client_id:string; rating:number }; Update: Partial<Database["public"]["Tables"]["reviews"]["Row"]> }
      audit_log: { Row: { id:string; tenant_id:string|null; user_id:string|null; action:string; table_name:string; record_id:string|null; metadata:Json|null; created_at:string }; Insert: Omit<Database["public"]["Tables"]["audit_log"]["Row"],"id"|"created_at"> & { id?:string; created_at?:string }; Update: Partial<Database["public"]["Tables"]["audit_log"]["Row"]> }
      subscription_events: { Row: { id:string; tenant_id:string|null; stripe_customer_id:string; stripe_subscription_id:string|null; event_type:string; tier:Database["public"]["Enums"]["subscription_tier"]|null; price_id:string|null; amount_cents:number|null; currency:string|null; stripe_event_id:string|null; created_at:string }; Insert: Omit<Database["public"]["Tables"]["subscription_events"]["Row"],"id"|"created_at"> & { id?:string; created_at?:string }; Update: Partial<Database["public"]["Tables"]["subscription_events"]["Row"]> }
    }
    Enums: {
      service_category: "plumbing"|"electrical"|"cleaning"|"tutoring"|"gardening"|"handyman"|"food"|"pet_care"|"other"
      booking_status: "pending"|"confirmed"|"in_progress"|"completed"|"cancelled"|"disputed"
      subscription_tier: "free"|"starter"|"pro"|"enterprise"
    }
  }
}
export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"]
export type Enums<T extends keyof Database["public"]["Enums"]> = Database["public"]["Enums"][T]
export type TenantRow = Tables<"tenants">
export type ProviderRow = Tables<"providers">
export type ClientRow = Tables<"clients">
export type BookingRow = Tables<"bookings">
export type ReviewRow = Tables<"reviews">
export type SubscriptionEventRow = Tables<"subscription_events">
export type SubscriptionTier = Enums<"subscription_tier">
export type ServiceCategory = Enums<"service_category">
export type BookingStatus = Enums<"booking_status">
