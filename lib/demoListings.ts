import { SafeReview, SafeUser, safeListing } from "@/types";
import { INDIA_EXPANDED_LISTINGS } from "./indiaListingsData";
import { WORLD_EXPANDED_LISTINGS } from "./worldListingsData";

export interface DemoListing extends safeListing {
  rating?: number;
  isGuestFavourite?: boolean;
  section?:
    | "getaways"
    | "popular"
    | "world"
    | "suggested"
    | "india"
    | "pilgrimage";
}

const demoHost: SafeUser = {
  id: "demo-host-1",
  name: "Team Euphoria",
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
    images: [
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80",
    ],
    listingType: "Homes",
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
  {
    id: "demo-23",
    title: "Safari Lodge in Serengeti",
    description:
      "Elevated canvas lodge overlooking the plains with private viewing deck, outdoor shower, and guided dawn safaris.",
    imageSrc:
      "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-18T10:00:00.000Z",
    category: "Camping",
    roomCount: 2,
    bathroomCount: 2,
    guestCount: 4,
    locationValue: "TZ",
    userId: demoHost.id,
    price: 22000,
    rating: 4.97,
    isGuestFavourite: true,
    section: "suggested",
  },
  {
    id: "demo-24",
    title: "Clifftop Villa in Big Sur",
    description:
      "Modern coastal villa with floor-to-ceiling Pacific views, an outdoor soaking tub, and private walking trails.",
    imageSrc:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-17T10:00:00.000Z",
    category: "Beach",
    roomCount: 3,
    bathroomCount: 3,
    guestCount: 6,
    locationValue: "US",
    userId: demoHost.id,
    price: 28000,
    rating: 4.96,
    isGuestFavourite: true,
    section: "suggested",
  },
  {
    id: "demo-25",
    title: "Traditional Ryokan in Hakone",
    description:
      "Quiet mountain ryokan with cedar onsen, tatami rooms, kaiseki dining, and Mount Fuji views.",
    imageSrc:
      "https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-16T10:00:00.000Z",
    category: "Modern",
    roomCount: 2,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "JP",
    userId: demoHost.id,
    price: 20500,
    rating: 4.94,
    isGuestFavourite: true,
    section: "suggested",
  },
  {
    id: "demo-26",
    title: "Floating House in Amsterdam",
    description:
      "Boutique houseboat with panoramic canal windows, rooftop seating, and direct water taxi access.",
    imageSrc:
      "https://images.unsplash.com/photo-1515263487990-61b07816b324?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-15T10:00:00.000Z",
    category: "Lake",
    roomCount: 2,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "NL",
    userId: demoHost.id,
    price: 15500,
    rating: 4.88,
    isGuestFavourite: false,
    section: "suggested",
  },
  {
    id: "demo-27",
    title: "Lavender Cottage in Provence",
    description:
      "Stone cottage surrounded by lavender fields with a shaded stone terrace and a saltwater pool.",
    imageSrc:
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-14T10:00:00.000Z",
    category: "Countryside",
    roomCount: 3,
    bathroomCount: 2,
    guestCount: 6,
    locationValue: "FR",
    userId: demoHost.id,
    price: 16800,
    rating: 4.92,
    isGuestFavourite: true,
    section: "suggested",
  },
  {
    id: "demo-28",
    title: "Cave Hotel in Cappadocia",
    description:
      "Restored cave suite with vaulted stone rooms, sunrise terrace, and hot-air balloon views.",
    imageSrc:
      "https://images.unsplash.com/photo-1527838832700-5059252407fa?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-13T10:00:00.000Z",
    category: "Caves",
    roomCount: 2,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "TR",
    userId: demoHost.id,
    price: 13200,
    rating: 4.95,
    isGuestFavourite: true,
    section: "suggested",
  },
  {
    id: "demo-29",
    title: "Design Apartment in Copenhagen",
    description:
      "Bright Scandinavian apartment near the harbor with Danish design furniture and a private balcony.",
    imageSrc:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-12T10:00:00.000Z",
    category: "Modern",
    roomCount: 2,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "DK",
    userId: demoHost.id,
    price: 14800,
    rating: 4.91,
    isGuestFavourite: false,
    section: "suggested",
  },
  {
    id: "demo-30",
    title: "Eco Dome in Costa Rica",
    description:
      "Secluded rainforest dome with open-air deck, waterfall trail, and a natural plunge pool.",
    imageSrc:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-11T10:00:00.000Z",
    category: "Camping",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 2,
    locationValue: "CR",
    userId: demoHost.id,
    price: 9800,
    rating: 4.89,
    isGuestFavourite: true,
    section: "suggested",
  },
  {
    id: "demo-31",
    title: "Lakeside Chalet in Banff",
    description:
      "Cozy timber chalet beside turquoise water with a fireplace, ski storage, and mountain-view hot tub.",
    imageSrc:
      "https://images.unsplash.com/photo-1520984032042-162d526883e0?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-10T10:00:00.000Z",
    category: "Skiing",
    roomCount: 3,
    bathroomCount: 2,
    guestCount: 6,
    locationValue: "CA",
    userId: demoHost.id,
    price: 23800,
    rating: 4.97,
    isGuestFavourite: true,
    section: "suggested",
  },
  {
    id: "demo-32",
    title: "Bohemian Beach House in Tulum",
    description:
      "Palm-framed Caribbean retreat with artisan interiors, hammock courtyard, and beach access.",
    imageSrc:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
    createdAt: "2025-12-09T10:00:00.000Z",
    category: "Beach",
    roomCount: 2,
    bathroomCount: 2,
    guestCount: 4,
    locationValue: "MX",
    userId: demoHost.id,
    price: 17200,
    rating: 4.93,
    isGuestFavourite: true,
    section: "suggested",
  },
  {
    id: "demo-33",
    title: "Himalayan Sunrise Guided Trek",
    description:
      "Guided golden-hour ridge trek with local mountain naturalists, hot chai, and panoramic Himalayan views.",
    imageSrc:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
    ],
    listingType: "Experiences",
    createdAt: "2025-12-08T10:00:00.000Z",
    category: "Camping",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 8,
    locationValue: "IN",
    userId: demoHost.id,
    price: 2499,
    rating: 4.97,
    isGuestFavourite: true,
    section: "popular",
  },
  {
    id: "demo-34",
    title: "Kyoto Matcha & Pottery Workshop",
    description:
      "Hands-on ceramic wheel session and traditional matcha tea ceremony with a third-generation artisan.",
    imageSrc:
      "https://images.unsplash.com/photo-1545048702-79362596cdc9?auto=format&fit=crop&w=900&q=80",
    listingType: "Experiences",
    createdAt: "2025-12-07T10:00:00.000Z",
    category: "Modern",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 6,
    locationValue: "JP",
    userId: demoHost.id,
    price: 4500,
    rating: 4.95,
    isGuestFavourite: true,
    section: "world",
  },
  {
    id: "demo-35",
    title: "Private Chef Tasting Dinner",
    description:
      "Five-course seasonal tasting menu prepared fresh in your villa or stay by an acclaimed private chef.",
    imageSrc:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80",
    listingType: "Services",
    createdAt: "2025-12-06T10:00:00.000Z",
    category: "Lux",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 10,
    locationValue: "IN",
    userId: demoHost.id,
    price: 5500,
    rating: 4.94,
    isGuestFavourite: true,
    section: "getaways",
  },
  {
    id: "demo-36",
    title: "In-Stay Spa & Ayurveda Wellness",
    description:
      "Restorative full-body Ayurvedic massage and guided breathwork session brought directly to your stay.",
    imageSrc:
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=80",
    listingType: "Services",
    createdAt: "2025-12-05T10:00:00.000Z",
    category: "Lux",
    roomCount: 1,
    bathroomCount: 1,
    guestCount: 4,
    locationValue: "IN",
    userId: demoHost.id,
    price: 3800,
    rating: 4.92,
    isGuestFavourite: false,
    section: "getaways",
  },
  ...INDIA_EXPANDED_LISTINGS,
  ...WORLD_EXPANDED_LISTINGS,
];

