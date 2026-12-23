import { DEMO_LISTINGS } from "@/lib/demoListings";
import { getSupabase } from "@/lib/supabase";

export interface IListingsParams {
  userId?: string;
  guestCount?: number;
  roomCount?: number;
  bathroomCount?: number;
  startDate?: string;
  endDate?: string;
  locationValue?: string;
  category?: string;
  listingType?: string;
}

export default async function getListings(params: IListingsParams) {
  try {
    const {
      userId,
      roomCount,
      guestCount,
      bathroomCount,
      locationValue,
      startDate,
      endDate,
      category,
      listingType,
    } = params;

    const supabase = getSupabase();
    let query = supabase
      .from("listings")
      .select(
        'id, title, description, "imageSrc", "listingType", "createdAt", category, "propertyType", "roomCount", "bathroomCount", "guestCount", "locationValue", city, amenities, rating, price, "userId"'
      )
      .order("createdAt", { ascending: false });

    if (userId) {
      query = query.eq("userId", userId);
    }

    if (category) {
      query = query.eq("category", category);
    }

    if (listingType && listingType !== "All") {
      query = query.eq("listingType", listingType);
    }

    if (roomCount) {
      query = query.gte("roomCount", +roomCount);
    }

    if (guestCount) {
      query = query.gte("guestCount", +guestCount);
    }

    if (bathroomCount) {
      query = query.gte("bathroomCount", +bathroomCount);
    }

    if (locationValue) {
      query = query.eq("locationValue", locationValue);
    }

    if (startDate && endDate) {
      const { data: overlapping, error: overlapError } = await supabase
        .from("reservations")
        .select("listingId, status")
        .lt("startDate", endDate)
        .gt("endDate", startDate);

      if (overlapError) {
        throw new Error(overlapError.message);
      }

      const excludedIds = Array.from(
        new Set(
          (overlapping || [])
            .filter((r: any) => r.status !== "Cancelled")
            .map((r) => r.listingId)
            .filter(Boolean)
        )
      );

      if (excludedIds.length > 0) {
        query = query.not("id", "in", `(${excludedIds.join(",")})`);
      }
    }

    const { data: listings, error } = await query;

    if (error) {
      return filterDemoListings(params);
    }

    const safeListings = (listings || []).map((list) => ({
      ...list,
      createdAt: new Date(list.createdAt).toISOString(),
    }));

    if (!userId) {
      return [...safeListings, ...filterDemoListings(params)];
    }

    return safeListings;
  } catch {
    return filterDemoListings(params);
  }
}

function filterDemoListings(params: IListingsParams) {
  const {
    category,
    roomCount,
    guestCount,
    bathroomCount,
    locationValue,
    userId,
    listingType,
  } = params;
  if (userId) return [];

  return DEMO_LISTINGS.filter((item) => {
    if (category && item.category !== category) return false;
    if (
      listingType &&
      listingType !== "All" &&
      (item.listingType || "Homes") !== listingType
    ) {
      return false;
    }
    if (roomCount && item.roomCount < +roomCount) return false;
    if (guestCount && item.guestCount < +guestCount) return false;
    if (bathroomCount && item.bathroomCount < +bathroomCount) return false;
    if (locationValue && item.locationValue !== locationValue) return false;
    return true;
  });
}
