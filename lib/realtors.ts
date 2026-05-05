export interface ListingAgentSource {
  id: number | string
  address?: string | null
  city?: string | null
  neighborhood?: string | null
  price?: number | string | null
  status?: string | null
  property_type?: string | null
  image_url?: string | null
}

export interface RealtorProfile {
  key: string
  name: string
  title: string
  email: string
  phone: string
  specialty: string
  bio: string
  accentFrom: string
  accentTo: string
}

const SAFIYYA_KHAN: RealtorProfile = {
  key: "safiyya-khan",
  name: "Safiyya Khan",
  title: "Premier Real Estate Realtor",
  email: "safiyya@premierrealestate.com",
  phone: "(555) 123-4567",
  specialty: "Property tours, pricing guidance, neighborhood fit, and clear next steps for buyers.",
  bio: "Safiyya Khan is the single point of contact for customer conversations across the site, from property-specific questions to general home-search guidance.",
  accentFrom: "#fde68a",
  accentTo: "#fbcfe8",
}

export function getPrimaryRealtorProfile() {
  return SAFIYYA_KHAN
}

export function getRealtorProfileByKey() {
  return SAFIYYA_KHAN
}

export function getRealtorForListing(listing: ListingAgentSource) {
  void listing
  return SAFIYYA_KHAN
}
