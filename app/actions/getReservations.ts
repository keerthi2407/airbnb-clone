import { getSupabase } from "@/lib/supabase";

interface IParams {
  listingId?: string;
  userId?: string;
  authorId?: string;
}

export default async function getReservation(params: IParams) {
  try {
    const { listingId, userId, authorId } = params;

    if (listingId?.startsWith("demo-")) {
      return [];
    }

    const supabase = getSupabase();
    const selectClause = authorId
      ? "*, listing:listings!inner(*)"
      : "*, listing:listings(*)";

    let query = supabase
      .from("reservations")
      .select(selectClause)
      .order("createdAt", { ascending: false });

    if (listingId) {
      query = query.eq("listingId", listingId);
    }

    if (userId) {
      query = query.eq("userId", userId);
    }

    if (authorId) {
      query = query.eq("listing.userId", authorId);
    }

    const { data: reservations, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    const safeReservations = (reservations || []).map((reservation: any) => ({
      ...reservation,
      createdAt: new Date(reservation.createdAt).toISOString(),
      startDate: new Date(reservation.startDate).toISOString(),
      endDate: new Date(reservation.endDate).toISOString(),
      listing: {
        ...reservation.listing,
        createdAt: new Date(reservation.listing.createdAt).toISOString(),
      },
    }));

    return safeReservations;
  } catch {
    return [];
  }
}
