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
  roomCount: number;
  bathroomCount: number;
  guestCount: number;
  locationValue: string;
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
  sender?: { id: string; name: string | null; image: string | null };
  receiver?: { id: string; name: string | null; image: string | null };
}

export interface SafeWishlist {
  id: string;
  userId: string;
  name: string;
  listingIds: string[];
  createdAt: string;
}
