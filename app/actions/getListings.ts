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
    } = params;

    const supabase = getSupabase();
    let query = supabase
      .from("listings")
      .select("*")
      .order("createdAt", { ascending: false });

    if (userId) {
      query = query.eq("userId", userId);
    }

    if (category) {
      query = query.eq("category", category);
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
        .select("listingId")
        .or(
          `and(endDate.gte.${startDate},startDate.lte.${startDate}),and(startDate.lte.${endDate},endDate.gte.${endDate})`
        );

      if (overlapError) {
        throw new Error(overlapError.message);
      }

      const excludedIds = Array.from(
        new Set((overlapping || []).map((r) => r.listingId).filter(Boolean))
      );

      if (excludedIds.length > 0) {
        query = query.not("id", "in", `(${excludedIds.join(",")})`);
      }
    }

    const { data: listings, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    const safeListings = (listings || []).map((list) => ({
      ...list,
      createdAt: new Date(list.createdAt).toISOString(),
    }));

    return safeListings;
  } catch (error: any) {
    throw new Error(error.message);
  }
}
