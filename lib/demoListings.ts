import { SafeReview, SafeUser, safeListing } from "@/types";

export interface DemoListing extends safeListing {
  rating?: number;
  isGuestFavourite?: boolean;
  section?: "getaways" | "popular" | "world";
}

const demoHost: SafeUser = {
  id: "demo-host-1",
  name: "Aarav & Meera",
  email: "host@euphoria.example",
  emailVerified: null,
  image: null,
  hashedPassword: null,
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
  favoriteIds: [],
};

export const DEMO_LISTINGS: DemoListing[] = [
  {
    id: "demo-1",
    title: "Chalet in Bradha",
    description:
      "Warm A-frame wooden chalet nestled in pine forests with panoramic mountain views, cozy fireplace, and fast Wi-Fi.",
    imageSrc:
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-10T10:00:00.000Z",
    category: "Countryside",
    roomCount: 3,
    bathroomCount: 2,
    guestCount: 6,
    locationValue: "IN",
    userId: demoHost.id,
    price: 6300,
    rating: 4.96,
    isGuestFavourite: true,
    section: "getaways",
  },
  {
    id: "demo-2",
    title: "Cabin in Mussoorie",
    description:
      "Sunlit hilltop cabin overlooking misty valleys. Features a private wooden deck for sunset coffee and stargazing.",
    imageSrc:
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-09T10:00:00.000Z",
    category: "Camping",
    roomCount: 2,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "IN",
    userId: demoHost.id,
    price: 6000,
    rating: 4.93,
    isGuestFavourite: true,
    section: "getaways",
  },
  {
    id: "demo-3",
    title: "A-Frame Cabin in Thehr",
    description:
      "Iconic glass-front A-frame retreat surrounded by apple orchards and snow-dusted peaks.",
    imageSrc:
      "https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-08T10:00:00.000Z",
    category: "Modern",
    roomCount: 2,
    bathroomCount: 2,
    guestCount: 4,
    locationValue: "IN",
    userId: demoHost.id,
    price: 8150,
    rating: 4.97,
    isGuestFavourite: true,
    section: "getaways",
  },
  {
    id: "demo-4",
    title: "Farm stay in Bir",
    description:
      "Peaceful eco-farm stay with open veranda, organic meals, and views of the Dhauladhar range.",
    imageSrc:
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-07T10:00:00.000Z",
    category: "Barns",
    roomCount: 2,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "IN",
    userId: demoHost.id,
    price: 7500,
    rating: 4.94,
    isGuestFavourite: true,
    section: "getaways",
  },
  {
    id: "demo-5",
    title: "Treehouse in Dhanaulti",
    description:
      "Handcrafted cedar loft treehouse with skylight bedroom, attic lounge, and forest trails right outside.",
    imageSrc:
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-06T10:00:00.000Z",
    category: "Countryside",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 3,
    locationValue: "IN",
    userId: demoHost.id,
    price: 6600,
    rating: 4.93,
    isGuestFavourite: true,
    section: "getaways",
  },
  {
    id: "demo-6",
    title: "Treehouse in Jibhi",
    description:
      "Private outdoor jacuzzi deck facing Himalayan peaks. Ideal for couples and remote-work escapes.",
    imageSrc:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-05T10:00:00.000Z",
    category: "Lux",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 2,
    locationValue: "IN",
    userId: demoHost.id,
    price: 3999,
    rating: 4.82,
    isGuestFavourite: false,
    section: "getaways",
  },
  {
    id: "demo-7",
    title: "Beachfront Villa in Goa",
    description:
      "Steps from the Arabian Sea with an infinity plunge pool, breezy courtyard, and sunset terrace.",
    imageSrc:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-04T10:00:00.000Z",
    category: "Beach",
    roomCount: 4,
    bathroomCount: 3,
    guestCount: 8,
    locationValue: "IN",
    userId: demoHost.id,
    price: 13500,
    rating: 4.91,
    isGuestFavourite: true,
    section: "popular",
  },
  {
    id: "demo-8",
    title: "Lakefront Glass House in Como",
    description:
      "Architectural glass villa perched above tranquil waters with private dock and chef's kitchen.",
    imageSrc:
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-03T10:00:00.000Z",
    category: "Lake",
    roomCount: 3,
    bathroomCount: 3,
    guestCount: 6,
    locationValue: "IT",
    userId: demoHost.id,
    price: 19500,
    rating: 4.98,
    isGuestFavourite: true,
    section: "popular",
  },
  {
    id: "demo-9",
    title: "Infinity Pool Suite in Bali",
    description:
      "Tropical sanctuary surrounded by lush rice terraces, open-air living room, and private infinity pool.",
    imageSrc:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-02T10:00:00.000Z",
    category: "Pools",
    roomCount: 2,
    bathroomCount: 2,
    guestCount: 4,
    locationValue: "ID",
    userId: demoHost.id,
    price: 12000,
    rating: 4.89,
    isGuestFavourite: true,
    section: "popular",
  },
  {
    id: "demo-10",
    title: "Alpine Ski Lodge in Zermatt",
    description:
      "Ski-in/ski-out timber lodge with sauna, heated boot room, and Matterhorn views.",
    imageSrc:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80",
    createdAt: "2026-01-01T10:00:00.000Z",
    category: "Skiing",
    roomCount: 3,
    bathroomCount: 2,
    guestCount: 6,
    locationValue: "CH",
    userId: demoHost.id,
    price: 17500,
    rating: 4.95,
    isGuestFavourite: true,
    section: "popular",
  },
  {
    id: "demo-11",
    title: "Overwater Bungalow in Maldives",
    description:
      "Crystal lagoon access right from your private deck with glass floor panels and sunrise views.",
    imageSrc:
      "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-30T10:00:00.000Z",
    category: "Islands",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 2,
    locationValue: "MV",
    userId: demoHost.id,
    price: 26000,
    rating: 4.99,
    isGuestFavourite: true,
    section: "popular",
  },
  {
    id: "demo-12",
    title: "Desert Dome in Wadi Rum",
    description:
      "Luxury stargazing geodesic dome in red desert dunes with private terrace and traditional dinner.",
    imageSrc:
      "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-29T10:00:00.000Z",
    category: "Desert",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 2,
    locationValue: "JO",
    userId: demoHost.id,
    price: 10500,
    rating: 4.88,
    isGuestFavourite: false,
    section: "popular",
  },
  {
    id: "demo-13",
    title: "Cliffside Cave Suite in Santorini",
    description:
      "Whitewashed Cycladic cave house carved into the caldera cliff with private plunge pool and Aegean sunset views.",
    imageSrc:
      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-28T10:00:00.000Z",
    category: "Caves",
    roomCount: 2,
    bathroomCount: 2,
    guestCount: 4,
    locationValue: "GR",
    userId: demoHost.id,
    price: 22500,
    rating: 4.97,
    isGuestFavourite: true,
    section: "world",
  },
  {
    id: "demo-14",
    title: "Machiyamachi Townhouse in Kyoto",
    description:
      "Restored cedar townhouse near Gion with tatami tea room, soaking hinoki tub, and tranquil bamboo garden.",
    imageSrc:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-27T10:00:00.000Z",
    category: "Modern",
    roomCount: 2,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "JP",
    userId: demoHost.id,
    price: 15800,
    rating: 4.95,
    isGuestFavourite: true,
    section: "world",
  },
  {
    id: "demo-15",
    title: "Glass Igloo under Northern Lights",
    description:
      "Heated glass-dome cabin in Lapland designed for aurora borealis viewing from bed with private sauna.",
    imageSrc:
      "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-26T10:00:00.000Z",
    category: "Arctic",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 2,
    locationValue: "FI",
    userId: demoHost.id,
    price: 24500,
    rating: 4.96,
    isGuestFavourite: true,
    section: "world",
  },
  {
    id: "demo-16",
    title: "Historic Windmill in Kinderdijk",
    description:
      "Sleep inside a restored 19th-century Dutch windmill overlooking peaceful canals and tulip meadows.",
    imageSrc:
      "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-25T10:00:00.000Z",
    category: "Windmills",
    roomCount: 2,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "NL",
    userId: demoHost.id,
    price: 14200,
    rating: 4.91,
    isGuestFavourite: true,
    section: "world",
  },
  {
    id: "demo-17",
    title: "Stone Chateau in Loire Valley",
    description:
      "Turreted French countryside chateau surrounded by vineyards, rose gardens, and cycling trails.",
    imageSrc:
      "https://images.unsplash.com/photo-1533154683836-84ea7a0bc310?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-24T10:00:00.000Z",
    category: "Castles",
    roomCount: 5,
    bathroomCount: 4,
    guestCount: 10,
    locationValue: "FR",
    userId: demoHost.id,
    price: 34000,
    rating: 4.94,
    isGuestFavourite: true,
    section: "world",
  },
  {
    id: "demo-18",
    title: "Joshua Tree Modern Desert House",
    description:
      "Minimalist mid-century desert retreat with cowboy tub, fire pit, and unobstructed Mojave stargazing.",
    imageSrc:
      "https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-23T10:00:00.000Z",
    category: "Desert",
    roomCount: 2,
    bathroomCount: 2,
    guestCount: 4,
    locationValue: "US",
    userId: demoHost.id,
    price: 18500,
    rating: 4.92,
    isGuestFavourite: true,
    section: "world",
  },
  {
    id: "demo-19",
    title: "Oceanfront Villa in Byron Bay",
    description:
      "Sun-drenched coastal home steps from surf breaks with cedar outdoor shower and wrap-around deck.",
    imageSrc:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-22T10:00:00.000Z",
    category: "Beach",
    roomCount: 3,
    bathroomCount: 2,
    guestCount: 6,
    locationValue: "AU",
    userId: demoHost.id,
    price: 19000,
    rating: 4.9,
    isGuestFavourite: false,
    section: "world",
  },
  {
    id: "demo-20",
    title: "Riad Courtyard in Marrakech",
    description:
      "Traditional Moroccan riad with hand-tiled courtyard pool, rooftop lounge, and Atlas Mountain views.",
    imageSrc:
      "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-21T10:00:00.000Z",
    category: "Lux",
    roomCount: 3,
    bathroomCount: 3,
    guestCount: 6,
    locationValue: "MA",
    userId: demoHost.id,
    price: 11500,
    rating: 4.93,
    isGuestFavourite: true,
    section: "world",
  },
  {
    id: "demo-21",
    title: "Fjord Cabin in Lofoten",
    description:
      "Red fisherman's rorbuer cabin perched over Arctic waters with dramatic granite peaks behind.",
    imageSrc:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-20T10:00:00.000Z",
    category: "Lake",
    roomCount: 2,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "NO",
    userId: demoHost.id,
    price: 16200,
    rating: 4.95,
    isGuestFavourite: true,
    section: "world",
  },
  {
    id: "demo-22",
    title: "Rainforest Loft in Rio de Janeiro",
    description:
      "Lush hillside glass loft overlooking Ipanema and Christ the Redeemer with infinity plunge pool.",
    imageSrc:
      "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-19T10:00:00.000Z",
    category: "Pools",
    roomCount: 2,
    bathroomCount: 2,
    guestCount: 4,
    locationValue: "BR",
    userId: demoHost.id,
    price: 12800,
    rating: 4.89,
    isGuestFavourite: false,
    section: "world",
  },
];

export function getDemoListingById(listingId: string) {
  const found = DEMO_LISTINGS.find((l) => l.id === listingId);
  if (!found) return null;
  return {
    ...found,
    user: demoHost,
  };
}

export function getDemoReviews(listingId: string): SafeReview[] {
  if (!listingId.startsWith("demo-")) return [];
  return [
    {
      id: `rev-${listingId}-1`,
      userId: "demo-guest-1",
      listingId,
      rating: 5,
      comment:
        "Spotless place with breathtaking views! Check-in was effortless and the host was super responsive.",
      createdAt: "2026-01-05T12:00:00.000Z",
      user: { id: "demo-guest-1", name: "Rohan", image: null },
    },
    {
      id: `rev-${listingId}-2`,
      userId: "demo-guest-2",
      listingId,
      rating: 5,
      comment:
        "Even better than the photos. Loved waking up to the scenery and the cozy interior.",
      createdAt: "2025-12-20T12:00:00.000Z",
      user: { id: "demo-guest-2", name: "Ananya", image: null },
    },
  ];
}