const DEMO_GALLERY_PHOTO_IDS: Record<string, [string, string]> = {
  "demo-1": ["1609319172668-8b4f021f3b7b", "1627750168257-9a7d3965ef8b"],
  "demo-2": ["1776966981752-17b8928f4a11", "1776966894909-773e196c87a9"],
  "demo-3": ["1613525041465-88225ec0122a", "1758983065583-9cea714214f9"],
  "demo-4": ["1785245647510-5547d4388d2a", "1794737252245-2290d3d9ccee"],
  "demo-5": ["1550934482-7904d33d1b54", "1618767689160-da3fb810aad7"],
  "demo-6": ["1789728183365-3894344663be", "1758707686485-3e5d7246dcce"],
  "demo-7": ["1701421016474-09b19faa9f77", "1718275521201-1b8066ea2669"],
  "demo-8": ["1759123136466-63b3c37db41f", "1788145719294-cd9471aedad3"],
  "demo-9": ["1569881347427-c861051db3f9", "1723196594405-98e34aab4571"],
  "demo-10": ["1550503736-c1a2c9033c03", "1605750454112-f2f3f696eeb0"],
  "demo-11": ["1609601546193-f558f1ebb385", "1609601540898-52ca92508901"],
  "demo-12": ["1783696220088-5dae15fef07f", "1769093172685-de1a257261f0"],
  "demo-13": ["1781455495358-b38f1f2bad0b", "1627625935093-de4c9b41d276"],
  "demo-14": ["1685762962792-88cde4118ea2", "1753366620691-d552a4424f0a"],
  "demo-15": ["1792442454185-fbe1a58474b4", "1742386675795-53fb54ed3d2b"],
  "demo-16": ["1595698251407-8e7e3030a715", "1558000143-a78f8299c40b"],
  "demo-17": ["1765028573039-df78d708ee91", "1779122219349-29b3b4f1334d"],
  "demo-18": ["1762888486559-ba094b46649e", "1544984243-ec57ea16fe25"],
  "demo-19": ["1559518953-68d1e1945a3a", "1702266449498-e17b6d21a139"],
  "demo-20": ["1750859464437-b66433efd869", "1762537628859-64af506dcedf"],
  "demo-21": ["1663428520845-056989f8a664", "1632175497777-b634a3536237"],
  "demo-22": ["1544991337-95176b5233c4", "1703190960762-78fc090febdc"],
  "demo-23": ["1740830591119-39f11bbb99ab", "1787250230750-5090d8516d97"],
  "demo-24": ["1623169840544-0982db65d00e", "1600674203107-9584e132c6f0"],
  "demo-25": ["1747892736982-ee5fb3f6481f", "1558869632-38e355dfb5bb"],
  "demo-26": ["1741290722343-f7e05a01e9c5", "1775925818366-1af84c1325db"],
  "demo-27": ["1689275232185-957a6dbae87b", "1660512389595-b8c351995283"],
  "demo-28": ["1765794144925-11508ad9ba21", "1738585608732-49294c24ece0"],
  "demo-29": ["1640032216875-423fbeea399f", "1648469941040-b1c1fac2d4b2"],
  "demo-30": ["1620658927695-c33df6fb8130", "1580259679654-9276b39fd2d5"],
  "demo-31": ["1781088109622-2b150517c9db", "1784402669461-d4606d61dd40"],
  "demo-32": ["1520483601560-389dff434fdf", "1532883787514-07059df09653"],
};

export function getDemoGallery(
  listing: Pick<DemoListing, "id" | "imageSrc" | "images">
) {
  if (listing.images && listing.images.length > 0) {
    return listing.images;
  }

  const photoIds = DEMO_GALLERY_PHOTO_IDS[listing.id];
  if (!photoIds) {
    return [
      listing.imageSrc,
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1400&q=85",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=85",
    ];
  }

  return [
    listing.imageSrc,
    ...photoIds.map(
      (photoId) =>
        `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1400&q=85`
    ),
  ];
}

export function getDemoListingById(listingId: string) {
  const found = DEMO_LISTINGS.find((l) => l.id === listingId);
  if (!found) return null;
  return {
    ...found,
    imageGallery: getDemoGallery(found),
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
