export interface User {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: string | null;
  image: string | null;
  hashedPassword: string | null;
  createdAt: string;
  updatedAt: string;
  favoriteIds: string[];
  bio?: string | null;
  phone?: string | null;
}

export const SUPPORTED_PROPERTY_TYPES = [
  "Apartment",
  "House",
  "Villa",
  "Cabin",
  "Condo",
  "Studio",
  "Bungalow",
  "Guesthouse",
] as const;

export const SUPPORTED_AMENITIES = [
  "Wi-Fi",
  "Swimming Pool",
  "Parking",
  "Kitchen",
  "Air Conditioning",
  "Workspace",
  "TV",
  "Washer",
] as const;

export interface Listing {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  imageGallery?: string[];
  images?: string[];
  listingType?: "Homes" | "Experiences" | "Services";
  createdAt: string;
  category: string;
  propertyType?: string | null;
  roomCount: number;
  bathroomCount: number;
  guestCount: number;
  locationValue: string;
  city?: string | null;
  amenities?: string[];
  rating?: number | null;
  userId: string;
  price: number;
}

export interface Reservation {
  id: string;
  userId: string;
  listingId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status?: string;
  paymentMethod?: string | null;
  createdAt: string;
  listing?: Listing;
}

export type safeListing = Omit<Listing, "createdAt"> & {
  createdAt: string;
};

export type SafeReservation = Omit<
  Reservation,
  "createdAt" | "startDate" | "endDate" | "listing"
> & {
  createdAt: string;
  startDate: string;
  endDate: string;
  listing: safeListing;
  guest?: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  } | null;
};

export type SafeUser = Omit<
  User,
  "createdAt" | "updatedAt" | "emailVerified"
> & {
  createdAt: string;
  updatedAt: string;
  emailVerified: string | null;
};

export interface SafeReview {
  id: string;
  userId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

export interface SafeMessage {
  id: string;
  senderId: string;
  receiverId: string;
  listingId: string | null;
  content: string;
  createdAt: string;
  sender?: { id: string; name: string | null; email?: string | null; image: string | null };
  receiver?: { id: string; name: string | null; email?: string | null; image: string | null };
  listing?: {
    id: string;
    title: string;
    imageSrc: string;
    price: number;
    city?: string | null;
    locationValue?: string;
    userId?: string;
  } | null;
}

export interface SafeWishlist {
  id: string;
  userId: string;
  name: string;
  listingIds: string[];
  createdAt: string;
}

export interface StayMatchRequest {
  destination?: string;
  minBudget?: number;
  maxBudget?: number;
  guestCount?: number;
  propertyType?: string;
  category?: string;
  amenities?: string[];
}

export interface StayMatchResult extends Omit<safeListing, "userId"> {
  matchScore: number;
  explanation: string;
  explanationSource: "ai" | "rule-based";
}

export const ASSISTANT_NAMES = ["Saishh", "Kushagra", "Mayur"] as const;
export type AssistantName = (typeof ASSISTANT_NAMES)[number];

export interface ChatListingCard {
  id: string;
  title: string;
  imageSrc: string;
  city: string | null;
  country: string;
  category: string;
  propertyType: string | null;
  price: number;
  guestCount: number;
  roomCount: number;
  bathroomCount: number;
  amenities: string[];
  rating: number | null;
  availabilityStatus?: "available" | "dates_needed";
}
